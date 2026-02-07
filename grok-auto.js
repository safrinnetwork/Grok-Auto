#!/usr/bin/env node
/**
 * Grok Auto Generator v2.0
 * Automate image and video generation from Grok.com
 * 
 * Made by Mostech
 * https://github.com/safrinnetwork
 */

// Terminal colors
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    dim: '\x1b[2m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    white: '\x1b[37m',
    bgBlue: '\x1b[44m',
    bgMagenta: '\x1b[45m',
};

const c = colors;

function showBanner() {
    console.log(`
${c.cyan}${c.bright}
   ██████╗ ██████╗  ██████╗ ██╗  ██╗     █████╗ ██╗   ██╗████████╗ ██████╗ 
  ██╔════╝ ██╔══██╗██╔═══██╗██║ ██╔╝    ██╔══██╗██║   ██║╚══██╔══╝██╔═══██╗
  ██║  ███╗██████╔╝██║   ██║█████╔╝     ███████║██║   ██║   ██║   ██║   ██║
  ██║   ██║██╔══██╗██║   ██║██╔═██╗     ██╔══██║██║   ██║   ██║   ██║   ██║
  ╚██████╔╝██║  ██║╚██████╔╝██║  ██╗    ██║  ██║╚██████╔╝   ██║   ╚██████╔╝
   ╚═════╝ ╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═╝    ╚═╝  ╚═╝ ╚═════╝    ╚═╝    ╚═════╝ 
${c.reset}
  ${c.dim}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${c.reset}
  ${c.yellow}★${c.reset} ${c.bright}Version 2.0${c.reset}  ${c.dim}│${c.reset}  ${c.green}Image & Video Generator${c.reset}  ${c.dim}│${c.reset}  ${c.magenta}Stealth Mode${c.reset}
  ${c.dim}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${c.reset}
  ${c.dim}Made by${c.reset} ${c.cyan}${c.bright}Mostech${c.reset}  ${c.dim}•${c.reset}  ${c.blue}https://github.com/safrinnetwork${c.reset}
  ${c.dim}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${c.reset}
`);
}

function log(type, msg) {
    const icons = {
        info: `${c.blue}ℹ${c.reset}`,
        success: `${c.green}✓${c.reset}`,
        error: `${c.red}✗${c.reset}`,
        warn: `${c.yellow}⚠${c.reset}`,
        image: `${c.magenta}🖼${c.reset}`,
        video: `${c.cyan}🎬${c.reset}`,
        download: `${c.green}⬇${c.reset}`,
        wait: `${c.yellow}⏳${c.reset}`,
    };
    console.log(`  ${icons[type] || '•'} ${msg}`);
}

function logSection(title) {
    console.log(`\n${c.cyan}┌${'─'.repeat(60)}┐${c.reset}`);
    console.log(`${c.cyan}│${c.reset} ${c.bright}${title.padEnd(58)}${c.reset} ${c.cyan}│${c.reset}`);
    console.log(`${c.cyan}└${'─'.repeat(60)}┘${c.reset}`);
}

function logProgress(current, total, text) {
    const pct = Math.round((current / total) * 100);
    const bar = '█'.repeat(Math.floor(pct / 5)) + '░'.repeat(20 - Math.floor(pct / 5));
    console.log(`  ${c.dim}[${bar}]${c.reset} ${c.bright}${pct}%${c.reset} ${text}`);
}

const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());

const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

const CONFIG = {
    chromePath: '/usr/bin/google-chrome-stable',
    userDataDir: path.join(process.env.HOME, '.config/grok-automation'),
    downloadDir: path.join(__dirname, 'downloads'),
    promptFile: path.join(__dirname, 'prompts.txt'),
    cookieFile: path.join(__dirname, 'cookies.json'),
    grokUrl: 'https://grok.com/',
    imagineUrl: 'https://grok.com/imagine',
    timeout: 120000,
    generateWait: 60000, // 1 menit tunggu generate
    delayBetweenPrompts: 15000,
};

[CONFIG.downloadDir, CONFIG.userDataDir].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

function loadPrompts() {
    if (!fs.existsSync(CONFIG.promptFile)) {
        console.log(`File ${CONFIG.promptFile} tidak ditemukan!`);
        process.exit(1);
    }
    return fs.readFileSync(CONFIG.promptFile, 'utf-8')
        .split('\n')
        .map(l => l.trim())
        .filter(l => l && !l.startsWith('#'));
}

const delay = ms => new Promise(r => setTimeout(r, ms));

// Download file dari URL
function downloadFile(url, filepath) {
    return new Promise((resolve, reject) => {
        const client = url.startsWith('https') ? https : http;
        const file = fs.createWriteStream(filepath);
        client.get(url, (response) => {
            if (response.statusCode === 301 || response.statusCode === 302) {
                downloadFile(response.headers.location, filepath).then(resolve).catch(reject);
                return;
            }
            response.pipe(file);
            file.on('finish', () => {
                file.close();
                resolve(filepath);
            });
        }).on('error', (err) => {
            fs.unlink(filepath, () => { });
            reject(err);
        });
    });
}

class GrokAutomation {
    constructor() {
        this.browser = null;
        this.page = null;
        this.downloadCount = 0;
        this.capturedUrls = new Set();
    }

    async launch() {
        console.log('Launching Chrome with Stealth mode...');
        this.browser = await puppeteer.launch({
            executablePath: CONFIG.chromePath,
            headless: 'new',
            userDataDir: CONFIG.userDataDir,
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-blink-features=AutomationControlled',
                '--window-size=1920,1080',
                '--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            ],
            defaultViewport: { width: 1920, height: 1080 },
            ignoreDefaultArgs: ['--enable-automation'],
        });

        this.page = await this.browser.newPage();
        await this.page.evaluateOnNewDocument(() => {
            Object.defineProperty(navigator, 'webdriver', { get: () => false });
        });

        // Enable download
        const client = await this.page.target().createCDPSession();
        await client.send('Page.setDownloadBehavior', {
            behavior: 'allow',
            downloadPath: CONFIG.downloadDir,
        });

        // Intercept image and video requests - capture media yang sudah selesai render
        this.page.on('response', async (response) => {
            const url = response.url();
            const contentType = response.headers()['content-type'] || '';

            // Capture file JPG/JPEG atau video/MP4
            const isJpeg = contentType.includes('jpeg') || contentType.includes('jpg');
            const isImage = contentType.includes('image/');
            const isVideo = contentType.includes('video/') || url.includes('.mp4');
            const isLargeEnough = parseInt(response.headers()['content-length'] || '0') > 100000;

            // Skip favicon, icon, dll
            if (url.includes('favicon') || url.includes('icon') || url.includes('avatar')) {
                return;
            }

            // Capture VIDEO
            if (isVideo && !this.capturedUrls.has(url)) {
                try {
                    const buffer = await response.buffer();
                    if (buffer.length > 50000) { // Video bisa lebih kecil
                        this.capturedUrls.add(url);
                        const filename = `grok-video-${++this.downloadCount}-${Date.now()}.mp4`;
                        const filepath = path.join(CONFIG.downloadDir, filename);
                        fs.writeFileSync(filepath, buffer);
                        console.log(`  [VIDEO] ${filename} (${Math.round(buffer.length / 1024)}KB)`);
                    }
                } catch (e) {
                    // Ignore errors
                }
                return;
            }

            // Capture IMAGE
            if ((isJpeg || (isImage && isLargeEnough)) && !this.capturedUrls.has(url)) {
                try {
                    const buffer = await response.buffer();
                    // Hanya simpan gambar > 200KB (gambar final yang sudah selesai)
                    if (buffer.length > 200000) {
                        this.capturedUrls.add(url);
                        const ext = contentType.includes('jpeg') ? 'jpg' :
                            contentType.includes('png') ? 'png' :
                                contentType.includes('webp') ? 'webp' : 'jpg';
                        const filename = `grok-${++this.downloadCount}-${Date.now()}.${ext}`;
                        const filepath = path.join(CONFIG.downloadDir, filename);
                        fs.writeFileSync(filepath, buffer);
                        console.log(`  [IMAGE] ${filename} (${Math.round(buffer.length / 1024)}KB)`);
                    }
                } catch (e) {
                    // Ignore errors - mungkin blob atau response sudah ditutup
                }
            }
        });

        return this;
    }

    async importCookies() {
        if (!fs.existsSync(CONFIG.cookieFile)) return false;
        const cookies = JSON.parse(fs.readFileSync(CONFIG.cookieFile, 'utf-8'));
        await this.page.setCookie(...cookies);
        console.log(`Loaded ${cookies.length} cookies`);
        return true;
    }

    async goto(url) {
        console.log(`Navigating to ${url}...`);
        await this.page.goto(url, { waitUntil: 'networkidle2', timeout: CONFIG.timeout });
        await delay(3000);
    }

    async checkLogin() {
        const content = await this.page.content();
        if (content.includes('Verify you are human')) return { ok: false, reason: 'cloudflare' };
        if (content.includes('Sign in') || content.includes('Log in')) return { ok: false, reason: 'not_logged_in' };
        const hasInput = await this.page.$('textarea');
        return { ok: !!hasInput, reason: hasInput ? 'ok' : 'no_input' };
    }

    async screenshot(name) {
        const filepath = path.join(CONFIG.downloadDir, `${name}-${Date.now()}.png`);
        await this.page.screenshot({ path: filepath, fullPage: true });
        console.log(`Screenshot: ${path.basename(filepath)}`);
        return filepath;
    }

    // Download gambar dari src URL
    async downloadImageFromSrc(imgElement, prefix) {
        try {
            const src = await imgElement.evaluate(el => el.src);
            if (!src || src.startsWith('data:') || src.includes('icon') || src.includes('avatar')) {
                return null;
            }

            // Cek ukuran gambar
            const box = await imgElement.boundingBox();
            if (!box || box.width < 100 || box.height < 100) {
                return null;
            }

            const ext = src.includes('.mp4') || src.includes('video') ? 'mp4' : 'png';
            const filename = `${prefix}-${++this.downloadCount}.${ext}`;
            const filepath = path.join(CONFIG.downloadDir, filename);

            // Jika blob URL, gunakan screenshot element
            if (src.startsWith('blob:')) {
                await imgElement.screenshot({ path: filepath });
                console.log(`  Saved (screenshot): ${filename}`);
                return filepath;
            }

            // Download langsung
            await downloadFile(src, filepath);
            console.log(`  Downloaded: ${filename}`);
            return filepath;
        } catch (e) {
            return null;
        }
    }

    // Klik gambar dan cari tombol download
    async clickAndDownload(imgElement, index) {
        try {
            await imgElement.click();
            await delay(2000);

            // Cari tombol download di modal/overlay
            const downloadSelectors = [
                'button[aria-label*="ownload"]',
                'button[aria-label*="Download"]',
                'a[aria-label*="ownload"]',
                'a[download]',
                '[data-testid*="download"]',
                'button:has(svg[class*="download"])',
                'a[href*="download"]',
            ];

            for (const selector of downloadSelectors) {
                const btn = await this.page.$(selector);
                if (btn) {
                    console.log(`  Found download button, clicking...`);
                    await btn.click();
                    await delay(3000);
                    return true;
                }
            }

            // Coba klik kanan untuk context menu
            await imgElement.click({ button: 'right' });
            await delay(500);

            // Escape untuk tutup context menu
            await this.page.keyboard.press('Escape');
            await delay(500);

            // Kembali dengan klik di luar
            await this.page.keyboard.press('Escape');
            await delay(500);

            return false;
        } catch (e) {
            return false;
        }
    }

    // Download semua gambar yang tergenerate
    async downloadAllImages(prefix) {
        console.log('Scanning for generated images...');

        let downloaded = 0;

        // Ambil semua img elements
        const images = await this.page.$$('img');

        for (let i = 0; i < images.length; i++) {
            const img = images[i];
            try {
                const src = await img.evaluate(el => el.src || '');
                const box = await img.boundingBox();

                // Skip jika terlalu kecil atau icon
                if (!box || box.width < 100 || box.height < 100) continue;
                if (src.includes('avatar') || src.includes('icon') || src.includes('logo')) continue;

                // Screenshot element sebagai fallback
                const filename = `${prefix}-img${i + 1}-${Date.now()}.png`;
                const filepath = path.join(CONFIG.downloadDir, filename);

                await img.screenshot({ path: filepath });
                console.log(`  Saved: ${filename} (${Math.round(box.width)}x${Math.round(box.height)})`);
                downloaded++;

            } catch (e) {
                continue;
            }
        }

        // Cari juga video elements
        const videos = await this.page.$$('video');
        for (let i = 0; i < videos.length; i++) {
            try {
                const video = videos[i];
                const src = await video.evaluate(el => el.src || el.querySelector('source')?.src || '');
                if (src && !src.startsWith('blob:')) {
                    const filename = `${prefix}-video${i + 1}-${Date.now()}.mp4`;
                    const filepath = path.join(CONFIG.downloadDir, filename);
                    await downloadFile(src, filepath);
                    console.log(`  Downloaded video: ${filename}`);
                    downloaded++;
                }
            } catch (e) {
                continue;
            }
        }

        console.log(`Total saved: ${downloaded} files`);
        return downloaded;
    }

    // Klik setiap thumbnail dan klik tombol Download untuk file asli
    async downloadFullSizeImages(prefix) {
        console.log('Looking for image thumbnails to download full size...');

        let downloaded = 0;

        // Cari thumbnail di masonry section (gambar hasil generate)
        const thumbSelectors = [
            '[id^="imagine-masonry-section"] img',
            '[class*="masonry"] img',
            'div[class*="grid"] > div img',
        ];

        let thumbs = [];
        for (const sel of thumbSelectors) {
            thumbs = await this.page.$$(sel);
            if (thumbs.length > 0) {
                console.log(`Found ${thumbs.length} thumbnails with selector: ${sel}`);
                break;
            }
        }

        if (thumbs.length === 0) {
            console.log('No image thumbnails found, trying fallback...');
            const allImgs = await this.page.$$('img');
            for (const img of allImgs) {
                try {
                    const box = await img.boundingBox();
                    const src = await img.evaluate(el => el.src || '');
                    if (box && box.width > 150 && box.height > 150 &&
                        !src.includes('avatar') && !src.includes('icon') && !src.includes('logo')) {
                        thumbs.push(img);
                    }
                } catch (e) { }
            }
            console.log(`Found ${thumbs.length} fallback thumbnails`);
        }

        for (let i = 0; i < Math.min(thumbs.length, 6); i++) {
            try {
                console.log(`Clicking image ${i + 1}/${Math.min(thumbs.length, 6)}...`);

                // Re-query karena DOM mungkin berubah
                let currentThumbs = [];
                for (const sel of thumbSelectors) {
                    currentThumbs = await this.page.$$(sel);
                    if (currentThumbs.length > 0) break;
                }

                if (currentThumbs.length <= i) {
                    console.log('  Thumbnail no longer exists, skipping...');
                    continue;
                }

                // Klik thumbnail untuk membuka modal
                await currentThumbs[i].click();
                await delay(2000);

                // Cari dan klik tombol Download (sesuai recording user)
                const downloadBtnSelectors = [
                    'button[aria-label="Download"]',
                    'button[aria-label*="ownload"]',
                    '::-p-aria(Download[role="button"])',
                    'div.flex-none button:nth-of-type(1)',
                    'button:has(svg)',
                ];

                let clicked = false;
                for (const btnSel of downloadBtnSelectors) {
                    try {
                        const btn = await this.page.$(btnSel);
                        if (btn) {
                            const box = await btn.boundingBox();
                            if (box) {
                                console.log(`  Found download button, clicking...`);
                                await btn.click();
                                await delay(3000); // Tunggu download
                                clicked = true;
                                downloaded++;
                                console.log(`  Download triggered for image ${i + 1}`);
                                break;
                            }
                        }
                    } catch (e) { }
                }

                if (!clicked) {
                    // Fallback: screenshot gambar full size dari modal
                    const fullImg = await this.page.$('[role="dialog"] img, [class*="modal"] img, [class*="overlay"] img');
                    if (fullImg) {
                        const filename = `${prefix}-full${i + 1}-${Date.now()}.png`;
                        const filepath = path.join(CONFIG.downloadDir, filename);
                        await fullImg.screenshot({ path: filepath });
                        console.log(`  Saved (screenshot fallback): ${filename}`);
                        downloaded++;
                    }
                }

                // Tutup modal - klik tombol Back atau tekan Escape
                const backBtn = await this.page.$('button[aria-label="Back"], [aria-label="Close"]');
                if (backBtn) {
                    await backBtn.click();
                } else {
                    await this.page.keyboard.press('Escape');
                }
                await delay(1500);

            } catch (e) {
                console.log(`  Error on image ${i + 1}: ${e.message}`);
                await this.page.keyboard.press('Escape');
                await delay(1000);
            }
        }

        return downloaded;
    }

    // Generate via Imagine page
    async generateImage(prompt) {
        console.log(`\n[IMAGE] "${prompt.substring(0, 50)}..."`);

        try {
            await this.goto(CONFIG.imagineUrl);
            await delay(2000);

            const inputSelector = 'textarea, input[placeholder*="imagine"], [contenteditable="true"]';
            await this.page.waitForSelector(inputSelector, { timeout: 30000 });
            await this.page.click(inputSelector);
            await delay(300);

            await this.page.keyboard.type(prompt, { delay: 20 });
            await delay(500);
            await this.page.keyboard.press('Enter');

            console.log(`Waiting for generation (${CONFIG.generateWait / 1000}s)...`);
            await delay(CONFIG.generateWait);

            // Gambar JPG bersih sudah otomatis di-capture via network interception
            // Screenshot halaman hanya untuk debug
            await this.screenshot('generated');

            // Tidak perlu downloadAllImages/downloadFullSizeImages - 
            // network interception sudah menangkap file JPG final

            return true;
        } catch (e) {
            console.error(`Error: ${e.message}`);
            await this.screenshot('error');
            return false;
        }
    }

    // Generate video via Imagine page dengan mode Video
    async generateVideo(prompt) {
        console.log(`\n[VIDEO] "${prompt.substring(0, 50)}..."`);

        try {
            await this.goto(CONFIG.imagineUrl);
            await delay(3000);

            // Cari dan klik tombol mode untuk switch ke Video
            const modeSelectors = [
                'button:has-text("Video")',
                '[data-testid*="video"]',
                'button[aria-label*="video" i]',
                '::-p-text(Video)',
            ];

            let modeClicked = false;
            for (const sel of modeSelectors) {
                try {
                    const modeBtn = await this.page.$(sel);
                    if (modeBtn) {
                        await modeBtn.click();
                        console.log('Switched to Video mode');
                        modeClicked = true;
                        await delay(1000);
                        break;
                    }
                } catch (e) { }
            }

            // Jika tidak ada tombol mode, coba langsung input dengan prefix video
            const inputSelector = 'textarea, input[placeholder*="imagine"], [contenteditable="true"]';
            await this.page.waitForSelector(inputSelector, { timeout: 30000 });
            await this.page.click(inputSelector);
            await delay(300);

            // Jika tidak ada mode video, tambahkan prefix
            const videoPrompt = modeClicked ? prompt : `Create a short video animation: ${prompt}`;
            await this.page.keyboard.type(videoPrompt, { delay: 20 });
            await delay(500);
            await this.page.keyboard.press('Enter');

            // Video butuh waktu lebih lama
            const videoWait = CONFIG.generateWait * 2; // 2 menit untuk video
            console.log(`Waiting for video generation (${videoWait / 1000}s)...`);
            await delay(videoWait);

            // Screenshot halaman hasil
            await this.screenshot('video-result');

            // Video sudah otomatis di-capture via network interception
            log('success', 'Video capture completed');

            return true;
        } catch (e) {
            log('error', `${c.red}${e.message}${c.reset}`);
            await this.screenshot('error');
            return false;
        }
    }

    async runBatch(prompts, mode = 'image') {
        let success = 0;
        const icon = mode === 'image' ? '🖼' : '🎬';

        for (let i = 0; i < prompts.length; i++) {
            const num = `${c.cyan}[${i + 1}/${prompts.length}]${c.reset}`;
            console.log(`\n  ${icon} ${num} ${c.dim}${prompts[i].substring(0, 50)}...${c.reset}`);

            let result;
            if (mode === 'image') {
                result = await this.generateImage(prompts[i]);
            } else {
                result = await this.generateVideo(prompts[i]);
            }

            if (result) {
                success++;
                log('success', `Completed ${c.green}${i + 1}/${prompts.length}${c.reset}`);
            }

            if (i < prompts.length - 1) {
                log('wait', `Waiting ${CONFIG.delayBetweenPrompts / 1000}s before next...`);
                await delay(CONFIG.delayBetweenPrompts);
            }
        }

        console.log(`\n${c.cyan}┌${'─'.repeat(60)}┐${c.reset}`);
        console.log(`${c.cyan}│${c.reset} ${c.bright}${c.green}✓ COMPLETE: ${success}/${prompts.length} successful${c.reset}`.padEnd(72) + ` ${c.cyan}│${c.reset}`);
        console.log(`${c.cyan}│${c.reset} ${c.dim}Files saved to: ${CONFIG.downloadDir}${c.reset}`.padEnd(72) + ` ${c.cyan}│${c.reset}`);
        console.log(`${c.cyan}└${'─'.repeat(60)}┘${c.reset}`);
    }

    async close() {
        if (this.browser) await this.browser.close();
    }
}

async function main() {
    const cmd = process.argv[2] || 'help';

    showBanner();

    if (cmd === 'help') {
        console.log(`  ${c.bright}Usage:${c.reset} node grok-auto.js ${c.cyan}<command>${c.reset}\n`);
        console.log(`  ${c.bright}Commands:${c.reset}`);
        console.log(`    ${c.cyan}test${c.reset}   ${c.dim}─${c.reset} Test login & take screenshot`);
        console.log(`    ${c.cyan}image${c.reset}  ${c.dim}─${c.reset} Generate images from prompts.txt`);
        console.log(`    ${c.cyan}video${c.reset}  ${c.dim}─${c.reset} Generate videos from prompts.txt`);
        console.log(`\n  ${c.bright}Output:${c.reset} ${c.dim}./downloads/${c.reset}\n`);
        return;
    }

    if (!fs.existsSync(CONFIG.cookieFile)) {
        log('error', `${c.red}cookies.json tidak ditemukan!${c.reset}`);
        log('info', `Jalankan ${c.cyan}node convert-cookies.js${c.reset} untuk membuat cookies.json`);
        process.exit(1);
    }

    const grok = new GrokAutomation();

    try {
        log('info', 'Launching Chrome with Stealth mode...');
        await grok.launch();
        await grok.importCookies();

        log('info', 'Connecting to Grok.com...');
        await grok.goto(CONFIG.grokUrl);

        const status = await grok.checkLogin();
        if (status.ok) {
            log('success', `Login: ${c.green}${c.bright}OK${c.reset} ${c.dim}(${status.reason})${c.reset}`);
        } else {
            log('error', `Login: ${c.red}FAILED${c.reset} ${c.dim}(${status.reason})${c.reset}`);
            await grok.screenshot('login-failed');
            process.exit(1);
        }

        if (cmd === 'test') {
            await grok.screenshot('test');
            log('success', `${c.green}Test passed!${c.reset}`);
        } else if (cmd === 'image') {
            const prompts = loadPrompts();
            logSection(`IMAGE GENERATION • ${prompts.length} prompts`);
            await grok.runBatch(prompts, 'image');
        } else if (cmd === 'video') {
            const prompts = loadPrompts();
            logSection(`VIDEO GENERATION • ${prompts.length} prompts`);
            await grok.runBatch(prompts, 'video');
        }

    } catch (e) {
        log('error', `${c.red}${e.message}${c.reset}`);
    } finally {
        await grok.close();
        console.log(`\n  ${c.dim}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${c.reset}`);
        console.log(`  ${c.dim}Thank you for using${c.reset} ${c.cyan}${c.bright}Grok Auto${c.reset} ${c.dim}by${c.reset} ${c.magenta}Mostech${c.reset}`);
        console.log(`  ${c.dim}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${c.reset}\n`);
    }
}

main().catch(console.error);
