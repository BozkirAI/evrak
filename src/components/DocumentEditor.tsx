import { useRef, useState } from "preact/hooks";
import { copyTextToClipboard } from "../lib/export";
import {
  TERM_OPTIONS,
  TEMPLATE_DEFINITIONS,
  createUid,
  formatTurkishDate,
  getExamAnalysisStats,
  getNoticeDateIso,
  getRubricTotalScore,
} from "../lib/templates";
import type {
  EvrakDocument,
  ExamQuestionRow,
  RubricCriterion,
  TermOption,
  TransportType,
} from "../types/document";
import {
  IconArrowDown,
  IconArrowUp,
  IconCheck,
  IconCopy,
  IconPlus,
  IconSave,
  IconSparkles,
  IconTrash,
  IconUpload,
  IconWand,
} from "./Icons";

interface DocumentEditorProps {
  doc: EvrakDocument;
  hasSchoolProfile: boolean;
  onChange: (next: EvrakDocument) => void;
  onFillSample: () => void;
  onResetEmpty: () => void;
  onSaveDraft: () => void;
  onSaveSchoolProfile: () => void;
  onApplySchoolProfile: () => void;
  onImportJsonFile: (file: File) => void;
  onOpenAssistant: () => void;
}

const TRANSPORT_OPTIONS: TransportType[] = [
  "Okul Servisi",
  "Turizm Firması",
  "Toplu Taşıma",
  "Diğer",
];

export function DocumentEditor({
  doc,
  hasSchoolProfile,
  onChange,
  onFillSample,
  onResetEmpty,
  onSaveDraft,
  onSaveSchoolProfile,
  onApplySchoolProfile,
  onImportJsonFile,
  onOpenAssistant,
}: DocumentEditorProps) {
  const def = TEMPLATE_DEFINITIONS[doc.templateId];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const patch = (fields: Partial<EvrakDocument>) => {
    onChange({
      ...doc,
      ...fields,
      updatedAt: new Date().toISOString(),
    });
  };

  const updateListItem = (field: "agenda" | "decisions", idx: number, value: string) => {
    const next = [...doc[field]];
    next[idx] = value;
    patch({ [field]: next });
  };

  const addListItem = (field: "agenda" | "decisions") => {
    patch({ [field]: [...doc[field], ""] });
  };

  const removeListItem = (field: "agenda" | "decisions", idx: number) => {
    const next = doc[field].filter((_, i) => i !== idx);
    patch({ [field]: next });
  };

  const moveListItem = (field: "agenda" | "decisions", idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= doc[field].length) return;
    const next = [...doc[field]];
    const temp = next[idx];
    next[idx] = next[target];
    next[target] = temp;
    patch({ [field]: next });
  };

  const updateParticipant = (
    id: string,
    key: "name" | "role" | "note",
    value: string
  ) => {
    patch({
      participants: doc.participants.map((row) =>
        row.id === id ? { ...row, [key]: value } : row
      ),
    });
  };

  const addParticipant = () => {
    patch({
      participants: [
        ...doc.participants,
        { id: createUid("part"), name: "", role: "", note: "" },
      ],
    });
  };

  const removeParticipant = (id: string) => {
    patch({
      participants: doc.participants.filter((row) => row.id !== id),
    });
  };

  const updateCriterion = (
    id: string,
    key: keyof Omit<RubricCriterion, "id">,
    value: string | number
  ) => {
    patch({
      rubricCriteria: doc.rubricCriteria.map((row) =>
        row.id === id ? { ...row, [key]: value } : row
      ),
    });
  };

  const addCriterion = () => {
    patch({
      rubricCriteria: [
        ...doc.rubricCriteria,
        {
          id: createUid("crit"),
          title: "",
          maxScore: 20,
          level1: "",
          level2: "",
          level3: "",
          level4: "",
        },
      ],
    });
  };

  const removeCriterion = (id: string) => {
    patch({
      rubricCriteria: doc.rubricCriteria.filter((row) => row.id !== id),
    });
  };

  const updateExamQuestion = (
    id: string,
    key: keyof Omit<ExamQuestionRow, "id">,
    value: string | number
  ) => {
    if (!doc.examAnalysis) return;
    patch({
      examAnalysis: {
        ...doc.examAnalysis,
        questions: doc.examAnalysis.questions.map((q) =>
          q.id === id ? { ...q, [key]: value } : q
        ),
      },
    });
  };

  const addExamQuestion = () => {
    if (!doc.examAnalysis) return;
    const nextNo = String(doc.examAnalysis.questions.length + 1);
    patch({
      examAnalysis: {
        ...doc.examAnalysis,
        questions: [
          ...doc.examAnalysis.questions,
          { id: createUid("q"), questionNo: nextNo, outcome: "", maxScore: 10, avgScore: 7 },
        ],
      },
    });
  };

  const removeExamQuestion = (id: string) => {
    if (!doc.examAnalysis) return;
    patch({
      examAnalysis: {
        ...doc.examAnalysis,
        questions: doc.examAnalysis.questions.filter((q) => q.id !== id),
      },
    });
  };

  const rubricTotal = getRubricTotalScore(doc.rubricCriteria);
  const noticeIso = getNoticeDateIso(doc.date, 5);
  const examStats = doc.examAnalysis
    ? getExamAnalysisStats(doc.examAnalysis.questions, doc.examAnalysis.studentCount)
    : null;

  const handleCopyNotice = async () => {
    const text = [
      `TOPLANTI ÇAĞRI DUYURUSU (${def.shortTitle})`,
      `Kurum: ${doc.schoolName || "Okul Müdürlüğü"}`,
      `Konu / Alan: ${doc.subject || def.shortTitle} (${doc.gradeClass || "-"})`,
      `Toplantı Tarih ve Saati: ${formatTurkishDate(doc.date)} · ${doc.time || "-"}`,
      `Yer: ${doc.location || "Öğretmenler Odası"}`,
      `MEB Eğitim Kurulları ve Zümreleri Yönergesi gereğince toplantı gündemi en az 5 gün önceden (${formatTurkishDate(noticeIso)}) ilgililere tebliğ edilmiştir.`,
    ].join("\n");
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 1800);
    }
  };

  return (
    <div className="no-print flex flex-col gap-4">
      {/* Studio Action Bar */}
      <div className="surface-card flex flex-wrap items-center justify-between gap-2 p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onFillSample}
            className="pressable btn-ink inline-flex h-8 items-center gap-1.5 px-3 text-xs font-bold"
          >
            <IconWand className="h-3.5 w-3.5" />
            <span>Örnek Doldur</span>
          </button>

          <button
            type="button"
            onClick={onSaveDraft}
            className="pressable btn-subtle inline-flex h-8 items-center gap-1.5 px-3 text-xs font-semibold"
          >
            <IconSave className="h-3.5 w-3.5" />
            <span>Taslağı Kaydet</span>
          </button>

          <button
            type="button"
            onClick={onOpenAssistant}
            className="pressable btn-subtle inline-flex h-8 items-center gap-1.5 px-3 text-xs font-semibold"
          >
            <IconSparkles className="h-3.5 w-3.5" />
            <span>YZ Taslak</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <input
            ref={fileInputRef}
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
            onClick={() => fileInputRef.current?.click()}
            className="pressable btn-subtle inline-flex h-8 items-center gap-1.5 px-2.5 text-xs font-semibold"
          >
            <IconUpload className="h-3.5 w-3.5" />
            <span>JSON İçe Aktar</span>
          </button>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="pressable btn-subtle inline-flex h-8 items-center gap-1.5 px-2.5 text-xs font-semibold"
            >
              <IconTrash className="h-3.5 w-3.5" />
              <span>Temizle</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  onResetEmpty();
                  setConfirmClear(false);
                }}
                className="pressable btn-danger h-8 px-2.5 text-xs font-bold"
              >
                Boşalt
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="pressable btn-subtle h-8 px-2 text-xs font-semibold"
              >
                Vazgeç
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Card 1: Kurum ve Belge Bilgileri */}
      <section className="surface-card p-4 sm:p-5" aria-labelledby="section-meta-heading">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <h2 id="section-meta-heading" className="text-sm font-bold">
            Kurum ve Belge Bilgileri
          </h2>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onSaveSchoolProfile}
              className="pressable btn-subtle h-7 px-2 text-[11px] font-semibold"
              title="Okul adı, üst başlık ve müdür bilgisini tüm şablonlar için kaydet"
            >
              Okul Profilini Kaydet
            </button>
            {hasSchoolProfile && (
              <button
                type="button"
                onClick={onApplySchoolProfile}
                className="pressable btn-outline h-7 px-2 text-[11px] font-semibold"
              >
                Profili Uygula
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="field-draft-title" className="field-label">
              Taslak Başlığı (Arşiv ve dosya adı için)
            </label>
            <input
              id="field-draft-title"
              type="text"
              className="field-input"
              value={doc.title}
              onInput={(e) => patch({ title: (e.target as HTMLInputElement).value })}
              placeholder="Örn. Bilişim Teknolojileri 1. Dönem Zümre Tutanağı"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="field-authority" className="field-label">
              Üst Kurum Başlığı (Her satır antette ortalanır)
            </label>
            <textarea
              id="field-authority"
              rows={3}
              className="field-input resize-y"
              value={doc.authorityHeader}
              onInput={(e) =>
                patch({ authorityHeader: (e.target as HTMLTextAreaElement).value })
              }
              placeholder={"T.C.\nKONYA VALİLİĞİ\nBozkır İlçe Millî Eğitim Müdürlüğü"}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="field-school" className="field-label">
              Okul Adı
            </label>
            <input
              id="field-school"
              type="text"
              className="field-input"
              value={doc.schoolName}
              onInput={(e) => patch({ schoolName: (e.target as HTMLInputElement).value })}
              placeholder="Örn. Bozkır Mesleki ve Teknik Anadolu Lisesi Müdürlüğü"
            />
          </div>

          <div>
            <label htmlFor="field-year" className="field-label">
              Eğitim-Öğretim Yılı
            </label>
            <input
              id="field-year"
              type="text"
              className="field-input font-mono-code"
              value={doc.academicYear}
              onInput={(e) =>
                patch({ academicYear: (e.target as HTMLInputElement).value })
              }
              placeholder="2026-2027"
            />
          </div>

          <div>
            <label htmlFor="field-term" className="field-label">
              Dönem
            </label>
            <select
              id="field-term"
              className="field-input"
              value={doc.term}
              onChange={(e) =>
                patch({ term: (e.target as HTMLSelectElement).value as TermOption })
              }
            >
              {TERM_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="field-subject" className="field-label">
              {def.subjectLabel}
            </label>
            <input
              id="field-subject"
              type="text"
              className="field-input"
              value={doc.subject}
              onInput={(e) => patch({ subject: (e.target as HTMLInputElement).value })}
              placeholder={def.subjectPlaceholder}
            />
          </div>

          <div>
            <label htmlFor="field-grade" className="field-label">
              {def.gradeLabel}
            </label>
            <input
              id="field-grade"
              type="text"
              className="field-input"
              value={doc.gradeClass}
              onInput={(e) => patch({ gradeClass: (e.target as HTMLInputElement).value })}
              placeholder={def.gradePlaceholder}
            />
          </div>

          <div>
            <label htmlFor="field-docno" className="field-label">
              Toplantı / Belge No
            </label>
            <input
              id="field-docno"
              type="text"
              className="field-input font-mono-code"
              value={doc.docNumber}
              onInput={(e) => patch({ docNumber: (e.target as HTMLInputElement).value })}
              placeholder="2026/01"
            />
          </div>

          <div>
            <label htmlFor="field-date" className="field-label">
              Tarih
            </label>
            <input
              id="field-date"
              type="date"
              className="field-input font-mono-code"
              value={doc.date}
              onInput={(e) => patch({ date: (e.target as HTMLInputElement).value })}
            />
          </div>

          <div>
            <label htmlFor="field-time" className="field-label">
              Saat
            </label>
            <input
              id="field-time"
              type="time"
              className="field-input font-mono-code"
              value={doc.time}
              onInput={(e) => patch({ time: (e.target as HTMLInputElement).value })}
            />
          </div>

          <div>
            <label htmlFor="field-location" className="field-label">
              Yer
            </label>
            <input
              id="field-location"
              type="text"
              className="field-input"
              value={doc.location}
              onInput={(e) => patch({ location: (e.target as HTMLInputElement).value })}
              placeholder="Öğretmenler Odası"
            />
          </div>

          <div>
            <label htmlFor="field-chair" className="field-label">
              {def.chairLabel}
            </label>
            <input
              id="field-chair"
              type="text"
              className="field-input"
              value={doc.chairName}
              onInput={(e) => patch({ chairName: (e.target as HTMLInputElement).value })}
              placeholder="Ad Soyad"
            />
          </div>

          <div>
            <label htmlFor="field-principal" className="field-label">
              Onay Makamı (Okul Müdürü Adı)
            </label>
            <input
              id="field-principal"
              type="text"
              className="field-input"
              value={doc.principalName}
              onInput={(e) =>
                patch({ principalName: (e.target as HTMLInputElement).value })
              }
              placeholder="Ad Soyad"
            />
          </div>

          <div>
            <label htmlFor="field-principal-title" className="field-label">
              Onay Unvanı
            </label>
            <input
              id="field-principal-title"
              type="text"
              className="field-input"
              value={doc.principalTitle}
              onInput={(e) =>
                patch({ principalTitle: (e.target as HTMLInputElement).value })
              }
              placeholder="Okul Müdürü"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="field-summary" className="field-label">
              {def.summaryLabel}
            </label>
            <textarea
              id="field-summary"
              rows={3}
              className="field-input resize-y"
              value={doc.summaryNote}
              onInput={(e) =>
                patch({ summaryNote: (e.target as HTMLTextAreaElement).value })
              }
              placeholder={def.summaryPlaceholder}
            />
          </div>

          {/* Mevzuat & Çıktı Seçenekleri */}
          <div
            className="sm:col-span-2 flex flex-col gap-2 rounded-[10px] border p-3"
            style={{
              borderColor: "var(--border-hairline)",
              backgroundColor: "var(--surface-subtle)",
            }}
          >
            {(doc.templateId === "zumre" || doc.templateId === "sok") && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={Boolean(doc.includeCallNotice)}
                    onChange={(e) =>
                      patch({ includeCallNotice: (e.target as HTMLInputElement).checked })
                    }
                  />
                  <span>
                    5 gün önceden tebliğ kaydını göster ({formatTurkishDate(noticeIso)})
                  </span>
                </label>
                <button
                  type="button"
                  onClick={handleCopyNotice}
                  className="pressable btn-subtle inline-flex h-7 items-center gap-1 px-2 text-[11px] font-semibold"
                >
                  {copiedNotice ? (
                    <>
                      <IconCheck className="h-3.5 w-3.5" />
                      <span>Duyuru Kopyalandı</span>
                    </>
                  ) : (
                    <>
                      <IconCopy className="h-3.5 w-3.5" />
                      <span>Çağrı Duyurusu Kopyala</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {(doc.templateId === "veli" ||
              doc.templateId === "kulup" ||
              doc.templateId === "ek5") && (
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={Boolean(doc.kvkkConsentIncluded)}
                  onChange={(e) =>
                    patch({ kvkkConsentIncluded: (e.target as HTMLInputElement).checked })
                  }
                />
                <span>6698 sayılı KVKK fotoğraf/video paylaşım onay kutusu ekle</span>
              </label>
            )}

            {doc.templateId === "rubrik" && (
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={Boolean(doc.includeSelfPeerEval)}
                  onChange={(e) =>
                    patch({ includeSelfPeerEval: (e.target as HTMLInputElement).checked })
                  }
                />
                <span>TYMM Öz/Akran Değerlendirme ve Yapıcı Geri Bildirim kutusu ekle</span>
              </label>
            )}

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={doc.showFooterPageInfo !== false}
                onChange={(e) =>
                  patch({ showFooterPageInfo: (e.target as HTMLInputElement).checked })
                }
              />
              <span>Belge altında paraf ve sayfa bilgisi şeridi göster</span>
            </label>
          </div>
        </div>
      </section>

      {/* Template-Specific Card: EK-5 Veli İzin Belgesi */}
      {doc.templateId === "ek5" && doc.ek5Data && (
        <section className="surface-card p-4 sm:p-5" aria-labelledby="section-ek5-heading">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 id="section-ek5-heading" className="text-sm font-bold">
              EK-5 Gezi / Etkinlik ve Ulaşım Detayları
            </h2>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold">
              <input
                type="checkbox"
                checked={doc.ek5Data.doublePerPage}
                onChange={(e) =>
                  patch({
                    ek5Data: {
                      ...doc.ek5Data!,
                      doublePerPage: (e.target as HTMLInputElement).checked,
                    },
                  })
                }
              />
              <span>Sayfada 2 nüsha (kesim çizgili)</span>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="ek5-event" className="field-label">
                Etkinliğin / Gezinin Adı
              </label>
              <input
                id="ek5-event"
                type="text"
                className="field-input"
                value={doc.ek5Data.eventName}
                onInput={(e) =>
                  patch({
                    ek5Data: {
                      ...doc.ek5Data!,
                      eventName: (e.target as HTMLInputElement).value,
                    },
                  })
                }
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ek5-dest" className="field-label">
                Gidilecek Yer / Mekân
              </label>
              <input
                id="ek5-dest"
                type="text"
                className="field-input"
                value={doc.ek5Data.destination}
                onInput={(e) =>
                  patch({
                    ek5Data: {
                      ...doc.ek5Data!,
                      destination: (e.target as HTMLInputElement).value,
                    },
                  })
                }
              />
            </div>

            <div>
              <label htmlFor="ek5-dep" className="field-label">
                Gidiş Saati
              </label>
              <input
                id="ek5-dep"
                type="time"
                className="field-input font-mono-code"
                value={doc.ek5Data.departureTime}
                onInput={(e) =>
                  patch({
                    ek5Data: {
                      ...doc.ek5Data!,
                      departureTime: (e.target as HTMLInputElement).value,
                    },
                  })
                }
              />
            </div>

            <div>
              <label htmlFor="ek5-ret" className="field-label">
                Dönüş Saati
              </label>
              <input
                id="ek5-ret"
                type="time"
                className="field-input font-mono-code"
                value={doc.ek5Data.returnTime}
                onInput={(e) =>
                  patch({
                    ek5Data: {
                      ...doc.ek5Data!,
                      returnTime: (e.target as HTMLInputElement).value,
                    },
                  })
                }
              />
            </div>

            <div>
              <label htmlFor="ek5-transport" className="field-label">
                Ulaşım Şekli
              </label>
              <select
                id="ek5-transport"
                className="field-input"
                value={doc.ek5Data.transportType}
                onChange={(e) =>
                  patch({
                    ek5Data: {
                      ...doc.ek5Data!,
                      transportType: (e.target as HTMLSelectElement).value as TransportType,
                    },
                  })
                }
              >
                {TRANSPORT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ek5-teachers" className="field-label">
                Sorumlu Öğretmen(ler)
              </label>
              <input
                id="ek5-teachers"
                type="text"
                className="field-input"
                value={doc.ek5Data.responsibleTeachers}
                onInput={(e) =>
                  patch({
                    ek5Data: {
                      ...doc.ek5Data!,
                      responsibleTeachers: (e.target as HTMLInputElement).value,
                    },
                  })
                }
              />
            </div>
          </div>
        </section>
      )}

      {/* Template-Specific Card: Ortak Sınav Analizi */}
      {doc.templateId === "analiz" && doc.examAnalysis && examStats && (
        <section className="surface-card p-4 sm:p-5" aria-labelledby="section-analiz-heading">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="section-analiz-heading" className="text-sm font-bold">
                Soru ve Kazanım Analiz Tablosu
              </h2>
              <span
                className="font-mono-code rounded-[6px] border px-2 py-0.5 text-[11px] font-bold"
                style={{
                  borderColor: "var(--border-strong)",
                  backgroundColor: "var(--surface-subtle)",
                }}
              >
                Ort: {examStats.classAverage} / {examStats.totalMaxScore} (%{examStats.successRatePct})
              </span>
            </div>
            <button
              type="button"
              onClick={addExamQuestion}
              className="pressable btn-subtle inline-flex h-8 items-center gap-1 px-2.5 text-xs font-semibold"
            >
              <IconPlus className="h-3.5 w-3.5" />
              <span>Soru Ekle</span>
            </button>
          </div>

          <div className="mb-3 max-w-xs">
            <label htmlFor="analiz-student-count" className="field-label">
              Sınava Katılan Öğrenci Sayısı
            </label>
            <input
              id="analiz-student-count"
              type="number"
              min={1}
              max={500}
              className="field-input font-mono-code"
              value={doc.examAnalysis.studentCount}
              onInput={(e) =>
                patch({
                  examAnalysis: {
                    ...doc.examAnalysis!,
                    studentCount: Math.max(
                      1,
                      Math.round(Number((e.target as HTMLInputElement).value) || 1)
                    ),
                  },
                })
              }
            />
          </div>

          <div className="space-y-2">
            {doc.examAnalysis.questions.map((q) => (
              <div
                key={q.id}
                className="grid grid-cols-12 gap-2 rounded-[10px] border p-2.5 sm:items-end"
                style={{
                  borderColor: "var(--border-hairline)",
                  backgroundColor: "var(--surface-subtle)",
                }}
              >
                <div className="col-span-3 sm:col-span-2">
                  <label className="field-label" htmlFor={`q-no-${q.id}`}>
                    Soru
                  </label>
                  <input
                    id={`q-no-${q.id}`}
                    type="text"
                    className="field-input font-mono-code"
                    style={{ backgroundColor: "var(--surface-page)" }}
                    value={q.questionNo}
                    onInput={(e) =>
                      updateExamQuestion(q.id, "questionNo", (e.target as HTMLInputElement).value)
                    }
                  />
                </div>
                <div className="col-span-9 sm:col-span-5">
                  <label className="field-label" htmlFor={`q-out-${q.id}`}>
                    Ölçülen Kazanım
                  </label>
                  <input
                    id={`q-out-${q.id}`}
                    type="text"
                    className="field-input"
                    style={{ backgroundColor: "var(--surface-page)" }}
                    value={q.outcome}
                    onInput={(e) =>
                      updateExamQuestion(q.id, "outcome", (e.target as HTMLInputElement).value)
                    }
                  />
                </div>
                <div className="col-span-5 sm:col-span-2">
                  <label className="field-label" htmlFor={`q-max-${q.id}`}>
                    Tam Puan
                  </label>
                  <input
                    id={`q-max-${q.id}`}
                    type="number"
                    min={1}
                    max={100}
                    className="field-input font-mono-code"
                    style={{ backgroundColor: "var(--surface-page)" }}
                    value={q.maxScore}
                    onInput={(e) =>
                      updateExamQuestion(
                        q.id,
                        "maxScore",
                        Math.max(0, Math.min(100, Number((e.target as HTMLInputElement).value) || 0))
                      )
                    }
                  />
                </div>
                <div className="col-span-5 sm:col-span-2">
                  <label className="field-label" htmlFor={`q-avg-${q.id}`}>
                    Sınıf Ort.
                  </label>
                  <input
                    id={`q-avg-${q.id}`}
                    type="number"
                    step="0.1"
                    min={0}
                    max={100}
                    className="field-input font-mono-code"
                    style={{ backgroundColor: "var(--surface-page)" }}
                    value={q.avgScore}
                    onInput={(e) =>
                      updateExamQuestion(
                        q.id,
                        "avgScore",
                        Math.max(0, Math.min(100, Number((e.target as HTMLInputElement).value) || 0))
                      )
                    }
                  />
                </div>
                <div className="col-span-2 flex justify-end sm:col-span-1">
                  <button
                    type="button"
                    onClick={() => removeExamQuestion(q.id)}
                    className="btn-subtle inline-flex h-9 w-9 items-center justify-center"
                    aria-label={`${q.questionNo}. soruyu sil`}
                  >
                    <IconTrash className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Template-Specific Card: Ders Kesim Raporu */}
      {doc.templateId === "kesim" && doc.kesimData && (
        <section className="surface-card p-4 sm:p-5" aria-labelledby="section-kesim-heading">
          <h2 id="section-kesim-heading" className="mb-3 text-sm font-bold">
            Müfredat ve Başarı Gerçekleşme Verileri
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="kesim-planned" className="field-label">
                Planlanan Ders Saati
              </label>
              <input
                id="kesim-planned"
                type="number"
                min={0}
                className="field-input font-mono-code"
                value={doc.kesimData.plannedHours}
                onInput={(e) =>
                  patch({
                    kesimData: {
                      ...doc.kesimData!,
                      plannedHours: Math.max(0, Number((e.target as HTMLInputElement).value) || 0),
                    },
                  })
                }
              />
            </div>
            <div>
              <label htmlFor="kesim-taught" className="field-label">
                İşlenen Ders Saati
              </label>
              <input
                id="kesim-taught"
                type="number"
                min={0}
                className="field-input font-mono-code"
                value={doc.kesimData.taughtHours}
                onInput={(e) =>
                  patch({
                    kesimData: {
                      ...doc.kesimData!,
                      taughtHours: Math.max(0, Number((e.target as HTMLInputElement).value) || 0),
                    },
                  })
                }
              />
            </div>
            <div>
              <label htmlFor="kesim-pct" className="field-label">
                Müfredat Tamamlama (%)
              </label>
              <input
                id="kesim-pct"
                type="number"
                min={0}
                max={100}
                className="field-input font-mono-code"
                value={doc.kesimData.curriculumCompletionPct}
                onInput={(e) =>
                  patch({
                    kesimData: {
                      ...doc.kesimData!,
                      curriculumCompletionPct: Math.max(
                        0,
                        Math.min(100, Number((e.target as HTMLInputElement).value) || 0)
                      ),
                    },
                  })
                }
              />
            </div>
            <div>
              <label htmlFor="kesim-total-st" className="field-label">
                Toplam Öğrenci
              </label>
              <input
                id="kesim-total-st"
                type="number"
                min={0}
                className="field-input font-mono-code"
                value={doc.kesimData.totalStudents}
                onInput={(e) =>
                  patch({
                    kesimData: {
                      ...doc.kesimData!,
                      totalStudents: Math.max(0, Number((e.target as HTMLInputElement).value) || 0),
                    },
                  })
                }
              />
            </div>
            <div>
              <label htmlFor="kesim-pass-st" className="field-label">
                Başarılı Öğrenci
              </label>
              <input
                id="kesim-pass-st"
                type="number"
                min={0}
                className="field-input font-mono-code"
                value={doc.kesimData.passingStudents}
                onInput={(e) =>
                  patch({
                    kesimData: {
                      ...doc.kesimData!,
                      passingStudents: Math.max(
                        0,
                        Number((e.target as HTMLInputElement).value) || 0
                      ),
                    },
                  })
                }
              />
            </div>
            <div>
              <label htmlFor="kesim-book" className="field-label">
                Kitap / Materyal Durumu
              </label>
              <input
                id="kesim-book"
                type="text"
                className="field-input"
                value={doc.kesimData.textbookStatus}
                onInput={(e) =>
                  patch({
                    kesimData: {
                      ...doc.kesimData!,
                      textbookStatus: (e.target as HTMLInputElement).value,
                    },
                  })
                }
              />
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="kesim-reason" className="field-label">
                İşlenemeyen Konular / Gerekçe ve Açıklama
              </label>
              <textarea
                id="kesim-reason"
                rows={2}
                className="field-input resize-y"
                value={doc.kesimData.uncoveredTopicsReason}
                onInput={(e) =>
                  patch({
                    kesimData: {
                      ...doc.kesimData!,
                      uncoveredTopicsReason: (e.target as HTMLTextAreaElement).value,
                    },
                  })
                }
              />
            </div>
          </div>
        </section>
      )}

      {/* Card 2: Gündem Maddeleri */}
      <section className="surface-card p-4 sm:p-5" aria-labelledby="section-agenda-heading">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 id="section-agenda-heading" className="text-sm font-bold">
            {def.agendaLabel}
          </h2>
          <button
            type="button"
            onClick={() => addListItem("agenda")}
            className="pressable btn-subtle inline-flex h-8 items-center gap-1 px-2.5 text-xs font-semibold"
          >
            <IconPlus className="h-3.5 w-3.5" />
            <span>Madde Ekle</span>
          </button>
        </div>

        {doc.agenda.length === 0 ? (
          <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
            Henüz madde eklenmedi. Yeni bir madde eklemek için yukarıdaki düğmeyi kullanın.
          </p>
        ) : (
          <div className="space-y-2">
            {doc.agenda.map((item, idx) => (
              <div key={idx} className="flex items-start gap-1.5">
                <span
                  className="font-mono-code mt-2 w-6 shrink-0 text-right text-xs font-bold"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {idx + 1}.
                </span>
                <label className="sr-only" htmlFor={`agenda-item-${idx}`}>
                  {idx + 1}. gündem maddesi
                </label>
                <input
                  id={`agenda-item-${idx}`}
                  type="text"
                  className="field-input"
                  value={item}
                  onInput={(e) =>
                    updateListItem("agenda", idx, (e.target as HTMLInputElement).value)
                  }
                  placeholder="Maddeyi yazın..."
                />
                <div className="flex shrink-0 items-center gap-1 pt-0.5">
                  <button
                    type="button"
                    onClick={() => moveListItem("agenda", idx, -1)}
                    disabled={idx === 0}
                    className="btn-subtle inline-flex h-8 w-8 items-center justify-center"
                    aria-label={`${idx + 1}. maddeyi yukarı taşı`}
                  >
                    <IconArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveListItem("agenda", idx, 1)}
                    disabled={idx === doc.agenda.length - 1}
                    className="btn-subtle inline-flex h-8 w-8 items-center justify-center"
                    aria-label={`${idx + 1}. maddeyi aşağı taşı`}
                  >
                    <IconArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeListItem("agenda", idx)}
                    className="btn-subtle inline-flex h-8 w-8 items-center justify-center"
                    aria-label={`${idx + 1}. gündem maddesini sil`}
                  >
                    <IconTrash className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Card 3: Rubric Criteria (only on rubrik template) */}
      {def.hasRubric && (
        <section className="surface-card p-4 sm:p-5" aria-labelledby="section-rubric-heading">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 id="section-rubric-heading" className="text-sm font-bold">
                Dereceli Puanlama Ölçütleri
              </h2>
              <span
                className="font-mono-code rounded-[6px] border px-2 py-0.5 text-[11px] font-bold"
                style={{
                  borderColor:
                    rubricTotal === 100
                      ? "var(--border-strong)"
                      : "var(--danger-border)",
                  backgroundColor:
                    rubricTotal === 100 ? "var(--surface-subtle)" : "var(--danger-bg)",
                  color:
                    rubricTotal === 100 ? "var(--ink-primary)" : "var(--danger-ink)",
                }}
              >
                Toplam: {rubricTotal} / 100
              </span>
            </div>
            <button
              type="button"
              onClick={addCriterion}
              className="pressable btn-subtle inline-flex h-8 items-center gap-1 px-2.5 text-xs font-semibold"
            >
              <IconPlus className="h-3.5 w-3.5" />
              <span>Ölçüt Ekle</span>
            </button>
          </div>

          <div className="space-y-3">
            {doc.rubricCriteria.map((row, idx) => (
              <div
                key={row.id}
                className="rounded-[10px] border p-3"
                style={{
                  borderColor: "var(--border-hairline)",
                  backgroundColor: "var(--surface-subtle)",
                }}
              >
                <div className="mb-2.5 flex flex-wrap items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <label className="field-label" htmlFor={`crit-title-${row.id}`}>
                      {idx + 1}. Ölçüt Başlığı
                    </label>
                    <input
                      id={`crit-title-${row.id}`}
                      type="text"
                      className="field-input"
                      style={{ backgroundColor: "var(--surface-page)" }}
                      value={row.title}
                      onInput={(e) =>
                        updateCriterion(
                          row.id,
                          "title",
                          (e.target as HTMLInputElement).value
                        )
                      }
                      placeholder="Örn. Alan Bilgisi ve Doğruluk"
                    />
                  </div>
                  <div className="w-24">
                    <label className="field-label" htmlFor={`crit-score-${row.id}`}>
                      Puan
                    </label>
                    <input
                      id={`crit-score-${row.id}`}
                      type="number"
                      min={0}
                      max={100}
                      className="field-input font-mono-code"
                      style={{ backgroundColor: "var(--surface-page)" }}
                      value={row.maxScore}
                      onInput={(e) =>
                        updateCriterion(
                          row.id,
                          "maxScore",
                          Math.max(0, Math.min(100, Number((e.target as HTMLInputElement).value) || 0))
                        )
                      }
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeCriterion(row.id)}
                    className="btn-subtle mt-5 inline-flex h-9 w-9 items-center justify-center"
                    aria-label={`${idx + 1}. ölçütü sil`}
                  >
                    <IconTrash className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(
                    [
                      { key: "level1", label: "Yetersiz (1)" },
                      { key: "level2", label: "Geliştirilebilir (2)" },
                      { key: "level3", label: "İyi (3)" },
                      { key: "level4", label: "Çok İyi (4)" },
                    ] as const
                  ).map((lvl) => (
                    <div key={lvl.key}>
                      <label
                        className="field-label"
                        htmlFor={`crit-${lvl.key}-${row.id}`}
                      >
                        {lvl.label}
                      </label>
                      <textarea
                        id={`crit-${lvl.key}-${row.id}`}
                        rows={2}
                        className="field-input resize-y text-xs"
                        style={{ backgroundColor: "var(--surface-page)" }}
                        value={row[lvl.key]}
                        onInput={(e) =>
                          updateCriterion(
                            row.id,
                            lvl.key,
                            (e.target as HTMLTextAreaElement).value
                          )
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Card 4: Alınan Kararlar */}
      <section className="surface-card p-4 sm:p-5" aria-labelledby="section-decisions-heading">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 id="section-decisions-heading" className="text-sm font-bold">
            {def.decisionsLabel}
          </h2>
          <button
            type="button"
            onClick={() => addListItem("decisions")}
            className="pressable btn-subtle inline-flex h-8 items-center gap-1 px-2.5 text-xs font-semibold"
          >
            <IconPlus className="h-3.5 w-3.5" />
            <span>Karar Ekle</span>
          </button>
        </div>

        {doc.decisions.length === 0 ? (
          <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
            Henüz madde eklenmedi. Yeni madde eklemek için yukarıdaki düğmeyi kullanın.
          </p>
        ) : (
          <div className="space-y-2">
            {doc.decisions.map((item, idx) => (
              <div key={idx} className="flex items-start gap-1.5">
                <span
                  className="font-mono-code mt-2 w-6 shrink-0 text-right text-xs font-bold"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {idx + 1}.
                </span>
                <label className="sr-only" htmlFor={`decision-item-${idx}`}>
                  {idx + 1}. karar maddesi
                </label>
                <textarea
                  id={`decision-item-${idx}`}
                  rows={2}
                  className="field-input resize-y"
                  value={item}
                  onInput={(e) =>
                    updateListItem("decisions", idx, (e.target as HTMLTextAreaElement).value)
                  }
                  placeholder="Alınan kararı resmi dille yazın..."
                />
                <div className="flex shrink-0 flex-col gap-1 pt-0.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => moveListItem("decisions", idx, -1)}
                    disabled={idx === 0}
                    className="btn-subtle inline-flex h-8 w-8 items-center justify-center"
                    aria-label={`${idx + 1}. kararı yukarı taşı`}
                  >
                    <IconArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveListItem("decisions", idx, 1)}
                    disabled={idx === doc.decisions.length - 1}
                    className="btn-subtle inline-flex h-8 w-8 items-center justify-center"
                    aria-label={`${idx + 1}. kararı aşağı taşı`}
                  >
                    <IconArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeListItem("decisions", idx)}
                    className="btn-subtle inline-flex h-8 w-8 items-center justify-center"
                    aria-label={`${idx + 1}. kararı sil`}
                  >
                    <IconTrash className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Card 5: Dinamik Katılımcı / İmza Çizelgesi */}
      <section className="surface-card p-4 sm:p-5" aria-labelledby="section-sign-heading">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="section-sign-heading" className="text-sm font-bold">
            {def.participantsLabel}
          </h2>
          <button
            type="button"
            onClick={addParticipant}
            className="pressable btn-subtle inline-flex h-8 items-center gap-1 px-2.5 text-xs font-semibold"
          >
            <IconPlus className="h-3.5 w-3.5" />
            <span>İmza Satırı Ekle</span>
          </button>
        </div>

        <div className="space-y-2">
          {doc.participants.map((row, idx) => (
            <div
              key={row.id}
              className="grid grid-cols-1 gap-2 rounded-[10px] border p-2.5 sm:grid-cols-12 sm:items-end"
              style={{
                borderColor: "var(--border-hairline)",
                backgroundColor: "var(--surface-subtle)",
              }}
            >
              <div className={def.showParticipantNote ? "sm:col-span-4" : "sm:col-span-5"}>
                <label className="field-label" htmlFor={`part-name-${row.id}`}>
                  {idx + 1}. {def.participantNameLabel}
                </label>
                <input
                  id={`part-name-${row.id}`}
                  type="text"
                  className="field-input"
                  style={{ backgroundColor: "var(--surface-page)" }}
                  value={row.name}
                  onInput={(e) =>
                    updateParticipant(row.id, "name", (e.target as HTMLInputElement).value)
                  }
                  placeholder="Ad Soyad"
                />
              </div>

              <div className={def.showParticipantNote ? "sm:col-span-4" : "sm:col-span-6"}>
                <label className="field-label" htmlFor={`part-role-${row.id}`}>
                  {def.participantRoleLabel}
                </label>
                <input
                  id={`part-role-${row.id}`}
                  type="text"
                  className="field-input"
                  style={{ backgroundColor: "var(--surface-page)" }}
                  value={row.role}
                  onInput={(e) =>
                    updateParticipant(row.id, "role", (e.target as HTMLInputElement).value)
                  }
                  placeholder={def.showParticipantNote ? "Öğrenci Adı Soyadı" : "Branş / Görev"}
                />
              </div>

              {def.showParticipantNote && (
                <div className="sm:col-span-3">
                  <label className="field-label" htmlFor={`part-note-${row.id}`}>
                    Yakınlık / Not
                  </label>
                  <input
                    id={`part-note-${row.id}`}
                    type="text"
                    className="field-input"
                    style={{ backgroundColor: "var(--surface-page)" }}
                    value={row.note ?? ""}
                    onInput={(e) =>
                      updateParticipant(row.id, "note", (e.target as HTMLInputElement).value)
                    }
                    placeholder="Annesi / Babası"
                  />
                </div>
              )}

              <div className="flex justify-end sm:col-span-1">
                <button
                  type="button"
                  onClick={() => removeParticipant(row.id)}
                  className="btn-subtle inline-flex h-9 w-9 items-center justify-center"
                  aria-label={`${idx + 1}. katılımcı satırını sil`}
                >
                  <IconTrash className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div
          className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <label
            htmlFor="field-extra-blank"
            className="text-xs font-medium"
            style={{ color: "var(--ink-secondary)" }}
          >
            Çıktı altına eklenecek boş imza satırı sayısı (el ile doldurma için)
          </label>
          <input
            id="field-extra-blank"
            type="number"
            min={0}
            max={25}
            className="field-input font-mono-code w-20 text-center"
            value={doc.extraBlankSignRows}
            onInput={(e) =>
              patch({
                extraBlankSignRows: Math.max(
                  0,
                  Math.min(25, Math.round(Number((e.target as HTMLInputElement).value) || 0))
                ),
              })
            }
          />
        </div>
      </section>
    </div>
  );
}
