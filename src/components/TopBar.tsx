import { useEffect, useRef, useState } from "preact/hooks";
import { THEME_PRESETS, type ResolvedTheme } from "../lib/theme";
import type { ThemePresetId } from "../types/document";
import {
  IconCheck,
  IconContrast,
  IconDownload,
  IconFolder,
  IconPalette,
  IconPrinter,
  IconSparkles,
  IconWifiOff,
} from "./Icons";

interface TopBarProps {
  resolvedTheme: ResolvedTheme;
  themePreset: ThemePresetId;
  draftCount: number;
  isOnline: boolean;
  canInstallPwa: boolean;
  onToggleTheme: () => void;
  onSelectThemePreset: (id: ThemePresetId) => void;
  onOpenDrafts: () => void;
  onOpenAssistant: () => void;
  onPrint: () => void;
  onInstallPwa: () => void;
}

export function TopBar({
  resolvedTheme,
  themePreset,
  draftCount,
  isOnline,
  canInstallPwa,
  onToggleTheme,
  onSelectThemePreset,
  onOpenDrafts,
  onOpenAssistant,
  onPrint,
  onInstallPwa,
}: TopBarProps) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!paletteOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setPaletteOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPaletteOpen(false);
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [paletteOpen]);

  const logoSrc =
    resolvedTheme === "dark"
      ? "./brand/bozkiredu-white.svg"
      : "./brand/bozkiredu-black.svg";

  return (
    <header
      className="glass-header no-print sticky top-0 z-30 border-b"
      style={{
        borderColor: "var(--border-hairline)",
        paddingTop: "env(safe-area-inset-top, 0px)",
      }}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <a
            href="./"
            className="pressable flex shrink-0 items-center gap-2 py-1 text-left no-underline"
            aria-label="BozkırEdu Evrak ana sayfa"
          >
            <img
              src={logoSrc}
              alt="BozkırEdu"
              width={132}
              height={21}
              className="h-5 w-auto select-none sm:h-6"
              decoding="async"
            />
            <span
              className="font-mono-code rounded-[6px] border px-1.5 py-0.5 text-[11px] font-bold tracking-wider uppercase"
              style={{
                borderColor: "var(--border-strong)",
                color: "var(--ink-primary)",
              }}
            >
              Evrak
            </span>
          </a>
          {!isOnline && (
            <span
              className="inline-flex items-center gap-1 rounded-[6px] border px-2 py-0.5 text-[11px] font-semibold"
              style={{
                borderColor: "var(--border-hairline)",
                backgroundColor: "var(--surface-subtle)",
                color: "var(--ink-secondary)",
              }}
              role="status"
            >
              <IconWifiOff className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Çevrimdışı</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {canInstallPwa && (
            <button
              type="button"
              onClick={onInstallPwa}
              className="pressable btn-subtle hidden h-9 items-center gap-1.5 px-2.5 text-xs font-semibold lg:inline-flex"
              title="Uygulamayı cihaza kur"
            >
              <IconDownload className="h-4 w-4 shrink-0" />
              <span>Kur</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenDrafts}
            className="pressable btn-subtle inline-flex h-9 items-center gap-1.5 px-2.5 text-xs font-semibold sm:px-3 sm:text-sm"
            aria-label={`Kayıtlı taslaklar (${draftCount})`}
            title="Kayıtlı taslaklar ve JSON yedekleri"
          >
            <IconFolder className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">Taslaklar</span>
            <span
              className="font-mono-code rounded px-1.5 py-0.5 text-[10px] font-bold"
              style={{
                backgroundColor: "var(--surface-elevated)",
                color: "var(--ink-primary)",
              }}
            >
              {draftCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenAssistant}
            className="pressable btn-subtle inline-flex h-9 items-center gap-1.5 px-2.5 text-xs font-semibold sm:px-3 sm:text-sm"
            aria-label="OpenRouter taslak asistanını aç"
            title="İsteğe bağlı ücretsiz OpenRouter BYOK taslak asistanı"
          >
            <IconSparkles className="h-4 w-4 shrink-0" />
            <span className="hidden md:inline">Taslak Asistanı</span>
          </button>

          <div className="relative" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setPaletteOpen((v) => !v)}
              className="pressable btn-subtle inline-flex h-9 w-9 items-center justify-center"
              aria-label="Tema seçeneklerini aç"
              aria-expanded={paletteOpen}
              title="Tema paleti seç"
            >
              <IconPalette className="h-4 w-4" />
            </button>
            {paletteOpen && (
              <div
                className="panel-frame absolute right-0 mt-2 w-64 p-2.5 z-50"
                role="menu"
                aria-label="Tema paletleri"
              >
                <div
                  className="mb-2 flex items-center justify-between px-1.5 text-xs font-bold"
                  style={{ color: "var(--ink-secondary)" }}
                >
                  <span>Görünüm Teması</span>
                  <span className="font-mono-code text-[10px] font-medium">A4 hep beyaz</span>
                </div>
                <div className="space-y-1">
                  {THEME_PRESETS.map((item) => {
                    const active = item.id === themePreset;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={active}
                        onClick={() => {
                          onSelectThemePreset(item.id);
                          setPaletteOpen(false);
                        }}
                        className="pressable flex w-full items-center justify-between gap-2 rounded-[8px] border px-2.5 py-2 text-left text-xs"
                        style={{
                          borderColor: active
                            ? "var(--border-strong)"
                            : "transparent",
                          backgroundColor: active
                            ? "var(--surface-subtle)"
                            : "transparent",
                          color: "var(--ink-primary)",
                        }}
                      >
                        <span className="flex items-center gap-2">
                          <span className="flex items-center gap-0.5" aria-hidden="true">
                            {item.swatches.map((hex, i) => (
                              <span
                                key={i}
                                className="h-3.5 w-3.5 rounded-full border"
                                style={{
                                  backgroundColor: hex,
                                  borderColor: "var(--border-hairline)",
                                }}
                              />
                            ))}
                          </span>
                          <span className="font-semibold">{item.name}</span>
                        </span>
                        {active && <IconCheck className="h-3.5 w-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="pressable btn-subtle inline-flex h-9 w-9 items-center justify-center"
            aria-label={resolvedTheme === "dark" ? "Aydınlık temaya geç" : "Koyu temaya geç"}
            title="Hızlı koyu / açık tema değiştir"
          >
            <IconContrast className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="pressable btn-ink inline-flex h-9 items-center gap-1.5 px-3 text-xs font-bold sm:px-3.5 sm:text-sm"
            title="Vektörel A4 olarak yazdır veya PDF kaydet"
          >
            <IconPrinter className="h-4 w-4 shrink-0" />
            <span className="hidden xs:inline sm:inline">A4 Yazdır</span>
          </button>
        </div>
      </div>
    </header>
  );
}
