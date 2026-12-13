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
  loadSchoolProfile,
  saveActiveDocument,
  saveDraftToStore,
  saveSchoolProfile,
} from "../storage";
import {
  TEMPLATE_ORDER,
  TERM_OPTIONS,
  createEmptyDocument,
  createSampleDocument,
  formatTurkishDate,
  getExamAnalysisStats,
  getNoticeDateIso,
  getRubricTotalScore,
  switchTemplatePreservingMeta,
} from "../templates";

describe("BozkırEdu Evrak templates & formatting", () => {
  it("provides all 8 official templates with 2026-2027 academic year", () => {
    expect(TEMPLATE_ORDER).toEqual([
      "zumre",
      "veli",
      "rubrik",
      "kulup",
      "sok",
      "analiz",
      "ek5",
      "kesim",
    ]);
    expect(TERM_OPTIONS).toContain("Kasım Ara Dönem");
    expect(TERM_OPTIONS).toContain("Nisan Ara Dönem");

    for (const id of TEMPLATE_ORDER) {
      const empty = createEmptyDocument(id);
      const sample = createSampleDocument(id);
      expect(empty.academicYear).toBe("2026-2027");
      expect(sample.academicYear).toBe("2026-2027");
      expect(sample.schoolName.length).toBeGreaterThan(5);
      expect(sample.agenda.length).toBeGreaterThanOrEqual(1);
      expect(sample.participants.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("calculates rubric total score accurately for sample rubric (100 points)", () => {
    const rubric = createSampleDocument("rubrik");
    expect(rubric.rubricCriteria.length).toBe(5);
    expect(getRubricTotalScore(rubric.rubricCriteria)).toBe(100);
    expect(rubric.includeSelfPeerEval).toBe(true);
  });

  it("calculates 5-day prior notice date and exam analysis statistics", () => {
    expect(getNoticeDateIso("2026-09-07", 5)).toBe("2026-09-02");
    const analiz = createSampleDocument("analiz");
    const stats = getExamAnalysisStats(
      analiz.examAnalysis!.questions,
      analiz.examAnalysis!.studentCount
    );
    expect(stats.totalMaxScore).toBe(100);
    expect(stats.classAverage).toBe(64);
    expect(stats.successRatePct).toBe(64);
    expect(stats.weakQuestions.map((q) => q.questionNo)).toEqual(["4", "5"]);
  });

  it("preserves school metadata when switching templates", () => {
    const zumre = createSampleDocument("zumre");
    zumre.schoolName = "Özel Test Lisesi Müdürlüğü";
    zumre.principalName = "Kemal Aydın";
    const switched = switchTemplatePreservingMeta(zumre, "sok");
    expect(switched.templateId).toBe("sok");
    expect(switched.schoolName).toBe("Özel Test Lisesi Müdürlüğü");
    expect(switched.principalName).toBe("Kemal Aydın");
  });

  it("formats ISO dates in Turkish DD.MM.YYYY notation", () => {
    expect(formatTurkishDate("2026-09-07")).toBe("07.09.2026");
    expect(formatTurkishDate("")).toContain("202");
  });
});

describe("Exports & JSON backup validation", () => {
  it("exports Markdown and plain text for all template types including analiz, ek5, kesim", () => {
    const zumre = createSampleDocument("zumre");
    const md = documentToMarkdown(zumre);
    const txt = documentToPlainText(zumre);
    expect(md).toContain("# ZÜMRE ÖĞRETMENLER KURULU TOPLANTI TUTANAĞI");
    expect(md).toContain("02.09.2026");
    expect(txt).toContain("UYGUNDUR");

    const analizMd = documentToMarkdown(createSampleDocument("analiz"));
    expect(analizMd).toContain("Soru ve Kazanım Bazlı Sınav Analizi");
    expect(analizMd).toContain("64 / 100");

    const ek5Md = documentToMarkdown(createSampleDocument("ek5"));
    expect(ek5Md).toContain("6698 Sayılı KVKK");
    expect(ek5Md).toContain("Turizm Firması");

    const kesimMd = documentToMarkdown(createSampleDocument("kesim"));
    expect(kesimMd).toContain("%100");
  });

  it("round-trips full JSON backups and rejects invalid payloads", () => {
    const doc = createSampleDocument("ek5");
    const other = createSampleDocument("analiz");
    const json = buildBackupJson(doc, [doc, other]);
    const restored = parseBackupOrDocumentJson(json);

    expect(restored.activeDocument.templateId).toBe("ek5");
    expect(restored.activeDocument.ek5Data?.transportType).toBe("Turizm Firması");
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
    const doc = createSampleDocument("sok");
    const prompt = buildOfficialDraftPrompt(doc, "decisions", "BEP ve devamsızlık takibi");
    expect(prompt).toContain("ŞUBE ÖĞRETMENLER KURULU");
    expect(prompt).toContain("BEP ve devamsızlık takibi");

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

describe("LocalStorage, SchoolProfile & Draft store persistence", () => {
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

  it("persists active document, school profile and manages saved drafts", async () => {
    const profile = {
      authorityHeader: "T.C.\nKONYA VALİLİĞİ",
      schoolName: "Bozkır Test Lisesi",
      principalName: "Ali Veli",
      principalTitle: "Okul Müdürü",
    };
    saveSchoolProfile(profile);
    expect(loadSchoolProfile()).toEqual(profile);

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
