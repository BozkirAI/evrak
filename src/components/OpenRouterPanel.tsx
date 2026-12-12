import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import { copyTextToClipboard } from "../lib/export";
import {
  DEFAULT_OPENROUTER_MODEL,
  PRESET_OPENROUTER_MODELS,
  buildOfficialDraftPrompt,
  fetchFreeOpenRouterModels,
  loadSavedOpenRouterKey,
  loadSavedOpenRouterModel,
  parseAiDraftResponse,
  requestOpenRouterDraft,
  saveOpenRouterKey,
  saveOpenRouterModel,
} from "../lib/openrouter";
import type {
  AiGeneratedResult,
  AiGenerationScope,
  EvrakDocument,
  OpenRouterModelOption,
} from "../types/document";
import {
  IconCheck,
  IconCopy,
  IconKey,
  IconRefresh,
  IconSparkles,
  IconTrash,
  IconX,
} from "./Icons";

interface OpenRouterPanelProps {
  open: boolean;
  doc: EvrakDocument;
  onClose: () => void;
  onApplyResult: (result: AiGeneratedResult, mode: "replace" | "append") => void;
  onAnnounce: (msg: string) => void;
}

const SCOPE_OPTIONS: { id: AiGenerationScope; label: string }[] = [
  { id: "all", label: "Tam Taslak" },
  { id: "agenda", label: "Gündem" },
  { id: "decisions", label: "Kararlar" },
  { id: "rubric", label: "Rubrik Ölçütü" },
];

export function OpenRouterPanel({
  open,
  doc,
  onClose,
  onApplyResult,
  onAnnounce,
}: OpenRouterPanelProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [apiKey, setApiKey] = useState(() => loadSavedOpenRouterKey());
  const [showKey, setShowKey] = useState(false);
  const [models, setModels] = useState<OpenRouterModelOption[]>(PRESET_OPENROUTER_MODELS);
  const [selectedModel, setSelectedModel] = useState(() => loadSavedOpenRouterModel());
  const [customModel, setCustomModel] = useState(() => {
    const saved = loadSavedOpenRouterModel();
    return PRESET_OPENROUTER_MODELS.some((m) => m.id === saved) ? "" : saved;
  });
  const [scope, setScope] = useState<AiGenerationScope>(
    doc.templateId === "rubrik" ? "rubric" : "all"
  );
  const [extraNote, setExtraNote] = useState("");
  const [refreshingModels, setRefreshingModels] = useState(false);
  const [modelNotice, setModelNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [generated, setGenerated] = useState<AiGeneratedResult | null>(null);
  const [manualPasteOpen, setManualPasteOpen] = useState(false);
  const [manualPasteText, setManualPasteText] = useState("");

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const effectiveModel = customModel.trim() || selectedModel || DEFAULT_OPENROUTER_MODEL;

  const readyPrompt = useMemo(
    () => buildOfficialDraftPrompt(doc, scope, extraNote),
    [doc, scope, extraNote]
  );

  if (!open) return null;

  const handleSaveKey = (nextVal: string) => {
    setApiKey(nextVal);
    saveOpenRouterKey(nextVal);
  };

  const handleSelectModel = (modelId: string) => {
    setSelectedModel(modelId);
    setCustomModel("");
    saveOpenRouterModel(modelId);
  };

  const handleCustomModelChange = (val: string) => {
    setCustomModel(val);
    if (val.trim()) {
      saveOpenRouterModel(val.trim());
    } else {
      saveOpenRouterModel(selectedModel);
    }
  };

  const handleRefreshModels = async () => {
    setRefreshingModels(true);
    setModelNotice(null);
    setErrorMsg(null);
    try {
      const nextList = await fetchFreeOpenRouterModels();
      setModels(nextList);
      const count = nextList.length;
      setModelNotice(`${count} ücretsiz model openrouter.ai/api/v1/models üzerinden güncellendi.`);
      onAnnounce(`OpenRouter model listesi güncellendi: ${count} ücretsiz model.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Model listesi yenilenemedi. İnternet bağlantınızı kontrol edin."
      );
    } finally {
      setRefreshingModels(false);
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    setErrorMsg(null);
    setGenerated(null);
    try {
      const { parsed } = await requestOpenRouterDraft({
        apiKey,
        model: effectiveModel,
        doc,
        scope,
        extraNote,
      });
      setGenerated(parsed);
      onAnnounce("Resmi taslak önerisi üretildi. İnceleyip belgeye uygulayabilirsiniz.");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Taslak üretilirken beklenmeyen bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyPrompt = async () => {
    const ok = await copyTextToClipboard(readyPrompt);
    if (ok) {
      setCopiedPrompt(true);
      onAnnounce("Anahtarsız resmi istem panoya kopyalandı.");
      window.setTimeout(() => setCopiedPrompt(false), 1800);
    }
  };

  const handleParseManualPaste = () => {
    setErrorMsg(null);
    try {
      const parsed = parseAiDraftResponse(manualPasteText, doc.templateId, scope);
      setGenerated(parsed);
      setManualPasteOpen(false);
      onAnnounce("Yapıştırılan yanıt ayrıştırıldı. Belgeye uygulayabilirsiniz.");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Yapıştırılan metin ayrıştırılamadı.");
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="openrouter-dialog-title"
        className="flex h-full w-full max-w-lg flex-col border-l shadow-2xl"
        style={{
          backgroundColor: "var(--surface-page)",
          borderColor: "var(--border-hairline)",
          color: "var(--ink-primary)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between gap-3 border-b px-5 py-4"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-[8px]"
              style={{
                backgroundColor: "var(--inv-bg)",
                color: "var(--inv-ink)",
              }}
            >
              <IconSparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 id="openrouter-dialog-title" className="text-sm font-bold">
                Ücretsiz OpenRouter BYOK Taslak Asistanı
              </h2>
              <p className="font-mono-code text-[11px]" style={{ color: "var(--ink-muted)" }}>
                İsteğe bağlı · Anahtar sadece tarayıcıda saklanır
              </p>
            </div>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="pressable btn-subtle inline-flex h-8 w-8 items-center justify-center"
            aria-label="Taslak asistanını kapat"
          >
            <IconX className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {/* Scope & Extra Context */}
          <div className="space-y-3">
            <div>
              <span className="field-label">Üretilecek Resmi Bölüm</span>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {SCOPE_OPTIONS.map((opt) => {
                  const active = scope === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setScope(opt.id)}
                      className="pressable rounded-[8px] border px-2.5 py-2 text-xs font-semibold"
                      style={{
                        backgroundColor: active ? "var(--inv-bg)" : "var(--surface-subtle)",
                        color: active ? "var(--inv-ink)" : "var(--ink-primary)",
                        borderColor: active ? "var(--inv-bg)" : "var(--border-hairline)",
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="ai-extra-note" className="field-label">
                Ek Ders / Konu Odağı (İsteğe bağlı)
              </label>
              <textarea
                id="ai-extra-note"
                rows={2}
                className="field-input resize-y"
                value={extraNote}
                onInput={(e) => setExtraNote((e.target as HTMLTextAreaElement).value)}
                placeholder="Örn. 10. sınıf Python proje teslimi, Maarif Modeli ölçme ilkeleri veya laboratuvar güvenliği..."
              />
            </div>
          </div>

          {/* OpenRouter BYOK Model & Key Card */}
          <div
            className="space-y-3 rounded-[12px] border p-3.5"
            style={{
              borderColor: "var(--border-hairline)",
              backgroundColor: "var(--surface-subtle)",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="or-model-select" className="field-label !mb-0">
                OpenRouter Ücretsiz Modeli
              </label>
              <button
                type="button"
                onClick={handleRefreshModels}
                disabled={refreshingModels}
                className="pressable btn-outline inline-flex h-7 items-center gap-1 px-2 text-[11px] font-semibold"
              >
                <IconRefresh className="h-3.5 w-3.5" />
                <span>{refreshingModels ? "Yenileniyor..." : "Modelleri Yenile"}</span>
              </button>
            </div>

            <select
              id="or-model-select"
              className="field-input font-mono-code text-xs"
              style={{ backgroundColor: "var(--surface-page)" }}
              value={selectedModel}
              onChange={(e) => handleSelectModel((e.target as HTMLSelectElement).value)}
            >
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.id} — {m.label}
                </option>
              ))}
            </select>

            {modelNotice && (
              <p className="text-[11px]" style={{ color: "var(--ink-secondary)" }} role="status">
                {modelNotice}
              </p>
            )}

            <div>
              <label htmlFor="or-custom-model" className="field-label">
                Özel Model Kimliği (Doluysa üstteki seçimi geçersiz kılar)
              </label>
              <input
                id="or-custom-model"
                type="text"
                className="field-input font-mono-code text-xs"
                style={{ backgroundColor: "var(--surface-page)" }}
                value={customModel}
                onInput={(e) => handleCustomModelChange((e.target as HTMLInputElement).value)}
                placeholder="Örn. openrouter/free veya herhangi bir OpenRouter model kimliği"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <label htmlFor="or-api-key" className="field-label !mb-0 inline-flex items-center gap-1">
                  <IconKey className="h-3.5 w-3.5" />
                  <span>OpenRouter API Anahtarı (BYOK)</span>
                </label>
                {apiKey && (
                  <button
                    type="button"
                    onClick={() => handleSaveKey("")}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold underline"
                    style={{ color: "var(--danger-ink)" }}
                  >
                    <IconTrash className="h-3 w-3" />
                    <span>Anahtarı Sil</span>
                  </button>
                )}
              </div>
              <div className="flex gap-1.5">
                <input
                  id="or-api-key"
                  type={showKey ? "text" : "password"}
                  autoComplete="off"
                  spellcheck={false}
                  className="field-input font-mono-code text-xs"
                  style={{ backgroundColor: "var(--surface-page)" }}
                  value={apiKey}
                  onInput={(e) => handleSaveKey((e.target as HTMLInputElement).value)}
                  placeholder="sk-or-v1-..."
                />
                <button
                  type="button"
                  onClick={() => setShowKey((v) => !v)}
                  className="btn-outline shrink-0 px-2.5 text-xs font-semibold"
                >
                  {showKey ? "Gizle" : "Göster"}
                </button>
              </div>
              <p className="mt-1.5 text-[11px]" style={{ color: "var(--ink-muted)" }}>
                Anahtarınız yalnızca bu tarayıcıdaki <code className="font-mono-code">localStorage</code> içinde tutulur ve yalnızca üretim başlattığınızda doğrudan <code className="font-mono-code">openrouter.ai</code> adresine iletilir.
              </p>
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading || !apiKey.trim()}
              className="pressable btn-ink flex h-10 w-full items-center justify-center gap-2 text-xs font-bold"
            >
              <IconSparkles className="h-4 w-4" />
              <span>
                {loading
                  ? `Üretiliyor (${effectiveModel})...`
                  : `OpenRouter ile Resmi Taslak Üret (${effectiveModel})`}
              </span>
            </button>
          </div>

          {/* Error Alert */}
          {errorMsg && (
            <div
              role="alert"
              className="rounded-[10px] border p-3 text-xs leading-relaxed"
              style={{
                borderColor: "var(--danger-border)",
                backgroundColor: "var(--danger-bg)",
                color: "var(--danger-ink)",
              }}
            >
              {errorMsg}
            </div>
          )}

          {/* Generated Result Apply Box */}
          {generated && (
            <div
              className="space-y-3 rounded-[12px] border-2 p-3.5"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: "var(--surface-page)",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold">Üretilen Resmi Taslak Önizlemesi</span>
                <span className="font-mono-code text-[10px]" style={{ color: "var(--ink-muted)" }}>
                  Hazır
                </span>
              </div>
              <div className="space-y-2 text-xs" style={{ color: "var(--ink-secondary)" }}>
                {generated.summaryNote && (
                  <p className="m-0">
                    <strong style={{ color: "var(--ink-primary)" }}>Özet: </strong>
                    {generated.summaryNote}
                  </p>
                )}
                {generated.agenda && generated.agenda.length > 0 && (
                  <div>
                    <strong style={{ color: "var(--ink-primary)" }}>
                      Gündem ({generated.agenda.length} madde):
                    </strong>
                    <ol className="mt-1 list-decimal space-y-0.5 pl-4">
                      {generated.agenda.slice(0, 4).map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ol>
                  </div>
                )}
                {generated.decisions && generated.decisions.length > 0 && (
                  <div>
                    <strong style={{ color: "var(--ink-primary)" }}>
                      Kararlar ({generated.decisions.length} madde):
                    </strong>
                    <ol className="mt-1 list-decimal space-y-0.5 pl-4">
                      {generated.decisions.slice(0, 4).map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ol>
                  </div>
                )}
                {generated.rubricCriteria && generated.rubricCriteria.length > 0 && (
                  <div>
                    <strong style={{ color: "var(--ink-primary)" }}>
                      Rubrik Ölçütleri ({generated.rubricCriteria.length} ölçüt):
                    </strong>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4">
                      {generated.rubricCriteria.map((c, i) => (
                        <li key={i}>
                          {c.title} ({c.maxScore} p)
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onApplyResult(generated, "replace");
                    setGenerated(null);
                    onClose();
                  }}
                  className="pressable btn-ink h-9 flex-1 px-3 text-xs font-bold"
                >
                  Belgeye Uygula (Değiştir)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onApplyResult(generated, "append");
                    setGenerated(null);
                    onClose();
                  }}
                  className="pressable btn-outline h-9 px-3 text-xs font-semibold"
                >
                  Mevcutlara Ekle
                </button>
              </div>
            </div>
          )}

          {/* Keyless Fallback Prompt Box */}
          <div
            className="space-y-2.5 rounded-[12px] border p-3.5"
            style={{
              borderColor: "var(--border-hairline)",
              backgroundColor: "var(--surface-page)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold">Anahtarsız Kullanım (Tek Tıkla İstem)</h3>
                <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                  API anahtarınız yoksa hazır resmi istemi kopyalayıp dilediğiniz sohbet aracında kullanın.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyPrompt}
                className="pressable btn-outline inline-flex h-8 items-center gap-1.5 px-3 text-xs font-bold"
              >
                {copiedPrompt ? (
                  <>
                    <IconCheck className="h-3.5 w-3.5" />
                    <span>Kopyalandı</span>
                  </>
                ) : (
                  <>
                    <IconCopy className="h-3.5 w-3.5" />
                    <span>İstemi Kopyala</span>
                  </>
                )}
              </button>
            </div>

            <pre
              className="font-mono-code max-h-40 overflow-auto rounded-[8px] border p-2.5 text-[11px] leading-relaxed whitespace-pre-wrap"
              style={{
                borderColor: "var(--border-hairline)",
                backgroundColor: "var(--surface-subtle)",
                color: "var(--ink-secondary)",
              }}
            >
              {readyPrompt}
            </pre>

            <button
              type="button"
              onClick={() => setManualPasteOpen((v) => !v)}
              className="text-xs font-semibold underline"
              style={{ color: "var(--ink-primary)" }}
            >
              {manualPasteOpen
                ? "Yanıt yapıştırma alanını gizle"
                : "Kopyaladığınız yanıtı buraya yapıştırıp belgeye aktarın"}
            </button>

            {manualPasteOpen && (
              <div className="space-y-2 pt-1">
                <label htmlFor="manual-ai-paste" className="sr-only">
                  Dış yapay zekâ yanıtını yapıştırın
                </label>
                <textarea
                  id="manual-ai-paste"
                  rows={4}
                  className="field-input font-mono-code text-xs"
                  value={manualPasteText}
                  onInput={(e) => setManualPasteText((e.target as HTMLTextAreaElement).value)}
                  placeholder="JSON çıktısını veya numaralı Türkçe maddeleri buraya yapıştırın..."
                />
                <button
                  type="button"
                  onClick={handleParseManualPaste}
                  disabled={!manualPasteText.trim()}
                  className="pressable btn-ink h-8 px-3 text-xs font-bold"
                >
                  Yanıtı Ayrıştır ve Önizle
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
