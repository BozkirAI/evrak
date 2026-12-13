import type {
  AiGeneratedResult,
  AiGenerationScope,
  EvrakDocument,
  OpenRouterModelOption,
  RubricCriterion,
  TemplateId,
} from "../types/document";
import { TEMPLATE_DEFINITIONS } from "./templates";

export const OPENROUTER_KEY_STORAGE = "bozkiredu-evrak-openrouter-key";
export const OPENROUTER_MODEL_STORAGE = "bozkiredu-evrak-openrouter-model";
export const OPENROUTER_MODELS_ENDPOINT = "https://openrouter.ai/api/v1/models";
export const OPENROUTER_CHAT_ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";

export const DEFAULT_OPENROUTER_MODEL = "openrouter/free";

export const PRESET_OPENROUTER_MODELS: OpenRouterModelOption[] = [
  {
    id: "openrouter/free",
    label: "OpenRouter Free (Varsayılan Otomatik)",
    isDefault: true,
    isFree: true,
  },
  {
    id: "nvidia/nemotron-3-ultra-550b-a55b:free",
    label: "NVIDIA Nemotron 3 Ultra 550B (Free)",
    isFree: true,
  },
  {
    id: "google/gemma-4-31b-it:free",
    label: "Google Gemma 4 31B IT (Free)",
    isFree: true,
  },
  {
    id: "google/gemma-4-26b-a4b-it:free",
    label: "Google Gemma 4 26B A4B IT (Free)",
    isFree: true,
  },
  {
    id: "nvidia/nemotron-3.5-lightning:free",
    label: "NVIDIA Nemotron 3.5 Lightning (Free)",
    isFree: true,
  },
];

export function loadSavedOpenRouterKey(): string {
  try {
    return localStorage.getItem(OPENROUTER_KEY_STORAGE) ?? "";
  } catch {
    return "";
  }
}

export function saveOpenRouterKey(apiKey: string): void {
  try {
    const trimmed = apiKey.trim();
    if (!trimmed) {
      localStorage.removeItem(OPENROUTER_KEY_STORAGE);
    } else {
      localStorage.setItem(OPENROUTER_KEY_STORAGE, trimmed);
    }
  } catch {
    // ignore storage errors
  }
}

export function loadSavedOpenRouterModel(): string {
  try {
    return localStorage.getItem(OPENROUTER_MODEL_STORAGE) || DEFAULT_OPENROUTER_MODEL;
  } catch {
    return DEFAULT_OPENROUTER_MODEL;
  }
}

export function saveOpenRouterModel(modelId: string): void {
  try {
    const trimmed = modelId.trim() || DEFAULT_OPENROUTER_MODEL;
    localStorage.setItem(OPENROUTER_MODEL_STORAGE, trimmed);
  } catch {
    // ignore storage errors
  }
}

interface RawOpenRouterModel {
  id?: string;
  name?: string;
  context_length?: number;
  pricing?: {
    prompt?: string;
    completion?: string;
  };
}

export function extractFreeModelsFromCatalog(rawList: unknown): OpenRouterModelOption[] {
  const seen = new Set<string>(PRESET_OPENROUTER_MODELS.map((m) => m.id));
  const merged: OpenRouterModelOption[] = [...PRESET_OPENROUTER_MODELS];

  if (!Array.isArray(rawList)) return merged;

  const discovered: OpenRouterModelOption[] = [];
  for (const item of rawList as RawOpenRouterModel[]) {
    if (!item || typeof item.id !== "string" || seen.has(item.id)) continue;
    const isZeroPriced =
      item.pricing?.prompt === "0" && item.pricing?.completion === "0";
    if (!item.id.endsWith(":free") && !isZeroPriced) continue;
    seen.add(item.id);
    discovered.push({
      id: item.id,
      label: item.name ? `${item.name}` : item.id,
      contextLength: typeof item.context_length === "number" ? item.context_length : undefined,
      isFree: true,
    });
  }

  discovered.sort((a, b) => a.id.localeCompare(b.id, "en"));
  return [...merged, ...discovered];
}

export async function fetchFreeOpenRouterModels(
  signal?: AbortSignal
): Promise<OpenRouterModelOption[]> {
  const response = await fetch(OPENROUTER_MODELS_ENDPOINT, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Model listesi alınamadı (HTTP ${response.status}).`);
  }

  const json = (await response.json()) as { data?: unknown };
  return extractFreeModelsFromCatalog(json?.data);
}

export function buildOfficialDraftPrompt(
  doc: EvrakDocument,
  scope: AiGenerationScope,
  extraNote: string
): string {
  const def = TEMPLATE_DEFINITIONS[doc.templateId];
  const scopeInstructions: Record<AiGenerationScope, string> = {
    agenda:
      'Sadece "agenda" dizisini (6-7 resmi Türkçe gündem maddesi) üret.',
    decisions:
      'Sadece "decisions" dizisini (6-7 somut, resmi Türkçe karar cümlesi; "-masına karar verildi" / "kararlaştırıldı" üslubunda) üret.',
    rubric:
      'Sadece "rubricCriteria" dizisini üret (toplam puanı 100 olacak şekilde 4 veya 5 ölçüt; her ölçütte "title", "maxScore", "level1", "level2", "level3", "level4" alanları olsun).',
    all:
      doc.templateId === "rubrik"
        ? '"summaryNote", "agenda" (4 kazanım), "decisions" (3 uygulama notu) ve "rubricCriteria" (toplam 100 puanlık 4-5 ölçüt) alanlarının tamamını üret.'
        : '"summaryNote" (2 cümlelik resmi açılış/amaç paragrafı), "agenda" (6-7 gündem maddesi) ve "decisions" (6-7 resmi karar maddesi) alanlarının tamamını üret.',
  };

  return [
    "Türkiye Millî Eğitim Bakanlığı (MEB) resmi okul yazışma diline ve Türkiye Yüzyılı Maarif Modeli terminolojisine uygun, açık, sade ve somut Türkçe içerik üret.",
    `Belge türü: ${def.officialTitle}`,
    `Okul: ${doc.schoolName.trim() || "Belirtilmedi"}`,
    `Eğitim-Öğretim Yılı: ${doc.academicYear || "2026-2027"} | Dönem: ${doc.term}`,
    `${def.subjectLabel}: ${doc.subject.trim() || "Genel ders / okul çalışması"}`,
    `${def.gradeLabel}: ${doc.gradeClass.trim() || "Belirtilmedi"}`,
    extraNote.trim() ? `Öğretmenin ek notu / odak konusu: ${extraNote.trim()}` : "",
    "",
    `Görev: ${scopeInstructions[scope]}`,
    "Çıktıyı yalnızca geçerli JSON nesnesi olarak ver, ek açıklama veya markdown ekleme:",
    doc.templateId === "rubrik" || scope === "rubric"
      ? '{"summaryNote":"...","agenda":["..."],"decisions":["..."],"rubricCriteria":[{"title":"...","maxScore":25,"level1":"Yetersiz açıklaması","level2":"Geliştirilebilir açıklaması","level3":"İyi açıklaması","level4":"Çok iyi açıklaması"}]}'
      : '{"summaryNote":"...","agenda":["1. madde..."],"decisions":["1. karar..."]}',
  ]
    .filter(Boolean)
    .join("\n");
}

function cleanLineItem(text: string): string {
  return text
    .replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "")
    .trim();
}

export function parseAiDraftResponse(
  rawText: string,
  templateId: TemplateId,
  scope: AiGenerationScope
): AiGeneratedResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error("Model boş yanıt döndürdü.");
  }

  const fenceMatch = /```(?:json)?\s*([\s\S]*?)```/i.exec(trimmed);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;
  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");

  if (firstBrace !== -1 && lastBrace > firstBrace) {
    try {
      const parsed = JSON.parse(candidate.slice(firstBrace, lastBrace + 1)) as Record<
        string,
        unknown
      >;
      const result: AiGeneratedResult = {};

      if (typeof parsed.summaryNote === "string" && parsed.summaryNote.trim()) {
        result.summaryNote = parsed.summaryNote.trim();
      }
      if (Array.isArray(parsed.agenda)) {
        const items = parsed.agenda
          .filter((x): x is string => typeof x === "string")
          .map(cleanLineItem)
          .filter(Boolean);
        if (items.length > 0) result.agenda = items;
      }
      if (Array.isArray(parsed.decisions)) {
        const items = parsed.decisions
          .filter((x): x is string => typeof x === "string")
          .map(cleanLineItem)
          .filter(Boolean);
        if (items.length > 0) result.decisions = items;
      }
      if (Array.isArray(parsed.rubricCriteria)) {
        const rows: Omit<RubricCriterion, "id">[] = [];
        for (const item of parsed.rubricCriteria) {
          if (!item || typeof item !== "object") continue;
          const r = item as Record<string, unknown>;
          const title = typeof r.title === "string" ? r.title.trim() : "";
          if (!title) continue;
          const rawScore = Number(r.maxScore);
          rows.push({
            title,
            maxScore: Number.isFinite(rawScore) && rawScore > 0 ? Math.min(100, Math.round(rawScore)) : 20,
            level1: typeof r.level1 === "string" ? r.level1.trim() : "Yetersiz düzey.",
            level2: typeof r.level2 === "string" ? r.level2.trim() : "Geliştirilebilir düzey.",
            level3: typeof r.level3 === "string" ? r.level3.trim() : "İyi düzey.",
            level4: typeof r.level4 === "string" ? r.level4.trim() : "Çok iyi düzey.",
          });
        }
        if (rows.length > 0) result.rubricCriteria = rows;
      }

      if (
        result.summaryNote ||
        result.agenda?.length ||
        result.decisions?.length ||
        result.rubricCriteria?.length
      ) {
        return result;
      }
    } catch {
      // Fall back to line-based parsing below
    }
  }

  // Fallback for plain numbered/bulleted Turkish text pasted by keyless users
  const lines = trimmed
    .split(/\r?\n/)
    .map(cleanLineItem)
    .filter((line) => line.length > 3);

  if (lines.length === 0) {
    throw new Error("Yanıttan uygulanabilir madde ayrıştırılamadı.");
  }

  if (scope === "agenda") {
    return { agenda: lines };
  }
  if (scope === "decisions") {
    return { decisions: lines };
  }
  if (scope === "rubric" || templateId === "rubrik") {
    const scoreEach = Math.max(5, Math.floor(100 / Math.min(lines.length, 5)));
    return {
      rubricCriteria: lines.slice(0, 5).map((line) => ({
        title: line,
        maxScore: scoreEach,
        level1: "Temel ölçüt karşılanmamış.",
        level2: "Kısmen karşılanmış, eksikler var.",
        level3: "Beklenen düzeyde doğru uygulanmış.",
        level4: "Eksiksiz, özgün ve örnek nitelikte uygulanmış.",
      })),
    };
  }

  return { decisions: lines };
}

export async function requestOpenRouterDraft(params: {
  apiKey: string;
  model: string;
  doc: EvrakDocument;
  scope: AiGenerationScope;
  extraNote: string;
  signal?: AbortSignal;
}): Promise<{ rawText: string; parsed: AiGeneratedResult }> {
  const apiKey = params.apiKey.trim();
  if (!apiKey) {
    throw new Error(
      "OpenRouter API anahtarı girilmemiş. Anahtarsız devam etmek için 'İstemi Kopyala' düğmesini kullanabilirsiniz."
    );
  }

  const model = params.model.trim() || DEFAULT_OPENROUTER_MODEL;
  const prompt = buildOfficialDraftPrompt(params.doc, params.scope, params.extraNote);

  const response = await fetch(OPENROUTER_CHAT_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      "HTTP-Referer": "https://evrak.bozkiredu.org",
      "X-Title": "BozkirEdu Evrak",
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      messages: [
        {
          role: "system",
          content:
            "Sen Türkiye MEB okulları için resmi Türkçe zümre tutanağı, veli toplantısı tutanağı, performans rubriği ve kulüp planı hazırlayan yardımcı asistansın. Yalnızca istenen geçerli JSON çıktısını döndür.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    }),
    signal: params.signal,
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("API anahtarı geçersiz veya süresi dolmuş (401). OpenRouter anahtarınızı kontrol edin.");
    }
    if (response.status === 402) {
      throw new Error("Seçilen model kredi gerektiriyor (402). Ücretsiz (:free) bir model veya openrouter/free seçin.");
    }
    if (response.status === 429) {
      throw new Error("Ücretsiz model hız sınırına ulaşıldı (429). Biraz bekleyin veya farklı bir ücretsiz model seçin.");
    }
    throw new Error(`OpenRouter isteği başarısız oldu (HTTP ${response.status}).`);
  }

  const json = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
    error?: { message?: string };
  };

  if (json.error?.message) {
    throw new Error(`OpenRouter hatası: ${json.error.message}`);
  }

  const rawText = json.choices?.[0]?.message?.content ?? "";
  const parsed = parseAiDraftResponse(rawText, params.doc.templateId, params.scope);
  return { rawText, parsed };
}
