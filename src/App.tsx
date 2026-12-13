import { useCallback, useEffect, useState } from "preact/hooks";
import { A4Preview } from "./components/A4Preview";
import { DocumentEditor } from "./components/DocumentEditor";
import { DraftsDrawer } from "./components/DraftsDrawer";
import { OpenRouterPanel } from "./components/OpenRouterPanel";
import { TemplateSwitcher } from "./components/TemplateSwitcher";
import { TopBar } from "./components/TopBar";
import {
  buildBackupJson,
  copyTextToClipboard,
  documentToMarkdown,
  documentToPlainText,
  makeSafeFilename,
  parseBackupOrDocumentJson,
  triggerFileDownload,
} from "./lib/export";
import type { BeforeInstallPromptEvent } from "./lib/pwa";
import {
  deleteDraftFromStore,
  getStorageLabel,
  listSavedDrafts,
  loadActiveDocument,
  loadSchoolProfile,
  mergeDraftsIntoStore,
  saveActiveDocument,
  saveDraftToStore,
  saveSchoolProfile,
} from "./lib/storage";
import {
  TEMPLATE_DEFINITIONS,
  createEmptyDocument,
  createSampleDocument,
  createUid,
  switchTemplatePreservingMeta,
} from "./lib/templates";
import { useTheme } from "./lib/theme";
import type {
  AiGeneratedResult,
  EvrakDocument,
  PaperFont,
  SchoolProfile,
  TemplateId,
} from "./types/document";

export function App() {
  const { themePreset, resolvedTheme, setThemePreset, toggleTheme } = useTheme();
  const [doc, setDoc] = useState<EvrakDocument>(() => loadActiveDocument());
  const [schoolProfile, setSchoolProfile] = useState<SchoolProfile | null>(() =>
    loadSchoolProfile()
  );
  const [drafts, setDrafts] = useState<EvrakDocument[]>([]);
  const [draftsOpen, setDraftsOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [mobileView, setMobileView] = useState<"editor" | "preview">("editor");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine
  );
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(
    null
  );

  const announce = useCallback((msg: string) => {
    setStatusMessage(msg);
  }, []);

  useEffect(() => {
    const boot = document.getElementById("boot-screen");
    if (!boot) return;
    boot.setAttribute("data-ready", "true");
    const timer = window.setTimeout(() => {
      boot.remove();
    }, 220);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!statusMessage) return;
    const timer = window.setTimeout(() => setStatusMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  useEffect(() => {
    saveActiveDocument(doc);
  }, [doc]);

  useEffect(() => {
    listSavedDrafts()
      .then((list) => setDrafts(list))
      .catch(() => {
        // ignore
      });
  }, []);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, []);

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const handleSelectTemplate = (templateId: TemplateId) => {
    setDoc((prev) => switchTemplatePreservingMeta(prev, templateId));
    announce(`${TEMPLATE_DEFINITIONS[templateId].shortTitle} şablonuna geçildi.`);
  };

  const handleFillSample = () => {
    const sample = createSampleDocument(doc.templateId);
    setDoc({ ...sample, id: doc.id, paperFont: doc.paperFont });
    announce(`${TEMPLATE_DEFINITIONS[doc.templateId].shortTitle} örnek verilerle dolduruldu.`);
  };

  const handleResetEmpty = () => {
    const empty = createEmptyDocument(doc.templateId);
    setDoc({
      ...empty,
      id: createUid("doc"),
      paperFont: doc.paperFont,
      ...(schoolProfile
        ? {
            authorityHeader: schoolProfile.authorityHeader,
            schoolName: schoolProfile.schoolName,
            principalName: schoolProfile.principalName,
            principalTitle: schoolProfile.principalTitle,
          }
        : {}),
    });
    announce("Yeni boş şablon açıldı.");
  };

  const handleSaveSchoolProfile = () => {
    const nextProfile: SchoolProfile = {
      authorityHeader: doc.authorityHeader,
      schoolName: doc.schoolName,
      principalName: doc.principalName,
      principalTitle: doc.principalTitle,
    };
    saveSchoolProfile(nextProfile);
    setSchoolProfile(nextProfile);
    announce("Okul profili (antet, okul adı, müdür bilgisi) tarayıcıya kaydedildi.");
  };

  const handleApplySchoolProfile = () => {
    if (!schoolProfile) return;
    setDoc((prev) => ({
      ...prev,
      authorityHeader: schoolProfile.authorityHeader,
      schoolName: schoolProfile.schoolName,
      principalName: schoolProfile.principalName,
      principalTitle: schoolProfile.principalTitle,
      updatedAt: new Date().toISOString(),
    }));
    announce("Kayıtlı okul profili belgeye uygulandı.");
  };

  const handleSaveDraft = async () => {
    const nextList = await saveDraftToStore(doc);
    setDrafts(nextList);
    announce(
      `"${doc.title || TEMPLATE_DEFINITIONS[doc.templateId].shortTitle}" taslağı cihazınıza kaydedildi.`
    );
  };

  const handleLoadDraft = (target: EvrakDocument) => {
    setDoc(target);
    announce(`"${target.title}" taslağı yüklendi.`);
  };

  const handleDuplicateDraft = async (source: EvrakDocument) => {
    const copy: EvrakDocument = {
      ...source,
      id: createUid("doc"),
      title: `${source.title} (Kopya)`,
      updatedAt: new Date().toISOString(),
    };
    const nextList = await saveDraftToStore(copy);
    setDrafts(nextList);
    setDoc(copy);
    announce("Taslak çoğaltıldı ve düzenleyiciye açıldı.");
  };

  const handleDeleteDraft = async (id: string) => {
    const nextList = await deleteDraftFromStore(id);
    setDrafts(nextList);
    announce("Taslak cihaz deposundan silindi.");
  };

  const handlePrint = () => {
    window.print();
  };

  const handleChangePaperFont = (paperFont: PaperFont) => {
    setDoc((prev) => ({ ...prev, paperFont }));
  };

  const handleCopyMarkdown = async () => {
    const ok = await copyTextToClipboard(documentToMarkdown(doc));
    announce(ok ? "Belge Markdown olarak panoya kopyalandı." : "Panoya kopyalama başarısız oldu.");
  };

  const handleCopyPlainText = async () => {
    const ok = await copyTextToClipboard(documentToPlainText(doc));
    announce(ok ? "Belge düz metin olarak panoya kopyalandı." : "Panoya kopyalama başarısız oldu.");
  };

  const handleDownloadMarkdown = () => {
    triggerFileDownload(
      makeSafeFilename(doc, "md"),
      documentToMarkdown(doc),
      "text/markdown;charset=utf-8"
    );
    announce("Markdown (.md) dosyası indirildi.");
  };

  const handleDownloadPlainText = () => {
    triggerFileDownload(
      makeSafeFilename(doc, "txt"),
      documentToPlainText(doc),
      "text/plain;charset=utf-8"
    );
    announce("Düz metin (.txt) dosyası indirildi.");
  };

  const handleDownloadJson = () => {
    triggerFileDownload(
      makeSafeFilename(doc, "json"),
      buildBackupJson(doc, drafts),
      "application/json;charset=utf-8"
    );
    announce("JSON yedek dosyası indirildi.");
  };

  const handleImportJsonFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = parseBackupOrDocumentJson(text);
      setDoc(parsed.activeDocument);
      const merged = await mergeDraftsIntoStore(
        parsed.drafts.length > 0 ? parsed.drafts : [parsed.activeDocument]
      );
      setDrafts(merged);
      announce(`JSON yedeği aktarıldı (${merged.length} taslak cihazda).`);
    } catch (err) {
      announce(err instanceof Error ? err.message : "JSON dosyası okunamadı.");
    }
  };

  const handleApplyAiResult = (
    result: AiGeneratedResult,
    mode: "replace" | "append"
  ) => {
    setDoc((prev) => {
      const next: EvrakDocument = {
        ...prev,
        updatedAt: new Date().toISOString(),
      };
      if (result.summaryNote) {
        next.summaryNote =
          mode === "append" && prev.summaryNote.trim()
            ? `${prev.summaryNote.trim()}\n${result.summaryNote}`
            : result.summaryNote;
      }
      if (result.agenda && result.agenda.length > 0) {
        next.agenda =
          mode === "append" ? [...prev.agenda.filter(Boolean), ...result.agenda] : result.agenda;
      }
      if (result.decisions && result.decisions.length > 0) {
        next.decisions =
          mode === "append"
            ? [...prev.decisions.filter(Boolean), ...result.decisions]
            : result.decisions;
      }
      if (result.rubricCriteria && result.rubricCriteria.length > 0) {
        const stamped = result.rubricCriteria.map((row) => ({
          ...row,
          id: createUid("crit"),
        }));
        next.rubricCriteria =
          mode === "append" ? [...prev.rubricCriteria, ...stamped] : stamped;
      }
      return next;
    });
    announce("Taslak önerisi belgeye uygulandı.");
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main-studio" className="skip-link">
        İçeriğe geç
      </a>

      <TopBar
        resolvedTheme={resolvedTheme}
        themePreset={themePreset}
        draftCount={drafts.length}
        isOnline={isOnline}
        canInstallPwa={Boolean(installPrompt)}
        onToggleTheme={toggleTheme}
        onSelectThemePreset={setThemePreset}
        onOpenDrafts={() => setDraftsOpen(true)}
        onOpenAssistant={() => setAssistantOpen(true)}
        onPrint={handlePrint}
        onInstallPwa={handleInstallPwa}
      />

      <main
        id="main-studio"
        className="mx-auto w-full max-w-[1440px] flex-1 space-y-5 px-3 py-5 sm:px-6 sm:py-6"
      >
        {/* Compact Studio Hero Header */}
        <section className="no-print flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                style={{
                  borderColor: "var(--border-hairline)",
                  backgroundColor: "var(--surface-page)",
                  color: "var(--ink-secondary)",
                }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: "var(--ink-primary)" }}
                  aria-hidden="true"
                />
                Ücretsiz · Reklamsız · Çevrimdışı PWA
              </span>
              <span
                className="font-mono-code rounded-full border px-2.5 py-0.5 text-[11px]"
                style={{
                  borderColor: "var(--border-hairline)",
                  backgroundColor: "var(--surface-subtle)",
                  color: "var(--ink-muted)",
                }}
              >
                {getStorageLabel()} · sunucusuz
              </span>
            </div>
            <h1 className="text-2xl font-normal tracking-tight sm:text-3xl">
              Resmi okul tutanakları ve{" "}
              <span className="brand-emphasis">A4 rubrik stüdyosu</span>
            </h1>
            <p
              className="max-w-2xl text-sm"
              style={{ color: "var(--ink-secondary)" }}
            >
              Zümre, ŞÖK, veli toplantısı, sınav analizi, EK-5 izin belgesi, ders kesim raporu ve
              performans rubriğini tarayıcında hazırla; vektörel A4 PDF olarak yazdır.
            </p>
          </div>

          {/* Mobile Editor / A4 Switcher */}
          <div
            className="inline-flex self-start rounded-[10px] border p-1 lg:hidden"
            style={{
              borderColor: "var(--border-hairline)",
              backgroundColor: "var(--surface-subtle)",
            }}
            role="tablist"
            aria-label="Görünüm seçimi"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mobileView === "editor"}
              onClick={() => setMobileView("editor")}
              className="rounded-[7px] px-3.5 py-1.5 text-xs font-bold"
              style={{
                backgroundColor:
                  mobileView === "editor" ? "var(--inv-bg)" : "transparent",
                color:
                  mobileView === "editor" ? "var(--inv-ink)" : "var(--ink-secondary)",
              }}
            >
              Düzenle
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileView === "preview"}
              onClick={() => setMobileView("preview")}
              className="rounded-[7px] px-3.5 py-1.5 text-xs font-bold"
              style={{
                backgroundColor:
                  mobileView === "preview" ? "var(--inv-bg)" : "transparent",
                color:
                  mobileView === "preview" ? "var(--inv-ink)" : "var(--ink-secondary)",
              }}
            >
              A4 Önizleme
            </button>
          </div>
        </section>

        {/* 8 Official Templates Switcher */}
        <TemplateSwitcher
          activeTemplate={doc.templateId}
          onSelectTemplate={handleSelectTemplate}
        />

        {/* Split Studio Workspace */}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          <div
            className={`lg:col-span-5 xl:col-span-5 ${
              mobileView === "preview" ? "hidden lg:block" : "block"
            }`}
          >
            <DocumentEditor
              doc={doc}
              hasSchoolProfile={Boolean(schoolProfile)}
              onChange={setDoc}
              onFillSample={handleFillSample}
              onResetEmpty={handleResetEmpty}
              onSaveDraft={handleSaveDraft}
              onSaveSchoolProfile={handleSaveSchoolProfile}
              onApplySchoolProfile={handleApplySchoolProfile}
              onImportJsonFile={handleImportJsonFile}
              onOpenAssistant={() => setAssistantOpen(true)}
            />
          </div>

          <div
            className={`lg:sticky lg:top-20 lg:col-span-7 xl:col-span-7 ${
              mobileView === "editor" ? "hidden lg:block" : "block"
            }`}
          >
            <A4Preview
              doc={doc}
              onChangePaperFont={handleChangePaperFont}
              onPrint={handlePrint}
              onCopyMarkdown={handleCopyMarkdown}
              onCopyPlainText={handleCopyPlainText}
              onDownloadMarkdown={handleDownloadMarkdown}
              onDownloadPlainText={handleDownloadPlainText}
              onDownloadJson={handleDownloadJson}
            />
          </div>
        </div>
      </main>

      {/* Minimal BozkırEdu Footer */}
      <footer
        className="no-print mt-8 border-t"
        style={{
          borderColor: "var(--border-hairline)",
          backgroundColor: "var(--surface-page)",
        }}
      >
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-6 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 font-semibold">
              <span>
                <span className="brand-light">Bozkır</span>
                <span className="brand-emphasis">Edu</span> Evrak
              </span>
              <span style={{ color: "var(--ink-muted)" }}>·</span>
              <span style={{ color: "var(--ink-secondary)" }}>
                8 Resmi Okul Şablonu · Vektörel A4 PDF · MIT Lisansı
              </span>
            </div>
            <p className="m-0" style={{ color: "var(--ink-muted)" }}>
              Millî Eğitim Bakanlığı ile resmî bir bağı yoktur. Tüm belgeler ve isteğe bağlı API anahtarı yalnızca tarayıcınızda kalır.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3" style={{ color: "var(--ink-secondary)" }}>
            <a
              href="https://mtal.bozkiredu.org"
              target="_blank"
              rel="noreferrer"
              className="font-semibold underline underline-offset-2"
              style={{ color: "var(--ink-primary)" }}
            >
              mtal.bozkiredu.org
            </a>
            <span aria-hidden="true">·</span>
            <span>Deniz Çınar Güven (BozkırAI / BozkırEdu)</span>
          </div>
        </div>
      </footer>

      {/* Accessible Status Toast */}
      <div
        role="status"
        aria-live="polite"
        className="no-print pointer-events-none fixed right-4 bottom-4 z-40"
      >
        {statusMessage && (
          <div
            className="pointer-events-auto rounded-[10px] border px-3.5 py-2.5 text-xs font-semibold shadow-lg"
            style={{
              backgroundColor: "var(--inv-bg)",
              color: "var(--inv-ink)",
              borderColor: "var(--inv-bg)",
            }}
          >
            {statusMessage}
          </div>
        )}
      </div>

      {/* Modals / Drawers */}
      <DraftsDrawer
        open={draftsOpen}
        drafts={drafts}
        activeId={doc.id}
        onClose={() => setDraftsOpen(false)}
        onLoadDraft={handleLoadDraft}
        onDuplicateDraft={handleDuplicateDraft}
        onDeleteDraft={handleDeleteDraft}
        onExportAllJson={handleDownloadJson}
        onImportJsonFile={handleImportJsonFile}
      />

      <OpenRouterPanel
        open={assistantOpen}
        doc={doc}
        onClose={() => setAssistantOpen(false)}
        onApplyResult={handleApplyAiResult}
        onAnnounce={announce}
      />
    </div>
  );
}
