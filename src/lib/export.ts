import type {
  BackupPayload,
  Ek5PermissionData,
  EvrakDocument,
  ExamAnalysisData,
  KesimReportData,
  TemplateId,
  TransportType,
} from "../types/document";
import {
  TEMPLATE_DEFINITIONS,
  TEMPLATE_ORDER,
  TERM_OPTIONS,
  createEmptyDocument,
  createUid,
  formatTurkishDate,
  getExamAnalysisStats,
  getNoticeDateIso,
  getRubricTotalScore,
} from "./templates";

const VALID_TEMPLATES = new Set<string>(TEMPLATE_ORDER);
const VALID_TERMS = new Set<string>(TERM_OPTIONS);
const VALID_TRANSPORTS = new Set<string>([
  "Okul Servisi",
  "Turizm Firması",
  "Toplu Taşıma",
  "Diğer",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sanitizeString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function sanitizeNumber(value: unknown, fallback: number, min = 0, max = 10000): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

function sanitizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function sanitizeExamAnalysis(raw: unknown, fallback?: ExamAnalysisData): ExamAnalysisData | undefined {
  if (!isRecord(raw)) return fallback;
  const questions = Array.isArray(raw.questions)
    ? raw.questions.filter(isRecord).map((q, idx) => ({
        id: sanitizeString(q.id) || createUid("q"),
        questionNo: sanitizeString(q.questionNo, String(idx + 1)),
        outcome: sanitizeString(q.outcome),
        maxScore: sanitizeNumber(q.maxScore, 20, 0, 100),
        avgScore: sanitizeNumber(q.avgScore, 0, 0, 100),
      }))
    : fallback?.questions ?? [];
  return {
    studentCount: Math.round(sanitizeNumber(raw.studentCount, fallback?.studentCount ?? 28, 1, 500)),
    questions,
  };
}

function sanitizeEk5(raw: unknown, fallback?: Ek5PermissionData): Ek5PermissionData | undefined {
  if (!isRecord(raw)) return fallback;
  const tr = sanitizeString(raw.transportType, fallback?.transportType ?? "Okul Servisi");
  return {
    eventName: sanitizeString(raw.eventName, fallback?.eventName ?? ""),
    destination: sanitizeString(raw.destination, fallback?.destination ?? ""),
    departureTime: sanitizeString(raw.departureTime, fallback?.departureTime ?? "09:00"),
    returnTime: sanitizeString(raw.returnTime, fallback?.returnTime ?? "16:00"),
    transportType: (VALID_TRANSPORTS.has(tr) ? tr : "Okul Servisi") as TransportType,
    transportOther: sanitizeString(raw.transportOther, fallback?.transportOther ?? ""),
    responsibleTeachers: sanitizeString(raw.responsibleTeachers, fallback?.responsibleTeachers ?? ""),
    doublePerPage: typeof raw.doublePerPage === "boolean" ? raw.doublePerPage : Boolean(fallback?.doublePerPage),
  };
}

function sanitizeKesim(raw: unknown, fallback?: KesimReportData): KesimReportData | undefined {
  if (!isRecord(raw)) return fallback;
  return {
    plannedHours: sanitizeNumber(raw.plannedHours, fallback?.plannedHours ?? 72, 0, 1000),
    taughtHours: sanitizeNumber(raw.taughtHours, fallback?.taughtHours ?? 72, 0, 1000),
    curriculumCompletionPct: sanitizeNumber(
      raw.curriculumCompletionPct,
      fallback?.curriculumCompletionPct ?? 100,
      0,
      100
    ),
    totalStudents: Math.round(sanitizeNumber(raw.totalStudents, fallback?.totalStudents ?? 30, 0, 5000)),
    passingStudents: Math.round(sanitizeNumber(raw.passingStudents, fallback?.passingStudents ?? 28, 0, 5000)),
    uncoveredTopicsReason: sanitizeString(raw.uncoveredTopicsReason, fallback?.uncoveredTopicsReason ?? ""),
    textbookStatus: sanitizeString(raw.textbookStatus, fallback?.textbookStatus ?? ""),
  };
}

export function sanitizeDocument(raw: unknown): EvrakDocument | null {
  if (!isRecord(raw)) return null;
  const tplRaw = sanitizeString(raw.templateId);
  if (!VALID_TEMPLATES.has(tplRaw)) return null;
  const templateId = tplRaw as TemplateId;
  const base = createEmptyDocument(templateId);

  const participants = Array.isArray(raw.participants)
    ? raw.participants
        .filter(isRecord)
        .map((row) => ({
          id: sanitizeString(row.id) || createUid("part"),
          name: sanitizeString(row.name),
          role: sanitizeString(row.role),
          note: sanitizeString(row.note),
        }))
    : base.participants;

  const rubricCriteria = Array.isArray(raw.rubricCriteria)
    ? raw.rubricCriteria
        .filter(isRecord)
        .map((row) => ({
          id: sanitizeString(row.id) || createUid("crit"),
          title: sanitizeString(row.title),
          maxScore: sanitizeNumber(row.maxScore, 20, 0, 100),
          level1: sanitizeString(row.level1),
          level2: sanitizeString(row.level2),
          level3: sanitizeString(row.level3),
          level4: sanitizeString(row.level4),
        }))
    : base.rubricCriteria;

  const termCandidate = sanitizeString(raw.term, base.term);

  return {
    ...base,
    id: sanitizeString(raw.id) || createUid("doc"),
    templateId,
    title: sanitizeString(raw.title, base.title),
    authorityHeader: sanitizeString(raw.authorityHeader, base.authorityHeader),
    schoolName: sanitizeString(raw.schoolName),
    academicYear: sanitizeString(raw.academicYear, "2026-2027"),
    term: (VALID_TERMS.has(termCandidate) ? termCandidate : base.term) as EvrakDocument["term"],
    subject: sanitizeString(raw.subject),
    gradeClass: sanitizeString(raw.gradeClass),
    date: sanitizeString(raw.date, base.date),
    time: sanitizeString(raw.time, base.time),
    location: sanitizeString(raw.location),
    docNumber: sanitizeString(raw.docNumber),
    chairName: sanitizeString(raw.chairName),
    principalName: sanitizeString(raw.principalName),
    principalTitle: sanitizeString(raw.principalTitle, "Okul Müdürü"),
    summaryNote: sanitizeString(raw.summaryNote),
    agenda: sanitizeStringArray(raw.agenda),
    decisions: sanitizeStringArray(raw.decisions),
    rubricCriteria,
    participants,
    extraBlankSignRows: Math.round(sanitizeNumber(raw.extraBlankSignRows, base.extraBlankSignRows, 0, 25)),
    paperFont: raw.paperFont === "sans" ? "sans" : "serif",
    kvkkConsentIncluded:
      typeof raw.kvkkConsentIncluded === "boolean"
        ? raw.kvkkConsentIncluded
        : base.kvkkConsentIncluded,
    includeSelfPeerEval:
      typeof raw.includeSelfPeerEval === "boolean"
        ? raw.includeSelfPeerEval
        : base.includeSelfPeerEval,
    includeCallNotice:
      typeof raw.includeCallNotice === "boolean"
        ? raw.includeCallNotice
        : base.includeCallNotice,
    showFooterPageInfo:
      typeof raw.showFooterPageInfo === "boolean"
        ? raw.showFooterPageInfo
        : base.showFooterPageInfo,
    examAnalysis: sanitizeExamAnalysis(raw.examAnalysis, base.examAnalysis),
    ek5Data: sanitizeEk5(raw.ek5Data, base.ek5Data),
    kesimData: sanitizeKesim(raw.kesimData, base.kesimData),
    updatedAt: sanitizeString(raw.updatedAt, new Date().toISOString()),
  };
}

export function buildBackupJson(
  activeDocument: EvrakDocument,
  drafts: EvrakDocument[]
): string {
  const payload: BackupPayload = {
    app: "bozkiredu-evrak",
    version: 1,
    exportedAt: new Date().toISOString(),
    activeDocument,
    drafts,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseBackupOrDocumentJson(rawText: string): {
  activeDocument: EvrakDocument;
  drafts: EvrakDocument[];
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error("Geçersiz JSON dosyası. Dosya bozuk veya eksik olabilir.");
  }

  if (isRecord(parsed) && parsed.app === "bozkiredu-evrak") {
    const activeDocument = sanitizeDocument(parsed.activeDocument);
    const drafts = Array.isArray(parsed.drafts)
      ? parsed.drafts.map(sanitizeDocument).filter((d): d is EvrakDocument => d !== null)
      : [];
    if (!activeDocument && drafts.length === 0) {
      throw new Error("Yedek dosyasında geçerli bir BozkırEdu Evrak belgesi bulunamadı.");
    }
    return {
      activeDocument: activeDocument ?? drafts[0],
      drafts,
    };
  }

  const singleDoc = sanitizeDocument(parsed);
  if (singleDoc) {
    return {
      activeDocument: singleDoc,
      drafts: [singleDoc],
    };
  }

  throw new Error("Bu JSON dosyası BozkırEdu Evrak şemasıyla uyumlu değil.");
}

function escapeMdCell(text: string): string {
  return text.replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim() || "—";
}

export function documentToMarkdown(doc: EvrakDocument): string {
  const def = TEMPLATE_DEFINITIONS[doc.templateId];
  const lines: string[] = [];

  if (doc.authorityHeader.trim()) {
    lines.push(...doc.authorityHeader.trim().split(/\r?\n/).map((line) => `**${line.trim()}**`));
  }
  if (doc.schoolName.trim()) {
    lines.push(`**${doc.schoolName.trim()}**`);
  }
  lines.push("");
  lines.push(`# ${def.officialTitle}`);
  lines.push("");
  lines.push("| Alan | Bilgi |");
  lines.push("| :--- | :--- |");
  lines.push(`| Eğitim-Öğretim Yılı | ${escapeMdCell(doc.academicYear)} |`);
  lines.push(`| Dönem | ${escapeMdCell(doc.term)} |`);
  lines.push(`| ${def.subjectLabel} | ${escapeMdCell(doc.subject)} |`);
  lines.push(`| ${def.gradeLabel} | ${escapeMdCell(doc.gradeClass)} |`);
  lines.push(`| Tarih / Saat | ${formatTurkishDate(doc.date)} ${doc.time ? `· ${doc.time}` : ""} |`);
  lines.push(`| Yer | ${escapeMdCell(doc.location)} |`);
  lines.push(`| Belge / Toplantı No | ${escapeMdCell(doc.docNumber)} |`);
  lines.push(`| ${def.chairLabel} | ${escapeMdCell(doc.chairName)} |`);

  if (doc.includeCallNotice && (doc.templateId === "zumre" || doc.templateId === "sok")) {
    const noticeIso = getNoticeDateIso(doc.date, 5);
    if (noticeIso) {
      lines.push(`| En Geç Duyuru / Tebliğ Tarihi (5 Gün) | ${formatTurkishDate(noticeIso)} |`);
    }
  }

  if (doc.summaryNote.trim()) {
    lines.push("");
    lines.push(`## ${def.summaryLabel}`);
    lines.push("");
    lines.push(doc.summaryNote.trim());
  }

  if (doc.templateId === "ek5" && doc.ek5Data) {
    lines.push("");
    lines.push("## Etkinlik / Gezi ve Veli Onay Bilgileri");
    lines.push("");
    lines.push(`- **Etkinlik / Gezi:** ${doc.ek5Data.eventName || doc.subject || "—"}`);
    lines.push(`- **Gidilecek Yer:** ${doc.ek5Data.destination || doc.location || "—"}`);
    lines.push(`- **Gidiş – Dönüş Saati:** ${doc.ek5Data.departureTime} – ${doc.ek5Data.returnTime}`);
    lines.push(
      `- **Ulaşım Şekli:** ${doc.ek5Data.transportType}${doc.ek5Data.transportOther ? ` (${doc.ek5Data.transportOther})` : ""}`
    );
    lines.push(`- **Sorumlu Öğretmen(ler):** ${doc.ek5Data.responsibleTeachers || doc.chairName || "—"}`);
  }

  if (doc.templateId === "analiz" && doc.examAnalysis) {
    const stats = getExamAnalysisStats(doc.examAnalysis.questions, doc.examAnalysis.studentCount);
    lines.push("");
    lines.push(
      `## Soru ve Kazanım Bazlı Sınav Analizi (Katılım: ${doc.examAnalysis.studentCount} Öğrenci · Ortalama: ${stats.classAverage} / ${stats.totalMaxScore} · Başarı: %${stats.successRatePct})`
    );
    lines.push("");
    lines.push("| Soru | Ölçülen Kazanım / Öğrenme Çıktısı | Tam Puan | Sınıf Ort. | Başarı (%) |");
    lines.push("| :---: | :--- | :---: | :---: | :---: |");
    for (const q of doc.examAnalysis.questions) {
      const rate = q.maxScore > 0 ? Math.round((q.avgScore / q.maxScore) * 1000) / 10 : 0;
      lines.push(
        `| ${escapeMdCell(q.questionNo)} | ${escapeMdCell(q.outcome)} | ${q.maxScore} | ${q.avgScore} | %${rate} |`
      );
    }
  }

  if (doc.templateId === "kesim" && doc.kesimData) {
    const passRate =
      doc.kesimData.totalStudents > 0
        ? Math.round((doc.kesimData.passingStudents / doc.kesimData.totalStudents) * 1000) / 10
        : 0;
    lines.push("");
    lines.push("## Ders Kesim ve Müfredat Gerçekleşme Özeti");
    lines.push("");
    lines.push(`- **Planlanan / İşlenen Ders Saati:** ${doc.kesimData.plannedHours} / ${doc.kesimData.taughtHours} saat`);
    lines.push(`- **Müfredat Tamamlanma Oranı:** %${doc.kesimData.curriculumCompletionPct}`);
    lines.push(`- **Başarılı Öğrenci Sayısı:** ${doc.kesimData.passingStudents} / ${doc.kesimData.totalStudents} (%${passRate})`);
    lines.push(`- **Ders Kitabı / Materyal Durumu:** ${doc.kesimData.textbookStatus || "—"}`);
    lines.push(`- **İşlenemeyen Konular / Gerekçe:** ${doc.kesimData.uncoveredTopicsReason || "—"}`);
  }

  const cleanAgenda = doc.agenda.map((item) => item.trim()).filter(Boolean);
  if (cleanAgenda.length > 0) {
    lines.push("");
    lines.push(`## ${def.agendaLabel}`);
    lines.push("");
    cleanAgenda.forEach((item, idx) => {
      lines.push(`${idx + 1}. ${item}`);
    });
  }

  if (def.hasRubric && doc.rubricCriteria.length > 0) {
    lines.push("");
    lines.push(`## Dereceli Puanlama Anahtarı (Toplam: ${getRubricTotalScore(doc.rubricCriteria)} Puan)`);
    lines.push("");
    lines.push("| Ölçüt | Puan | Yetersiz (1) | Geliştirilebilir (2) | İyi (3) | Çok İyi (4) |");
    lines.push("| :--- | :---: | :--- | :--- | :--- | :--- |");
    for (const row of doc.rubricCriteria) {
      lines.push(
        `| ${escapeMdCell(row.title)} | ${row.maxScore} | ${escapeMdCell(row.level1)} | ${escapeMdCell(row.level2)} | ${escapeMdCell(row.level3)} | ${escapeMdCell(row.level4)} |`
      );
    }
    if (doc.includeSelfPeerEval) {
      lines.push("");
      lines.push("### Öz / Akran Değerlendirme ve Yapıcı Geri Bildirim");
      lines.push("- Güçlü yönlerim / öğrenme kanıtlarım: ______________________________");
      lines.push("- Geliştirilmesi gereken yönler ve öğretmen geri bildirimi: ______________________________");
    }
  }

  const cleanDecisions = doc.decisions.map((item) => item.trim()).filter(Boolean);
  if (cleanDecisions.length > 0) {
    lines.push("");
    lines.push(`## ${def.decisionsLabel}`);
    lines.push("");
    cleanDecisions.forEach((item, idx) => {
      lines.push(`${idx + 1}. ${item}`);
    });
  }

  if (doc.kvkkConsentIncluded && (doc.templateId === "veli" || doc.templateId === "kulup" || doc.templateId === "ek5")) {
    lines.push("");
    lines.push("## 6698 Sayılı KVKK Görsel Paylaşım Tercihi");
    lines.push("Etkinlik/okul faaliyetlerinde çekilecek fotoğraf ve videoların yalnızca okulun resmî kanallarında eğitim amaçlı paylaşılmasına: `[ ] İzin Veriyorum`  `[ ] İzin Vermiyorum`");
  }

  const cleanParticipants = doc.participants.filter((p) => p.name.trim() || p.role.trim());
  if (cleanParticipants.length > 0 || doc.extraBlankSignRows > 0) {
    lines.push("");
    lines.push(`## ${def.participantsLabel}`);
    lines.push("");
    if (def.showParticipantNote) {
      lines.push(`| Sıra | ${def.participantRoleLabel} | ${def.participantNameLabel} | Yakınlık / Not | İmza |`);
      lines.push("| :---: | :--- | :--- | :--- | :---: |");
      cleanParticipants.forEach((row, idx) => {
        lines.push(
          `| ${idx + 1} | ${escapeMdCell(row.role)} | ${escapeMdCell(row.name)} | ${escapeMdCell(row.note || "")} | |`
        );
      });
    } else {
      lines.push(`| Sıra | ${def.participantNameLabel} | ${def.participantRoleLabel} | İmza |`);
      lines.push("| :---: | :--- | :--- | :---: |");
      cleanParticipants.forEach((row, idx) => {
        lines.push(`| ${idx + 1} | ${escapeMdCell(row.name)} | ${escapeMdCell(row.role)} | |`);
      });
    }
    for (let i = 0; i < doc.extraBlankSignRows; i++) {
      const num = cleanParticipants.length + i + 1;
      lines.push(def.showParticipantNote ? `| ${num} | | | | |` : `| ${num} | | | |`);
    }
  }

  if (doc.principalName.trim()) {
    lines.push("");
    lines.push("---");
    lines.push("");
    lines.push(`**UYGUNDUR** (${formatTurkishDate(doc.date)})`);
    lines.push(`${doc.principalName.trim()} — ${doc.principalTitle.trim() || "Okul Müdürü"}`);
  }

  return lines.join("\n").trim() + "\n";
}

export function documentToPlainText(doc: EvrakDocument): string {
  const def = TEMPLATE_DEFINITIONS[doc.templateId];
  const lines: string[] = [];

  if (doc.authorityHeader.trim()) {
    lines.push(doc.authorityHeader.trim());
  }
  if (doc.schoolName.trim()) {
    lines.push(doc.schoolName.trim());
  }
  lines.push("");
  lines.push(def.officialTitle);
  lines.push("=".repeat(Math.min(64, def.officialTitle.length)));
  lines.push(`Eğitim-Öğretim Yılı : ${doc.academicYear}`);
  lines.push(`Dönem               : ${doc.term}`);
  lines.push(`${def.subjectLabel.padEnd(20)}: ${doc.subject || "-"}`);
  lines.push(`${def.gradeLabel.padEnd(20)}: ${doc.gradeClass || "-"}`);
  lines.push(`Tarih / Saat        : ${formatTurkishDate(doc.date)}${doc.time ? ` / ${doc.time}` : ""}`);
  lines.push(`Yer                 : ${doc.location || "-"}`);
  lines.push(`Belge / No          : ${doc.docNumber || "-"}`);
  lines.push(`${def.chairLabel.padEnd(20)}: ${doc.chairName || "-"}`);

  if (doc.summaryNote.trim()) {
    lines.push("");
    lines.push(def.summaryLabel.toUpperCase());
    lines.push(doc.summaryNote.trim());
  }

  if (doc.templateId === "analiz" && doc.examAnalysis) {
    const stats = getExamAnalysisStats(doc.examAnalysis.questions, doc.examAnalysis.studentCount);
    lines.push("");
    lines.push(
      `SINAV ANALİZİ (Katılım: ${doc.examAnalysis.studentCount} · Ort: ${stats.classAverage}/${stats.totalMaxScore} · Başarı: %${stats.successRatePct})`
    );
    for (const q of doc.examAnalysis.questions) {
      const rate = q.maxScore > 0 ? Math.round((q.avgScore / q.maxScore) * 1000) / 10 : 0;
      lines.push(`- Soru ${q.questionNo}: ${q.outcome} | Ort: ${q.avgScore}/${q.maxScore} (%${rate})`);
    }
  }

  if (doc.templateId === "kesim" && doc.kesimData) {
    lines.push("");
    lines.push("DERS KESİM ÖZETİ");
    lines.push(`- Planlanan / İşlenen: ${doc.kesimData.plannedHours} / ${doc.kesimData.taughtHours} saat (%${doc.kesimData.curriculumCompletionPct})`);
    lines.push(`- Başarılı Öğrenci: ${doc.kesimData.passingStudents} / ${doc.kesimData.totalStudents}`);
    lines.push(`- Gerekçe / Not: ${doc.kesimData.uncoveredTopicsReason || "-"}`);
  }

  const cleanAgenda = doc.agenda.map((item) => item.trim()).filter(Boolean);
  if (cleanAgenda.length > 0) {
    lines.push("");
    lines.push(def.agendaLabel.toUpperCase());
    cleanAgenda.forEach((item, idx) => lines.push(`${idx + 1}. ${item}`));
  }

  if (def.hasRubric && doc.rubricCriteria.length > 0) {
    lines.push("");
    lines.push(`DERECELİ PUANLAMA ANAHTARI (TOPLAM: ${getRubricTotalScore(doc.rubricCriteria)} PUAN)`);
    doc.rubricCriteria.forEach((row, idx) => {
      lines.push(`${idx + 1}. ${row.title} (${row.maxScore} puan)`);
      lines.push(`   - Yetersiz (1): ${row.level1}`);
      lines.push(`   - Geliştirilebilir (2): ${row.level2}`);
      lines.push(`   - İyi (3): ${row.level3}`);
      lines.push(`   - Çok İyi (4): ${row.level4}`);
    });
  }

  const cleanDecisions = doc.decisions.map((item) => item.trim()).filter(Boolean);
  if (cleanDecisions.length > 0) {
    lines.push("");
    lines.push(def.decisionsLabel.toUpperCase());
    cleanDecisions.forEach((item, idx) => lines.push(`${idx + 1}. ${item}`));
  }

  const cleanParticipants = doc.participants.filter((p) => p.name.trim() || p.role.trim());
  if (cleanParticipants.length > 0) {
    lines.push("");
    lines.push(def.participantsLabel.toUpperCase());
    cleanParticipants.forEach((p, idx) => {
      const extra = p.note ? ` (${p.note})` : "";
      lines.push(`${idx + 1}. ${p.name || "................"} — ${p.role || "................"}${extra}  [İmza: ____________]`);
    });
  }

  if (doc.principalName.trim()) {
    lines.push("");
    lines.push(`UYGUNDUR (${formatTurkishDate(doc.date)})`);
    lines.push(`${doc.principalName.trim()} — ${doc.principalTitle.trim() || "Okul Müdürü"}`);
  }

  return lines.join("\n").trim() + "\n";
}

export function makeSafeFilename(doc: EvrakDocument, ext: "json" | "md" | "txt"): string {
  const trMap: Record<string, string> = {
    ç: "c",
    ğ: "g",
    ı: "i",
    ö: "o",
    ş: "s",
    ü: "u",
    Ç: "c",
    Ğ: "g",
    İ: "i",
    Ö: "o",
    Ş: "s",
    Ü: "u",
  };
  const base = (doc.title || doc.templateId)
    .replace(/[çğıöşüÇĞİÖŞÜ]/g, (ch) => trMap[ch] ?? ch)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);

  return `${base || doc.templateId}.${ext}`;
}

export function triggerFileDownload(
  filename: string,
  content: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 500);
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}
