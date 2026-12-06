// Kaza Tutanağı (SBM Maddi Hasarlı Trafik Kazası Tespit Tutanağı) testleri.
import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { onErrorList } from './helpers/console-noise.mjs';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const PAGE = 'file://' + join(REPO, 'index.html');

test.describe('Kaza Tutanağı Oluşturucu', () => {
    test('K1: sekme açılır, sıfır ağ isteği ve sıfır konsol hatası, 12 SBM bölümü canlı dolar', async ({ page }) => {
        const consoleErrors = [];
        const requests = [];
        onErrorList(page, consoleErrors);
        page.on('pageerror', (e) => consoleErrors.push('pageerror: ' + e.message));
        page.on('request', (r) => {
            if (!r.url().startsWith('file://') && !r.url().startsWith('data:')
                && !r.url().startsWith('blob:')) requests.push(r.url());
        });

        await page.goto(PAGE);
        await page.click('#tab-kaza');
        await expect(page.locator('#kaza-form-block')).toBeVisible();
        await expect(page.locator('#tab-kaza')).toHaveAttribute('aria-selected', 'true');

        // 1 & 2. Tarih ve kaza yeri (il, ilçe, cadde/sokak)
        await page.fill('#kaza-tarih', '2026-12-06');
        await page.fill('#kaza-saat', '14:35');
        await page.fill('#kaza-il', 'İstanbul');
        await page.fill('#kaza-ilce', 'Kadıköy');
        await page.fill('#kaza-mahalle', 'Caferağa Mah.');
        await page.fill('#kaza-cadde', 'Moda Cad.');
        await page.fill('#kaza-adres-detay', 'No: 14 önü');

        // 3. Tanık ekle
        await page.click('#kaza-btn-tanik-ekle');
        await page.fill('[data-tanik-field="ad"][data-tanik-idx="0"]', 'ZEYNEP TANIK');

        // 4, 5, 6. Araç A
        await page.fill('#kaza-A-surucuAd', 'OSMAN MERT');
        await page.fill('#kaza-A-surucuTc', '10000000146');
        await page.fill('#kaza-A-plaka', '34 abc 123');
        await page.fill('#kaza-A-markaModel', 'Renault Megane');
        await page.fill('#kaza-A-sigortaSirket', 'Allianz Sigorta A.Ş.');
        await page.fill('#kaza-A-policeNo', 'POL-123456');

        // Araç B geçişi ve doldurma
        await page.click('#kaza-taraf-btn-B');
        await expect(page.locator('#kaza-taraf-panel-B')).toBeVisible();
        await page.fill('#kaza-B-surucuAd', 'ALİ KARA');
        await page.fill('#kaza-B-plaka', '06 xyz 789');
        await page.fill('#kaza-B-policeNo', 'POL-987654');

        // 7. İhlal kutusu
        await page.locator('.kaza-ihlal-chk[data-ihlal="8"][data-taraf="B"]').check();

        // 11. Sürücü görüşü hızlı taslak
        await page.locator('[data-gorus-taraf="A"][data-gorus-idx="0"]').click();

        const preview = page.locator('#printable-area');
        await expect(preview).toHaveClass(/is-kaza-sheet/);
        await expect(preview).toContainText('MADDİ HASARLI TRAFİK KAZASI TESPİT TUTANAĞI');
        await expect(preview).toContainText('06.12.2026');
        await expect(preview).toContainText('14:35');
        await expect(preview).toContainText('Kadıköy');
        await expect(preview).toContainText('Moda Cad.');
        await expect(preview).toContainText('ZEYNEP TANIK');
        await expect(preview).toContainText('OSMAN MERT');
        await expect(preview).toContainText('34 ABC 123');
        await expect(preview).toContainText('POL-123456');
        await expect(preview).toContainText('ALİ KARA');
        await expect(preview).toContainText('06 XYZ 789');
        await expect(preview).toContainText('takip mesafesini korumayarak');

        expect(requests).toEqual([]);
        expect(consoleErrors).toEqual([]);
    });

    test('K2: TCKN, plaka, şasi, poliçe vadesi ve polis çağırma uyarıları çalışır', async ({ page }) => {
        await page.goto(PAGE);
        await page.click('#tab-kaza');

        // Geçersiz TCKN / plaka / şasi
        await page.fill('#kaza-A-surucuTc', '12345678901');
        await expect(page.locator('#kaza-A-tc-warn')).toContainText('TCKN');
        await page.fill('#kaza-A-surucuTc', '10000000146');
        await expect(page.locator('#kaza-A-tc-warn')).toBeEmpty();

        await page.fill('#kaza-A-plaka', '99ZZ999');
        await expect(page.locator('#kaza-A-plaka-warn')).toContainText('TR plaka');
        await page.fill('#kaza-A-plaka', '34 AB 1234');
        await expect(page.locator('#kaza-A-plaka-warn')).toBeEmpty();

        await page.fill('#kaza-A-sasiNo', '12345');
        await expect(page.locator('#kaza-A-sasi-warn')).toContainText('17 karakter');

        // Poliçe vade dışı uyarısı
        await page.fill('#kaza-tarih', '2026-12-06');
        await page.fill('#kaza-A-policeBaslangic', '2025-01-01');
        await page.fill('#kaza-A-policeBitis', '2026-01-01');
        await expect(page.locator('#kaza-A-vade-warn')).toContainText('dolmuş');

        // Polis çağırma zorunluluğu kilidi
        await page.locator('.kaza-polis-details summary').click();
        await page.locator('[data-polis="yaralanma"]').check();
        await expect(page.locator('#kaza-polis-uyari')).toContainText('112 Acil');
        await expect(page.locator('#printable-area')).toContainText('Anlaşmalı tutanak geçersizdir');
    });

    test('K3: ilk darbe noktası ve kroki kontrolleri önizlemeye yansır', async ({ page }) => {
        await page.goto(PAGE);
        await page.click('#tab-kaza');

        await page.fill('#kaza-cadde', 'Bağdat Cad.');
        await page.click('#kaza-kroki-adresten');
        await expect(page.locator('#kaza-kroki-cadde1')).toHaveValue('Bağdat Cad.');
        await expect(page.locator('#printable-area .sbm-kroki-print')).toContainText('Bağdat Cad.');

        await page.selectOption('#kaza-kroki-sablon', 'dort-yol');
        await page.locator('#kaza-kroki-isik').check();
        await page.locator('#kaza-kroki-dur').check();
        await expect(page.locator('#printable-area .sbm-kroki-print text')).toContainText(['DUR']);

        // Gerçek fare sürüklemesi ile Araç A ve DUR Levhası konumlarını değiştir
        for (const selector of ['[data-kroki-item="aracA"]', '[data-kroki-item="durLevha"]']) {
            const item = page.locator(`#kaza-kroki-editor-svg ${selector}`);
            const beforeTransform = await item.getAttribute('transform');
            const box = await item.boundingBox();
            await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
            await page.mouse.down();
            await page.mouse.move(box.x + box.width / 2 + 40, box.y + box.height / 2 - 25, { steps: 6 });
            await page.mouse.up();

            const afterTransform = await item.getAttribute('transform');
            expect(afterTransform).not.toContain('NaN');
            expect(afterTransform).not.toBe(beforeTransform);
            await expect(page.locator(`#printable-area .sbm-kroki-print ${selector}`)).toHaveAttribute('transform', afterTransform);
        }

        // İlk darbe şemasında araç tipi seçilince kroki simgesi de güncellenmeli (motosiklet, kamyonet, traktör)
        for (const tip of ['motosiklet', 'kamyonet', 'traktor']) {
            await page.selectOption('select[data-arac-tip="A"]', tip);
            await expect(page.locator('#kaza-kroki-editor-svg [data-kroki-item="aracA"]')).toHaveAttribute('data-arac-tip', tip);
            await expect(page.locator('#printable-area .sbm-kroki-print [data-kroki-item="aracA"]')).toHaveAttribute('data-arac-tip', tip);
        }

        // İlk darbe şemasında Arka noktasına tıkla
        await page.locator('#kaza-darbe-wrap-A .kaza-darbe-hit[data-darbe="arka"]').click();
        await expect(page.locator('#kaza-darbe-ozet-A')).toContainText('Arka');
        await expect(page.locator('#printable-area')).toContainText('İşaretli: Arka');
    });

    test('K4: mobilde (390x844) yatay taşma yok ve canlı önizleme açılıp kapanır', async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto(PAGE);
        await page.click('#tab-kaza');

        const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth > window.innerWidth
        );
        expect(overflow).toBe(false);

        await page.click('#mobile-preview-toggle');
        await expect(page.locator('.preview-inspector')).toBeVisible();
        await expect(page.locator('#printable-area')).toContainText('MADDİ HASARLI TRAFİK KAZASI TESPİT TUTANAĞI');
        const overflowWithPreview = await page.evaluate(
            () => document.documentElement.scrollWidth > window.innerWidth
        );
        expect(overflowWithPreview).toBe(false);
        await page.click('#mobile-preview-toggle');
        await expect(page.locator('.preview-inspector')).toBeHidden();
    });

    test('K5: başka sekmeye dönünce is-kaza-sheet sınıfı temizlenir', async ({ page }) => {
        await page.goto(PAGE);
        await page.click('#tab-kaza');
        await expect(page.locator('#printable-area')).toHaveClass(/is-kaza-sheet/);

        await page.click('#tab-kira');
        await expect(page.locator('#printable-area')).not.toHaveClass(/is-kaza-sheet/);
        await expect(page.locator('#printable-area')).toContainText('KİRA SÖZLEŞMESİ');
    });

    test('K6: Boş Tutanak Yazdır form verisini koruyarak tam boş SBM formu basar', async ({ page }) => {
        await page.goto(PAGE);
        await page.click('#tab-kaza');

        await page.fill('#kaza-A-surucuAd', 'OSMAN MERT');
        await page.fill('#kaza-A-plaka', '34 abc 123');
        await expect(page.locator('#printable-area')).toContainText('34 ABC 123');

        await page.evaluate(() => {
            window.__printedHtml = null;
            window.print = () => {
                window.__printedHtml = document.getElementById('printable-area').innerHTML;
            };
        });

        await page.click('#kaza-btn-bos-yazdir');

        const printed = await page.evaluate(() => window.__printedHtml);
        expect(printed).toContain('MADDİ HASARLI TRAFİK KAZASI TESPİT TUTANAĞI');
        expect(printed).toContain('is-bos-sheet');
        expect(printed).toContain('sbm-fill-line');
        expect(printed).not.toContain('34 ABC 123');
        expect(printed).not.toContain('OSMAN MERT');
        expect(printed).not.toContain('Hususi');
        expect(printed).not.toContain('data-kroki-item');

        // Baskı sonrası form verisi ve dolu önizleme geri gelmeli
        await expect(page.locator('#kaza-A-plaka')).toHaveValue('34 ABC 123');
        await expect(page.locator('#printable-area')).toContainText('34 ABC 123');
        await expect(page.locator('#printable-area')).toContainText('OSMAN MERT');
    });

    test('K7: A4 PDF çıktısı hem dolu hem boşta tek sayfa ve A4 yüksekliğinin >= %85 ini doldurur', async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 900 });
        await page.goto(PAGE);
        await page.click('#tab-kaza');

        await page.fill('#kaza-A-surucuAd', 'OSMAN MERT');
        await page.fill('#kaza-A-plaka', '34 abc 123');
        await page.locator('[data-gorus-taraf="A"][data-gorus-idx="0"]').click();

        await page.emulateMedia({ media: 'print' });
        const fillRatio = await page.evaluate(() => {
            const r = document.querySelector('#printable-area .sbm-sheet').getBoundingClientRect();
            return r.height / 1122;
        });
        expect(fillRatio).toBeGreaterThanOrEqual(0.85);

        const filledPdf = await page.pdf({
            format: 'A4',
            printBackground: true,
            margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
        });
        const filledDoc = await PDFDocument.load(filledPdf);
        expect(filledDoc.getPageCount()).toBe(1);

        await page.evaluate(() => window.renderKazaPreview(document.getElementById('printable-area'), { bos: true }));
        const blankPdf = await page.pdf({
            format: 'A4',
            printBackground: true,
            margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
        });
        const blankDoc = await PDFDocument.load(blankPdf);
        expect(blankDoc.getPageCount()).toBe(1);
    });

    test('K8: GPS hassasiyeti yetersizse koordinat yazmaz, doğru konumda ekler ve tek tıkla silinir', async ({ page }) => {
        await page.goto(PAGE);
        await page.click('#tab-kaza');
        await page.fill('#kaza-cadde', 'Bağdat Cad.');

        await page.evaluate(() => {
            window.__geoCalls = [];
            window.__mockAccuracy = 250;
            Object.defineProperty(navigator, 'geolocation', {
                configurable: true,
                value: {
                    getCurrentPosition(success, _error, opts) {
                        window.__geoCalls.push(opts);
                        success({ coords: { latitude: 40.9901234, longitude: 29.0294567, accuracy: window.__mockAccuracy } });
                    },
                },
            });
        });

        // 1) 250 m sapmalı konum: tek yüksek doğruluk çağrısı yapılır ve reddedilir
        await page.click('#kaza-btn-gps');
        const calls = await page.evaluate(() => window.__geoCalls);
        expect(calls.length).toBe(1);
        expect(calls[0].enableHighAccuracy).toBe(true);
        await expect(page.locator('#kaza-gps-durum')).toContainText('hassasiyeti yetersiz');
        await expect(page.locator('#printable-area')).not.toContainText('GPS:');

        // 2) 14.2 m yüksek doğruluklu konum: tutanağa eklenir
        await page.evaluate(() => { window.__mockAccuracy = 14.2; });
        await page.click('#kaza-btn-gps');
        await expect(page.locator('#kaza-gps-durum')).toContainText('40.990123, 29.029457');
        await expect(page.locator('#kaza-gps-durum')).toContainText('±14 m');
        await expect(page.locator('#printable-area')).toContainText('GPS: 40.990123, 29.029457');

        // 3) Tek tıkla GPS kaydını kaldır; cadde alanı korunmalı
        await page.click('#kaza-btn-gps-sil');
        await expect(page.locator('#kaza-gps-durum')).toBeEmpty();
        await expect(page.locator('#printable-area')).not.toContainText('GPS:');
        await expect(page.locator('#kaza-cadde')).toHaveValue('Bağdat Cad.');
        await expect(page.locator('#printable-area')).toContainText('Bağdat Cad.');
    });
});
