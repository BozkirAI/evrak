import type {
  Ek5PermissionData,
  EvrakDocument,
  ExamQuestionRow,
  KesimReportData,
  RubricCriterion,
  TemplateId,
  TermOption,
} from "../types/document";

export interface TemplateDefinition {
  id: TemplateId;
  code: string;
  shortTitle: string;
  officialTitle: string;
  description: string;
  chairLabel: string;
  subjectLabel: string;
  subjectPlaceholder: string;
  gradeLabel: string;
  gradePlaceholder: string;
  summaryLabel: string;
  summaryPlaceholder: string;
  agendaLabel: string;
  decisionsLabel: string;
  participantsLabel: string;
  participantNameLabel: string;
  participantRoleLabel: string;
  showParticipantNote: boolean;
  hasRubric: boolean;
}

export const TERM_OPTIONS: TermOption[] = [
  "1. Dönem",
  "2. Dönem",
  "Sene Başı",
  "Sene Sonu",
  "Kasım Ara Dönem",
  "Nisan Ara Dönem",
];

export const TEMPLATE_DEFINITIONS: Record<TemplateId, TemplateDefinition> = {
  zumre: {
    id: "zumre",
    code: "01",
    shortTitle: "Zümre Tutanağı",
    officialTitle: "ZÜMRE ÖĞRETMENLER KURULU TOPLANTI TUTANAĞI",
    description: "Alan/ders zümresi, TYMM uyumu, DYK ve 5 gün tebliğ kaydı",
    chairLabel: "Zümre Başkanı",
    subjectLabel: "Ders / Alan Adı",
    subjectPlaceholder: "Örn. Bilişim Teknolojileri",
    gradeLabel: "Sınıf / Kademe",
    gradePlaceholder: "Örn. 9, 10, 11 ve 12. Sınıflar",
    summaryLabel: "Açılış ve Mevzuat Dayanağı Notu",
    summaryPlaceholder: "Toplantı açılışı, 5 gün önceden yapılan tebliğ ve genel değerlendirme...",
    agendaLabel: "Toplantı Gündem Maddeleri",
    decisionsLabel: "Görüşülen Hususlar ve Alınan Kararlar",
    participantsLabel: "Zümre Öğretmenleri İmza Çizelgesi",
    participantNameLabel: "Öğretmen Adı Soyadı",
    participantRoleLabel: "Branş / Görev",
    showParticipantNote: false,
    hasRubric: false,
  },
  veli: {
    id: "veli",
    code: "02",
    shortTitle: "Veli Toplantısı",
    officialTitle: "VELİ TOPLANTISI TUTANAĞI VE İMZA ÇİZELGESİ",
    description: "Şube veli toplantısı, e-Okul VBS, KVKK onayı ve imza çizelgesi",
    chairLabel: "Sınıf Rehber Öğretmeni",
    subjectLabel: "Toplantı Konusu / Şube",
    subjectPlaceholder: "Örn. 1. Dönem Veli Bilgilendirme Toplantısı",
    gradeLabel: "Sınıf / Şube",
    gradePlaceholder: "Örn. 10-A Şubesi",
    summaryLabel: "Toplantı Özeti ve Veli Bilgilendirme Notu",
    summaryPlaceholder: "Devam-devamsızlık, akademik başarı ve rehberlik bilgilendirme özeti...",
    agendaLabel: "Veli Toplantısı Gündem Maddeleri",
    decisionsLabel: "Alınan Kararlar ve İş Birliği Maddeleri",
    participantsLabel: "Veli Katılım ve İmza Çizelgesi",
    participantNameLabel: "Veli Adı Soyadı",
    participantRoleLabel: "Öğrenci Adı Soyadı",
    showParticipantNote: true,
    hasRubric: false,
  },
  rubrik: {
    id: "rubrik",
    code: "03",
    shortTitle: "Performans Rubriği",
    officialTitle: "DERS İÇİ PERFORMANS VE PROJE DEĞERLENDİRME RUBRİĞİ",
    description: "4 düzeyli rubrik, TYMM öz/akran değerlendirme ve geri bildirim",
    chairLabel: "Ders Öğretmeni",
    subjectLabel: "Ders ve Görev / Proje Konusu",
    subjectPlaceholder: "Örn. Programlama Temelleri — Algoritma ve Akış Şeması Projesi",
    gradeLabel: "Sınıf / Şube",
    gradePlaceholder: "Örn. 9. Sınıf",
    summaryLabel: "Görev Yönergesi ve Değerlendirme Açıklaması",
    summaryPlaceholder: "Öğrenciden beklenen öğrenme kanıtları ve teslim ölçütleri...",
    agendaLabel: "Ölçülen Öğrenme Çıktıları / Kazanımlar",
    decisionsLabel: "Teslim Kuralları ve Uygulama Notları",
    participantsLabel: "Değerlendirici Öğretmenler",
    participantNameLabel: "Öğretmen Adı Soyadı",
    participantRoleLabel: "Branş / Görev",
    showParticipantNote: false,
    hasRubric: true,
  },
  kulup: {
    id: "kulup",
    code: "04",
    shortTitle: "Kulüp / Etkinlik",
    officialTitle: "ÖĞRENCİ KULÜBÜ VE ETKİNLİK PLAN FORMU",
    description: "Sosyal etkinlik, kulüp takvimi, KVKK ve güvenlik tedbirleri",
    chairLabel: "Danışman Öğretmen",
    subjectLabel: "Kulüp veya Etkinlik Adı",
    subjectPlaceholder: "Örn. Bilim, Fen ve Teknoloji Kulübü — Açık Kaynak Atölyesi",
    gradeLabel: "Hedef Grup / Sınıflar",
    gradePlaceholder: "Örn. 9–12. Sınıf Kulüp Öğrencileri",
    summaryLabel: "Etkinliğin Amacı, Araç-Gereç ve Güvenlik Notu",
    summaryPlaceholder: "Etkinliğin eğitsel amacı, kullanılacak materyaller ve güvenlik tedbirleri...",
    agendaLabel: "Etkinlik Akışı ve Gündem Maddeleri",
    decisionsLabel: "Planlanan Kararlar ve Görev Dağılımı",
    participantsLabel: "Görevli Öğretmen ve Kulüp Temsilcileri İmza Çizelgesi",
    participantNameLabel: "Adı Soyadı",
    participantRoleLabel: "Görevi / Sınıfı",
    showParticipantNote: false,
    hasRubric: false,
  },
  sok: {
    id: "sok",
    code: "05",
    shortTitle: "ŞÖK Tutanağı",
    officialTitle: "ŞUBE ÖĞRETMENLER KURULU (ŞÖK) TOPLANTI TUTANAĞI",
    description: "Şube başarı, BEP/kaynaştırma, devamsızlık ve telafi kararları",
    chairLabel: "Kurul Başkanı (Müdür / Yrd.)",
    subjectLabel: "Şube Rehber Öğretmeni / Konu",
    subjectPlaceholder: "Örn. 10-A Şubesi Akademik ve Rehberlik Değerlendirmesi",
    gradeLabel: "Sınıf / Şube",
    gradePlaceholder: "Örn. 10-A Şubesi",
    summaryLabel: "Şube Genel Durum ve BEP Değerlendirme Özeti",
    summaryPlaceholder: "Şubenin genel başarı, devam-devamsızlık ve kaynaştırma/BEP durumu...",
    agendaLabel: "ŞÖK Toplantı Gündem Maddeleri",
    decisionsLabel: "Alınan Pedagojik Tedbirler ve Kararlar",
    participantsLabel: "Şube Ders Öğretmenleri ve Rehber Öğretmen İmza Çizelgesi",
    participantNameLabel: "Öğretmen Adı Soyadı",
    participantRoleLabel: "Okuttuğu Ders / Görev",
    showParticipantNote: false,
    hasRubric: false,
  },
  analiz: {
    id: "analiz",
    code: "06",
    shortTitle: "Sınav Analizi",
    officialTitle: "ORTAK YAZILI SINAV ANALİZ VE DEĞERLENDİRME RAPORU",
    description: "Soru/kazanım başarı %, otomatik sınıf ortalaması ve telafi planı",
    chairLabel: "Ders Öğretmeni",
    subjectLabel: "Ders ve Sınav Adı",
    subjectPlaceholder: "Örn. Nesne Tabanlı Programlama — 1. Dönem 1. Ortak Yazılı",
    gradeLabel: "Sınıf / Şube",
    gradePlaceholder: "Örn. 10-A Şubesi",
    summaryLabel: "Sınav Uygulama ve Ölçme Değerlendirme Özeti",
    summaryPlaceholder: "Sınav türü (açık uçlu/uygulamalı), kapsamı ve genel gözlemler...",
    agendaLabel: "Sınavda Ölçülen Temel Öğrenme Çıktıları",
    decisionsLabel: "Başarısız Kazanımlar İçin İyileştirme ve Telafi Planı",
    participantsLabel: "Analizi Hazırlayan / Zümre Öğretmenleri",
    participantNameLabel: "Öğretmen Adı Soyadı",
    participantRoleLabel: "Branş / Görev",
    showParticipantNote: false,
    hasRubric: false,
  },
  ek5: {
    id: "ek5",
    code: "07",
    shortTitle: "EK-5 Veli İzin",
    officialTitle: "MEB SOSYAL ETKİNLİKLER YÖNETMELİĞİ EK-5 VELİ İZİN BELGESİ",
    description: "Gezi/etkinlik veli muvafakati, ulaşım seçimi ve KVKK onay kutusu",
    chairLabel: "Sorumlu Öğretmen",
    subjectLabel: "Etkinlik / Gezi Adı",
    subjectPlaceholder: "Örn. Konya Bilim Merkezi Teknik Gezisi",
    gradeLabel: "Katılacak Sınıf / Kulüp",
    gradePlaceholder: "Örn. 10-A / Bilişim Kulübü",
    summaryLabel: "Veli Bilgilendirme ve Sorumluluk Metni",
    summaryPlaceholder: "Sosyal Etkinlikler Yönetmeliği kapsamında veli bilgilendirme metni...",
    agendaLabel: "Etkinlik Kuralları ve Hatırlatmalar",
    decisionsLabel: "Acil Durum ve Teslim Notları",
    participantsLabel: "Görevli / Refakatçi Öğretmenler",
    participantNameLabel: "Öğretmen Adı Soyadı",
    participantRoleLabel: "Görevi",
    showParticipantNote: false,
    hasRubric: false,
  },
  kesim: {
    id: "kesim",
    code: "08",
    shortTitle: "Ders Kesim Raporu",
    officialTitle: "DÖNEM / YIL SONU DERS KESİM RAPORU",
    description: "Müfredat işleniş %, ders saati, geçme oranı ve gerekçe raporu",
    chairLabel: "Ders Öğretmeni",
    subjectLabel: "Ders Adı",
    subjectPlaceholder: "Örn. Bilişim Teknolojilerinin Temelleri",
    gradeLabel: "Sınıf / Şubeler",
    gradePlaceholder: "Örn. 9-A, 9-B",
    summaryLabel: "Genel Değerlendirme ve Gelecek Dönem Önerileri",
    summaryPlaceholder: "Yıllık planın uygulanma durumu ve sonraki dönem için öneriler...",
    agendaLabel: "Tamamlanan Ünite / Öğrenme Alanları",
    decisionsLabel: "Zümre ve İdareye Sunulan Öneriler",
    participantsLabel: "Dersi Okutan Öğretmenler",
    participantNameLabel: "Öğretmen Adı Soyadı",
    participantRoleLabel: "Branş",
    showParticipantNote: false,
    hasRubric: false,
  },
};

export const TEMPLATE_ORDER: TemplateId[] = [
  "zumre",
  "veli",
  "rubrik",
  "kulup",
  "sok",
  "analiz",
  "ek5",
  "kesim",
];

export function createUid(prefix = "id"): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatTurkishDate(isoDate: string): string {
  if (!isoDate) return ".... / .... / 202..";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  return `${match[3]}.${match[2]}.${match[1]}`;
}

export function getNoticeDateIso(isoDate: string, daysBefore = 5): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((isoDate || "").trim());
  if (!match) return "";
  const dt = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  dt.setDate(dt.getDate() - daysBefore);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getRubricTotalScore(criteria: RubricCriterion[]): number {
  return criteria.reduce((sum, row) => {
    const val = Number.isFinite(row.maxScore) ? Math.max(0, row.maxScore) : 0;
    return sum + val;
  }, 0);
}

export function getExamAnalysisStats(
  questions: ExamQuestionRow[],
  studentCount: number
): {
  totalMaxScore: number;
  classAverage: number;
  successRatePct: number;
  weakQuestions: Array<ExamQuestionRow & { ratePct: number }>;
} {
  const totalMaxScore = questions.reduce(
    (s, q) => s + (Number.isFinite(q.maxScore) ? Math.max(0, q.maxScore) : 0),
    0
  );
  const classAverage = questions.reduce(
    (s, q) => s + (Number.isFinite(q.avgScore) ? Math.max(0, q.avgScore) : 0),
    0
  );
  const successRatePct =
    totalMaxScore > 0 ? Math.round((classAverage / totalMaxScore) * 1000) / 10 : 0;

  const weakQuestions = questions
    .map((q) => {
      const ratePct =
        q.maxScore > 0 ? Math.round((q.avgScore / q.maxScore) * 1000) / 10 : 0;
      return { ...q, ratePct };
    })
    .filter((q) => q.maxScore > 0 && q.ratePct < 50);

  void studentCount;
  return {
    totalMaxScore,
    classAverage: Math.round(classAverage * 100) / 100,
    successRatePct,
    weakQuestions,
  };
}

function defaultEk5Data(): Ek5PermissionData {
  return {
    eventName: "",
    destination: "",
    departureTime: "09:00",
    returnTime: "16:00",
    transportType: "Okul Servisi",
    transportOther: "",
    responsibleTeachers: "",
    doublePerPage: false,
  };
}

function defaultKesimData(): KesimReportData {
  return {
    plannedHours: 72,
    taughtHours: 72,
    curriculumCompletionPct: 100,
    totalStudents: 30,
    passingStudents: 28,
    uncoveredTopicsReason: "Yıllık plandaki tüm öğrenme çıktıları eksiksiz tamamlanmıştır.",
    textbookStatus: "MEB ders kitabı ve atölye çalışma föyleri kullanılmıştır.",
  };
}

export function createEmptyDocument(templateId: TemplateId): EvrakDocument {
  const def = TEMPLATE_DEFINITIONS[templateId];
  const nowIso = new Date().toISOString();

  const defaultRubric: RubricCriterion[] =
    templateId === "rubrik"
      ? [
          {
            id: createUid("crit"),
            title: "Planlama ve Hazırlık",
            maxScore: 25,
            level1: "Planlama yapılmamış, ön hazırlık eksik.",
            level2: "Temel hazırlık var ancak adımlar dağınık.",
            level3: "Görev adımları düzenli biçimde planlanmış.",
            level4: "Eksiksiz, sistemli ve özgün bir hazırlık sunulmuş.",
          },
          {
            id: createUid("crit"),
            title: "Alan Bilgisi ve Doğruluk",
            maxScore: 25,
            level1: "Kavram hataları fazla, kazanım yansıtılmamış.",
            level2: "Temel kavramlar kısmen doğru kullanılmış.",
            level3: "Kazanımlar doğru ve tutarlı biçimde uygulanmış.",
            level4: "Tüm kavramlar hatasız, derinlikli ve örnekli aktarılmış.",
          },
          {
            id: createUid("crit"),
            title: "Uygulama ve Özgünlük",
            maxScore: 25,
            level1: "Ürün tamamlanmamış veya yönergeye uymuyor.",
            level2: "Asgari gereksinimler karşılanmış.",
            level3: "Çalışma eksiksiz ve işlevsel olarak tamamlanmış.",
            level4: "Yüksek nitelikli, yaratıcı ve sorunsuz bir çıktı üretilmiş.",
          },
          {
            id: createUid("crit"),
            title: "Sunum ve Zaman Yönetimi",
            maxScore: 25,
            level1: "Teslim süresi aşılmış, anlatım yetersiz.",
            level2: "Kısmi gecikme veya anlatım eksikliği mevcut.",
            level3: "Zamanında teslim edilmiş, açık biçimde sunulmuş.",
            level4: "Planlanan sürede teslim edilmiş, akıcı ve ikna edici sunulmuş.",
          },
        ]
      : [];

  return {
    id: createUid("doc"),
    templateId,
    title: `${def.shortTitle} (2026-2027)`,
    authorityHeader: "T.C.\n.... VALİLİĞİ\n.... İlçe Millî Eğitim Müdürlüğü",
    schoolName: "",
    academicYear: "2026-2027",
    term: templateId === "kesim" ? "Sene Sonu" : "1. Dönem",
    subject: "",
    gradeClass: "",
    date: getTodayIsoDate(),
    time: "14:30",
    location: templateId === "veli" || templateId === "sok" ? "Sınıf Dersliği" : "Öğretmenler Odası",
    docNumber: "1",
    chairName: "",
    principalName: "",
    principalTitle: "Okul Müdürü",
    summaryNote: "",
    agenda:
      templateId === "ek5"
        ? ["Etkinlik süresince öğretmen ve rehberlerin uyarılarına uyulacaktır."]
        : ["Açılış ve yoklama", "Gündem maddelerinin görüşülmesi", "Dilek, temenniler ve kapanış"],
    decisions:
      templateId === "ek5"
        ? []
        : ["Gündem maddeleri doğrultusunda çalışma takviminin uygulanmasına karar verildi."],
    rubricCriteria: defaultRubric,
    participants: [
      {
        id: createUid("part"),
        name: "",
        role: "",
        note: "",
      },
    ],
    extraBlankSignRows: templateId === "veli" ? 6 : 0,
    paperFont: "serif",
    kvkkConsentIncluded: templateId === "veli" || templateId === "kulup" || templateId === "ek5",
    includeSelfPeerEval: templateId === "rubrik",
    includeCallNotice: templateId === "zumre" || templateId === "sok",
    showFooterPageInfo: true,
    examAnalysis:
      templateId === "analiz"
        ? {
            studentCount: 28,
            questions: [
              { id: createUid("q"), questionNo: "1", outcome: "Temel kavram ve tanımlar", maxScore: 20, avgScore: 15 },
              { id: createUid("q"), questionNo: "2", outcome: "Problem çözme ve uygulama", maxScore: 25, avgScore: 14 },
              { id: createUid("q"), questionNo: "3", outcome: "Analiz ve çıkarım yapma", maxScore: 25, avgScore: 11 },
              { id: createUid("q"), questionNo: "4", outcome: "Ürün / kod / metin oluşturma", maxScore: 30, avgScore: 21 },
            ],
          }
        : undefined,
    ek5Data: templateId === "ek5" ? defaultEk5Data() : undefined,
    kesimData: templateId === "kesim" ? defaultKesimData() : undefined,
    updatedAt: nowIso,
  };
}

export function createSampleDocument(templateId: TemplateId): EvrakDocument {
  const nowIso = new Date().toISOString();

  if (templateId === "zumre") {
    return {
      id: createUid("doc"),
      templateId: "zumre",
      title: "Bilişim Teknolojileri 1. Dönem Zümre Tutanağı",
      authorityHeader: "T.C.\nKONYA VALİLİĞİ\nBozkır İlçe Millî Eğitim Müdürlüğü",
      schoolName: "Bozkır Mesleki ve Teknik Anadolu Lisesi Müdürlüğü",
      academicYear: "2026-2027",
      term: "1. Dönem",
      subject: "Bilişim Teknolojileri Alanı",
      gradeClass: "9, 10, 11 ve 12. Sınıflar",
      date: "2026-09-07",
      time: "10:00",
      location: "Bilişim Atölyesi Toplantı Salonu",
      docNumber: "2026/01",
      chairName: "Ahmet Kaya",
      principalName: "Mustafa Yılmaz",
      principalTitle: "Okul Müdürü",
      summaryNote:
        "MEB Eğitim Kurulları ve Zümreleri Yönergesi uyarınca en az 5 gün önceden tebliğ edilen gündem doğrultusunda, 2026-2027 eğitim-öğretim yılı 1. dönem başı Bilişim Teknolojileri Alanı Zümre Öğretmenler Kurulu toplanmıştır.",
      agenda: [
        "Açılış, yoklama ve yazman seçimi.",
        "Bir önceki döneme ait zümre kararlarının ve başarı durumunun değerlendirilmesi.",
        "Türkiye Yüzyılı Maarif Modeli (Erdem–Değer–Eylem çerçevesi, beceri temelli yaklaşım) ve güncel öğretim programlarının incelenmesi.",
        "Ünitelendirilmiş yıllık planların, Atatürkçülük konularının ve atölye temrin dağılımlarının belirlenmesi.",
        "Ortak yazılı sınav esasları, sınav analizleri sonrası iyileştirme/telafi çalışmaları ve 4 düzeyli performans rubriklerinin planlanması.",
        "Destekleme ve Yetiştirme Kursları (DYK), zümre başkanının izleme-rehberlik desteği ve okul-veli iş birliği.",
        "Atölye iş sağlığı ve güvenliği kuralları, dilek, temenniler ve kapanış.",
      ],
      decisions: [
        "Yazmanlık görevini Ayşe Demir'in yürütmesine oy birliği ile karar verildi.",
        "Yıllık planların Türkiye Yüzyılı Maarif Modeli öğrenme çıktılarına ve beceri adımlarına uygun hazırlanarak okul idaresine teslim edilmesi kararlaştırıldı.",
        "Ortak yazılı sınavların açık uçlu ve uygulama destekli sorulardan oluşturulmasına; sınav analizi sonrasında %50 altında kalan kazanımlar için telafi çalışması yapılmasına karar verildi.",
        "Performans ve proje görevlerinin 4 düzeyli dereceli puanlama anahtarı (rubrik) ile ölçülmesi ve ölçütlerin öğrencilere önceden duyurulması benimsendi.",
        "DYK ve bireysel destek ihtiyacı olan öğrenciler için haftalık etüt saatlerinin rehberlik servisiyle koordineli yürütülmesine karar verildi.",
        "Zümre başkanının okul müdürlüğünce yürütülen izleme ve rehberlik faaliyetlerine alan içi destek sunması kararlaştırıldı.",
      ],
      rubricCriteria: [],
      participants: [
        { id: createUid("part"), name: "Ahmet Kaya", role: "Bilişim Teknolojileri / Zümre Başkanı" },
        { id: createUid("part"), name: "Ayşe Demir", role: "Bilişim Teknolojileri / Yazman" },
        { id: createUid("part"), name: "Mehmet Öztürk", role: "Bilişim Teknolojileri / Atölye Şefi" },
        { id: createUid("part"), name: "Zeynep Arslan", role: "Bilişim Teknolojileri Öğretmeni" },
      ],
      extraBlankSignRows: 0,
      paperFont: "serif",
      includeCallNotice: true,
      showFooterPageInfo: true,
      updatedAt: nowIso,
    };
  }

  if (templateId === "veli") {
    return {
      id: createUid("doc"),
      templateId: "veli",
      title: "10-A Şubesi 1. Dönem Veli Toplantısı Tutanağı",
      authorityHeader: "T.C.\nKONYA VALİLİĞİ\nBozkır İlçe Millî Eğitim Müdürlüğü",
      schoolName: "Bozkır Anadolu Lisesi Müdürlüğü",
      academicYear: "2026-2027",
      term: "1. Dönem",
      subject: "1. Dönem Veli Bilgilendirme ve İş Birliği Toplantısı",
      gradeClass: "10-A Şubesi",
      date: "2026-10-16",
      time: "15:30",
      location: "10-A Dersliği",
      docNumber: "2026/10A-01",
      chairName: "Elif Şahin",
      principalName: "Hasan Çelik",
      principalTitle: "Okul Müdürü",
      summaryNote:
        "10-A şubesi öğrenci velileri, 2026-2027 eğitim-öğretim yılı 1. dönem akademik durum, devam-devamsızlık takibi ve rehberlik süreçlerini değerlendirmek amacıyla sınıf rehber öğretmeni başkanlığında toplanmıştır.",
      agenda: [
        "Açılış, tanışma ve yoklama.",
        "Okul kuralları, kılık-kıyafet düzeni ve ders başlama-bitiş saatlerinin hatırlatılması.",
        "Devam-devamsızlık yönetmeliği ve e-Okul Veli Bilgilendirme Sistemi (VBS) kullanımı.",
        "1. dönem ortak yazılı sınav takvimi, süreç odaklı performans değerlendirmesi ve ödev takibi.",
        "Akran ilişkileri, dijital ekran süresi, 6698 sayılı KVKK bilgilendirmesi ve rehberlik iş birliği.",
        "Velilerin görüş ve önerilerinin alınması, kapanış.",
      ],
      decisions: [
        "Velilerin haftalık olarak e-Okul VBS üzerinden öğrencilerinin devamsızlık ve sınav duyurularını takip etmeleri konusunda mutabık kalındı.",
        "Özürlü devamsızlık belgelerinin en geç beş iş günü içinde okul idaresine teslim edilmesi gerektiği hatırlatıldı.",
        "Ortak yazılı sınavlar öncesi öğrencilerin evde günlük tekrar planı oluşturmaları için uygun çalışma ortamı sağlanması kararlaştırıldı.",
        "6698 sayılı KVKK kapsamında okul içi etkinlik fotoğraf/video paylaşımları için veli tercihlerinin yazılı alınmasına karar verildi.",
      ],
      rubricCriteria: [],
      participants: [
        { id: createUid("part"), name: "Fatma Aydın", role: "Emre Aydın", note: "Annesi" },
        { id: createUid("part"), name: "İbrahim Yıldız", role: "Zehra Yıldız", note: "Babası" },
        { id: createUid("part"), name: "Hatice Karaca", role: "Kerem Karaca", note: "Annesi" },
        { id: createUid("part"), name: "Murat Aksoy", role: "Defne Aksoy", note: "Babası" },
        { id: createUid("part"), name: "Selma Doğan", role: "Yusuf Doğan", note: "Annesi" },
      ],
      extraBlankSignRows: 5,
      paperFont: "serif",
      kvkkConsentIncluded: true,
      showFooterPageInfo: true,
      updatedAt: nowIso,
    };
  }

  if (templateId === "rubrik") {
    return {
      id: createUid("doc"),
      templateId: "rubrik",
      title: "Web Tabanlı Uygulama Performans Rubriği",
      authorityHeader: "T.C.\nKONYA VALİLİĞİ\nBozkır İlçe Millî Eğitim Müdürlüğü",
      schoolName: "Bozkır Mesleki ve Teknik Anadolu Lisesi Müdürlüğü",
      academicYear: "2026-2027",
      term: "1. Dönem",
      subject: "Web Tabanlı Uygulama Geliştirme — Erişilebilir Kişisel Portfolyo Projesi",
      gradeClass: "10. Sınıf",
      date: "2026-11-09",
      time: "13:00",
      location: "Bilişim Laboratuvarı",
      docNumber: "RB-2026/02",
      chairName: "Deniz Çınar Güven",
      principalName: "Mustafa Yılmaz",
      principalTitle: "Okul Müdürü",
      summaryNote:
        "Türkiye Yüzyılı Maarif Modeli süreç odaklı değerlendirme yaklaşımı uyarınca öğrenciler anlamsal HTML5, duyarlı CSS ve erişilebilirlik ilkelerini kullanarak çok bölümlü bir tanıtım sayfası hazırlar; çalışma öğrenme kanıtı olarak rubrikle değerlendirilir.",
      agenda: [
        "Anlamsal HTML5 belge yapısını kurallarına uygun oluşturur.",
        "CSS Flexbox/Grid kullanarak mobil ve masaüstü uyumlu sayfa yerleşimi tasarlar.",
        "Kontrast, klavye erişimi ve görsel alt metin ilkelerini uygular.",
        "Proje dosyalarını düzenli klasör yapısıyla zamanında teslim eder ve sunar.",
      ],
      decisions: [
        "Değerlendirme ölçütleri çalışma öncesinde öğrencilere bildirilmiştir; sonuçlar sıralama/rekabet amacıyla kullanılmaz.",
        "Öğrencinin kaynak kodunu kendi yazdığını sözlü değerlendirmede açıklayabilmesi esastır.",
      ],
      rubricCriteria: [
        {
          id: createUid("crit"),
          title: "Anlamsal HTML Yapısı ve Temiz Kod",
          maxScore: 20,
          level1: "Etiket hiyerarşisi hatalı, sözdizimi bozuk (0–5 p).",
          level2: "Sayfa açılıyor ancak anlamsal etiketler eksik (6–10 p).",
          level3: "Doğru HTML5 yapısı ve okunaklı girintileme var (11–16 p).",
          level4: "Hatası yok, anlamsal etiketler ve başlık sırası kusursuz (17–20 p).",
        },
        {
          id: createUid("crit"),
          title: "Duyarlı Tasarım ve Görsel Hiyerarşi",
          maxScore: 25,
          level1: "Yerleşim bozuk, mobilde taşma oluşuyor (0–6 p).",
          level2: "Masaüstünde düzenli ancak dar ekranda kırılıyor (7–13 p).",
          level3: "Masaüstü ve mobilde tutarlı boşluk ve okunurluk var (14–20 p).",
          level4: "Tüm ekran genişliklerinde dengeli, özenli ve akıcı tasarım (21–25 p).",
        },
        {
          id: createUid("crit"),
          title: "Erişilebilirlik ve Kullanılabilirlik",
          maxScore: 20,
          level1: "Kontrast yetersiz, alt metin ve form etiketleri yok (0–5 p).",
          level2: "Temel renk kontrastı var fakat klavye odağı eksik (6–10 p).",
          level3: "Alt metinler, kontrast ve klavye gezinmesi çalışıyor (11–16 p).",
          level4: "WCAG AA kontrast, net odak halkası ve tam klavye desteği (17–20 p).",
        },
        {
          id: createUid("crit"),
          title: "İşlevsellik ve Özgün İçerik",
          maxScore: 20,
          level1: "Bağlantılar çalışmıyor, örnek metinler değiştirilmemiş (0–5 p).",
          level2: "İçerik kısmen özgün, bazı bağlantılar eksik (6–10 p).",
          level3: "Tüm bağlantılar çalışıyor ve içerik özgün hazırlanmış (11–16 p).",
          level4: "Özgün içerik, sorunsuz etkileşim ve düzenli dosya mimarisi (17–20 p).",
        },
        {
          id: createUid("crit"),
          title: "Sunum, Açıklama ve Zamanında Teslim",
          maxScore: 15,
          level1: "Teslim geç yapılmış ve çalışma açıklanamamış (0–3 p).",
          level2: "Zamanında teslim edilmiş ancak teknik açıklama yetersiz (4–8 p).",
          level3: "Zamanında teslim edilmiş, kod yapısı anlaşılır biçimde sunulmuş (9–12 p).",
          level4: "Zamanında teslim, özgüvenli sunum ve sorulara eksiksiz yanıt (13–15 p).",
        },
      ],
      participants: [
        { id: createUid("part"), name: "Deniz Çınar Güven", role: "Bilişim Teknolojileri Öğretmeni" },
      ],
      extraBlankSignRows: 0,
      paperFont: "serif",
      includeSelfPeerEval: true,
      showFooterPageInfo: true,
      updatedAt: nowIso,
    };
  }

  if (templateId === "kulup") {
    return {
      id: createUid("doc"),
      templateId: "kulup",
      title: "Bilim ve Teknoloji Kulübü Açık Kaynak Atölyesi Planı",
      authorityHeader: "T.C.\nKONYA VALİLİĞİ\nBozkır İlçe Millî Eğitim Müdürlüğü",
      schoolName: "Bozkır Fen Lisesi Müdürlüğü",
      academicYear: "2026-2027",
      term: "2. Dönem",
      subject: "Bilim, Fen ve Teknoloji Kulübü — Çevrimdışı Web ve Açık Kaynak Günü",
      gradeClass: "9, 10 ve 11. Sınıf Kulüp Öğrencileri (32 Öğrenci)",
      date: "2026-03-19",
      time: "14:00",
      location: "Okul Konferans Salonu ve Bilgisayar Laboratuvarı",
      docNumber: "KLP-2026/04",
      chairName: "Burak Özkan",
      principalName: "Selim Acar",
      principalTitle: "Okul Müdürü",
      summaryNote:
        "Amaç: Öğrencilerin açık kaynak yazılım kültürü, dijital gizlilik ve çevrimdışı çalışan eğitsel web araçları konusunda farkındalık kazanması. Araç-Gereç: Projeksiyon, 16 bilgisayar, yerel ağ anahtarı, basılı çalışma föyleri. Güvenlik: Etkinlik okul binası içinde danışman öğretmenler gözetiminde gerçekleştirilecektir.",
      agenda: [
        "14:00 – 14:20: Açılış konuşması ve açık kaynak lisanslarının (MIT, Apache-2.0) tanıtımı.",
        "14:20 – 15:00: Öğrenci ekiplerinin geliştirdiği çevrimdışı ders araçlarının sunumu.",
        "15:00 – 15:15: Ara ve sergi masalarının gezilmesi.",
        "15:15 – 16:00: Uygulamalı mini atölye — 30 dakikada tek dosya erişilebilir web sayfası üretimi.",
        "16:00 – 16:20: Değerlendirme, e-Okul Sosyal Etkinlik Modülü kayıtlarının işlenmesi ve kapanış.",
      ],
      decisions: [
        "Etkinlik afişlerinin ve duyuru metninin 12 Mart 2026 tarihinde okul panolarında yayımlanmasına karar verildi.",
        "Laboratuvar bilgisayarlarının etkinlikten bir gün önce çevrimdışı çalışma dosyalarıyla hazır hâle getirilmesi görevini teknik öğrenci ekibi üstlendi.",
        "Katılımcı öğrencilerin yoklama, EK-5 ve 6698 sayılı KVKK onay belgelerinin kulüp dosyasında muhafaza edilmesine karar verildi.",
      ],
      rubricCriteria: [],
      participants: [
        { id: createUid("part"), name: "Burak Özkan", role: "Kulüp Danışman Öğretmeni" },
        { id: createUid("part"), name: "Merve Kılıç", role: "Rehberlik Öğretmeni / Gözetmen" },
        { id: createUid("part"), name: "Efe Çetin", role: "Kulüp Öğrenci Başkanı (11-B)" },
        { id: createUid("part"), name: "Nisa Koç", role: "Atölye Koordinatörü (10-A)" },
      ],
      extraBlankSignRows: 2,
      paperFont: "serif",
      kvkkConsentIncluded: true,
      showFooterPageInfo: true,
      updatedAt: nowIso,
    };
  }

  if (templateId === "sok") {
    return {
      id: createUid("doc"),
      templateId: "sok",
      title: "10-A Şubesi Kasım Ara Dönem ŞÖK Tutanağı",
      authorityHeader: "T.C.\nKONYA VALİLİĞİ\nBozkır İlçe Millî Eğitim Müdürlüğü",
      schoolName: "Bozkır Mesleki ve Teknik Anadolu Lisesi Müdürlüğü",
      academicYear: "2026-2027",
      term: "Kasım Ara Dönem",
      subject: "10-A Şubesi Akademik Başarı, Devam ve BEP Değerlendirmesi",
      gradeClass: "10-A Şubesi (28 Öğrenci)",
      date: "2026-11-06",
      time: "15:15",
      location: "Öğretmenler Odası",
      docNumber: "ŞÖK-2026/10A",
      chairName: "Kemal Yıldırım (Müdür Yardımcısı)",
      principalName: "Mustafa Yılmaz",
      principalTitle: "Okul Müdürü",
      summaryNote:
        "MEB Eğitim Kurulları ve Zümreleri Yönergesi doğrultusunda 10-A şubesinde ders okutan tüm alan öğretmenleri ve okul rehber öğretmeninin katılımıyla 1. dönem ara değerlendirme Şube Öğretmenler Kurulu toplanmıştır.",
      agenda: [
        "Açılış, yoklama ve bir önceki ŞÖK kararlarının değerlendirilmesi.",
        "10-A şubesinin dersler bazında akademik başarı durumunun ve 1. ortak yazılı sınav analizlerinin incelenmesi.",
        "Türkiye Yüzyılı Maarif Modeli kapsamında süreç odaklı beceri gelişimi ve sınıf içi gözlemler.",
        "Kaynaştırma / bütünleştirme kapsamındaki öğrenciler için Bireyselleştirilmiş Eğitim Programı (BEP) uyarlamalarının gözden geçirilmesi.",
        "Devamsızlık riski taşıyan ve akademik desteğe ihtiyaç duyan öğrenciler için alınacak tedbirler.",
        "Sosyal-kültürel etkinliklere katılım, sınıf içi uyum ve kapanış.",
      ],
      decisions: [
        "1. ortak yazılı analizlerinde %50 başarı eşiğinin altında kalan öğrenme çıktıları için ilgili ders öğretmenlerince iki haftalık telafi tekrarları yapılmasına karar verildi.",
        "BEP kapsamında eğitim gören öğrencilerin sınav ve performans görevlerinin BEP amaçlarına göre uyarlanarak bireysel gelişim dosyalarına işlenmesi kararlaştırıldı.",
        "Devamsızlığı 5 günü aşan öğrencilerin velileri ile sınıf rehber öğretmeni ve rehberlik servisi tarafından ivedilikle görüşme yapılmasına karar verildi.",
        "Sınıf düzeni, dijital cihaz kullanımı ve akran iletişimi konularında ders öğretmenlerinin ortak tutum sergilemesi benimsendi.",
      ],
      rubricCriteria: [],
      participants: [
        { id: createUid("part"), name: "Kemal Yıldırım", role: "Müdür Yardımcısı / Kurul Başkanı" },
        { id: createUid("part"), name: "Elif Şahin", role: "10-A Sınıf Rehber Öğretmeni" },
        { id: createUid("part"), name: "Merve Kılıç", role: "Rehber Öğretmen / Psikolojik Danışman" },
        { id: createUid("part"), name: "Ahmet Kaya", role: "Bilişim Teknolojileri Öğretmeni" },
        { id: createUid("part"), name: "Seda Aydın", role: "Türk Dili ve Edebiyatı Öğretmeni" },
        { id: createUid("part"), name: "Murat Çetin", role: "Matematik Öğretmeni" },
      ],
      extraBlankSignRows: 2,
      paperFont: "serif",
      includeCallNotice: true,
      showFooterPageInfo: true,
      updatedAt: nowIso,
    };
  }

  if (templateId === "analiz") {
    return {
      id: createUid("doc"),
      templateId: "analiz",
      title: "10-A Nesne Tabanlı Programlama 1. Sınav Analizi",
      authorityHeader: "T.C.\nKONYA VALİLİĞİ\nBozkır İlçe Millî Eğitim Müdürlüğü",
      schoolName: "Bozkır Mesleki ve Teknik Anadolu Lisesi Müdürlüğü",
      academicYear: "2026-2027",
      term: "1. Dönem",
      subject: "Nesne Tabanlı Programlama — 1. Dönem 1. Ortak Yazılı Sınavı",
      gradeClass: "10-A Şubesi",
      date: "2026-11-04",
      time: "10:40",
      location: "10-A / Bilişim Laboratuvarı",
      docNumber: "SA-2026/01",
      chairName: "Ahmet Kaya",
      principalName: "Mustafa Yılmaz",
      principalTitle: "Okul Müdürü",
      summaryNote:
        "MEB Ölçme ve Değerlendirme Yönetmeliği kapsamında uygulanan ortak yazılı sınav 6 açık uçlu / uygulama sorusundan oluşmaktadır. Sonuçlar yalnızca öğrenme eksiklerini tespit edip telafi planlamak amacıyla analiz edilmiştir (sıralama amacıyla kullanılmaz).",
      agenda: [
        "Sınıf ve nesne kavramlarını kod üzerinde ayırt eder.",
        "Yapıcı metot (constructor) ve kapsülleme ilkelerini uygular.",
        "Kalıtım ve çok biçimlilik senaryolarında çıktı tahmini yapar.",
      ],
      decisions: [
        "Başarı oranı %50'nin altında kalan 4. ve 5. sorulara ait kapsülleme ve kalıtım kazanımları için bir sonraki haftanın ilk ders saatinde uygulamalı telafi çalışması planlanmıştır.",
        "Soru bazlı örnek çözümler tahtada öğrencilerin aktif katılımıyla yeniden incelenmiştir.",
      ],
      rubricCriteria: [],
      participants: [
        { id: createUid("part"), name: "Ahmet Kaya", role: "Bilişim Teknolojileri Öğretmeni" },
        { id: createUid("part"), name: "Ayşe Demir", role: "Zümre Öğretmeni" },
      ],
      extraBlankSignRows: 0,
      paperFont: "serif",
      showFooterPageInfo: true,
      examAnalysis: {
        studentCount: 28,
        questions: [
          { id: createUid("q"), questionNo: "1", outcome: "Sınıf (Class) ve Nesne tanımlama", maxScore: 15, avgScore: 12.6 },
          { id: createUid("q"), questionNo: "2", outcome: "Değişken ve metot kapsamı", maxScore: 15, avgScore: 11.4 },
          { id: createUid("q"), questionNo: "3", outcome: "Yapıcı metot (Constructor) yazımı", maxScore: 20, avgScore: 13.8 },
          { id: createUid("q"), questionNo: "4", outcome: "Erişim belirteçleri ve kapsülleme", maxScore: 20, avgScore: 8.6 },
          { id: createUid("q"), questionNo: "5", outcome: "Kalıtım (Inheritance) uygulaması", maxScore: 15, avgScore: 6.4 },
          { id: createUid("q"), questionNo: "6", outcome: "Hata ayıklama ve çıktı analizi", maxScore: 15, avgScore: 11.2 },
        ],
      },
      updatedAt: nowIso,
    };
  }

  if (templateId === "ek5") {
    return {
      id: createUid("doc"),
      templateId: "ek5",
      title: "Bilim Merkezi Gezisi EK-5 Veli İzin Belgesi",
      authorityHeader: "T.C.\nKONYA VALİLİĞİ\nBozkır İlçe Millî Eğitim Müdürlüğü",
      schoolName: "Bozkır Mesleki ve Teknik Anadolu Lisesi Müdürlüğü",
      academicYear: "2026-2027",
      term: "2. Dönem",
      subject: "Konya Bilim Merkezi ve Teknoloji Sergisi Teknik Gezisi",
      gradeClass: "10-A ve Bilişim Kulübü Öğrencileri",
      date: "2026-04-17",
      time: "08:30",
      location: "Konya Bilim Merkezi",
      docNumber: "EK5-2026/03",
      chairName: "Burak Özkan",
      principalName: "Mustafa Yılmaz",
      principalTitle: "Okul Müdürü",
      summaryNote:
        "Millî Eğitim Bakanlığı Eğitim Kurumları Sosyal Etkinlikler Yönetmeliği hükümleri çerçevesinde, okulunuz/kulübünüz tarafından düzenlenen ve aşağıda bilgileri yer alan eğitsel gezi/etkinliğe velisi bulunduğum öğrencimin görevli öğretmenler gözetiminde katılmasına izin veriyorum.",
      agenda: [
        "Öğrenciler belirlenen buluşma saatinden 15 dakika önce okul bahçesinde hazır bulunacaktır.",
        "Gezi boyunca sorumlu öğretmenlerin güvenlik ve hareket talimatlarına uyulacaktır.",
      ],
      decisions: [],
      rubricCriteria: [],
      participants: [
        { id: createUid("part"), name: "Burak Özkan", role: "Kafile Başkanı / Danışman Öğretmen" },
        { id: createUid("part"), name: "Ayşe Demir", role: "Refakatçi Öğretmen" },
      ],
      extraBlankSignRows: 0,
      paperFont: "serif",
      kvkkConsentIncluded: true,
      showFooterPageInfo: false,
      ek5Data: {
        eventName: "Konya Bilim Merkezi ve Teknoloji Sergisi Teknik Gezisi",
        destination: "Konya Bilim Merkezi — Selçuklu / Konya",
        departureTime: "08:30",
        returnTime: "16:30",
        transportType: "Turizm Firması",
        transportOther: "",
        responsibleTeachers: "Burak Özkan, Ayşe Demir",
        doublePerPage: false,
      },
      updatedAt: nowIso,
    };
  }

  return {
    id: createUid("doc"),
    templateId: "kesim",
    title: "Bilişim Teknolojilerinin Temelleri Ders Kesim Raporu",
    authorityHeader: "T.C.\nKONYA VALİLİĞİ\nBozkır İlçe Millî Eğitim Müdürlüğü",
    schoolName: "Bozkır Mesleki ve Teknik Anadolu Lisesi Müdürlüğü",
    academicYear: "2026-2027",
    term: "Sene Sonu",
    subject: "Bilişim Teknolojilerinin Temelleri",
    gradeClass: "9-A ve 9-B Şubeleri",
    date: "2027-06-18",
    time: "11:00",
    location: "Bilişim Atölyesi",
    docNumber: "DKR-2027/09",
    chairName: "Ahmet Kaya",
    principalName: "Mustafa Yılmaz",
    principalTitle: "Okul Müdürü",
    summaryNote:
      "2026-2027 eğitim-öğretim yılı boyunca 9-A ve 9-B şubelerinde okutulan Bilişim Teknolojilerinin Temelleri dersi, ünitelendirilmiş yıllık plan ve Türkiye Yüzyılı Maarif Modeli öğrenme çıktıları doğrultusunda uygulamalı atölye temrinleriyle tamamlanmıştır.",
    agenda: [
      "1. Öğrenme Birimi: Donanım Bileşenleri ve İşletim Sistemleri",
      "2. Öğrenme Birimi: Kelime İşlemci, Elektronik Tablo ve Sunum Uygulamaları",
      "3. Öğrenme Birimi: Temel Ağ Kavramları ve Dijital Güvenlik",
    ],
    decisions: [
      "Atölye bilgisayarlarının yaz bakımı ve donanım envanter sayımının sene sonu mesleki çalışma haftasında yapılması önerilmektedir.",
      "Gelecek eğitim-öğretim yılında temel ağ güvenliği uygulamalarına ayrılan ders saatinin pekiştirici örneklerle artırılması zümreye önerilmektedir.",
    ],
    rubricCriteria: [],
    participants: [
      { id: createUid("part"), name: "Ahmet Kaya", role: "Bilişim Teknolojileri Öğretmeni" },
    ],
    extraBlankSignRows: 0,
    paperFont: "serif",
    showFooterPageInfo: true,
    kesimData: {
      plannedHours: 108,
      taughtHours: 108,
      curriculumCompletionPct: 100,
      totalStudents: 56,
      passingStudents: 53,
      uncoveredTopicsReason: "Yıllık planda yer alan tüm konu ve kazanımlar süresinde işlenmiştir.",
      textbookStatus: "MEB Bilişim Teknolojileri Temelleri ders kitabı ve atölye föyleri kullanılmıştır.",
    },
    updatedAt: nowIso,
  };
}

export function switchTemplatePreservingMeta(
  current: EvrakDocument,
  nextTemplateId: TemplateId
): EvrakDocument {
  if (current.templateId === nextTemplateId) return current;
  const fresh = createSampleDocument(nextTemplateId);
  return {
    ...fresh,
    id: current.id,
    authorityHeader: current.authorityHeader.trim() ? current.authorityHeader : fresh.authorityHeader,
    schoolName: current.schoolName.trim() ? current.schoolName : fresh.schoolName,
    academicYear: current.academicYear.trim() ? current.academicYear : fresh.academicYear,
    term: current.term,
    principalName: current.principalName.trim() ? current.principalName : fresh.principalName,
    principalTitle: current.principalTitle.trim() ? current.principalTitle : fresh.principalTitle,
    paperFont: current.paperFont,
    showFooterPageInfo: current.showFooterPageInfo ?? fresh.showFooterPageInfo,
    updatedAt: new Date().toISOString(),
  };
}
