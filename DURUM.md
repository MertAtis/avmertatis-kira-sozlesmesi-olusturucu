# Durum — PDF Araçları (denetim + bağımsız inceleme)

**Son güncelleme:** 15 Aralık 2026 (Kaza Tutanağı + arayüz sadeleştirme + erişilebilirlik)
**Durum:** 🟢 **`npm test` 355/355 geçti** (Chromium).
**Canlı site:** `main` (15 Aralık 2026 turu yayında).

## Arayüz sadeleştirme, erişilebilirlik ve doküman turu (15 Aralık 2026)

- **Veraset İntikal Beyanname entegre edildi:** Ayrı, büyük üçüncü kutu kaldırıldı;
  `#tab-group-veraset` artık "Araçlar" kutusunun (`#tab-group-tools`) içinde
  kompakt bir satır (etiket + İndir + Çıktı Al). Butonlar `.veraset-btn` kalır
  (`.tab-btn` değil). `V1` ve `Uİ3` yeni entegre yapıyı sabitler.
- **"İnternetsiz İndir" küçültüldü:** Başlıktaki tam genişlikli büyük buton,
  küçük `.tek-dosya-link` çipine dönüştü (~122×26 px masaüstü; mobilde 200 px
  altı genişlik, 42 px altı yükseklik). `#btn-tek-dosya` id'si, indirme adı ve
  tek-dosya davranışı aynıdır.
- **Erişilebilirlik:** `<main id="ana-icerik">` landmark'ı + klavye
  "İçeriğe geç" bağlantısı; `for` bağı olmayan görünür etiketli form alanlarına
  otomatik `aria-label` (`formEtiketleriniBagla` + MutationObserver, dinamik
  paneller dahil); `robots.txt` eklendi; başlık/açıklama Kaza Tutanağı'nı içerecek
  şekilde güncellendi.
  **Lighthouse:** Accessibility **100**, Best Practices **100** (file:// altında
  SEO 80: tarayıcı dışından robots.txt çekilemiyor; `robots.txt` depoda mevcut).
- **Doküman:** README'ye Kaza Tespit Tutanağı bölümü eklendi; tek dosya boyutu
  (~6,5 MB) ve yazım hataları düzeltildi. DURUM.md bu turla güncellendi.
- **Testler:** yeni `Uİ6` (main landmark, etiketler, kompakt çip) ve `Uİ7`
  (robots.txt); `V1`/`Uİ3` entegre yapıya göre güncellendi.
  `npm run tek-dosya` yeniden üretildi (T0 tazelik testi yeşil).

## Kaza Tespit Tutanağı (SBM) — Aralık 2026 (`d2ae12d`…`7728bfb`)

Üçüncü belge sekmesi olarak tamamen çevrimdışı SBM maddi hasarlı kaza tespit
tutanağı oluşturucu eklendi (`kaza-tutanagi.js`, `index.html`):

- **12 bölümlü canlı form:** tarih/saat, kaza yeri, tanıklar, araç A/B sürücü —
  araç — trafik sigortası bilgileri, 15 maddelik ihlal tablosu, hız/fren, yeşil
  kart, ilk darbe şeması, kroki, sürücü görüşleri ve imza.
- **Doğrulamalar (çevrimdışı):** TCKN, TR plaka, 17 haneli şasi, poliçe vade
  kontrolü; polis çağırma zorunluluğu uyarı kilidi.
- **Kroki:** şablonlar, sürükle-bırak araç/levha, serbest çizim; araç tipi
  seçimi (araba/van/motosiklet/kamyonet/traktör) hem ilk darbe şemasına hem
  kroki siluetine yansır.
- **GPS:** yalnızca **≤50 m** hassasiyet kabul edilir, kaba konum yedeği yoktur;
  tek tıkla silinir, adres alanını etkilemez.
- **Boş tutanak:** "Boş Tutanak Yazdır" form verisini koruyarak elle doldurulacak
  tam boş SBM formunu tek sayfa A4 basar (noktalı yazım çizgileri, krokisiz
  grid, ilk darbe şeması).
- **Testler:** `tests/kaza-tutanagi.spec.mjs` K1–K8 (canlı doldurma, doğrulama
  uyarıları, kroki/siluet, mobil taşma, sekme geçişi, boş form, tek sayfa A4
  doldurma oranı ≥%85, GPS hassasiyeti).

## CI: WebKit/Linux tuhaflıkları (16 Ekim 2026) — düzeltildi (`d92cf16`)

`8341393` ile eklenen WebKit/iPhone matrisi **ilk kez** `d94d18b` push'unda koştu ve
kırmızıydı. Üç koşu ortamı farkı, üçü de uygulama hatası DEĞİL:

1. **Viewport gürültüsü:** Linux WebKit, `index.html` 5. satırdaki Chrome'a özgü
   `interactive-widget=resizes-content` meta anahtarını **konsol hatası** olarak
   yazar ("Viewport argument key ... not recognized and ignored"). Sıfır konsol
   hatası iddiası eden testler artık **yalnızca bu satırı** süzer
   (`tests/helpers/console-noise.mjs` → `onErrorList`).
2. **A5 (5 eşzamanlı tıklama):** WebKit `file://` altında download olayını her
   zaman raporlamaz (veraset V2'de zaten belgeli kısıt). WebKit ailesinde
   `≤ 1` kabul edilir; Chromium'da hâlâ tam `1`.
3. **F9 (60 kart döndür/sil):** yavaş runner'da 2 dk genel süreyi aşıyor —
   davranış testi olduğu için `test.slow()` (3× süre).

Yerel doğrulama: macOS'ta Chromium 340/340, WebKit+iPhone 15/15 (tek-dosya
suite'i), Firefox 10/10; ek olarak canlıdan indirilen `tek-dosya.html` SHA-256
birebir aynı ve indirilen kopya file:// altında uçtan uca çalışıyor.

## Tek-Dosya İndirme (16 Ekim 2026) — CANLIDA

Header'da **"Bilgisayara İndir (İnternetsiz)"** düğmesi (`#btn-tek-dosya`,
`index.html`): tıklayınca `tek-dosya.html` iner — sitenin tamamını içeren TEK
dosya; internetsiz, çift tıklayarak (file://) açılır, tüm araçlar çalışır.

- **Üretim:** `npm run tek-dosya` → `scripts/tek-dosya-olustur.mjs` (~6,4 MB).
  index.html kopyasına uygulanır: CSS+fontlar data URI, 4 uygulama
  betiği + pdf-lib + pdf.min.js + pdf.worker.min.js satır içi, worker `workerSrc`
  → gömülü blob URL, veraset PDF base64 gömük (indir `<a>` + yazdır iframe'i
  tıkınca blob üretir). CSP'ye yalnızca `frame-src 'self' blob:` eklenir
  (yazdırma iframe'i için); `connect-src 'none'` KORUNUR.
- **Kritik bulgu:** file:// altında Chrome blob worker kuramaz → pdf.js fake
  worker'a düşer. Fake worker, `loadScript('pdf.worker.min.js')`'in açtığı
  klasik script globalini (`window['pdfjs-dist/build/pdf.worker']`) zaten
  kullanır; bu yüzden worker hem base64 (blob için) hem klasik script (fake
  worker globali için) gömülür. İkisi de yoksa küçük resimler boş kalır.
- **Canlı site etkisi:** index.html + kütüphaneler hiç değiştirilmeden; yalnızca
  header'a `<a id="btn-tek-dosya">` eklendi. Düğme üretilen dosyanın İÇİNDE
  anlamsız olduğundan build çıktısından şeritlenir.
- **Testler:** `tests/tek-dosya.spec.mjs` (T0–T4): tazelik (birebir aynı üretim;
  dış kaynak yasağı), file:// smoke (6 sekme, sıfır ağ/hata), uçtan uca PDF
  araçları çıktısı, veraset kayıpsız indirme (blob→bayt eşitliği, download
  olayı üzerinden), veraset iframe blob yüklemesi.
- **Flaky dersi:** build ~20 ms'de bitiyor; indirme dinleyicisi tıklamadan ÖNCE
  takılmalı (smoke.spec.mjs düzeni), tıklamadan sonra takılırsa olay kaçar ve
  test takılır.


## Veraset İntikal Beyannamesi (9 Ekim 2026) — CANLIDA

Sekme satırına "Veraset İntikal Beyanname" adlı üçüncü bir araç grubu eklendi (`#tab-group-veraset`, `index.html`).

- **Dosya:** `belgeler/veraset-intikal-beyannamesi-bos.pdf` (boş form, orijinal A4 PDF; yeniden işlenmez).
- **İndir** (`#btn-veraset-indir`): `<a download>` ile orijinal PDF'i kayıpsız indirir.
- **Yazdır** (`#btn-veraset-yazdir`): `verasetBeyannameYazdir()` PDF'i A4 olarak yazdırır (yazıcıda Ölçek %100 / Gerçek boyut).
- **Dikkat:** Butonlar `.veraset-btn` sınıfını kullanır, `.tab-btn` değil; etiket "Yazdır" değil. Mevcut testler `.tab-btn` ve "Yazdır" etiketini seçtiği için bu CI'ı bozmuştu (commit `d86f818` düzeltti). Yeni buton eklerken aynı çakışmaya dikkat et.
- **Test:** `tests/veraset.spec.mjs` (V1–V5): kayıpsız indirme (bayt bayt), iframe ile A4 yazdırma, `.veraset-btn`/`.tab-btn` ayrımı ve yazdırmada gizlenme. (`file://` altında Chromium `download` özniteliğini yok sayar; ad yerine bayt eşitliği doğrulanır, istenen ad DOM'da sabitlenir.)
- `VERASET VE İNTİKAL BEYANNAMESİ - BOŞ .pdf` kök dizindeki kopya `.gitignore`'dadır (`/VERASET*.pdf`); asıl dosya `belgeler/` altında.

## TIFF → PDF (28 Eylül) — `pdf-tiff.js`

Dış kütüphane YOK. Görünüm libtiff ile piksel piksel aynı (test oracle'ı gerçek libtiff).

| TIFF türü | Yol |
|---|---|
| CCITT G3/G4, tek şerit | Sıkıştırılmış baytlar AYNEN (`CCITTFaxDecode`) |
| CCITT G3/G4, çok şerit (libtiff/Pillow varsayılanı!) | Şeritler geçici sayfada pdf.js ile 1:1 çizilir → 1-bit Flate |
| JPEG, tek şerit | JPEGTables + şerit birleştirilir, AYNEN (`DCTDecode`) |
| JPEG, çok şerit | pdf.js ile 1:1 çizilir → Flate |
| LZW / Deflate / PackBits / sıkıştırmasız (+predictor 2) | Çözülür → Flate (gri, RGB, palet, CMYK) |

- Sayfa boyutu TIFF'in DPI'ından (inç/cm/birimsiz; faks 204x98 gibi kare olmayan piksel dahil).
- Orientation → sayfa `/Rotate` (pikseller dönmez). Çok sayfalı TIFF; küçük resim IFD'leri atlanır.
- Kritik ayrıntılar: `BlackIs1: true` + min-is-white'ta `Decode [1 0]`; `EndOfBlock: false`
  (yoksa her şeridin SON satırı eksik çözülüyordu — testle bulundu).
- Reddedilir (açık nedenle): döşemeli, alfa kanallı, 16 bit, düzlemsel, BigTIFF, eski LZW, YCbCr ham.
- Test dosyaları: `tests/fixtures/tiff/` (depoda; CI'da Python yok). Yeniden üretim:
  `python3 tests/fixtures/tiff/build-tiff-fixtures.py` (Pillow + tiffcp gerekir).
- Testler: `tests/tiff.spec.mjs` (21 test).

## Sekme bölgeleri (28 Eylül)

PDF Araçları belge oluşturucuların yanından alındı: `.tab-row` içinde iki etiketli grup —
**Belge Oluştur** (5 sekme) solda, **Araçlar** (PDF Araçları, kesikli çerçeve) sağda; telefonda
alt alta. Kayıp mod onay penceresi artık tüm `.tab-row`'u `inert` yapar (iki grup da kilitli, `A6`).
Testler: `S1` (masaüstü + telefon), `T20` güncellendi.

## Fotoğraf / JPG / PNG'den PDF (28 Eylül)

Yükleme noktasında (`addFiles`) dosyanın gerçek türü ilk baytlardan okunur (`pdfSniffType`);
JPG/PNG tek sayfalık PDF'e çevrilir (`pdfImageToPdf`), sonrası sıradan PDF gibi işlenir
(küçük resim, sıralama, A4, Birleştir, Küçült). Görsel BOZULMAZ:
- JPEG baytları olduğu gibi gömülür (`F1`: çıktıdaki JPEG kaynakla bayt bayt aynı)
- PNG kayıpsız (Flate) gömülür (`F3`)
- EXIF yönü piksellere dokunmadan sayfa `/Rotate`'una çevrilir (`F2`)
- iPhone HEIC reddedilir, mesaj "Ayarlar → Kamera → Biçimler → En Uyumlu" der (`F5`)
- Tek fotoğrafta çıktı adı `foto.jpg` → `foto.pdf`
Testler: `tests/foto.spec.mjs` (F0–F5). Sayfa oranı fotoğrafınki; A4'e sığdır açıkken A4 olur.

## "Küçült" artık JPEG'i de küçültür (28 Eylül)

Sorun: "Birleştir ve Küçült" JPEG görselleri "zaten JPEG" diye atlıyordu — telefon/tarayıcı
taramalarının neredeyse hepsi JPEG olduğu için düğme bu belgelerde hiçbir şey yapmıyordu.

Çözüm (`pdfRecodeJpeg`): JPEG çözülür, uzun kenar kaliteye göre sınırlanır (Düşük 150 / Orta 200 /
Yüksek 300 DPI A4 = 1754 / 2339 / 3508 px; Flate görsellere de aynı sınır), seçilen kalitede
yeniden yazılır. %5'ten az küçülürse orijinal korunur. EXIF (APP1) çözmeden önce silinir —
tarayıcı yön etiketini uygular, PDF görüntüleyici uygulamaz; silinmezse görsel yan dönerdi (`K3`).
Atlananlar: CMYK/4 kanallı ICC, /Decode, /DecodeParms, /SMask, /Mask. "Birleştir" ve kayıpsız
yöntem JPEG baytlarına DOKUNMAZ (`K4`, sadakat testine `jpeg-only.pdf` eklendi).
Testler: `K1`–`K4` (`tests/avukat-ux.spec.mjs`).

## İki düğme turu (28 Eylül)

Hızlı ayarlar ("Mahkemeye / UYAP", "E-posta için küçült") kaldırıldı — basınca neredeyse
hiçbir şey değişmiyor, aynı karar iki kez soruluyordu. Yerine İndir bölümünde iki düğme:

| Düğme | Ne yapar |
|---|---|
| **Birleştir** (tek dosyada **Kaydet**) | Gelişmiş ayarlar neyse o; varsayılanda sıkıştırma yok, görünüm birebir |
| **Birleştir ve Küçült** (tek dosyada **Küçültüp Kaydet**) | Görseller Gelişmiş'teki kaliteyle (varsayılan Orta) yeniden kodlanır; metin seçilebilir; altında "mahkemeye sunulacak belgede kullanmayın" notu |

A4, yatay A4, sıkıştırma yöntemi, kalite, görsele çevirme → kapalı **"Gelişmiş ayarlar"** (`#pdf-advanced`).
Ayar her tıklamada sayfadan yeniden okunur; Küçült geçersiz kılması sonraki Birleştir'e sızmaz (`B3`).
Testler: `B1`–`B3` (`tests/avukat-ux.spec.mjs`); test yardımcıları Gelişmiş'i açar.

### Araştırma: görünümü bozmadan küçültme (sonraki tur adayı)
JPEG taramalar görünüm korunarak en fazla ~%5–10 küçülür (Huffman optimizasyonu; saf JS yok, WASM yasak).
Yapılabilir ve anlamlı: **CCITT G4** (siyah-beyaz taramada 1-bit Flate'in 2–4 katı küçük, tüm okuyucular
destekler) ve **PNG predictor + RGB→gri / palet** (ekran görüntüsü, dijital belge: %20–50). Tahmini 2–3 saat.

## Sadakat turu (28 Eylül) — kural: yüklenen belgeye HİÇBİR şey eklenmez/çıkarılmaz

`bce2429` satır satır incelendi. Yeni `tests/sadakat.spec.mjs`: 26 örnek PDF × 4 mod
(olduğu gibi / kayıpsız / A4 / A4+kayıpsız), kaynak ve çıktı pdf.js ile not/damga
dahil çizilip piksel piksel karşılaştırılır (104 test).

| Bulgu | Etki | Düzeltme |
|---|---|---|
| **1-bit dönüşümü görseli SİLİYORDU** | Kayıpsız küçültmede saf siyah-beyaz taranmış sayfa BOŞ çıkıyordu: `ColorSpace: '/DeviceGray'` → pdf-lib `/#2FDeviceGray` (geçersiz ad) | Adlar `/` öneksiz yazılır (`pdf-cikti.js`) |
| Testler bu hatayı gizliyordu | `inspect.mjs` `pdfName()` baştaki fazla `/`'yi siliyordu; örnek dosya üreticisi de aynı hatayla bozuk PDF'ler üretiyordu (`stamped`, `iccbased`, `indexed`…) | Yardımcı sıkılaştırıldı, üretici düzeltildi, örnekler yeniden üretildi |
| **Yazdırılmaz not A4 çıktısına ekleniyordu** | Print bayrağı kapalı inceleme notu baskı kopyasına gömülüyordu | Yalnızca yazdırılan annotation gömülür (`NP1`, `noprint-annot.pdf`) |

İncelemede sorun bulunmayanlar: R1 ayraç, R2/R3, 1.5 tekilleştirme (bayt+sözlük), budama
(her çıktıda — sadakat testiyle doğrulandı), 1.6 beyaz liste, 1.7 yatay A4, 1.8 başlık.
Canlı elle kontrol: 6 sekme, "Dosya adı", "Mahkemeye / UYAP'a sunulacak", "E-posta için küçült", yatay A4 seçeneği görünüyor.

Bilinen ve bilinçli: A4 modunda form alanları düzleşir (etkileşim gider), bağlantılar (/Link) düşer.

## Normal (yerel) oturumda ilk adımlar

1. `git fetch origin && git checkout main && git pull`
2. `npm ci && npx playwright install chromium`
3. `npm run fixtures && npm test` → 175 geçti beklenir
4. **Canlı doğrulama (bulut oturumundan YAPILAMADI — ağ `github.io`'yu engelliyordu):**
   `npx playwright test tests/privacy-live.spec.mjs tests/smoke.spec.mjs`
   Elle: sitede PDF Araçları → Çıktı bölümünde "Dosya adı" kutusu ve "Mahkemeye / UYAP'a sunulacak" düğmesi görünmeli.

## Açık kalan noktalar

- CI: Chromium ve WebKit/iPhone matrisi (`.github/workflows/test.yml`). Firefox desteği kodda var (`PW_FIREFOX=1`), CI'da yok; yerel Firefox koşusu tam yeşil değil (Chromium'a özgü `page.pdf`, indirme olayı ve `file://` + pdf.js worker farkları).
- Testler üretilmiş örnek PDF'lerle; gerçek UYAP çıktıları / taranmış evrakla ve gerçek iPhone ile elle denenmedi.

## Altyapı sertleştirmesi (bu tur)

- `npm audit`: geçişli `tar` (canvas → node-pre-gyp zinciri, dev + optional, kurulu değil) `package.json` `overrides` ile yamalı sürüme sabitlendi. Kalan tek uyarı `pdfjs-dist 3.11.174` — bilinçli UMD sabitlemesi; tarayıcıda `'unsafe-eval'`siz CSP ile etkisiz.
- CSP, `dependencies.spec.mjs` U5/U5b ile saklanıyor: `connect-src 'none'`, `'unsafe-eval'` yok, script/style kaynakları `'self'` + `'unsafe-inline'` (satır-içi kod nedeniyle bilinçli).
- `.gitignore`: `.DS_Store` ve kökteki `/VERASET*.pdf` kopyası eklendi.

## Sonraki tur için önerilen sıra

1. Sayfa ayırma / seçili sayfaları ayrı PDF olarak çıkarma
2. Sayfa numarası "Sayfa x / y" ve dosya başına "EK-1, EK-2" etiketi (Helvetica, yalnız ASCII — fontkit yok)
3. Çıktı seçeneklerini sadeleştir: hızlı ayarlar üstte, ayrıntılar "Gelişmiş" altında
4. Karartma (KVKK — kişisel veriyi gerçekten silen, yalnız siyah kutu çizmeyen)
5. Ertelenenler: dosya sıralama (↑/↓), klavyeyle sayfa taşıma, büyük önizleme

Kararlar: e-imza uyarısı kullanıcı isteğiyle yapılmadı. Sıfır dış bağımlılık kuralı sürüyor.

## Avukat turu (plan: `docs/superpowers/plans/2026-09-27-avukat-pdf-mukemmellik.md`)

Her bulgu için önce kırmızı test, sonra düzeltme.

| # | Hata / özellik | Sonuç |
|---|---|---|
| 1.1 | Birleştirmede ortak font/logo her sayfaya kopyalanıyordu (~10× şişme) | Dosya başına tek kopya |
| 1.2 | A4 modunda form alanları / damgalar kayboluyordu | Görünümleri sayfaya gömülür; görünümsüz alan için uyarı |
| 1.3 | Üst düğümden miras `/Rotate` okunmuyordu | `getRotation()` |
| 1.4 | CropBox yok sayılıyordu (gizli kenar görünüyordu) | Görünür kutu = CropBox ∩ MediaBox |
| 1.5 | Kayıpsız tekilleştirme yalnız baytlara bakıyordu | Sözlük de eşit olmalı; her çıktıda çalışır |
| 1.6 | 1-bit dönüşümü `/Decode` vb. özellikleri kaçırıyordu | Beyaz liste |
| 1.7 | Yatay sayfa dikey A4'e sıkışıyordu | Yatay A4 (varsayılan açık seçenek) |
| 1.8 | Temizlik; belge başlığı = çıktı dosya adı | ✓ |
| 2 | Düzenlenebilir dosya adı; "Mahkemeye/UYAP" ve "E-posta için küçült" hızlı ayarları | ✓ (`tests/avukat-ux.spec.mjs`) |
| 3 | CSP `img-src`'den `https:` kaldırıldı; kütüphane/vendor SHA-256 sabitleme (U6); GitHub Actions ile her push'ta test | ✓ |

Ertelenen (sonraki tur): dosya sıralama, klavyeyle sayfa taşıma, büyük önizleme, EK/sayfa no etiketi.
E-imza uyarısı kullanıcı isteğiyle yapılmadı.

---

## Kayıpsız öncelikli sıkıştırma (resmî belge kullanımı)

Belgeler resmî kurumlara sunulduğu için **görünüm bozulmaz** ve **dış bağımlılık
olmaz** kuralıyla sıkıştırma yeniden tasarlandı.

| Yöntem | Ne yapar | Görünüm |
|---|---|---|
| **Kayıpsız** (varsayılan) | Tekrarlanan görselleri tekleştirir, gereksiz belge bilgisini atar, kullanılmayan nesneleri budar, **piksel birebir 0/255 ise** 1-bit'e çevirir | **birebir aynı** (testle kanıtlanır) |
| **Kaliteyi düşürerek küçült** (bilinçli seçim) | Görselleri seçilen kalitede JPEG'e yeniden kodlar | değişir — resmî belge için kullanılmaz |

Gerçekçi sınır: JPEG'li bir taranmış PDF, **görünümü bozmadan** büyük ölçüde
küçültülemez. Araç artık bunu saklamaz: *"Görseller zaten sıkıştırılmış; resmî
belgede görünümü korumak için dokunulmadı."* der. Kazanç yoksa sahte yüzde göstermez.

Dış bağımlılık guard'ı eklendi (`tests/dependencies.spec.mjs`): bir CDN, uzak API,
WASM izni (`wasm-unsafe-eval`) veya sabitlenmemiş sürüm eklenirse **test kırmızıya
döner**. Tasarım: `docs/superpowers/specs/2026-09-27-kayipsiz-oncelikli-sikastirma-design.md`

---

## Önceki turda bulunan ve düzeltilen hatalar (bağımsız inceleme)

Daha önce "düzeltildi" yazan 4 kayıt **gerçekte çalışmıyordu**. Hepsi için önce
kırmızı test yazıldı, sonra düzeltildi.

### Sessizce bozuk çıktı üreten 3 hata

| Bulgu | Gerçek durum | Düzeltme |
|---|---|---|
| **ICCBased 4 kanal** | `xobj.doc` pdf-lib'de **yok**; profilin `N` değeri hiç okunmuyordu, hep 3 varsayılıyordu. CMYK görseller RGB sanılıp bozuluyor, "başarılı" sayılıyordu | `dict.context.lookup(...)`; `N` 4 veya okunamıyorsa **atlanır** (`PX3`) |
| **PNG predictor** | `/DecodeParms` hiç okunmuyordu; delta kodlu satırlar inflate edilip piksel sanılıyordu → gürültü | `Predictor ≠ 1` ise **atlanır** (`PX4`) |
| **Indexed palet** | Palet yetersizse `undefined` → siyaha dönüşüyordu; taban renk uzayı CMYK olabiliyordu | Palet uzunluğu + `hival` + taban doğrulanır |

> Ders: `filter === '/DCTDecode'` olması "başarılı" demek değil. Artık
> **piksel doğruluğu ölçülüyor** (`PX1`, `PX2`): kaynak örnekler Node'da
> bağımsız okunup (zlib) çıktıdaki JPEG ile karşılaştırılıyor.

### Sessiz veri kaybı

- **Geri al, ikinci yüklenen dosyayı çıktıdan siliyordu.** `a.pdf` → döndür →
  `b.pdf` yükle → "Geri Al" = `b.pdf` çıktıdan gitti, dosya satırı hâlâ
  "3 sayfa" diyordu. Artık **dosya ekleme geri alınabilir** bir iş ve geri al
  dosyayı hem listeden hem çıktıdan kaldırıyor (`UD1`).
- **Kayıp modda atlanan sayfaların haberi kullanıcıya ulaşmıyordu.** Mesaj
  hemen eziliyor, 5 sayfalık belgeden 4 sayfa üretilip "dosya zaten optimize"
  deniyordu. Artık hangi sayfaların atlandığı yazılıyor (`A8`).

### Kaynak ve davranış

- `pdf.js` belgeleri `destroy()` **çağrılmıyordu** (yorum "yok eder" diyordu).
- Geri alma kaydı `thumbnailPending` taşıyordu → kart kalıcı "Yükleniyor".
- **60 sayfada tek silme 59 küçük resim** yeniden kodluyordu → 0.
- Vektör yolda tek sayfa hatası tüm işi çöpe atıyordu → sayfa başına koruma.
- `replaced>0` iken "büyük görsel bulunamadı" deniyordu, `%0 küçüldü` mümkündü,
  genel yükleme hatası bir sonraki listede siliniyordu, sekme çubuğu `inert`
  değildi (yanlış seçici) — hepsi düzeltildi.

### Kapanan testler / yeni testler

- `A8` (kayıp mod haberi), `UD1` (geri al + dosya ekleme), `UD2` (thumbnailPending),
  `I15` (kalıcı hata kutusu)
- `PX1`–`PX4` (piksel doğruluğu, CMYK ICC, predictor)
- Yeni fixture'lar: `iccbased-cmyk.pdf`, `predictor.pdf`
- `tests/smoke.spec.mjs`: 6 sekme + uçtan uca + **sıfır ağ isteği** + **sıfır konsol hatası**
- Beklenti güncellenenler: `F2`, `T18b`, `A1` toleransı

---

## Önceki turun özeti (A1–A13 denetimi)

13 bulgunun 11'i önceki turda düzeltildi; kalan iş bu turda kapatıldı.
Tam liste aşağıdaki tabloda.

| Bulgu | Ne yapıldı | Doğrulama |
|---|---|---|
| **A1** | `originalSize` çıktıya giren sayfalara göre **oranlanıyor** | `A1` testi yeşil |
| **A2** | Sıkıştırma gezgini `/Annots → /AP → /N` ve `/Pattern → painter → /Resources` yollarını açıyor | `stamped`/`pattern` küçülüyor |
| **A3** | `ICCBased` ve `Indexed` renk uzayları çözümleniyor | `iccbased`/`indexed` küçülüyor |
| **A4** | `localStorage` `SecurityError` verdiğinde belge üretimi çökmüyordu | `pdfSafeStorage()` koruması |
| **A5** | Kayıp mod modalı yeniden giriş korumalı + build kilidi | `A5` yeşil |
| **A6** | Modal açıkken arka plan `inert` + `aria-hidden`, odak modalde tutuluyor | `A6` yeşil |
| **A7** | Dosya kaldırma geri alma yığınını **kırpar**, `pdfDocCache` `destroy()` ile serbest bırakılır | `A7`/`F2` yeşil |
| **A8** | Kayıp modda tek sayfa hatası işi çöpe atmıyor; sayfa atlanıp bildiriliyor | `T11`/`T12` yeşil |
| **A9** | Geri al düğmesi ne yapılacağını yazıyor (`#pdf-undo-label`) | `A9` yeşil |
| **A10** | Tüm sayfalar silinince doğru mesaj | `A10` yeşil |
| **A11** | `console.error` dosya adı yazmıyor | `A11` yeşil |
| **A12** | `sync-vendor.mjs` yanlış dizine yazıyordu | Düzeltildi |
| **A13** | Kütüphane hata ekranı iki yerde kopyalıydı | Tek üreticiye bağlandı |

### Çürütülen bulgular

- **`/Decode [1 0]` ters çevrilmesi** — ÇÜRÜTÜLDÜ. `DecodeParms` siliniyor, `/Decode` korunuyor.
- **`renderPreview()` PDF panelinde çalışıyor** — ETKİSİZ.
- **`/DCTDecode` testi sahte** — DÜZELTİLDİ, `readImageFilters` gerçekten kullanılıyor.

---

## Nasıl devam edilir

```bash
cd kira-sozlesmesi-olusturucu
npm test        # 355/355 yeşil (Chromium)
```

Kalan tek adım: **push + canlı smoke testi.**

```bash
git push origin main
```

Tarayıcıda aç → 7 sekme görünmeli → Araçlar kutusunda PDF Araçları + Veraset
yan yana olmalı → PDF Araçları → 2 dosya yükle → küçük resimler →
sayfa sil/döndür → sıkıştırmayı aç → indir → konsol hatası olmamalı.
Ayrıca kayıp mod onayı: 5 kez "Oluştur" → tek onay → **tek** indirme.

---

## Değişmeyenler (doğrulandı)

- `npm test` içindeki **111 geçen test** — mevcut davranışların tamamı bozulmadı
- Sıkıştırma ölçümleri: `scanned` %93, `iccbased` %82, `stamped` %82, `pattern` %82
- `cmyk`, `smask` bilinçli olarak atlanıyor ve **dürüstçe bildiriliyor** (istenen davranış)
- Gizlilik: `connect-src 'none'`, sıfır dış istek, 8 gizlilik testi yeşil
- `vendor/` yazı tipi ve ikon dosyaları eksiksiz, `sync-vendor.mjs` yolu düzeltildi

## Ledger ve referanslar

- Tüm kararlar: `.superpowers/sdd/2026-09-25-pdf-araclari-sekmesi/progress.md`
- Tasarım: `docs/superpowers/specs/2026-09-25-pdf-araclari-sekmesi-design.md`
- Plan: `docs/superpowers/plans/2026-09-25-pdf-araclari-sekmesi.md`

## EK-1 / EK-2 bölmeleri
- Sayfa kartlarında "Seç" kutusu (tik). Seçince üstte çubuk: "EK-1 bölmesine taşı" / "EK-2 bölmesine taşı" / "Ana listeye al" / "Seçimi temizle".
- Ana liste eskisi gibi. EK-1 ve EK-2 için kesik çizgili ayrı kutular (boşsa görünmez).
- Çıktıda sıra: ana sayfalar, EK-1, EK-2. Damga YALNIZ her bölmenin ilk sayfasının görünen sağ üst köşesine ("EK-1"/"EK-2", `pdfStampEk`).
- /Rotate 0/90/180/270, A4, A4'süz ve Küçült(raster) yollarında çalışır; diğer sayfalara dokunulmaz (tests/ek.spec.mjs).
- Sınırsız EK: seçim çubuğunda mevcut her EK için "EK-n'e ekle" + "EK-n YAP" (otomatik numara). Bölme boşalınca numaralar kayar (`pdfNormalizeEk`).
- Yapılmadı: özel etiket metni, sayfa numarası.

## Safari / iPhone turu
- `PW_WEBKIT=1 npx playwright test` Safari motoru (WebKit) ve iPhone 14 ekranıyla da çalıştırır (CI'da kapalı; `npx playwright install webkit` gerekir).
- Bulunan gerçek hatalar: (1) Safari'de çift tıklama 2 indirme üretiyordu → 2. tıklama (`event.detail > 1`) yok sayılır; (2) modal açıkken Safari'de odak modal dışına kaçabiliyordu → Tab'da odak geri alınır.
- Safari'nin JPEG kodlayıcısı aynı kalitede daha büyük dosya üretir: T12, A3b, L7a'da oran yerine "küçüldü mü" aranır. Piksel doğruluğu testleri aynen geçer.
- Simülatör (gerçek iOS) denenmedi: Xcode yok. Gerçek iPhone'da elle deneme kaldı.
- Sonuç: Chromium 329/329, WebKit + iPhone tüm testler geçti (2 telefon testi bilerek atlanır: önizleme paneli dar ekranda zaten gizli).
