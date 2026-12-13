import { TEMPLATE_DEFINITIONS, TEMPLATE_ORDER } from "../lib/templates";
import type { TemplateId } from "../types/document";

interface TemplateSwitcherProps {
  activeTemplate: TemplateId;
  onSelectTemplate: (id: TemplateId) => void;
}

export function TemplateSwitcher({
  activeTemplate,
  onSelectTemplate,
}: TemplateSwitcherProps) {
  return (
    <section className="no-print" aria-label="Resmi okul şablonları">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {TEMPLATE_ORDER.map((id) => {
          const def = TEMPLATE_DEFINITIONS[id];
          const active = id === activeTemplate;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectTemplate(id)}
              className="template-card pressable flex flex-col items-start justify-between gap-1 rounded-[12px] border p-2.5 text-left sm:p-3"
              style={{
                backgroundColor: active ? "var(--inv-bg)" : "var(--surface-page)",
                color: active ? "var(--inv-ink)" : "var(--ink-primary)",
                borderColor: active ? "var(--inv-bg)" : "var(--border-hairline)",
                boxShadow: active ? "var(--shadow-card-hover)" : "var(--shadow-card)",
              }}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span
                  className="font-mono-code text-[11px] font-bold tracking-wider"
                  style={{
                    color: active ? "var(--inv-muted)" : "var(--ink-muted)",
                  }}
                >
                  {def.code}
                </span>
                {active && (
                  <span
                    className="font-mono-code rounded-[5px] border px-1.5 py-0.5 text-[10px] font-bold"
                    style={{
                      borderColor: "var(--inv-muted)",
                      color: "var(--inv-ink)",
                    }}
                  >
                    Aktif
                  </span>
                )}
              </div>
              <div>
                <div className="text-xs font-bold leading-snug sm:text-sm">
                  {def.shortTitle}
                </div>
                <p
                  className="mt-0.5 hidden text-[11px] leading-snug md:block"
                  style={{
                    color: active ? "var(--inv-muted)" : "var(--ink-secondary)",
                  }}
                >
                  {def.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
