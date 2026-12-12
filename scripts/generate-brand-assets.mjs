import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright";

const brandDir = resolve(process.cwd(), "public/brand");
const faviconSvg = readFileSync(resolve(brandDir, "favicon.svg"), "utf8");
const logoBlackSvg = readFileSync(resolve(brandDir, "bozkiredu-black.svg"), "utf8");

async function launchBrowser() {
  try {
    return await chromium.launch({ headless: true });
  } catch {
    for (const channel of ["msedge", "chrome"]) {
      try {
        return await chromium.launch({ headless: true, channel });
      } catch {
        // try next channel
      }
    }
    throw new Error("Could not launch Chromium, Edge, or Chrome via Playwright.");
  }
}

async function main() {
  const browser = await launchBrowser();
  try {
    // 1. Render square icon PNGs (favicon.png 256x256, icon-192.png, icon-512.png)
    const iconSpecs = [
      { file: "favicon.png", size: 256 },
      { file: "icon-192.png", size: 192 },
      { file: "icon-512.png", size: 512 },
    ];
    for (const spec of iconSpecs) {
      const page = await browser.newPage({
        viewport: { width: spec.size, height: spec.size },
        deviceScaleFactor: 1,
      });
      await page.setContent(`<!doctype html>
        <html><body style="margin:0;padding:0;width:${spec.size}px;height:${spec.size}px;overflow:hidden;background:transparent;">
          <div style="width:${spec.size}px;height:${spec.size}px;">${faviconSvg.replace(
            'width="64" height="64"',
            `width="${spec.size}" height="${spec.size}"`
          )}</div>
        </body></html>`);
      await page.screenshot({
        path: resolve(brandDir, spec.file),
        omitBackground: true,
      });
      await page.close();
      console.log(`Generated public/brand/${spec.file} (${spec.size}x${spec.size})`);
    }

    // 2. Render OG Cover (1200x630) in BozkırEdu monochrome notebook aesthetic
    const ogPage = await browser.newPage({
      viewport: { width: 1200, height: 630 },
      deviceScaleFactor: 1,
    });
    await ogPage.setContent(`<!doctype html>
      <html lang="tr">
      <head>
        <meta charset="utf-8" />
        <style>
          * { box-sizing: border-box; }
          body {
            margin: 0;
            width: 1200px;
            height: 630px;
            font-family: "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif;
            background-color: #ffffff;
            background-image: radial-gradient(rgba(0,0,0,0.08) 1.2px, transparent 1.2px);
            background-size: 24px 24px;
            color: #000000;
            display: flex;
            padding: 54px 64px;
            gap: 48px;
          }
          .left {
            flex: 1.15;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
          }
          .brand-row {
            display: flex;
            align-items: center;
            gap: 14px;
          }
          .evrak-pill {
            font-family: ui-monospace, Consolas, monospace;
            font-size: 16px;
            font-weight: 700;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            border: 2px solid #000;
            border-radius: 8px;
            padding: 4px 12px;
          }
          .title {
            font-size: 52px;
            line-height: 1.08;
            letter-spacing: -0.03em;
            font-weight: 400;
            margin: 18px 0 18px;
          }
          .title strong {
            font-weight: 800;
            font-style: italic;
          }
          .sub {
            font-size: 21px;
            line-height: 1.48;
            color: #3f3f3f;
            margin: 0;
          }
          .pills {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
          }
          .pill {
            border: 1.5px solid #d4d4d4;
            background: #f5f5f5;
            border-radius: 8px;
            padding: 8px 14px;
            font-size: 15px;
            font-weight: 600;
          }
          .pill.dark {
            background: #000;
            color: #fff;
            border-color: #000;
          }
          .footer {
            font-family: ui-monospace, Consolas, monospace;
            font-size: 15px;
            color: #555;
          }
          .right {
            flex: 0.85;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .a4 {
            width: 390px;
            height: 520px;
            background: #ffffff;
            border: 2px solid #000000;
            border-radius: 4px;
            box-shadow: 0 22px 48px rgba(0,0,0,0.14);
            padding: 26px 28px;
            font-family: Georgia, "Times New Roman", serif;
            display: flex;
            flex-direction: column;
            gap: 12px;
          }
          .a4-head {
            text-align: center;
            border-bottom: 2px solid #000;
            padding-bottom: 10px;
          }
          .a4-tc { font-size: 11px; font-weight: 700; }
          .a4-title { font-size: 13px; font-weight: 700; margin-top: 6px; }
          .a4-table { width: 100%; border-collapse: collapse; font-size: 10px; }
          .a4-table td, .a4-table th { border: 1px solid #000; padding: 5px 6px; text-align: left; }
          .a4-table th { background: #f2f2f2; }
          .a4-sec { font-size: 10.5px; font-weight: 700; border-bottom: 1px solid #000; padding-bottom: 2px; text-transform: uppercase; }
          .a4-lines { font-size: 10px; line-height: 1.5; margin: 0; padding-left: 16px; }
          .a4-sign { margin-top: auto; display: flex; justify-content: flex-end; text-align: center; font-size: 10px; }
        </style>
      </head>
      <body>
        <div class="left">
          <div>
            <div class="brand-row">
              ${logoBlackSvg.replace('width="256" height="40"', 'width="205" height="32"')}
              <span class="evrak-pill">Evrak</span>
            </div>
            <h1 class="title">Resmi okul tutanakları ve <strong>A4 rubrik</strong> stüdyosu</h1>
            <p class="sub">Zümre, veli toplantısı, kulüp planı ve performans rubriği için ücretsiz, reklamsız, sunucusuz ve çevrimdışı PWA.</p>
          </div>
          <div class="pills">
            <span class="pill dark">Vektörel A4 PDF</span>
            <span class="pill">4 Resmi Şablon</span>
            <span class="pill">IndexedDB · Çevrimdışı</span>
            <span class="pill">OpenRouter BYOK</span>
          </div>
          <div class="footer">evrak.bozkiredu.org · Deniz Çınar Güven (BozkırAI / BozkırEdu) · MIT</div>
        </div>
        <div class="right">
          <div class="a4">
            <div class="a4-head">
              <div class="a4-tc">T.C. · KONYA VALİLİĞİ</div>
              <div class="a4-tc">Bozkır MTAL Müdürlüğü</div>
              <div class="a4-title">2026-2027 ZÜMRE ÖĞRETMENLER KURULU TUTANAĞI</div>
            </div>
            <table class="a4-table">
              <tr><th>Alan / Ders</th><td>Bilişim Teknolojileri</td><th>Tarih</th><td>07.09.2026</td></tr>
              <tr><th>Dönem</th><td>1. Dönem</td><th>No</th><td>2026/01</td></tr>
            </table>
            <div class="a4-sec">Gündem Maddeleri</div>
            <ol class="a4-lines">
              <li>Açılış, yoklama ve yazman seçimi.</li>
              <li>2026-2027 öğretim programlarının incelenmesi.</li>
              <li>Ortak sınav ve performans rubriği ilkeleri.</li>
            </ol>
            <div class="a4-sec">Alınan Kararlar</div>
            <ol class="a4-lines">
              <li>Ünitelendirilmiş yıllık planların ortak hazırlanmasına karar verildi.</li>
              <li>Performans görevlerinin 4 düzeyli rubrikle ölçülmesi benimsendi.</li>
            </ol>
            <div class="a4-sign">
              <div>
                <strong>UYGUNDUR</strong><br/>
                07.09.2026<br/><br/>
                <strong>Okul Müdürü</strong>
              </div>
            </div>
          </div>
        </div>
      </body>
      </html>`);
    await ogPage.screenshot({ path: resolve(brandDir, "og-cover.png") });
    await ogPage.close();
    console.log("Generated public/brand/og-cover.png (1200x630)");
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
