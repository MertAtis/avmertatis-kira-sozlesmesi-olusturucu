import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const PAGE = 'file://' + join(REPO, 'index.html');

test.describe('arayüz ve erişilebilirlik iyileştirmeleri', () => {
    test('Uİ1: PDF Araçları masaüstünde tek sütun tam genişlik kullanır', async ({ page, isMobile }) => {
        test.skip(isMobile, 'Masaüstü genişlik testi');
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.goto(PAGE);

        await page.click('#tab-pdf-araclari');
        await expect(page.locator('.app-grid')).toHaveClass(/is-single-col/);
        const cardBox = await page.locator('.card-panel').boundingBox();
        expect(cardBox.width).toBeGreaterThan(1000);

        // Belge sekmesine dönünce tek sütun sınıfı kalkar.
        await page.click('#tab-kira');
        await expect(page.locator('.app-grid')).not.toHaveClass(/is-single-col/);
    });

    test('Uİ2: Alındı Makbuzu (Avukat & Emlakçı) tabloları dış çerçeveden taşmaz', async ({ page, isMobile }) => {
        test.skip(isMobile, 'Masaüstü önizleme paneli testi');
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.goto(PAGE);

        for (const [tabId, fillFn] of [
            ['#tab-makbuz-avukat', async () => {
                await page.fill('#makbuz-av-name', 'AV. ÇOK UZUN İSİMLİ HUKUK BÜROSU VE DANIŞMANLIK');
                await page.fill('#makbuz-av-muvekkil-name', 'MÜVEKKİL UZUN AD SOYAD DENEME');
                await page.fill('#makbuz-av-dosya', 'İstanbul 4. Asliye Hukuk Mahkemesi 2026/123456 Esas');
            }],
            ['#tab-makbuz-emlak', async () => {
                await page.fill('#makbuz-emlak-name', 'HEDEF GAYRİMENKUL DANIŞMANLIK LİMİTED ŞİRKETİ');
                await page.fill('#makbuz-emlak-musteri-name', 'ALICI VE KİRACI UZUN İSİM DENEME');
                await page.fill('#makbuz-emlak-tasinmaz', 'Örnek Mahallesi Adalet Caddesi No:15 D:4 Çankaya');
            }],
        ]) {
            await page.click(tabId);
            // Boş durum kontrolü
            const emptyOverflow = await page.evaluate(() => {
                const table = document.querySelector('#printable-area table');
                const box = table.closest('div[style*="border: 1px solid #18181b"]');
                return table.getBoundingClientRect().right - box.getBoundingClientRect().right;
            });
            expect(emptyOverflow).toBeLessThanOrEqual(1);

            // Dolu durum kontrolü
            await fillFn();
            const filledOverflow = await page.evaluate(() => {
                const table = document.querySelector('#printable-area table');
                const box = table.closest('div[style*="border: 1px solid #18181b"]');
                return table.getBoundingClientRect().right - box.getBoundingClientRect().right;
            });
            expect(filledOverflow).toBeLessThanOrEqual(1);
        }
    });

    test('Uİ3: PDF Araçları ve Veraset tek "Araçlar" kutusunda; mobilde tam genişlikte', async ({ page, isMobile }) => {
        if (!isMobile) {
            await page.setViewportSize({ width: 1280, height: 800 });
            await page.goto(PAGE);
            const toolsBox = await page.locator('#tab-group-tools .tab-container').boundingBox();
            const verasetBox = await page.locator('#tab-group-veraset').boundingBox();
            // Veraset, Araçlar kutusunun İÇİNDE kalır; dışına taşmaz.
            expect(verasetBox.x).toBeGreaterThanOrEqual(toolsBox.x);
            expect(verasetBox.x + verasetBox.width).toBeLessThanOrEqual(toolsBox.x + toolsBox.width + 1);
        }

        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto(PAGE);
        const toolsMobile = await page.locator('#tab-group-tools .tab-container').boundingBox();
        const verasetMobile = await page.locator('#tab-group-veraset').boundingBox();
        expect(toolsMobile.width).toBeGreaterThanOrEqual(340);
        expect(verasetMobile.width).toBeLessThanOrEqual(toolsMobile.width);
        expect(verasetMobile.width).toBeGreaterThanOrEqual(300);
        const hasHorizontalOverflow = await page.evaluate(
            () => document.documentElement.scrollWidth > window.innerWidth
        );
        expect(hasHorizontalOverflow).toBe(false);
    });

    test('Uİ6: ana içerik landmark\'ı, ilişkilendirilmiş form etiketleri ve kompakt İnternetsiz İndir', async ({ page, isMobile }) => {
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.goto(PAGE);

        await expect(page.locator('main#ana-icerik')).toBeVisible();
        await expect(page).toHaveTitle(/Kaza Tutanağı/);

        // Görünür etiketi olup `for` bağı olmayan alanlar erişilebilir ad alır.
        await expect(page.locator('#kira-start-date')).toHaveAttribute('aria-label', 'Sözleşme Başlangıç Tarihi');
        await expect(page.locator('#kira-tenant-name')).toHaveAttribute('aria-label', 'Kiracı Adı Soyadı');

        const unlabeled = await page.evaluate(() => [...document.querySelectorAll('main input:not([type="hidden"]):not([type="file"]), main select, main textarea')]
            .filter((el) => !(el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || (el.labels && el.labels.length) || el.closest('label')))
            .map((el) => el.id || el.name || el.outerHTML.slice(0, 60)));
        expect(unlabeled).toEqual([]);

        // İnternetsiz İndir çipi: mobilde tam genişlik bar değil, küçük kalır.
        await page.setViewportSize({ width: 390, height: 844 });
        const box = await page.locator('#btn-tek-dosya').boundingBox();
        expect(box).not.toBeNull();
        expect(box.width).toBeLessThan(200);
        expect(box.height).toBeLessThan(42);
    });

    test('Uİ7: robots.txt yayında ve arama motorlarına açık', async () => {
        const { readFileSync } = await import('node:fs');
        const robots = readFileSync(join(REPO, 'robots.txt'), 'utf8');
        expect(robots).toMatch(/User-agent:\s*\*/);
        expect(robots).toMatch(/Allow:\s*\//);
    });

    test('Uİ4: Sekme aria-selected durumu ve Kira Sözleşmesi metin düzeltmeleri', async ({ page }) => {
        await page.goto(PAGE);
        await expect(page.locator('#tab-kira')).toHaveAttribute('aria-selected', 'true');
        await expect(page.locator('#tab-tahliye')).toHaveAttribute('aria-selected', 'false');

        const kiraHtml = await page.locator('#printable-area').innerHTML();
        expect(kiraHtml).not.toContain('7.000');
        expect(kiraHtml).toContain('kiralanana yaptığı');
        expect(kiraHtml).toContain('devir ve temlik edilemez;');

        await page.click('#tab-tahliye');
        await expect(page.locator('#tab-kira')).toHaveAttribute('aria-selected', 'false');
        await expect(page.locator('#tab-tahliye')).toHaveAttribute('aria-selected', 'true');
    });

    test('Uİ5: Mobilde Canlı A4 Belge Önizlemesi açılıp kapanabilir', async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto(PAGE);

        const toggle = page.locator('#mobile-preview-toggle');
        const inspector = page.locator('.preview-inspector');
        await expect(toggle).toBeVisible();
        await expect(inspector).toBeHidden();

        await toggle.click();
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        await expect(inspector).toBeVisible();

        await toggle.click();
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        await expect(inspector).toBeHidden();
    });
});
