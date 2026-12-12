import { useEffect, useRef, useState } from "preact/hooks";
import { getStorageLabel } from "../lib/storage";
import { TEMPLATE_DEFINITIONS, formatTurkishDate } from "../lib/templates";
import type { EvrakDocument } from "../types/document";
import {
  IconCopy,
  IconDownload,
  IconFileText,
  IconFolder,
  IconTrash,
  IconUpload,
  IconX,
} from "./Icons";

interface DraftsDrawerProps {
  open: boolean;
  drafts: EvrakDocument[];
  activeId: string;
  onClose: () => void;
  onLoadDraft: (doc: EvrakDocument) => void;
  onDuplicateDraft: (doc: EvrakDocument) => void;
  onDeleteDraft: (id: string) => void;
  onExportAllJson: () => void;
  onImportJsonFile: (file: File) => void;
}

export function DraftsDrawer({
  open,
  drafts,
  activeId,
  onClose,
  onLoadDraft,
  onDuplicateDraft,
  onDeleteDraft,
  onExportAllJson,
  onImportJsonFile,
}: DraftsDrawerProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const normalizedQuery = query.trim().toLocaleLowerCase("tr-TR");
  const filtered = drafts.filter((item) => {
    if (!normalizedQuery) return true;
    const hay = `${item.title} ${item.schoolName} ${item.subject} ${item.academicYear}`.toLocaleLowerCase("tr-TR");
    return hay.includes(normalizedQuery);
  });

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
        aria-labelledby="drafts-dialog-title"
        className="flex h-full w-full max-w-md flex-col border-l shadow-2xl"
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
              <IconFolder className="h-4 w-4" />
            </div>
            <div>
              <h2 id="drafts-dialog-title" className="text-sm font-bold">
                Kayıtlı Taslaklar ({drafts.length})
              </h2>
              <p className="font-mono-code text-[11px]" style={{ color: "var(--ink-muted)" }}>
                {getStorageLabel()} · Yalnızca cihazınızda
              </p>
            </div>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="pressable btn-subtle inline-flex h-8 w-8 items-center justify-center"
            aria-label="Taslaklar çekmecesini kapat"
          >
            <IconX className="h-4 w-4" />
          </button>
        </div>

        {/* Search & Backup Bar */}
        <div
          className="space-y-2.5 border-b px-5 py-3"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <label htmlFor="draft-search-input" className="sr-only">
            Taslaklarda ara
          </label>
          <input
            id="draft-search-input"
            type="search"
            className="field-input"
            value={query}
            onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
            placeholder="Başlık, okul veya ders adına göre ara..."
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onExportAllJson}
              className="pressable btn-subtle inline-flex h-8 flex-1 items-center justify-center gap-1.5 text-xs font-semibold"
            >
              <IconDownload className="h-3.5 w-3.5" />
              <span>Tümünü JSON Yedekle</span>
            </button>
            <input
              ref={importRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = (e.target as HTMLInputElement).files?.[0];
                if (file) {
                  onImportJsonFile(file);
                  (e.target as HTMLInputElement).value = "";
                }
              }}
            />
            <button
              type="button"
              onClick={() => importRef.current?.click()}
              className="pressable btn-subtle inline-flex h-8 items-center justify-center gap-1.5 px-3 text-xs font-semibold"
            >
              <IconUpload className="h-3.5 w-3.5" />
              <span>İçe Aktar</span>
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 space-y-2.5 overflow-y-auto px-5 py-4">
          {filtered.length === 0 ? (
            <div
              className="rounded-[12px] border p-6 text-center"
              style={{
                borderColor: "var(--border-hairline)",
                backgroundColor: "var(--surface-subtle)",
              }}
            >
              <IconFileText className="mx-auto h-7 w-7 opacity-60" />
              <p className="mt-2 text-xs font-semibold">
                {drafts.length === 0
                  ? "Henüz kaydedilmiş taslak yok"
                  : "Aramanızla eşleşen taslak bulunamadı"}
              </p>
              <p className="mt-1 text-[11px]" style={{ color: "var(--ink-muted)" }}>
                Düzenleyicideki "Taslağı Kaydet" düğmesiyle belgelerinizi cihaz içi IndexedDB deposunda saklayabilirsiniz.
              </p>
            </div>
          ) : (
            filtered.map((item) => {
              const def = TEMPLATE_DEFINITIONS[item.templateId];
              const isActive = item.id === activeId;
              const confirming = pendingDeleteId === item.id;
              return (
                <div
                  key={item.id}
                  className="rounded-[12px] border p-3.5"
                  style={{
                    borderColor: isActive
                      ? "var(--border-strong)"
                      : "var(--border-hairline)",
                    backgroundColor: isActive
                      ? "var(--surface-subtle)"
                      : "var(--surface-page)",
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className="font-mono-code rounded px-1.5 py-0.5 text-[10px] font-bold"
                          style={{
                            backgroundColor: "var(--inv-bg)",
                            color: "var(--inv-ink)",
                          }}
                        >
                          {def.shortTitle}
                        </span>
                        <span
                          className="font-mono-code text-[10px]"
                          style={{ color: "var(--ink-muted)" }}
                        >
                          {item.academicYear} · {formatTurkishDate(item.date)}
                        </span>
                      </div>
                      <h3 className="mt-1.5 truncate text-sm font-bold">
                        {item.title || def.shortTitle}
                      </h3>
                      {item.schoolName && (
                        <p
                          className="truncate text-xs"
                          style={{ color: "var(--ink-secondary)" }}
                        >
                          {item.schoolName}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onLoadDraft(item);
                        onClose();
                      }}
                      className="pressable btn-ink h-7 px-3 text-xs font-bold"
                    >
                      Aç
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateDraft(item)}
                      className="pressable btn-subtle inline-flex h-7 items-center gap-1 px-2.5 text-xs font-semibold"
                    >
                      <IconCopy className="h-3.5 w-3.5" />
                      <span>Çoğalt</span>
                    </button>
                    {!confirming ? (
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(item.id)}
                        className="pressable btn-subtle ml-auto inline-flex h-7 items-center gap-1 px-2.5 text-xs font-semibold"
                        aria-label={`${item.title} taslağını sil`}
                      >
                        <IconTrash className="h-3.5 w-3.5" />
                        <span>Sil</span>
                      </button>
                    ) : (
                      <div className="ml-auto inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteDraft(item.id);
                            setPendingDeleteId(null);
                          }}
                          className="pressable btn-danger h-7 px-2.5 text-xs font-bold"
                        >
                          Silmeyi Onayla
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(null)}
                          className="pressable btn-subtle h-7 px-2 text-xs font-semibold"
                        >
                          İptal
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
