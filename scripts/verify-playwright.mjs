import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright";

const PORT = 4173;
const URL = `http://127.0.0.1:${PORT}/`;
const tmpFramesDir = resolve(process.cwd(), ".playwright-tmp/frames");
const docsAssetsDir = resolve(process.cwd(), "docs/assets");
const demoGifPath = resolve(docsAssetsDir, "demo.gif");

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await sleep(250);
  }
  throw new Error(`Preview server did not respond at ${url} within ${timeoutMs}ms`);
}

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

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function main() {
  const isWin = process.platform === "win32";
  const server = spawn(
    isWin ? "cmd.exe" : "npx",
    isWin
      ? ["/c", "npx", "vite", "preview", "--host", "127.0.0.1", "--port", String(PORT), "--strictPort"]
      : ["vite", "preview", "--host", "127.0.0.1", "--port", String(PORT), "--strictPort"],
    {
      cwd: process.cwd(),
      stdio: "pipe",
    }
  );

  const consoleErrors = [];
  const pageErrors = [];

  try {
    await waitForServer(URL);
    console.log(`Preview server ready at ${URL}`);

    const browser = await launchBrowser();
    try {
      const context = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        locale: "tr-TR",
      });
      const page = await context.newPage();

      page.on("console", (msg) => {
        if (msg.type() === "error") {
          consoleErrors.push(msg.text());
        }
      });
      page.on("pageerror", (err) => {
        pageErrors.push(String(err));
      });

      // 1. Initial load & boot screen dismissal
      await page.goto(URL, { waitUntil: "networkidle" });
      await page.waitForSelector("h1");
      await page.waitForFunction(() => !document.getElementById("boot-screen"), {
        timeout: 5000,
      });

      // Force clean light mode to start deterministically
      await page.evaluate(() => {
        localStorage.setItem("bozkiredu-theme-preset", "bw-light");
        localStorage.setItem("color-scheme", "light");
      });
      await page.reload({ waitUntil: "networkidle" });
      await page.waitForSelector('[data-testid="a4-sheet"]');

      // 2. Verify all 8 official templates & A4 titles
      const templateChecks = [
        { btn: "Zümre Tutanağı", expected: "ZÜMRE ÖĞRETMENLER KURULU TOPLANTI TUTANAĞI" },
        { btn: "Veli Toplantısı", expected: "VELİ TOPLANTISI TUTANAĞI VE İMZA ÇİZELGESİ" },
        { btn: "Performans Rubriği", expected: "DERS İÇİ PERFORMANS VE PROJE DEĞERLENDİRME RUBRİĞİ" },
        { btn: "Kulüp / Etkinlik", expected: "ÖĞRENCİ KULÜBÜ VE ETKİNLİK PLAN FORMU" },
        { btn: "ŞÖK Tutanağı", expected: "ŞUBE ÖĞRETMENLER KURULU (ŞÖK) TOPLANTI TUTANAĞI" },
        { btn: "Sınav Analizi", expected: "ORTAK YAZILI SINAV ANALİZ VE DEĞERLENDİRME RAPORU" },
        { btn: "EK-5 Veli İzin", expected: "MEB SOSYAL ETKİNLİKLER YÖNETMELİĞİ EK-5 VELİ İZİN BELGESİ" },
        { btn: "Ders Kesim Raporu", expected: "DÖNEM / YIL SONU DERS KESİM RAPORU" },
      ];
      for (const tc of templateChecks) {
        await page.getByRole("button", { name: new RegExp(tc.btn, "i") }).click();
        const sheetText = await page.getByTestId("a4-sheet").innerText();
        assert(sheetText.includes(tc.expected), `A4 sheet missing title: ${tc.expected}`);
      }
      console.log("PASS: All 8 official templates render accurately on A4 preview.");

      // 3. Test live editing & dynamic participant/agenda rows
      await page.getByRole("button", { name: /Zümre Tutanağı/i }).click();
      await page.fill("#field-school", "Bozkır Atatürk Anadolu Lisesi Müdürlüğü");
      await page.getByRole("button", { name: /Madde Ekle/i }).click();
      const agendaInputs = page.locator('input[id^="agenda-item-"]');
      const lastAgendaIdx = (await agendaInputs.count()) - 1;
      await agendaInputs.nth(lastAgendaIdx).fill("Playwright canlı doğrulama gündem maddesi.");

      await page.getByRole("button", { name: /İmza Satırı Ekle/i }).click();
      const sheetAfterEdit = await page.getByTestId("a4-sheet").innerText();
      assert(
        sheetAfterEdit.includes("Bozkır Atatürk Anadolu Lisesi Müdürlüğü"),
        "Live school name did not update on A4 sheet"
      );
      assert(
        sheetAfterEdit.includes("Playwright canlı doğrulama gündem maddesi."),
        "Live agenda item did not update on A4 sheet"
      );
      console.log("PASS: Live form edits and dynamic rows update A4 preview immediately.");

      // 4. Test dark mode toggle + INVARIANT pure white A4 paper and sharp black ink
      await page.getByRole("button", { name: /Koyu temaya geç/i }).click();
      const themeColors = await page.evaluate(() => {
        const htmlTheme = document.documentElement.dataset.theme;
        const bodyBg = getComputedStyle(document.body).backgroundColor;
        const sheet = document.querySelector('[data-testid="a4-sheet"]');
        const sheetStyle = sheet ? getComputedStyle(sheet) : null;
        return {
          htmlTheme,
          bodyBg,
          sheetBg: sheetStyle?.backgroundColor,
          sheetColor: sheetStyle?.color,
        };
      });
      assert(themeColors.htmlTheme === "dark", `Expected dark theme, got ${themeColors.htmlTheme}`);
      assert(
        themeColors.sheetBg === "rgb(255, 255, 255)",
        `A4 paper must stay pure white in dark mode, got ${themeColors.sheetBg}`
      );
      assert(
        themeColors.sheetColor === "rgb(0, 0, 0)",
        `A4 ink must stay sharp black in dark mode, got ${themeColors.sheetColor}`
      );
      console.log("PASS: Dark mode keeps A4 paper pure white (#fff) and ink sharp black (#000).");

      // 5. Save draft & verify persistence across reload
      await page.getByRole("button", { name: /Taslağı Kaydet/i }).click();
      await sleep(250);
      await page.reload({ waitUntil: "networkidle" });
      await page.getByRole("button", { name: /Kayıtlı taslaklar/i }).click();
      await page.waitForSelector('[role="dialog"]');
      const drawerText = await page.locator('[role="dialog"]').innerText();
      assert(
        drawerText.includes("Bozkır Atatürk Anadolu Lisesi Müdürlüğü"),
        "Saved draft did not persist across reload"
      );
      await page.keyboard.press("Escape");
      console.log("PASS: Draft persists in IndexedDB/localStorage across page reload.");

      // 6. Verify OpenRouter BYOK panel, exact 5 models, custom model input & keyless prompt copy
      await page.getByRole("button", { name: /OpenRouter taslak asistanını aç/i }).click();
      await page.waitForSelector("#or-model-select");
      const defaultModelVal = await page.locator("#or-model-select").inputValue();
      assert(defaultModelVal === "openrouter/free", `Default model must be openrouter/free, got ${defaultModelVal}`);
      const optionValues = await page
        .locator("#or-model-select option")
        .evaluateAll((opts) => opts.map((o) => o.value));
      const requiredModels = [
        "openrouter/free",
        "nvidia/nemotron-3-ultra-550b-a55b:free",
        "google/gemma-4-31b-it:free",
        "google/gemma-4-26b-a4b-it:free",
        "nvidia/nemotron-3.5-lightning:free",
      ];
      for (const reqModel of requiredModels) {
        assert(optionValues.includes(reqModel), `Missing required OpenRouter model: ${reqModel}`);
      }
      assert((await page.locator("#or-custom-model").count()) === 1, "Custom model input missing");
      await page.getByRole("button", { name: /İstemi Kopyala/i }).click();
      await page.keyboard.press("Escape");
      console.log("PASS: OpenRouter BYOK panel verified with all 5 preset models and keyless prompt.");

      // 7. Verify Print CSS emulation hides chrome and keeps A4 paper crisp
      await page.emulateMedia({ media: "print" });
      const printState = await page.evaluate(() => {
        const header = document.querySelector("header");
        const footer = document.querySelector("footer");
        const sheet = document.querySelector('[data-testid="a4-sheet"]');
        return {
          headerDisplay: header ? getComputedStyle(header).display : null,
          footerDisplay: footer ? getComputedStyle(footer).display : null,
          sheetDisplay: sheet ? getComputedStyle(sheet).display : null,
          sheetBg: sheet ? getComputedStyle(sheet).backgroundColor : null,
          sheetColor: sheet ? getComputedStyle(sheet).color : null,
        };
      });
      assert(printState.headerDisplay === "none", "Header should be hidden in print media");
      assert(printState.footerDisplay === "none", "Footer should be hidden in print media");
      assert(printState.sheetDisplay === "block", "A4 sheet must be visible in print media");
      assert(printState.sheetBg === "rgb(255, 255, 255)", "Print A4 bg must be pure white");
      assert(printState.sheetColor === "rgb(0, 0, 0)", "Print A4 ink must be sharp black");
      await page.emulateMedia({ media: "screen" });
      console.log("PASS: Print CSS hides app chrome and renders pure white/black vector A4.");

      // 8. Verify responsive layout at 320px width (zero horizontal overflow)
      await page.setViewportSize({ width: 320, height: 640 });
      await sleep(150);
      const mobileOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      assert(mobileOverflow <= 1, `Horizontal overflow detected at 320px: +${mobileOverflow}px`);
      await page.getByRole("tab", { name: /A4 Önizleme/i }).click();
      await sleep(150);
      const previewOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      assert(previewOverflow <= 1, `Horizontal overflow on mobile A4 preview at 320px: +${previewOverflow}px`);
      console.log("PASS: Responsive mobile layout (320px) has zero horizontal overflow.");

      // 9. Record crisp 960x540 demo GIF frames (using desktop split layout)
      if (existsSync(tmpFramesDir)) {
        rmSync(tmpFramesDir, { recursive: true, force: true });
      }
      mkdirSync(tmpFramesDir, { recursive: true });
      mkdirSync(docsAssetsDir, { recursive: true });

      const gifPage = await browser.newPage({
        viewport: { width: 1280, height: 720 },
        deviceScaleFactor: 1,
        locale: "tr-TR",
      });
      gifPage.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });
      gifPage.on("pageerror", (err) => {
        pageErrors.push(String(err));
      });

      await gifPage.goto(URL, { waitUntil: "networkidle" });
      await gifPage.evaluate(() => {
        localStorage.clear();
        localStorage.setItem("bozkiredu-theme-preset", "bw-light");
        localStorage.setItem("color-scheme", "light");
      });
      await gifPage.reload({ waitUntil: "networkidle" });
      await gifPage.waitForSelector('[data-testid="a4-sheet"]');
      await sleep(300);

      let frameNo = 1;
      const snap = async (repeat = 1) => {
        for (let i = 0; i < repeat; i++) {
          const fname = `frame_${String(frameNo++).padStart(3, "0")}.png`;
          await gifPage.screenshot({ path: resolve(tmpFramesDir, fname) });
        }
      };

      // Scene 1: Light Zümre Tutanağı
      await snap(4);
      // Scene 2: Scroll down slightly to highlight A4 body + form
      await gifPage.evaluate(() => window.scrollTo(0, 175));
      await sleep(180);
      await snap(3);
      // Scene 3: Switch to ŞÖK Tutanağı
      await gifPage.evaluate(() => window.scrollTo(0, 0));
      await gifPage.getByRole("button", { name: /ŞÖK Tutanağı/i }).click();
      await sleep(220);
      await snap(4);
      // Scene 4: Switch to Sınav Analizi
      await gifPage.getByRole("button", { name: /Sınav Analizi/i }).click();
      await sleep(220);
      await gifPage.evaluate(() => window.scrollTo(0, 160));
      await sleep(180);
      await snap(4);
      // Scene 5: Switch to EK-5 Veli İzin
      await gifPage.evaluate(() => window.scrollTo(0, 0));
      await gifPage.getByRole("button", { name: /EK-5 Veli İzin/i }).click();
      await sleep(220);
      await snap(3);
      // Scene 6: Toggle OLED Dark Mode (UI goes pitch black while A4 stays crisp white!)
      await gifPage.getByRole("button", { name: /Koyu temaya geç/i }).click();
      await sleep(260);
      await snap(4);
      await gifPage.getByRole("button", { name: /Zümre Tutanağı/i }).click();
      await sleep(220);
      await snap(4);
      // Scene 7: Open OpenRouter BYOK assistant drawer
      await gifPage.getByRole("button", { name: /OpenRouter taslak asistanını aç/i }).click();
      await sleep(260);
      await snap(4);
      await gifPage.keyboard.press("Escape");
      await sleep(200);
      // Scene 8: Back to Light Mode cleanly
      await gifPage.getByRole("button", { name: /Aydınlık temaya geç/i }).click();
      await sleep(250);
      await snap(3);

      await gifPage.close();
      await context.close();

      // Encode 960x540 crisp GIF via ffmpeg two-pass palettegen/paletteuse
      const palettePath = resolve(tmpFramesDir, "palette.png");
      execFileSync(
        "ffmpeg",
        [
          "-y",
          "-framerate",
          "2.5",
          "-i",
          resolve(tmpFramesDir, "frame_%03d.png"),
          "-vf",
          "scale=960:540:flags=lanczos,palettegen=stats_mode=diff",
          palettePath,
        ],
        { stdio: "pipe" }
      );
      execFileSync(
        "ffmpeg",
        [
          "-y",
          "-framerate",
          "2.5",
          "-i",
          resolve(tmpFramesDir, "frame_%03d.png"),
          "-i",
          palettePath,
          "-lavfi",
          "scale=960:540:flags=lanczos[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=3",
          "-loop",
          "0",
          demoGifPath,
        ],
        { stdio: "pipe" }
      );

      // Verify exact 960x540 dimensions using ffprobe
      const dims = execFileSync(
        "ffprobe",
        [
          "-v",
          "error",
          "-select_streams",
          "v:0",
          "-show_entries",
          "stream=width,height",
          "-of",
          "csv=s=x:p=0",
          demoGifPath,
        ],
        { encoding: "utf8" }
      ).trim();

      assert(dims === "960x540", `Expected docs/assets/demo.gif to be 960x540, got ${dims}`);
      console.log(`PASS: Recorded docs/assets/demo.gif (${dims}).`);

      // Cleanup temp frames
      rmSync(resolve(process.cwd(), ".playwright-tmp"), { recursive: true, force: true });
    } finally {
      await browser.close();
    }

    assert(
      consoleErrors.length === 0,
      `Console errors detected (${consoleErrors.length}): ${consoleErrors.join(" | ")}`
    );
    assert(
      pageErrors.length === 0,
      `Page errors detected (${pageErrors.length}): ${pageErrors.join(" | ")}`
    );

    console.log("PASS: Zero console errors and zero uncaught page errors.");
  } finally {
    if (isWin) {
      try {
        execFileSync("taskkill", ["/PID", String(server.pid), "/T", "/F"], { stdio: "ignore" });
      } catch {
        server.kill();
      }
    } else {
      server.kill("SIGTERM");
    }
    server.stdout?.destroy();
    server.stderr?.destroy();
  }
}

main()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error("E2E Verification Failed:", err);
    process.exit(1);
  });
