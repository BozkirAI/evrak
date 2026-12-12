import type {
  EvrakDocument,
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
];

export const TEMPLATE_DEFINITIONS: Record<TemplateId, TemplateDefinition> = {
  zumre: {
    id: "zumre",
    code: "01",
    shortTitle: "Zümre Tutanağı",
    officialTitle: "ZÜMRE ÖĞRETMENLER KURULU TOPLANTI TUTANAĞI",
    description: "Alan veya ders zümresi gündem, kararlar ve öğretmen imza çizelgesi",
    chairLabel: "Zümre Başkanı",
    subjectLabel: "Ders / Alan Adı",
    subjectPlaceholder: "Örn. Bilişim Teknolojileri",
    gradeLabel: "Sınıf / Kademe",
    gradePlaceholder: "Örn. 9, 10, 11 ve 12. Sınıflar",
    summaryLabel: "Açılış ve Genel Değerlendirme Notu",
    summaryPlaceholder: "Toplantı açılışı, mevzuat dayanağı veya genel değerlendirme notu...",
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
    description: "Şube veli toplantısı gündemi, kararları ve veli katılım imza listesi",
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
    description: "4 düzeyli dereceli puanlama anahtarı, ağırlık toplamı ve öğretmen onayı",
    chairLabel: "Ders Öğretmeni",
    subjectLabel: "Ders ve Görev / Proje Konusu",
    subjectPlaceholder: "Örn. Programlama Temelleri — Algoritma ve Akış Şeması Projesi",
    gradeLabel: "Sınıf / Şube",
    gradePlaceholder: "Örn. 9. Sınıf",
    summaryLabel: "Görev Yönergesi ve Değerlendirme Açıklaması",
    summaryPlaceholder: "Öğrenciden beklenen ürün, teslim ölçütleri ve değerlendirme açıklaması...",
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
    description: "Sosyal etkinlik, kulüp çalışma takvimi, görev dağılımı ve okul onayı",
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
};

export const TEMPLATE_ORDER: TemplateId[] = ["zumre", "veli", "rubrik", "kulup"];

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

export function getRubricTotalScore(criteria: RubricCriterion[]): number {
  return criteria.reduce((sum, row) => {
    const val = Number.isFinite(row.maxScore) ? Math.max(0, row.maxScore) : 0;
    return sum + val;
  }, 0);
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
    term: "1. Dönem",
    subject: "",
    gradeClass: "",
    date: getTodayIsoDate(),
    time: "14:30",
    location: templateId === "veli" ? "Sınıf Dersliği" : "Öğretmenler Odası",
    docNumber: "1",
    chairName: "",
    principalName: "",
    principalTitle: "Okul Müdürü",
    summaryNote: "",
    agenda: ["Açılış ve yoklama", "Gündem maddelerinin görüşülmesi", "Dilek, temenniler ve kapanış"],
    decisions: ["Gündem maddeleri doğrultusunda çalışma takviminin uygulanmasına karar verildi."],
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
        "2026-2027 eğitim-öğretim yılı 1. dönem başı Bilişim Teknolojileri Alanı Zümre Öğretmenler Kurulu, okul müdürlüğünün yazısı doğrultusunda zümre başkanı yönetiminde aşağıda belirtilen gündem maddelerini görüşmek üzere toplanmıştır.",
      agenda: [
        "Açılış, yoklama ve yazman seçimi.",
        "Bir önceki eğitim-öğretim yılı dönem sonu başarı durumunun ve atölye uygulamalarının değerlendirilmesi.",
        "2026-2027 yılı Türkiye Yüzyılı Maarif Modeli ve güncel öğretim programlarının incelenmesi.",
        "Ünitelendirilmiş yıllık planların ve atölye temrin dağılımlarının belirlenmesi.",
        "Ortak yazılı sınav tarihleri, ölçme-değerlendirme ilkeleri ve performans görevi rubriklerinin kararlaştırılması.",
        "Atölye iş sağlığı ve güvenliği kuralları ile laboratuvar kullanım çizelgesinin planlanması.",
        "Dilek, temenniler ve kapanış.",
      ],
      decisions: [
        "Yazmanlık görevini Ayşe Demir'in yürütmesine oy birliği ile karar verildi.",
        "9 ve 10. sınıflarda temel algoritma ve programlama kazanımlarının haftalık uygulamalı temrinlerle desteklenmesine karar verildi.",
        "Ünitelendirilmiş yıllık planların zümre öğretmenleri tarafından ortak hazırlanarak 11 Eylül 2026 Cuma gününe kadar okul idaresine teslim edilmesi kararlaştırıldı.",
        "1. dönem ortak yazılı sınavlarının açık uçlu ve uygulama destekli sorulardan oluşturulmasına, sınav öncesi en az bir hafta önce konu-kazanım tablosunun öğrencilere duyurulmasına karar verildi.",
        "Performans ve proje görevlerinin standart 4 düzeyli dereceli puanlama anahtarı (rubrik) ile şeffaf biçimde değerlendirilmesi benimsendi.",
        "Bilişim laboratuvarlarında bilgisayar zimmet, ağ güvenliği ve iş sağlığı kurallarının ilk ders haftasında öğrencilere tebliğ edilmesine karar verildi.",
        "Bir sonraki zümre değerlendirme toplantısının 1. dönem sonunda yapılmasına karar verilerek toplantı sona erdirildi.",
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
        "1. dönem ortak sınav takvimi, ödev takibi ve evde çalışma alışkanlıkları.",
        "Akran ilişkileri, dijital ekran süresi ve rehberlik servisi iş birliği.",
        "Velilerin görüş ve önerilerinin alınması, kapanış.",
      ],
      decisions: [
        "Velilerin haftalık olarak e-Okul VBS üzerinden öğrencilerinin devamsızlık ve sınav duyurularını takip etmeleri konusunda mutabık kalındı.",
        "Özürlü devamsızlık belgelerinin en geç beş iş günü içinde okul idaresine teslim edilmesi gerektiği hatırlatıldı.",
        "Ortak yazılı sınavlardan önceki hafta öğrencilerin günlük tekrar planı oluşturmaları için evde uygun çalışma ortamı sağlanması kararlaştırıldı.",
        "Bireysel akademik veya rehberlik desteğine ihtiyaç duyan öğrenciler için okul rehberlik servisiyle randevulu görüşme planlanmasına karar verildi.",
        "Sınıf içi duyuruların yalnızca resmî okul kanalları ve belirlenen veli iletişim kuralları çerçevesinde paylaşılması benimsendi.",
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
        "Öğrenciler anlamsal HTML5 etiketleri, duyarlı (responsive) CSS yerleşimi ve temel erişilebilirlik ilkelerini kullanarak çok bölümlü bir tanıtım sayfası hazırlar ve kısa sözlü sunumla teslim eder.",
      agenda: [
        "Anlamsal HTML5 belge yapısını kurallarına uygun oluşturur.",
        "CSS Flexbox/Grid kullanarak mobil ve masaüstü uyumlu sayfa yerleşimi tasarlar.",
        "Kontrast, klavye erişimi ve görsel alt metin ilkelerini uygular.",
        "Proje dosyalarını düzenli klasör yapısıyla zamanında teslim eder ve sunar.",
      ],
      decisions: [
        "Toplam değerlendirme 100 tam puan üzerinden yapılır; her ölçüt 4 düzeyde puanlanır.",
        "Öğrencinin kaynak kodunu kendi yazdığını sözlü değerlendirmede açıklayabilmesi zorunludur.",
        "Belirtilen teslim tarihinden sonra mazeretsiz gönderilen çalışmalarda zaman yönetimi puanı düşülür.",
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
      updatedAt: nowIso,
    };
  }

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
      "16:00 – 16:20: Değerlendirme, katılım belgelerinin takdimi ve kapanış.",
    ],
    decisions: [
      "Etkinlik afişlerinin ve duyuru metninin 12 Mart 2026 tarihinde okul panolarında yayımlanmasına karar verildi.",
      "Laboratuvar bilgisayarlarının etkinlikten bir gün önce çevrimdışı çalışma dosyalarıyla hazır hâle getirilmesi görevini teknik öğrenci ekibi üstlendi.",
      "Katılımcı öğrencilerin yoklama ve imza çizelgelerinin etkinlik sonunda kulüp dosyasına eklenmesine karar verildi.",
      "Etkinlik sonrası özet raporun ve çekilen okul içi fotoğrafların (veli izin belgeleri kontrol edilerek) okul web sitesinde paylaşılması planlandı.",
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
    updatedAt: new Date().toISOString(),
  };
}
