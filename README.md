<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./public/brand/bozkiredu-white.png" />
    <source media="(prefers-color-scheme: light)" srcset="./public/brand/bozkiredu-black.png" />
    <img alt="BozkırEdu" src="./public/brand/bozkiredu-black.png" width="320" />
  </picture>
</p>

<h3 align="center">BozkırEdu Evrak: öğretmenler için ücretsiz, sunucusuz ve çevrimdışı A4 okul evrakı stüdyosu</h3>

<p align="center">
  <strong>Canlı Adres:</strong> <a href="https://evrak.bozkiredu.org">https://evrak.bozkiredu.org</a> ·
  <strong>Geliştirici:</strong> Deniz Çınar Güven (BozkırAI / BozkırEdu)
</p>

<p align="center">
  <img src="https://img.shields.io/badge/%C5%9Eablon-8%20Resmi%20Form-000000?style=flat-square" alt="8 Resmi Form" />
  <img src="https://img.shields.io/badge/%C3%87%C4%B1kt%C4%B1-Vekt%C3%B6rel%20A4%20PDF-000000?style=flat-square" alt="Vektörel A4 PDF" />
  <img src="https://img.shields.io/badge/%C3%87evrimd%C4%B1%C5%9F%C4%B1-PWA%20%2B%20IndexedDB-000000?style=flat-square" alt="Çevrimdışı PWA ve IndexedDB" />
  <img src="https://img.shields.io/badge/Ba%C5%9Flang%C4%B1%C3%A7%20JS-%3C%2060%20kB%20gzip-000000?style=flat-square" alt="Başlangıç JS 60 kB gzip altı" />
  <img src="https://img.shields.io/badge/OpenRouter-BYOK%20%C4%B0ste%C4%9Fe%20Ba%C4%9Fl%C4%B1-000000?style=flat-square" alt="İsteğe bağlı OpenRouter BYOK" />
  <img src="https://img.shields.io/badge/Lisans-MIT-000000?style=flat-square" alt="MIT Lisansı" />
</p>

<p align="center">
  <img src="./docs/assets/demo.gif" alt="BozkırEdu Evrak canlı A4 önizleme ve tema geçişi demosu" width="840" />
</p>

<p align="center">
  <img src="./docs/assets/preview.png" alt="BozkırEdu Evrak 8 resmi MEB şablonu ekran görüntüsü (1440x900)" width="840" />
</p>

BozkırEdu Evrak; öğretmenlerin zümre ve ŞÖK tutanağı, veli toplantısı imza çizelgesi, ortak sınav analiz raporu, EK-5 gezi/etkinlik veli izin belgesi, ders kesim raporu, kulüp planı ve performans rubriği hazırlaması için geliştirilen ücretsiz, reklamsız ve açık kaynaklı bir PWA uygulamasıdır. Uygulama tamamen tarayıcıda çalışır; üyelik, sunucu veya API anahtarı istemez.

## Temel özellikler

### Sekiz hazır resmi okul şablonu
- **Zümre Öğretmenler Kurulu Tutanağı:** Üst kurum başlığı (T.C., valilik, ilçe MEM), okul adı, `2026-2027` eğitim yılı, dönem (`Kasım Ara Dönem` ve `Nisan Ara Dönem` dahil), 5 gün önceden tebliğ tarih kaydı ve kopyalanabilir çağrı duyurusu, Türkiye Yüzyılı Maarif Modeli uyumu, DYK ve zümre başkanının izleme-rehberlik desteği.
- **Veli Toplantısı Tutanağı ve İmza Çizelgesi:** Şube rehber öğretmeni bilgileri, toplantı gündemi, iş birliği kararları, öğrenci-veli-yakınlık eşleşmeli katılım tablosu, 6698 sayılı KVKK görsel paylaşım onay kutusu ve çıktıya eklenebilir boş imza satırları.
- **Ders İçi Performans ve Proje Rubriği:** Öğrenci bilgi şeridi, toplam puanı anlık hesaplayan 4 düzeyli dereceli puanlama anahtarı (`Yetersiz`, `Geliştirilebilir`, `İyi`, `Çok İyi`), TYMM öz değerlendirme ve yapıcı geri bildirim kutusu.
- **Kulüp veya Etkinlik Plan Formu:** Etkinliğin amacı, araç-gereç ve güvenlik notu, saatlik etkinlik akışı, 6698 sayılı KVKK onay kutusu ve danışman öğretmen ile okul müdürü onay bloğu.
- **Şube Öğretmenler Kurulu (ŞÖK) Tutanağı:** Şube akademik başarı, BEP/kaynaştırma öğrencileri, devam-devamsızlık takibi ve telafi kararları.
- **Ortak Yazılı Sınav Analiz ve Değerlendirme Raporu:** Soru ve kazanım bazlı başarı yüzdesi (%), otomatik sınıf ortalaması hesaplama ve %50 altı kazanımlar için telafi işaretlemesi.
- **MEB Sosyal Etkinlikler Yönetmeliği EK-5 Veli İzin Belgesi:** Gezi/etkinlik bilgileri, gidiş-dönüş saati, ulaşım seçimi, 6698 sayılı KVKK fotoğraf/video onay kutusu ve tek sayfada 1 tam A4 veya kesim çizgili 2 yarım A5 nüsha seçeneği.
- **Dönem / Yıl Sonu Ders Kesim Raporu:** Planlanan/işlenen ders saati, müfredat tamamlanma yüzdesi, başarılı öğrenci oranı ve işlenemeyen konuların gerekçe bölümü.

### Okul profili belleği, canlı A4 ve yerel saklama
- **Okul Profilini Kaydet:** Üst kurum başlığı, okul adı ve müdür bilgisi tarayıcıda saklanıp tüm şablonlara tek tıkla uygulanabilir.
- **6 Yüksek Kontrastlı Tema ve Sabit Beyaz A4:** Arayüzde `Beyaz / Siyah`, `Siyah / Beyaz`, `Sıcak Kâğıt`, `Grafit Stüdyo`, `Gece Mürekkebi` veya `Gece Kehribarı` temalarından hangisi seçili olursa olsun sağdaki A4 belge önizlemesi ve yazdırılan çıktı her zaman saf beyaz kâğıt (`#ffffff`) ve keskin siyah mürekkep (`#000000`) olarak üretilir. Belge altında isteğe bağlı evrak numarası ve paraf şeridi yer alır.
- Ağır PDF kütüphaneleri kullanılmaz. Tarayıcının yerleşik `@media print` motoruyla doğrudan seçilebilir, vektörel A4 PDF çıktısı alınır.
- Aktif belge `localStorage` içine anlık kaydedilir; adlandırılmış taslaklar `IndexedDB` (tarayıcı desteğine göre `localStorage` yedeğiyle) içinde tutulur.
- Tüm taslaklar tek tıkla `.json` yedeği olarak dışa aktarılıp başka bir cihaza geri yüklenebilir; aktif belge `.md` (Markdown) veya `.txt` (düz metin) olarak kopyalanabilir ya da indirilebilir.
- Her şablon için tek tıkla gerçekçi Türkçe örnek belge doldurulabilir.

### İsteğe bağlı ücretsiz OpenRouter BYOK taslak asistanı
- API anahtarı zorunlu değildir; uygulama anahtar girilmeden tüm şablon ve yazdırma özellikleriyle çevrimdışı çalışır.
- Kendi ücretsiz OpenRouter API anahtarını giren kullanıcıların anahtarı yalnızca tarayıcıdaki `localStorage` içinde saklanır ve yalnızca üretim istendiğinde doğrudan `openrouter.ai` uç noktasına gönderilir.
- Varsayılan model `openrouter/free` olarak gelir. Hızlı seçim listesinde şu ücretsiz modeller hazırdır:
  - `openrouter/free`
  - `nvidia/nemotron-3-ultra-550b-a55b:free`
  - `google/gemma-4-31b-it:free`
  - `google/gemma-4-26b-a4b-it:free`
  - `nvidia/nemotron-3.5-lightning:free`
- `Modelleri Yenile` düğmesi `https://openrouter.ai/api/v1/models` üzerinden güncel ücretsiz modelleri çeker; özel model kimliği kutusuna istenen başka bir OpenRouter modeli yazılabilir.
- Anahtar kullanmak istemeyen öğretmenler için aktif ders ve konuya göre hazırlanan resmi Türkçe istem tek tıkla kopyalanabilir; dışarıdan alınan yanıt uygulama içine yapıştırılıp belgeye aktarılabilir.

## Teknoloji ve bütçe

Preact 10, TypeScript 5.8, Vite 6, Tailwind CSS v4, `@fontsource-variable/plus-jakarta-sans`, `@fontsource-variable/jetbrains-mono`, Vitest ve Playwright kullanılır. Başlangıç JavaScript paketi `scripts/check-budget.mjs` ile 60 kB gzip sınırının altında tutulur.

## Kurulum ve komutlar

```bash
# Bağımlılıkları kur
npm install

# Geliştirme sunucusunu başlat
npm run dev

# TypeScript tip kontrolü
npm run typecheck

# Birim testleri (Vitest)
npm test

# Üretim derlemesi
npm run build

# Başlangıç JS gzip < 60 kB bütçe kontrolü
npm run check:budget

# Playwright uçtan uca doğrulama ve 960x540 demo GIF üretimi
npm run verify:e2e
```

## Proje yapısı

```text
├── docs/
│   └── assets/
│       └── demo.gif              # 960x540 Playwright kaydı
├── public/
│   ├── brand/                    # BozkırEdu SVG logoları, ikonlar ve OG kapağı
│   ├── _headers                  # Cloudflare Pages güvenlik ve önbellek başlıkları
│   ├── manifest.webmanifest      # PWA manifesti
│   ├── robots.txt                # Arama motoru kuralları
│   ├── sitemap.xml               # Site haritası
│   └── sw.js                     # Çevrimdışı Service Worker
├── scripts/
│   ├── check-budget.mjs          # Başlangıç JS < 60 kB gzip denetimi
│   ├── generate-brand-assets.mjs # PNG ikon ve OG görseli üreticisi
│   └── verify-playwright.mjs     # Sıfır konsol hatası doğrulama ve GIF kaydı
├── src/
│   ├── components/               # TopBar, TemplateSwitcher, DocumentEditor, A4Preview, DraftsDrawer, OpenRouterPanel
│   ├── lib/                      # templates, storage, export, openrouter, theme, pwa ve Vitest testleri
│   ├── types/                    # TypeScript belge ve asistan tipleri
│   ├── App.tsx                   # Ana stüdyo bileşeni
│   ├── index.css                 # BozkırEdu tema belirteçleri ve A4 print CSS
│   └── main.tsx                  # Uygulama giriş noktası
├── index.html                    # Boot perdesi, SEO, OG ve JSON-LD meta verileri
└── LICENSE                       # MIT Lisansı
```

## Gizlilik ve lisans

BozkırEdu Evrak, Millî Eğitim Bakanlığı veya herhangi bir resmî kurumla bağlantılı değildir. Analitik, çerez takibi veya arka uç veritabanı içermez. Hazırlanan belgeler ve isteğe bağlı API anahtarı yalnızca kullanıcının kendi tarayıcısında kalır.

Kaynak kodu **Deniz Çınar Güven (BozkırAI / BozkırEdu)** tarafından [MIT Lisansı](./LICENSE) ile yayımlanmıştır.
