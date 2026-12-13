export type TemplateId =
  | "zumre"
  | "veli"
  | "rubrik"
  | "kulup"
  | "sok"
  | "analiz"
  | "ek5"
  | "kesim";

export type TermOption =
  | "1. Dönem"
  | "2. Dönem"
  | "Sene Başı"
  | "Sene Sonu"
  | "Kasım Ara Dönem"
  | "Nisan Ara Dönem";

export type PaperFont = "serif" | "sans";

export type ThemePresetId =
  | "bw-light"
  | "bw-dark"
  | "paper"
  | "slate"
  | "midnight"
  | "amber";

export interface SchoolProfile {
  authorityHeader: string;
  schoolName: string;
  principalName: string;
  principalTitle: string;
}

export interface ParticipantRow {
  id: string;
  name: string;
  role: string;
  note?: string;
}

export interface RubricCriterion {
  id: string;
  title: string;
  maxScore: number;
  level1: string;
  level2: string;
  level3: string;
  level4: string;
}

export interface ExamQuestionRow {
  id: string;
  questionNo: string;
  outcome: string;
  maxScore: number;
  avgScore: number;
}

export interface ExamAnalysisData {
  studentCount: number;
  questions: ExamQuestionRow[];
}

export type TransportType =
  | "Okul Servisi"
  | "Turizm Firması"
  | "Toplu Taşıma"
  | "Diğer";

export interface Ek5PermissionData {
  eventName: string;
  destination: string;
  departureTime: string;
  returnTime: string;
  transportType: TransportType;
  transportOther: string;
  responsibleTeachers: string;
  doublePerPage: boolean;
}

export interface KesimReportData {
  plannedHours: number;
  taughtHours: number;
  curriculumCompletionPct: number;
  totalStudents: number;
  passingStudents: number;
  uncoveredTopicsReason: string;
  textbookStatus: string;
}

export interface EvrakDocument {
  id: string;
  templateId: TemplateId;
  title: string;
  authorityHeader: string;
  schoolName: string;
  academicYear: string;
  term: TermOption;
  subject: string;
  gradeClass: string;
  date: string;
  time: string;
  location: string;
  docNumber: string;
  chairName: string;
  principalName: string;
  principalTitle: string;
  summaryNote: string;
  agenda: string[];
  decisions: string[];
  rubricCriteria: RubricCriterion[];
  participants: ParticipantRow[];
  extraBlankSignRows: number;
  paperFont: PaperFont;
  kvkkConsentIncluded?: boolean;
  includeSelfPeerEval?: boolean;
  includeCallNotice?: boolean;
  showFooterPageInfo?: boolean;
  examAnalysis?: ExamAnalysisData;
  ek5Data?: Ek5PermissionData;
  kesimData?: KesimReportData;
  updatedAt: string;
}

export interface SavedDraftSummary {
  id: string;
  templateId: TemplateId;
  title: string;
  schoolName: string;
  academicYear: string;
  updatedAt: string;
}

export interface BackupPayload {
  app: "bozkiredu-evrak";
  version: 1;
  exportedAt: string;
  activeDocument: EvrakDocument;
  drafts: EvrakDocument[];
}

export type AiGenerationScope = "agenda" | "decisions" | "rubric" | "all";

export interface OpenRouterModelOption {
  id: string;
  label: string;
  contextLength?: number;
  isDefault?: boolean;
  isFree?: boolean;
}

export interface AiGeneratedResult {
  summaryNote?: string;
  agenda?: string[];
  decisions?: string[];
  rubricCriteria?: Omit<RubricCriterion, "id">[];
}
