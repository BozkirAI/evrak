import { useEffect, useRef, useState } from "preact/hooks";
import {
  TEMPLATE_DEFINITIONS,
  formatTurkishDate,
  getExamAnalysisStats,
  getNoticeDateIso,
  getRubricTotalScore,
} from "../lib/templates";
import type { EvrakDocument, PaperFont } from "../types/document";
import { IconCopy, IconDownload, IconPrinter } from "./Icons";

interface A4PreviewProps {
  doc: EvrakDocument;
  onChangePaperFont: (font: PaperFont) => void;
  onPrint: () => void;
  onCopyMarkdown: () => void;
  onCopyPlainText: () => void;
  onDownloadMarkdown: () => void;
  onDownloadPlainText: () => void;
  onDownloadJson: () => void;
}

const A4_WIDTH_PX = 794;
const A4_MIN_HEIGHT_PX = 1123;

function Ek5Slip({
  doc,
  compact,
}: {
  doc: EvrakDocument;
  compact: boolean;
}) {
  const ek5 = doc.ek5Data!;
  const authorityLines = doc.authorityHeader
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  return (
    <div style={{ fontSize: compact ? "8.6pt" : "10pt", lineHeight: compact ? 1.32 : 1.44 }}>
      <div
        style={{
          textAlign: "center",
          borderBottom: "1.5px solid #000000",
          paddingBottom: compact ? "4px" : "8px",
          marginBottom: compact ? "6px" : "10px",
        }}
      >
        {!compact &&
          authorityLines.map((line, i) => (
            <div key={i} style={{ fontWeight: 700, fontSize: "9.5pt" }}>
              {line}
            </div>
          ))}
        <div style={{ fontWeight: 700, fontSize: compact ? "9.5pt" : "10.8pt" }}>
          {doc.schoolName.trim() || "................................................ OKULU MÜDÜRLÜĞÜNE"}
        </div>
        <div style={{ fontWeight: 700, fontSize: compact ? "9.5pt" : "11pt", marginTop: "3px" }}>
          MEB SOSYAL ETKİNLİKLER YÖNETMELİĞİ EK-5 VELİ İZİN BELGESİ
        </div>
      </div>

      <p style={{ margin: compact ? "0 0 6px" : "0 0 9px", textAlign: "justify" }}>
        Velisi bulunduğum okulunuzun <strong>............</strong> sınıfı <strong>........</strong> numaralı{" "}
        <strong>............................................................</strong> adlı öğrencisinin,{" "}
        {doc.summaryNote.trim() ||
          "aşağıda bilgileri belirtilen gezi/etkinliğe görevli öğretmenler gözetiminde katılmasına izin veriyorum."}
      </p>

      <table>
        <tbody>
          <tr>
            <th style={{ width: "26%" }}>Etkinlik / Gezi Adı</th>
            <td>{ek5.eventName.trim() || doc.subject.trim() || "—"}</td>
            <th style={{ width: "20%" }}>Tarih</th>
            <td style={{ width: "18%" }}>{formatTurkishDate(doc.date)}</td>
          </tr>
          <tr>
            <th>Gidilecek Yer / Mekân</th>
            <td>{ek5.destination.trim() || doc.location.trim() || "—"}</td>
            <th>Gidiş – Dönüş</th>
            <td>
              {ek5.departureTime} – {ek5.returnTime}
            </td>
          </tr>
          <tr>
            <th>Ulaşım Şekli</th>
            <td>
              {ek5.transportType}
              {ek5.transportOther ? ` (${ek5.transportOther})` : ""}
            </td>
            <th>Sorumlu Öğretmen</th>
            <td>{ek5.responsibleTeachers.trim() || doc.chairName.trim() || "—"}</td>
          </tr>
        </tbody>
      </table>

      {doc.kvkkConsentIncluded && (
        <div
          style={{
            marginTop: compact ? "6px" : "9px",
            border: "1px solid #000000",
            padding: compact ? "4px 6px" : "6px 8px",
            fontSize: compact ? "8pt" : "9pt",
          }}
        >
          <strong>6698 Sayılı KVKK Görsel Paylaşım Tercihi:</strong> Etkinlik süresince çekilecek
          fotoğraf ve videoların yalnızca okulun resmî sitesinde ve kurumsal duyuru kanallarında
          eğitim amaçlı paylaşılmasına:{" "}
          <strong>[ &nbsp; ] İzin Veriyorum &nbsp;&nbsp; [ &nbsp; ] İzin Vermiyorum</strong>
        </div>
      )}

      <div
        style={{
          marginTop: compact ? "8px" : "14px",
          display: "grid",
          gridTemplateColumns: "1.4fr 1fr",
          gap: "12px",
        }}
      >
        <div style={{ lineHeight: compact ? 1.55 : 1.7 }}>
          <div><strong>Velinin Adı Soyadı:</strong> ...........................................</div>
          <div><strong>Öğrenciye Yakınlığı:</strong> .........................................</div>
          <div><strong>Telefon / Adres:</strong> ...............................................</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div>Tarih: .... / .... / 202..</div>
          <div style={{ marginTop: compact ? "16px" : "24px", fontWeight: 700 }}>
            Veli İmza
          </div>
        </div>
      </div>
    </div>
  );
}

export function A4Preview({
  doc,
  onChangePaperFont,
  onPrint,
  onCopyMarkdown,
  onCopyPlainText,
  onDownloadMarkdown,
  onDownloadPlainText,
  onDownloadJson,
}: A4PreviewProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLElement>(null);
  const [zoomMode, setZoomMode] = useState<"fit" | 0.75 | 0.9 | 1>("fit");
  const [fitScale, setFitScale] = useState(0.76);
  const [sheetHeight, setSheetHeight] = useState(A4_MIN_HEIGHT_PX);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const recalc = () => {
      const available = Math.max(260, viewport.clientWidth - 20);
      const ratio = Math.min(1, available / A4_WIDTH_PX);
      setFitScale(Number(ratio.toFixed(3)));
    };

    recalc();

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(recalc);
      ro.observe(viewport);
      return () => ro.disconnect();
    }
    window.addEventListener("resize", recalc);
    return () => window.removeEventListener("resize", recalc);
  }, []);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    const measure = () => {
      setSheetHeight(Math.max(A4_MIN_HEIGHT_PX, sheet.scrollHeight));
    };
    measure();
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(measure);
      ro.observe(sheet);
      return () => ro.disconnect();
    }
  }, [doc]);

  const activeScale = zoomMode === "fit" ? fitScale : zoomMode;
  const def = TEMPLATE_DEFINITIONS[doc.templateId];
  const authorityLines = doc.authorityHeader
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const cleanAgenda = doc.agenda.map((i) => i.trim()).filter(Boolean);
  const cleanDecisions = doc.decisions.map((i) => i.trim()).filter(Boolean);
  const cleanParticipants = doc.participants.filter(
    (p) => p.name.trim() || p.role.trim() || (p.note && p.note.trim())
  );
  const rubricTotal = getRubricTotalScore(doc.rubricCriteria);
  const blankRows = Array.from({ length: Math.max(0, doc.extraBlankSignRows) });
  const noticeIso = getNoticeDateIso(doc.date, 5);
  const examStats =
    doc.templateId === "analiz" && doc.examAnalysis
      ? getExamAnalysisStats(doc.examAnalysis.questions, doc.examAnalysis.studentCount)
      : null;

  return (
    <div className="print-container flex flex-col gap-3">
      {/* Live A4 Desk Toolbar */}
      <div
        className="surface-card no-print flex flex-wrap items-center justify-between gap-2 px-3 py-2.5"
        aria-label="A4 önizleme ve dışa aktarma araç çubuğu"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="font-mono-code rounded-[6px] border px-2 py-0.5 text-[11px] font-bold"
            style={{
              borderColor: "var(--border-hairline)",
              backgroundColor: "var(--surface-subtle)",
              color: "var(--ink-secondary)",
            }}
          >
            Canlı A4 · Saf Beyaz
          </span>

          <div
            className="inline-flex rounded-[8px] border p-0.5"
            style={{
              borderColor: "var(--border-hairline)",
              backgroundColor: "var(--surface-subtle)",
            }}
            role="group"
            aria-label="Belge yazı tipi"
          >
            {(
              [
                { id: "serif", label: "Resmi Serif" },
                { id: "sans", label: "Modern Sans" },
              ] as const
            ).map((opt) => {
              const active = doc.paperFont === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangePaperFont(opt.id)}
                  className="rounded-[6px] px-2 py-1 text-[11px] font-semibold"
                  style={{
                    backgroundColor: active ? "var(--inv-bg)" : "transparent",
                    color: active ? "var(--inv-ink)" : "var(--ink-secondary)",
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <label className="sr-only" htmlFor="a4-zoom-select">
            A4 yakınlaştırma oranı
          </label>
          <select
            id="a4-zoom-select"
            value={String(zoomMode)}
            onChange={(e) => {
              const val = (e.target as HTMLSelectElement).value;
              setZoomMode(val === "fit" ? "fit" : (Number(val) as 0.75 | 0.9 | 1));
            }}
            className="btn-subtle h-7 px-2 text-[11px] font-semibold"
          >
            <option value="fit">Sığdır ({Math.round(fitScale * 100)}%)</option>
            <option value="0.75">75%</option>
            <option value="0.9">90%</option>
            <option value="1">100%</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onCopyMarkdown}
            className="pressable btn-subtle inline-flex h-7 items-center gap-1 px-2 text-[11px] font-semibold"
            title="Markdown olarak panoya kopyala"
          >
            <IconCopy className="h-3.5 w-3.5" />
            <span>MD</span>
          </button>
          <button
            type="button"
            onClick={onCopyPlainText}
            className="pressable btn-subtle inline-flex h-7 items-center gap-1 px-2 text-[11px] font-semibold"
            title="Düz metin olarak panoya kopyala"
          >
            <IconCopy className="h-3.5 w-3.5" />
            <span>TXT</span>
          </button>
          <button
            type="button"
            onClick={onDownloadMarkdown}
            className="pressable btn-subtle inline-flex h-7 items-center gap-1 px-2 text-[11px] font-semibold"
            title=".md dosyası olarak indir"
          >
            <IconDownload className="h-3.5 w-3.5" />
            <span>.md</span>
          </button>
          <button
            type="button"
            onClick={onDownloadPlainText}
            className="pressable btn-subtle inline-flex h-7 items-center gap-1 px-2 text-[11px] font-semibold"
            title=".txt dosyası olarak indir"
          >
            <IconDownload className="h-3.5 w-3.5" />
            <span>.txt</span>
          </button>
          <button
            type="button"
            onClick={onDownloadJson}
            className="pressable btn-subtle inline-flex h-7 items-center gap-1 px-2 text-[11px] font-semibold"
            title=".json yedek olarak indir"
          >
            <IconDownload className="h-3.5 w-3.5" />
            <span>.json</span>
          </button>
          <button
            type="button"
            onClick={onPrint}
            className="pressable btn-ink inline-flex h-7 items-center gap-1 px-2.5 text-[11px] font-bold"
            title="A4 yazdır veya PDF kaydet"
          >
            <IconPrinter className="h-3.5 w-3.5" />
            <span>PDF / Yazdır</span>
          </button>
        </div>
      </div>

      {/* Pure White A4 Sheet on Desk */}
      <div className="paper-desk">
        <div className="a4-viewport" ref={viewportRef}>
          <div
            className="a4-sheet-scale-wrap"
            style={{
              width: `${Math.round(A4_WIDTH_PX * activeScale)}px`,
              height: `${Math.round(sheetHeight * activeScale)}px`,
              overflow: "visible",
            }}
          >
            <article
              ref={sheetRef}
              id="a4-printable-sheet"
              data-testid="a4-sheet"
              aria-label="Canlı A4 resmi belge önizlemesi"
              className={`a4-sheet ${
                doc.paperFont === "sans" ? "a4-font-sans" : "a4-font-serif"
              }`}
              style={{
                transform: `scale(${activeScale})`,
                transformOrigin: "top left",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* Special Layout for EK-5 2-up cut-sheet mode */}
              {doc.templateId === "ek5" && doc.ek5Data?.doublePerPage ? (
                <div className="flex flex-1 flex-col justify-between gap-4">
                  <Ek5Slip doc={doc} compact={true} />
                  <div
                    style={{
                      borderTop: "1px dashed #000000",
                      textAlign: "center",
                      fontSize: "8pt",
                      paddingTop: "2px",
                    }}
                  >
                    ✂ —————————— Kesim Çizgisi (2. Nüsha) —————————— ✂
                  </div>
                  <Ek5Slip doc={doc} compact={true} />
                </div>
              ) : doc.templateId === "ek5" && doc.ek5Data ? (
                <div className="flex-1">
                  <Ek5Slip doc={doc} compact={false} />
                  {cleanAgenda.length > 0 && (
                    <div style={{ marginTop: "14px" }}>
                      <div className="a4-section-title">{def.agendaLabel}</div>
                      <ol className="a4-list">
                        {cleanAgenda.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                  <div
                    className="a4-sign-block"
                    style={{
                      marginTop: "24px",
                      display: "flex",
                      justifyContent: "flex-end",
                    }}
                  >
                    <div style={{ textAlign: "center", minWidth: "200px" }}>
                      <div style={{ fontWeight: 700, fontSize: "9.8pt" }}>OLUR / UYGUNDUR</div>
                      <div style={{ fontSize: "9.2pt", marginTop: "2px" }}>
                        {formatTurkishDate(doc.date)}
                      </div>
                      <div style={{ marginTop: "26px", fontWeight: 700 }}>
                        {doc.principalName.trim() || "........................"}
                      </div>
                      <div style={{ fontSize: "9.2pt" }}>
                        {doc.principalTitle.trim() || "Okul Müdürü"}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1">
                  {/* Official Top Header */}
                  <div
                    style={{
                      textAlign: "center",
                      borderBottom: "2px solid #000000",
                      paddingBottom: "8px",
                      marginBottom: "10px",
                    }}
                  >
                    {authorityLines.map((line, i) => (
                      <div
                        key={i}
                        style={{
                          fontSize: i === 0 ? "10.5pt" : "10pt",
                          fontWeight: 700,
                          lineHeight: 1.32,
                        }}
                      >
                        {line}
                      </div>
                    ))}
                    <div
                      style={{
                        fontSize: "10.8pt",
                        fontWeight: 700,
                        marginTop: "2px",
                      }}
                    >
                      {doc.schoolName.trim() ||
                        "................................................ OKULU MÜDÜRLÜĞÜ"}
                    </div>
                    <div
                      style={{
                        fontSize: "11.5pt",
                        fontWeight: 700,
                        marginTop: "7px",
                        letterSpacing: "0.02em",
                      }}
                    >
                      {doc.academicYear || "2026-2027"} EĞİTİM-ÖĞRETİM YILI{" "}
                      {doc.term.toLocaleUpperCase("tr-TR")}
                    </div>
                    <div
                      style={{
                        fontSize: "11.8pt",
                        fontWeight: 700,
                        marginTop: "2px",
                        letterSpacing: "0.02em",
                      }}
                    >
                      {def.officialTitle}
                    </div>
                  </div>

                  {/* Metadata Grid */}
                  <table className="a4-meta-table">
                    <tbody>
                      <tr>
                        <th>{def.subjectLabel}</th>
                        <td style={{ width: "33%" }}>{doc.subject.trim() || "—"}</td>
                        <th>Tarih / Saat</th>
                        <td>
                          {formatTurkishDate(doc.date)}
                          {doc.time ? ` · ${doc.time}` : ""}
                        </td>
                      </tr>
                      <tr>
                        <th>{def.gradeLabel}</th>
                        <td>{doc.gradeClass.trim() || "—"}</td>
                        <th>Yer</th>
                        <td>{doc.location.trim() || "—"}</td>
                      </tr>
                      <tr>
                        <th>{def.chairLabel}</th>
                        <td>{doc.chairName.trim() || "—"}</td>
                        <th>Toplantı / Belge No</th>
                        <td>{doc.docNumber.trim() || "—"}</td>
                      </tr>
                      {doc.includeCallNotice &&
                        (doc.templateId === "zumre" || doc.templateId === "sok") &&
                        noticeIso && (
                          <tr>
                            <th>Çağrı / Tebliğ</th>
                            <td colSpan={3}>
                              Toplantı gündemi ve tarihi en az 5 gün önceden (
                              <strong>{formatTurkishDate(noticeIso)}</strong>) üyelere
                              duyurulmuştur.
                            </td>
                          </tr>
                        )}
                    </tbody>
                  </table>

                  {/* Student Info Strip for Rubric */}
                  {def.hasRubric && (
                    <table style={{ marginTop: "8px" }}>
                      <tbody>
                        <tr>
                          <th style={{ width: "18%" }}>Öğrenci Adı Soyadı</th>
                          <td style={{ width: "36%" }}>&nbsp;</td>
                          <th style={{ width: "14%" }}>Sınıf / No</th>
                          <td style={{ width: "14%" }}>&nbsp;</td>
                          <th style={{ width: "10%" }}>Puan</th>
                          <td style={{ width: "8%", textAlign: "center", fontWeight: 700 }}>
                            / {rubricTotal}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  )}

                  {/* Opening / Purpose Paragraph */}
                  {doc.summaryNote.trim() && (
                    <div style={{ marginTop: "10px", textAlign: "justify" }}>
                      <p style={{ margin: 0 }}>{doc.summaryNote.trim()}</p>
                    </div>
                  )}

                  {/* Exam Analysis Matrix */}
                  {doc.templateId === "analiz" && doc.examAnalysis && examStats && (
                    <div>
                      <div className="a4-section-title">
                        Soru ve Kazanım Bazlı Sınav Analizi (Katılım:{" "}
                        {doc.examAnalysis.studentCount} Öğrenci · Sınıf Ort:{" "}
                        {examStats.classAverage} / {examStats.totalMaxScore} · Başarı: %
                        {examStats.successRatePct})
                      </div>
                      <table>
                        <thead>
                          <tr>
                            <th style={{ width: "8%", textAlign: "center" }}>Soru</th>
                            <th style={{ width: "48%" }}>Ölçülen Kazanım / Öğrenme Çıktısı</th>
                            <th style={{ width: "14%", textAlign: "center" }}>Tam Puan</th>
                            <th style={{ width: "15%", textAlign: "center" }}>Sınıf Ort.</th>
                            <th style={{ width: "15%", textAlign: "center" }}>Başarı (%)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {doc.examAnalysis.questions.map((q) => {
                            const rate =
                              q.maxScore > 0
                                ? Math.round((q.avgScore / q.maxScore) * 1000) / 10
                                : 0;
                            return (
                              <tr key={q.id}>
                                <td style={{ textAlign: "center", fontWeight: 700 }}>
                                  {q.questionNo}
                                </td>
                                <td>{q.outcome || "—"}</td>
                                <td style={{ textAlign: "center" }}>{q.maxScore}</td>
                                <td style={{ textAlign: "center" }}>{q.avgScore}</td>
                                <td
                                  style={{
                                    textAlign: "center",
                                    fontWeight: rate < 50 ? 700 : 400,
                                  }}
                                >
                                  %{rate}
                                  {rate < 50 ? " (Telafi)" : ""}
                                </td>
                              </tr>
                            );
                          })}
                          <tr>
                            <td colSpan={2} style={{ textAlign: "right", fontWeight: 700 }}>
                              GENEL TOPLAM / SINIF ORTALAMASI
                            </td>
                            <td style={{ textAlign: "center", fontWeight: 700 }}>
                              {examStats.totalMaxScore}
                            </td>
                            <td style={{ textAlign: "center", fontWeight: 700 }}>
                              {examStats.classAverage}
                            </td>
                            <td style={{ textAlign: "center", fontWeight: 700 }}>
                              %{examStats.successRatePct}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Ders Kesim Summary Table */}
                  {doc.templateId === "kesim" && doc.kesimData && (
                    <div>
                      <div className="a4-section-title">
                        Müfredat ve Başarı Gerçekleşme Tablosu
                      </div>
                      <table>
                        <tbody>
                          <tr>
                            <th style={{ width: "28%" }}>Planlanan / İşlenen Saat</th>
                            <td style={{ width: "22%" }}>
                              {doc.kesimData.plannedHours} / {doc.kesimData.taughtHours} saat
                            </td>
                            <th style={{ width: "28%" }}>Müfredat Tamamlanma</th>
                            <td style={{ width: "22%", fontWeight: 700 }}>
                              %{doc.kesimData.curriculumCompletionPct}
                            </td>
                          </tr>
                          <tr>
                            <th>Toplam / Başarılı Öğrenci</th>
                            <td>
                              {doc.kesimData.passingStudents} / {doc.kesimData.totalStudents}{" "}
                              (
                              {doc.kesimData.totalStudents > 0
                                ? `%${
                                    Math.round(
                                      (doc.kesimData.passingStudents /
                                        doc.kesimData.totalStudents) *
                                        1000
                                    ) / 10
                                  }`
                                : "—"}
                              )
                            </td>
                            <th>Ders Kitabı / Materyal</th>
                            <td>{doc.kesimData.textbookStatus || "—"}</td>
                          </tr>
                          <tr>
                            <th>İşlenemeyen Konu / Gerekçe</th>
                            <td colSpan={3}>{doc.kesimData.uncoveredTopicsReason || "—"}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Agenda / Learning Outcomes */}
                  {cleanAgenda.length > 0 && (
                    <div>
                      <div className="a4-section-title">{def.agendaLabel}</div>
                      <ol className="a4-list">
                        {cleanAgenda.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {/* Rubric Matrix Table */}
                  {def.hasRubric && doc.rubricCriteria.length > 0 && (
                    <div>
                      <div className="a4-section-title">
                        Dereceli Puanlama Ölçütleri (Toplam: {rubricTotal} Puan)
                      </div>
                      <table>
                        <thead>
                          <tr>
                            <th style={{ width: "18%" }}>Ölçüt</th>
                            <th style={{ width: "18%" }}>Yetersiz (1)</th>
                            <th style={{ width: "18%" }}>Geliştirilebilir (2)</th>
                            <th style={{ width: "18%" }}>İyi (3)</th>
                            <th style={{ width: "18%" }}>Çok İyi (4)</th>
                            <th style={{ width: "10%", textAlign: "center" }}>Puan</th>
                          </tr>
                        </thead>
                        <tbody>
                          {doc.rubricCriteria.map((row) => (
                            <tr key={row.id}>
                              <td style={{ fontWeight: 700 }}>{row.title || "—"}</td>
                              <td>{row.level1 || "—"}</td>
                              <td>{row.level2 || "—"}</td>
                              <td>{row.level3 || "—"}</td>
                              <td>{row.level4 || "—"}</td>
                              <td style={{ textAlign: "center", fontWeight: 700 }}>
                                ____ / {row.maxScore}
                              </td>
                            </tr>
                          ))}
                          <tr>
                            <td colSpan={5} style={{ textAlign: "right", fontWeight: 700 }}>
                              TOPLAM PUAN
                            </td>
                            <td style={{ textAlign: "center", fontWeight: 700 }}>
                              ____ / {rubricTotal}
                            </td>
                          </tr>
                        </tbody>
                      </table>

                      {doc.includeSelfPeerEval && (
                        <table style={{ marginTop: "8px" }}>
                          <thead>
                            <tr>
                              <th colSpan={2}>
                                Türkiye Yüzyılı Maarif Modeli — Öz Değerlendirme ve Yapıcı Geri Bildirim
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <th style={{ width: "32%" }}>Öğrenci Öz Değerlendirmesi</th>
                              <td style={{ height: "28px" }}>
                                Güçlü yönlerim / geliştireceğim alan:
                              </td>
                            </tr>
                            <tr>
                              <th>Öğretmen Yapıcı Geri Bildirimi</th>
                              <td style={{ height: "28px" }}>&nbsp;</td>
                            </tr>
                          </tbody>
                        </table>
                      )}
                    </div>
                  )}

                  {/* Decisions / Implementation Notes */}
                  {cleanDecisions.length > 0 && (
                    <div>
                      <div className="a4-section-title">{def.decisionsLabel}</div>
                      <ol className="a4-list">
                        {cleanDecisions.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {/* KVKK Consent Box for Veli / Kulüp */}
                  {doc.kvkkConsentIncluded &&
                    (doc.templateId === "veli" || doc.templateId === "kulup") && (
                      <div
                        className="a4-sign-block"
                        style={{
                          marginTop: "10px",
                          border: "1px solid #000000",
                          padding: "6px 8px",
                          fontSize: "9pt",
                        }}
                      >
                        <strong>6698 Sayılı KVKK Görsel Paylaşım Tercihi:</strong> Okul ve kulüp
                        etkinliklerinde çekilecek fotoğraf/videoların yalnızca okulun resmî
                        kanallarında eğitim amaçlı paylaşılmasına ilişkin veli tercihi:{" "}
                        <strong>[ &nbsp; ] İzin Veriyorum &nbsp;&nbsp; [ &nbsp; ] İzin Vermiyorum</strong>
                      </div>
                    )}

                  {/* Participants & Signature Table */}
                  {(cleanParticipants.length > 0 || blankRows.length > 0) && (
                    <div className="a4-sign-block">
                      <div className="a4-section-title">{def.participantsLabel}</div>
                      <table>
                        <thead>
                          {def.showParticipantNote ? (
                            <tr>
                              <th style={{ width: "7%", textAlign: "center" }}>Sıra</th>
                              <th style={{ width: "26%" }}>{def.participantRoleLabel}</th>
                              <th style={{ width: "26%" }}>{def.participantNameLabel}</th>
                              <th style={{ width: "19%" }}>Yakınlık / Not</th>
                              <th style={{ width: "22%", textAlign: "center" }}>İmza</th>
                            </tr>
                          ) : (
                            <tr>
                              <th style={{ width: "8%", textAlign: "center" }}>Sıra</th>
                              <th style={{ width: "33%" }}>{def.participantNameLabel}</th>
                              <th style={{ width: "37%" }}>{def.participantRoleLabel}</th>
                              <th style={{ width: "22%", textAlign: "center" }}>İmza</th>
                            </tr>
                          )}
                        </thead>
                        <tbody>
                          {cleanParticipants.map((row, idx) =>
                            def.showParticipantNote ? (
                              <tr key={row.id}>
                                <td style={{ textAlign: "center" }}>{idx + 1}</td>
                                <td>{row.role || ""}</td>
                                <td>{row.name || ""}</td>
                                <td>{row.note || ""}</td>
                                <td style={{ height: "26px" }}>&nbsp;</td>
                              </tr>
                            ) : (
                              <tr key={row.id}>
                                <td style={{ textAlign: "center" }}>{idx + 1}</td>
                                <td>{row.name || ""}</td>
                                <td>{row.role || ""}</td>
                                <td style={{ height: "28px" }}>&nbsp;</td>
                              </tr>
                            )
                          )}
                          {blankRows.map((_, bIdx) => {
                            const seq = cleanParticipants.length + bIdx + 1;
                            return def.showParticipantNote ? (
                              <tr key={`blank-${bIdx}`}>
                                <td style={{ textAlign: "center" }}>{seq}</td>
                                <td style={{ height: "25px" }}>&nbsp;</td>
                                <td>&nbsp;</td>
                                <td>&nbsp;</td>
                                <td>&nbsp;</td>
                              </tr>
                            ) : (
                              <tr key={`blank-${bIdx}`}>
                                <td style={{ textAlign: "center" }}>{seq}</td>
                                <td style={{ height: "27px" }}>&nbsp;</td>
                                <td>&nbsp;</td>
                                <td>&nbsp;</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Principal Approval Block */}
                  <div
                    className="a4-sign-block"
                    style={{
                      marginTop: "20px",
                      display: "flex",
                      justifyContent: def.hasRubric ? "space-between" : "flex-end",
                      alignItems: "flex-start",
                      gap: "24px",
                    }}
                  >
                    {def.hasRubric && (
                      <div style={{ textAlign: "center", minWidth: "180px" }}>
                        <div style={{ fontWeight: 700, fontSize: "9.8pt" }}>
                          {def.chairLabel}
                        </div>
                        <div style={{ marginTop: "26px", fontWeight: 700 }}>
                          {doc.chairName.trim() || "........................"}
                        </div>
                        <div className="a4-muted" style={{ fontSize: "9pt" }}>
                          İmza
                        </div>
                      </div>
                    )}

                    <div style={{ textAlign: "center", minWidth: "200px" }}>
                      <div style={{ fontWeight: 700, fontSize: "9.8pt" }}>
                        {doc.templateId === "kulup" ? "OLUR / UYGUNDUR" : "UYGUNDUR"}
                      </div>
                      <div style={{ fontSize: "9.2pt", marginTop: "2px" }}>
                        {formatTurkishDate(doc.date)}
                      </div>
                      <div style={{ marginTop: "26px", fontWeight: 700 }}>
                        {doc.principalName.trim() || "........................"}
                      </div>
                      <div style={{ fontSize: "9.2pt" }}>
                        {doc.principalTitle.trim() || "Okul Müdürü"}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Footer Page / Paraf Strip */}
              {doc.showFooterPageInfo !== false && (
                <div
                  style={{
                    marginTop: "14px",
                    paddingTop: "6px",
                    borderTop: "1px solid #000000",
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "8pt",
                  }}
                >
                  <span>
                    {doc.schoolName.trim() || "BozkırEdu Evrak"} · {def.shortTitle} (
                    {doc.docNumber || doc.academicYear})
                  </span>
                  <span>Paraf: __________</span>
                </div>
              )}
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
