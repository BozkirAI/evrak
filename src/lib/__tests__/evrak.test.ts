import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildBackupJson,
  documentToMarkdown,
  documentToPlainText,
  makeSafeFilename,
  parseBackupOrDocumentJson,
} from "../export";
import {
  DEFAULT_OPENROUTER_MODEL,
  PRESET_OPENROUTER_MODELS,
  buildOfficialDraftPrompt,
  extractFreeModelsFromCatalog,
  parseAiDraftResponse,
} from "../openrouter";
import {
  deleteDraftFromStore,
  listSavedDrafts,
  loadActiveDocument,
  saveActiveDocument,
  saveDraftToStore,
} from "../storage";
import {
  TEMPLATE_ORDER,
  createEmptyDocument,
  createSampleDocument,
  formatTurkishDate,
  getRubricTotalScore,
  switchTemplatePreservingMeta,
} from "../templates";

describe("BozkırEdu Evrak templates & formatting", () => {
  it("provides 4 official templates with 2026-2027 academic year", () => {
    expect(TEMPLATE_ORDER).toEqual(["zumre", "veli", "rubrik", "kulup"]);
    for (const id of TEMPLATE_ORDER) {
      const empty = createEmptyDocument(id);
      const sample = createSampleDocument(id);
      expect(empty.academicYear).toBe("2026-2027");
      expect(sample.academicYear).toBe("2026-2027");
      expect(sample.schoolName.length).toBeGreaterThan(5);
      expect(sample.agenda.length).toBeGreaterThanOrEqual(4);
      expect(sample.decisions.length).toBeGreaterThanOrEqual(3);
      expect(sample.participants.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("calculates rubric total score accurately for sample rubric (100 points)", () => {
    const rubric = createSampleDocument("rubrik");
    expect(rubric.rubricCriteria.length).toBe(5);
    expect(getRubricTotalScore(rubric.rubricCriteria)).toBe(100);
  });

  it("preserves school metadata when switching templates", () => {
    const zumre = createSampleDocument("zumre");
    zumre.schoolName = "Özel Test Lisesi Müdürlüğü";
    zumre.principalName = "Kemal Aydın";
    const switched = switchTemplatePreservingMeta(zumre, "veli");
    expect(switched.templateId).toBe("veli");
    expect(switched.schoolName).toBe("Özel Test Lisesi Müdürlüğü");
    expect(switched.principalName).toBe("Kemal Aydın");
    expect(switched.extraBlankSignRows).toBeGreaterThan(0);
  });

  it("formats ISO dates in Turkish DD.MM.YYYY notation", () => {
    expect(formatTurkishDate("2026-09-07")).toBe("07.09.2026");
    expect(formatTurkishDate("")).toContain("202");
  });
});

describe("Exports & JSON backup validation", () => {
  it("exports Markdown and plain text for rubric and meeting templates", () => {
    const zumre = createSampleDocument("zumre");
    const md = documentToMarkdown(zumre);
    const txt = documentToPlainText(zumre);
    expect(md).toContain("# ZÜMRE ÖĞRETMENLER KURULU TOPLANTI TUTANAĞI");
    expect(md).toContain("Bozkır Mesleki ve Teknik Anadolu Lisesi Müdürlüğü");
    expect(txt).toContain("UYGUNDUR");

    const rubric = createSampleDocument("rubrik");
    const rubricMd = documentToMarkdown(rubric);
    expect(rubricMd).toContain("Toplam: 100 Puan");
    expect(rubricMd).toContain("Çok İyi (4)");
  });

  it("round-trips full JSON backups and rejects invalid payloads", () => {
    const doc = createSampleDocument("kulup");
    const other = createSampleDocument("veli");
    const json = buildBackupJson(doc, [doc, other]);
    const restored = parseBackupOrDocumentJson(json);

    expect(restored.activeDocument.templateId).toBe("kulup");
    expect(restored.drafts).toHaveLength(2);

    expect(() => parseBackupOrDocumentJson("{not valid json")).toThrow();
    expect(() => parseBackupOrDocumentJson('{"hello":"world"}')).toThrow();
  });

  it("creates ASCII-safe Turkish filenames", () => {
    const doc = createSampleDocument("zumre");
    doc.title = "Bilişim 1. Dönem Zümre Tutanağı";
    expect(makeSafeFilename(doc, "md")).toBe("bilisim-1-donem-zumre-tutanagi.md");
  });
});

describe("OpenRouter BYOK model catalog, prompt builder & parser", () => {
  it("includes exact required default and free preset models", () => {
    expect(DEFAULT_OPENROUTER_MODEL).toBe("openrouter/free");
    const ids = PRESET_OPENROUTER_MODELS.map((m) => m.id);
    expect(ids).toEqual([
      "openrouter/free",
      "nvidia/nemotron-3-ultra-550b-a55b:free",
      "google/gemma-4-31b-it:free",
      "google/gemma-4-26b-a4b-it:free",
      "nvidia/nemotron-3.5-lightning:free",
    ]);
  });

  it("filters live OpenRouter catalog to free models without duplicating presets", () => {
    const merged = extractFreeModelsFromCatalog([
      { id: "openrouter/free", name: "Duplicate" },
      { id: "meta-llama/llama-4-scout:free", name: "Llama 4 Scout Free" },
      { id: "openai/gpt-4o", name: "Paid Model", pricing: { prompt: "0.005", completion: "0.015" } },
      { id: "acme/zero-cost", name: "Zero Priced", pricing: { prompt: "0", completion: "0" } },
    ]);
    const ids = merged.map((m) => m.id);
    expect(ids).toContain("meta-llama/llama-4-scout:free");
    expect(ids).toContain("acme/zero-cost");
    expect(ids).not.toContain("openai/gpt-4o");
    expect(ids.filter((id) => id === "openrouter/free")).toHaveLength(1);
  });

  it("builds official Turkish keyless prompt and parses JSON or plain-text answers", () => {
    const doc = createSampleDocument("zumre");
    const prompt = buildOfficialDraftPrompt(doc, "decisions", "Python atölye değerlendirmesi");
    expect(prompt).toContain("ZÜMRE ÖĞRETMENLER KURULU TOPLANTI TUTANAĞI");
    expect(prompt).toContain("Python atölye değerlendirmesi");

    const parsedJson = parseAiDraftResponse(
      '```json\n{"agenda":["1. Açılış","2. Planlama"],"decisions":["Yıllık planların teslimine karar verildi."]}\n```',
      "zumre",
      "all"
    );
    expect(parsedJson.agenda).toEqual(["Açılış", "Planlama"]);
    expect(parsedJson.decisions).toEqual(["Yıllık planların teslimine karar verildi."]);

    const parsedPlain = parseAiDraftResponse(
      "1. Ortak sınav tarihleri belirlendi.\n2. Laboratuvar kuralları duyuruldu.",
      "zumre",
      "decisions"
    );
    expect(parsedPlain.decisions).toHaveLength(2);
  });
});

describe("LocalStorage & Draft store persistence", () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, val: string) => {
        store.set(key, String(val));
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
      clear: () => {
        store.clear();
      },
      key: (idx: number) => Array.from(store.keys())[idx] ?? null,
      get length() {
        return store.size;
      },
    });
  });

  it("persists active document and manages saved drafts", async () => {
    const sample = createSampleDocument("veli");
    sample.schoolName = "Bozkır Test Okulu";
    saveActiveDocument(sample);

    const loaded = loadActiveDocument();
    expect(loaded.templateId).toBe("veli");
    expect(loaded.schoolName).toBe("Bozkır Test Okulu");

    const savedList = await saveDraftToStore(sample);
    expect(savedList).toHaveLength(1);
    expect(savedList[0].id).toBe(sample.id);

    const listed = await listSavedDrafts();
    expect(listed).toHaveLength(1);

    const afterDelete = await deleteDraftFromStore(sample.id);
    expect(afterDelete).toHaveLength(0);
  });
});
