/* =============================================================================
 * kaza-tutanagi.js — Maddi Hasarlı Trafik Kazası Tespit Tutanağı (SBM Standart)
 * %100 çevrimdışı çalışır; hiçbir sunucuya veya dış servise veri göndermez.
 * ========================================================================== */
(function () {
    'use strict';

    const STORAGE_KEY = 'hukukos_kaza_tutanagi_v1';

    // 81 İl ve ilçeleri (çevrimdışı otomatik tamamlama)
    const ILLER_ILCELER = {
        'Adana': ['Aladağ', 'Ceyhan', 'Çukurova', 'Feke', 'İmamoğlu', 'Karaisalı', 'Karataş', 'Kozan', 'Pozantı', 'Saimbeyli', 'Sarıçam', 'Seyhan', 'Tufanbeyli', 'Yumurtalık', 'Yüreğir'],
        'Adıyaman': ['Besni', 'Çelikhan', 'Gerger', 'Gölbaşı', 'Kahta', 'Merkez', 'Samsat', 'Sincik', 'Tut'],
        'Afyonkarahisar': ['Başmakçı', 'Bayat', 'Bolvadin', 'Çay', 'Çobanlar', 'Dazkırı', 'Dinar', 'Emirdağ', 'Evciler', 'Hocalar', 'İhsaniye', 'İscehisar', 'Kızılören', 'Merkez', 'Sandıklı', 'Sinanpaşa', 'Sultandağı', 'Şuhut'],
        'Ağrı': ['Diyadin', 'Doğubayazıt', 'Eleşkirt', 'Hamur', 'Merkez', 'Patnos', 'Taşlıçay', 'Tutak'],
        'Aksaray': ['Ağaçören', 'Eskil', 'Gülağaç', 'Güzelyurt', 'Merkez', 'Ortaköy', 'Sarıyahşi', 'Sultanhanı'],
        'Amasya': ['Göynücek', 'Gümüşhacıköy', 'Hamamözü', 'Merkez', 'Merzifon', 'Suluova', 'Taşova'],
        'Ankara': ['Akyurt', 'Altındağ', 'Ayaş', 'Bala', 'Beypazarı', 'Çamlıdere', 'Çankaya', 'Çubuk', 'Elmadağ', 'Etimesgut', 'Evren', 'Gölbaşı', 'Güdül', 'Haymana', 'Kahramankazan', 'Kalecik', 'Keçiören', 'Kızılcahamam', 'Mamak', 'Nallıhan', 'Polatlı', 'Pursaklar', 'Sincan', 'Şereflikoçhisar', 'Yenimahalle'],
        'Antalya': ['Akseki', 'Aksu', 'Alanya', 'Demre', 'Döşemealtı', 'Elmalı', 'Finike', 'Gazipaşa', 'Gündoğmuş', 'İbradı', 'Kaş', 'Kemer', 'Kepez', 'Konyaaltı', 'Korkuteli', 'Kumluca', 'Manavgat', 'Muratpaşa', 'Serik'],
        'Ardahan': ['Çıldır', 'Damal', 'Göle', 'Hanak', 'Merkez', 'Posof'],
        'Artvin': ['Ardanuç', 'Arhavi', 'Borçka', 'Hopa', 'Kemalpaşa', 'Merkez', 'Murgul', 'Şavşat', 'Yusufeli'],
        'Aydın': ['Bozdoğan', 'Buharkent', 'Çine', 'Didim', 'Efeler', 'Germencik', 'İncirliova', 'Karacasu', 'Karpuzlu', 'Koçarlı', 'Köşk', 'Kuşadası', 'Kuyucak', 'Nazilli', 'Söke', 'Sultanhisar', 'Yenipazar'],
        'Balıkesir': ['Altıeylül', 'Ayvalık', 'Balya', 'Bandırma', 'Bigadiç', 'Burhaniye', 'Dursunbey', 'Edremit', 'Erdek', 'Gömeç', 'Gönen', 'Havran', 'İvrindi', 'Karesi', 'Kepsut', 'Manyas', 'Marmara', 'Savaştepe', 'Sındırgı', 'Susurluk'],
        'Bartın': ['Amasra', 'Kurucaşile', 'Merkez', 'Ulus'],
        'Batman': ['Beşiri', 'Gercüş', 'Hasankeyf', 'Kozluk', 'Merkez', 'Sason'],
        'Bayburt': ['Aydıntepe', 'Demirözü', 'Merkez'],
        'Bilecik': ['Bozüyük', 'Gölpazarı', 'İnhisar', 'Merkez', 'Osmaneli', 'Pazaryeri', 'Söğüt', 'Yenipazar'],
        'Bingöl': ['Adaklı', 'Genç', 'Karlıova', 'Kiğı', 'Merkez', 'Solhan', 'Yayladere', 'Yedisu'],
        'Bitlis': ['Adilcevaz', 'Ahlat', 'Güroymak', 'Hizan', 'Merkez', 'Mutki', 'Tatvan'],
        'Bolu': ['Dörtdivan', 'Gerede', 'Göynük', 'Kıbrıscık', 'Mengen', 'Merkez', 'Mudurnu', 'Seben', 'Yeniçağa'],
        'Burdur': ['Ağlasun', 'Altınyayla', 'Bucak', 'Çavdır', 'Çeltikçi', 'Gölhisar', 'Karamanlı', 'Kemer', 'Merkez', 'Tefenni', 'Yeşilova'],
        'Bursa': ['Büyükorhan', 'Gemlik', 'Gürsu', 'Harmancık', 'İnegöl', 'İznik', 'Karacabey', 'Keles', 'Kestel', 'Mudanya', 'Mustafakemalpaşa', 'Nilüfer', 'Orhaneli', 'Orhangazi', 'Osmangazi', 'Yenişehir', 'Yıldırım'],
        'Çanakkale': ['Ayvacık', 'Bayramiç', 'Biga', 'Bozcaada', 'Çan', 'Eceabat', 'Ezine', 'Gelibolu', 'Gökçeada', 'Lapseki', 'Merkez', 'Yenice'],
        'Çankırı': ['Atkaracalar', 'Bayramören', 'Çerkeş', 'Eldivan', 'Ilgaz', 'Kızılırmak', 'Korgun', 'Kurşunlu', 'Merkez', 'Orta', 'Şabanözü', 'Yapraklı'],
        'Çorum': ['Alaca', 'Bayat', 'Boğazkale', 'Dodurga', 'İskilip', 'Kargı', 'Laçin', 'Mecitözü', 'Merkez', 'Oğuzlar', 'Ortaköy', 'Osmancık', 'Sungurlu', 'Uğurludağ'],
        'Denizli': ['Acıpayam', 'Babadağ', 'Baklan', 'Bekilli', 'Beyağaç', 'Bozkurt', 'Buldan', 'Çal', 'Çameli', 'Çardak', 'Çivril', 'Güney', 'Honaz', 'Kale', 'Merkezefendi', 'Pamukkale', 'Sarayköy', 'Serinhisar', 'Tavas'],
        'Diyarbakır': ['Bağlar', 'Bismil', 'Çermik', 'Çınar', 'Çüngüş', 'Dicle', 'Eğil', 'Ergani', 'Hani', 'Hazro', 'Kayapınar', 'Kocaköy', 'Kulp', 'Lice', 'Silvan', 'Sur', 'Yenişehir'],
        'Düzce': ['Akçakoca', 'Cumayeri', 'Çilimli', 'Gölyaka', 'Gümüşova', 'Kaynaşlı', 'Merkez', 'Yığılca'],
        'Edirne': ['Enez', 'Havsa', 'İpsala', 'Keşan', 'Lalapaşa', 'Meriç', 'Merkez', 'Süloğlu', 'Uzunköprü'],
        'Elazığ': ['Ağın', 'Alacakaya', 'Arıcak', 'Baskil', 'Karakoçan', 'Keban', 'Kovancılar', 'Maden', 'Merkez', 'Palu', 'Sivrice'],
        'Erzincan': ['Çayırlı', 'İliç', 'Kemah', 'Kemaliye', 'Merkez', 'Otlukbeli', 'Refahiye', 'Tercan', 'Üzümlü'],
        'Erzurum': ['Aşkale', 'Aziziye', 'Çat', 'Hınıs', 'Horasan', 'İspir', 'Karaçoban', 'Karayazı', 'Köprüköy', 'Narman', 'Oltu', 'Olur', 'Palandöken', 'Pasinler', 'Pazaryolu', 'Şenkaya', 'Tekman', 'Tortum', 'Uzundere', 'Yakutiye'],
        'Eskişehir': ['Alpu', 'Beylikova', 'Çifteler', 'Günyüzü', 'Han', 'İnönü', 'Mahmudiye', 'Mihalgazi', 'Mihalıççık', 'Odunpazarı', 'Sarıcakaya', 'Seyitgazi', 'Sivrihisar', 'Tepebaşı'],
        'Gaziantep': ['Araban', 'İslahiye', 'Karkamış', 'Nizip', 'Nurdağı', 'Oğuzeli', 'Şahinbey', 'Şehitkamil', 'Yavuzeli'],
        'Giresun': ['Alucra', 'Bulancak', 'Çamoluk', 'Çanakçı', 'Dereli', 'Doğankent', 'Espiye', 'Eynesil', 'Görele', 'Güce', 'Keşap', 'Merkez', 'Piraziz', 'Şebinkarahisar', 'Tirebolu', 'Yağlıdere'],
        'Gümüşhane': ['Kelkit', 'Köse', 'Kürtün', 'Merkez', 'Şiran', 'Torul'],
        'Hakkari': ['Çukurca', 'Derecik', 'Merkez', 'Şemdinli', 'Yüksekova'],
        'Hatay': ['Altınözü', 'Antakya', 'Arsuz', 'Belen', 'Defne', 'Dörtyol', 'Erzin', 'Hassa', 'İskenderun', 'Kırıkhan', 'Kumlu', 'Payas', 'Reyhanlı', 'Samandağ', 'Yayladağı'],
        'Iğdır': ['Aralık', 'Karakoyunlu', 'Merkez', 'Tuzluca'],
        'Isparta': ['Aksu', 'Atabey', 'Eğirdir', 'Gelendost', 'Gönen', 'Keçiborlu', 'Merkez', 'Senirkent', 'Sütçüler', 'Şarkikaraağaç', 'Uluborlu', 'Yalvaç', 'Yenişarbademli'],
        'İstanbul': ['Adalar', 'Arnavutköy', 'Ataşehir', 'Avcılar', 'Bağcılar', 'Bahçelievler', 'Bakırköy', 'Başakşehir', 'Bayrampaşa', 'Beşiktaş', 'Beykoz', 'Beylikdüzü', 'Beyoğlu', 'Büyükçekmece', 'Çatalca', 'Çekmeköy', 'Esenler', 'Esenyurt', 'Eyüpsultan', 'Fatih', 'Gaziosmanpaşa', 'Güngören', 'Kadıköy', 'Kağıthane', 'Kartal', 'Küçükçekmece', 'Maltepe', 'Pendik', 'Sancaktepe', 'Sarıyer', 'Silivri', 'Sultanbeyli', 'Sultangazi', 'Şile', 'Şişli', 'Tuzla', 'Ümraniye', 'Üsküdar', 'Zeytinburnu'],
        'İzmir': ['Aliağa', 'Balçova', 'Bayındır', 'Bayraklı', 'Bergama', 'Beydağ', 'Bornova', 'Buca', 'Çeşme', 'Çiğli', 'Dikili', 'Foça', 'Gaziemir', 'Güzelbahçe', 'Karabağlar', 'Karaburun', 'Karşıyaka', 'Kemalpaşa', 'Kınık', 'Kiraz', 'Konak', 'Menderes', 'Menemen', 'Narlıdere', 'Ödemiş', 'Seferihisar', 'Selçuk', 'Tire', 'Torbalı', 'Urla'],
        'Kahramanmaraş': ['Afşin', 'Andırın', 'Çağlayancerit', 'Dulkadiroğlu', 'Ekinözü', 'Elbistan', 'Göksun', 'Nurhak', 'Onikişubat', 'Pazarcık', 'Türkoğlu'],
        'Karabük': ['Eflani', 'Eskipazar', 'Merkez', 'Ovacık', 'Safranbolu', 'Yenice'],
        'Karaman': ['Ayrancı', 'Başyayla', 'Ermenek', 'Kazımkarabekir', 'Merkez', 'Sarıveliler'],
        'Kars': ['Akyaka', 'Arpaçay', 'Digor', 'Kağızman', 'Merkez', 'Sarıkamış', 'Selim', 'Susuz'],
        'Kastamonu': ['Abana', 'Ağlı', 'Araç', 'Azdavay', 'Bozkurt', 'Cide', 'Çatalzeytin', 'Daday', 'Devrekani', 'Doğanyurt', 'Hanönü', 'İhsangazi', 'İnebolu', 'Küre', 'Merkez', 'Pınarbaşı', 'Seydiler', 'Şenpazar', 'Taşköprü', 'Tosya'],
        'Kayseri': ['Akkışla', 'Bünyan', 'Develi', 'Felahiye', 'Hacılar', 'İncesu', 'Kocasinan', 'Melikgazi', 'Özvatan', 'Pınarbaşı', 'Sarıoğlan', 'Sarız', 'Talas', 'Tomarza', 'Yahyalı', 'Yeşilhisar'],
        'Kırıkkale': ['Bahşılı', 'Balışeyh', 'Çelebi', 'Delice', 'Karakeçili', 'Keskin', 'Merkez', 'Sulakyurt', 'Yahşihan'],
        'Kırklareli': ['Babaeski', 'Demirköy', 'Kofçaz', 'Lüleburgaz', 'Merkez', 'Pehlivanköy', 'Pınarhisar', 'Vize'],
        'Kırşehir': ['Akçakent', 'Akpınar', 'Boztepe', 'Çiçekdağı', 'Kaman', 'Merkez', 'Mucur'],
        'Kilis': ['Elbeyli', 'Merkez', 'Musabeyli', 'Polateli'],
        'Kocaeli': ['Başiskele', 'Çayırova', 'Darıca', 'Derince', 'Dilovası', 'Gebze', 'Gölcük', 'İzmit', 'Kandıra', 'Karamürsel', 'Kartepe', 'Körfez'],
        'Konya': ['Ahırlı', 'Akören', 'Akşehir', 'Altınekin', 'Beyşehir', 'Bozkır', 'Cihanbeyli', 'Çeltik', 'Çumra', 'Derbent', 'Derebucak', 'Doğanhisar', 'Emirgazi', 'Ereğli', 'Güneysınır', 'Hadim', 'Halkapınar', 'Hüyük', 'Ilgın', 'Kadınhanı', 'Karapınar', 'Karatay', 'Kulu', 'Meram', 'Sarayönü', 'Selçuklu', 'Seydişehir', 'Taşkent', 'Tuzlukçu', 'Yalıhüyük', 'Yunak'],
        'Kütahya': ['Altıntaş', 'Aslanapa', 'Çavdarhisar', 'Domaniç', 'Dumlupınar', 'Emet', 'Gediz', 'Hisarcık', 'Merkez', 'Pazarlar', 'Simav', 'Şaphane', 'Tavşanlı'],
        'Malatya': ['Akçadağ', 'Arapgir', 'Arguvan', 'Battalgazi', 'Darende', 'Doğanşehir', 'Doğanyol', 'Hekimhan', 'Kale', 'Kuluncak', 'Pütürge', 'Yazıhan', 'Yeşilyurt'],
        'Manisa': ['Ahmetli', 'Akhisar', 'Alaşehir', 'Demirci', 'Gölmarmara', 'Gördes', 'Kırkağaç', 'Köprübaşı', 'Kula', 'Salihli', 'Sarıgöl', 'Saruhanlı', 'Selendi', 'Soma', 'Şehzadeler', 'Turgutlu', 'Yunusemre'],
        'Mardin': ['Artuklu', 'Dargeçit', 'Derik', 'Kızıltepe', 'Mazıdağı', 'Midyat', 'Nusaybin', 'Ömerli', 'Savur', 'Yeşilli'],
        'Mersin': ['Akdeniz', 'Anamur', 'Aydıncık', 'Bozyazı', 'Çamlıyayla', 'Erdemli', 'Gülnar', 'Mezitli', 'Mut', 'Silifke', 'Tarsus', 'Toroslar', 'Yenişehir'],
        'Muğla': ['Bodrum', 'Dalaman', 'Datça', 'Fethiye', 'Kavaklıdere', 'Köyceğiz', 'Marmaris', 'Menteşe', 'Milas', 'Ortaca', 'Seydikemer', 'Ula', 'Yatağan'],
        'Muş': ['Bulanık', 'Hasköy', 'Korkut', 'Malazgirt', 'Merkez', 'Varto'],
        'Nevşehir': ['Acıgöl', 'Avanos', 'Derinkuyu', 'Gülşehir', 'Hacıbektaş', 'Kozaklı', 'Merkez', 'Ürgüp'],
        'Niğde': ['Altunhisar', 'Bor', 'Çamardı', 'Çiftlik', 'Merkez', 'Ulukışla'],
        'Ordu': ['Akkuş', 'Altınordu', 'Aybastı', 'Çamaş', 'Çatalpınar', 'Çaybaşı', 'Fatsa', 'Gölköy', 'Gülyalı', 'Gürgentepe', 'İkizce', 'Kabadüz', 'Kabataş', 'Korgan', 'Kumru', 'Mesudiye', 'Perşembe', 'Ulubey', 'Ünye'],
        'Osmaniye': ['Bahçe', 'Düziçi', 'Hasanbeyli', 'Kadirli', 'Merkez', 'Sumbas', 'Toprakkale'],
        'Rize': ['Ardeşen', 'Çamlıhemşin', 'Çayeli', 'Derepazarı', 'Fındıklı', 'Güneysu', 'Hemşin', 'İkizdere', 'İyidere', 'Kalkandere', 'Merkez', 'Pazar'],
        'Sakarya': ['Adapazarı', 'Akyazı', 'Arifiye', 'Erenler', 'Ferizli', 'Geyve', 'Hendek', 'Karapürçek', 'Karasu', 'Kaynarca', 'Kocaali', 'Pamukova', 'Sapanca', 'Serdivan', 'Söğütlü', 'Taraklı'],
        'Samsun': ['19 Mayıs', 'Alaçam', 'Asarcık', 'Atakum', 'Ayvacık', 'Bafra', 'Canik', 'Çarşamba', 'Havza', 'İlkadım', 'Kavak', 'Ladik', 'Salıpazarı', 'Tekkeköy', 'Terme', 'Vezirköprü', 'Yakakent'],
        'Siirt': ['Baykan', 'Eruh', 'Kurtalan', 'Merkez', 'Pervari', 'Şirvan', 'Tillo'],
        'Sinop': ['Ayancık', 'Boyabat', 'Dikmen', 'Durağan', 'Erfelek', 'Gerze', 'Merkez', 'Saraydüzü', 'Türkeli'],
        'Sivas': ['Akıncılar', 'Altınyayla', 'Divriği', 'Doğanşar', 'Gemerek', 'Gölova', 'Gürün', 'Hafik', 'İmranlı', 'Kangal', 'Koyulhisar', 'Merkez', 'Suşehri', 'Şarkışla', 'Ulaş', 'Yıldızeli', 'Zara'],
        'Şanlıurfa': ['Akçakale', 'Birecik', 'Bozova', 'Ceylanpınar', 'Eyyübiye', 'Halfeti', 'Haliliye', 'Harran', 'Hilvan', 'Karaköprü', 'Siverek', 'Suruç', 'Viranşehir'],
        'Şırnak': ['Beytüşşebap', 'Cizre', 'Güçlükonak', 'İdil', 'Merkez', 'Silopi', 'Uludere'],
        'Tekirdağ': ['Çerkezköy', 'Çorlu', 'Ergene', 'Hayrabolu', 'Kapaklı', 'Malkara', 'Marmaraereğlisi', 'Muratlı', 'Saray', 'Süleymanpaşa', 'Şarköy'],
        'Tokat': ['Almus', 'Artova', 'Başçiftlik', 'Erbaa', 'Merkez', 'Niksar', 'Pazar', 'Reşadiye', 'Sulusaray', 'Turhal', 'Yeşilyurt', 'Zile'],
        'Trabzon': ['Akçaabat', 'Araklı', 'Arsin', 'Beşikdüzü', 'Çarşıbaşı', 'Çaykara', 'Dernekpazarı', 'Düzköy', 'Hayrat', 'Köprübaşı', 'Maçka', 'Of', 'Ortahisar', 'Sürmene', 'Şalpazarı', 'Tonya', 'Vakfıkebir', 'Yomra'],
        'Tunceli': ['Çemişgezek', 'Hozat', 'Mazgirt', 'Merkez', 'Nazımiye', 'Ovacık', 'Pertek', 'Pülümür'],
        'Uşak': ['Banaz', 'Eşme', 'Karahallı', 'Merkez', 'Sivaslı', 'Ulubey'],
        'Van': ['Bahçesaray', 'Başkale', 'Çaldıran', 'Çatak', 'Edremit', 'Erciş', 'Gevaş', 'Gürpınar', 'İpekyolu', 'Muradiye', 'Özalp', 'Saray', 'Tuşba'],
        'Yalova': ['Altınova', 'Armutlu', 'Çınarcık', 'Çiftlikköy', 'Merkez', 'Termal'],
        'Yozgat': ['Akdağmadeni', 'Aydıncık', 'Boğazlıyan', 'Çandır', 'Çayıralan', 'Çekerek', 'Kadışehri', 'Merkez', 'Saraykent', 'Sarıkaya', 'Sorgun', 'Şefaatli', 'Yenifakılı', 'Yerköy'],
        'Zonguldak': ['Alaplı', 'Çaycuma', 'Devrek', 'Gökçebey', 'Karadeniz Ereğli', 'Kilimli', 'Kozlu', 'Merkez'],
    };

    const SIGORTA_SIRKETLERI = [
        'Aksigorta A.Ş.',
        'Allianz Sigorta A.Ş.',
        'Anadolu Anonim Türk Sigorta Şirketi',
        'Ankara Anonim Türk Sigorta Şirketi',
        'Arex Sigorta A.Ş.',
        'Aveon Global Sigorta A.Ş.',
        'Axa Sigorta A.Ş.',
        'Bereket Sigorta A.Ş.',
        'Corpus Sigorta A.Ş.',
        'Doğa Sigorta A.Ş.',
        'Emaa Sigorta A.Ş.',
        'Ethica Sigorta A.Ş.',
        'Gri Sigorta A.Ş.',
        'Groupama Sigorta A.Ş.',
        'HDI Katılım Sigorta A.Ş.',
        'HDI Sigorta A.Ş.',
        'Hepiyi Sigorta A.Ş.',
        'Koru Sigorta A.Ş.',
        'Magdeburger Sigorta A.Ş.',
        'Mapfre Sigorta A.Ş.',
        'Neova Katılım Sigorta A.Ş.',
        'Orient Sigorta A.Ş.',
        'Prive Sigorta A.Ş.',
        'Quick Sigorta A.Ş.',
        'Ray Sigorta A.Ş.',
        'Referans Sigorta A.Ş.',
        'Sompo Sigorta A.Ş.',
        'Şeker Sigorta A.Ş.',
        'Türk Nippon Sigorta A.Ş.',
        'Türkiye Sigorta A.Ş.',
        'Unico Sigorta A.Ş.',
        'Zurich Sigorta A.Ş.',
    ];

    // Resmi SBM Maddi Hasarlı Trafik Kazası Tespit Tutanağı — 7. Bölüm (15 standart madde)
    const IHLAL_MADDELERI = [
        { id: 1, text: 'Geçiş önceliğine uymamak' },
        { id: 2, text: 'Park etme kurallarına uymamak' },
        { id: 3, text: 'Duraklama kurallarına uymamak' },
        { id: 4, text: 'Kurallara uygun olarak park edilmiş araca çarpmak' },
        { id: 5, text: 'Geçme (sollama) kurallarına uymamak' },
        { id: 6, text: 'Kavşakta geçiş önceliğine uymamak' },
        { id: 7, text: 'Yetkili memurun dur işaretinde geçmek' },
        { id: 8, text: 'Aynı istikamette ve aynı şeritte giderken önündeki araca arkadan çarpmak' },
        { id: 9, text: 'Kırmızı ışık ihlalinde bulunmak' },
        { id: 10, text: 'Sağa dönüş kurallarına uymamak' },
        { id: 11, text: 'Sola dönüş kurallarına uymamak' },
        { id: 12, text: 'Geri manevra kurallarına uymamak' },
        { id: 13, text: 'Taşıt giremez işareti bulunan karayoluna girmek' },
        { id: 14, text: 'Karşı yönden gelen trafiğin kullandığı yola girmek' },
        { id: 15, text: 'Geçme yasağı (sollama yasağı) olan yerde geçiş yapmak' },
    ];

    const EHLIYET_SINIFLARI = ['B', 'B1', 'BE', 'A', 'A1', 'A2', 'M', 'C', 'C1', 'CE', 'D', 'D1', 'DE', 'F', 'G'];
    const KULLANIM_SEKILLERI = ['Hususi', 'Ticari', 'Kiralık', 'Taksi', 'Minibüs / Otobüs', 'Kamyonet / Kamyon', 'Motosiklet', 'Traktör', 'Resmi'];

    const POLIS_KONTROLLERI = [
        { key: 'ehliyetsiz', label: 'Sürücülerden birinin ehliyeti yok veya kullandığı araç sınıfına yetersiz' },
        { key: 'yasAlti', label: 'Sürücülerden biri 18 yaşından küçük' },
        { key: 'alkol', label: 'Sürücülerden birinde alkol / uyuşturucu veya akıl sağlığı şüphesi var' },
        { key: 'yaralanma', label: 'Kazada ölüm veya bedeni yaralanma meydana geldi' },
        { key: 'kamu', label: 'Kamu kurumuna ait araç kazaya karıştı veya kamu malına zarar verildi' },
        { key: 'sigortasiz', label: 'Araçlardan birinin geçerli Zorunlu Trafik Sigortası yok' },
    ];

    const GORUS_SABLONLARI = [
        { ad: 'Arkadan Çarpma', metin: 'Seyir hâlinde iken trafik akışı nedeniyle yavaşladığım / durduğum esnada arkamdan gelen araç takip mesafesini korumayarak aracıma arkadan çarpmıştır.' },
        { ad: 'Şerit İhlali', metin: 'Kendi şeridimde düz istikamette ilerlemekte iken yan şeritten kontrolsüz şerit değiştiren araç aracıma yandan çarpmıştır.' },
        { ad: 'Kavşak Geçişi', metin: 'Kavşağa giriş yaptığım sırada geçiş önceliğine uymadan kontrolsüz çıkış yapan diğer araç ile çarpışma meydana gelmiştir.' },
        { ad: 'Park Hâlinde', metin: 'Aracım kurallara uygun şekilde park hâlinde bulunduğu esnada manevra yapan diğer araç tarafından hasar verilmiştir.' },
        { ad: 'Geri Manevra', metin: 'Diğer sürücünün geriye doğru kontrolsüz manevra yapması neticesinde aracıma çarpma meydana gelmiştir.' },
    ];

    // İlk darbe şeması noktaları (Otomobil/Kamyonet/Motosiklet üstten görünüm 120x160 SVG koordinatları)
    const DARBE_NOKTALARI = [
        { id: 'on', label: 'Ön', cx: 60, cy: 14, ax: 60, ay: 3, tx: 60, ty: 24 },
        { id: 'on-sag', label: 'Ön Sağ', cx: 92, cy: 26, ax: 108, ay: 12, tx: 82, ty: 36 },
        { id: 'sag', label: 'Sağ Yan', cx: 96, cy: 80, ax: 114, ay: 80, tx: 82, ty: 80 },
        { id: 'arka-sag', label: 'Arka Sağ', cx: 92, cy: 134, ax: 108, ay: 148, tx: 82, ty: 124 },
        { id: 'arka', label: 'Arka', cx: 60, cy: 146, ax: 60, ay: 157, tx: 60, ty: 136 },
        { id: 'arka-sol', label: 'Arka Sol', cx: 28, cy: 134, ax: 12, ay: 148, tx: 38, ty: 124 },
        { id: 'sol', label: 'Sol Yan', cx: 24, cy: 80, ax: 6, ay: 80, tx: 38, ty: 80 },
        { id: 'on-sol', label: 'Ön Sol', cx: 28, cy: 26, ax: 12, ay: 12, tx: 38, ty: 36 },
    ];

    const YOL_SABLONLARI = [
        { id: 'duz-cift', label: 'Düz Yol (Çift Yön)' },
        { id: 'duz-tek', label: 'Düz Yol (Tek Yön)' },
        { id: 't-kavsak', label: 'T-Kavşak' },
        { id: 'dort-yol', label: 'Dört Yol Kavşak' },
        { id: 'donel', label: 'Dönel Kavşak' },
        { id: 'park', label: 'Park Çıkışı' },
        { id: 'bos', label: 'Boş Alan' },
    ];

    function esc(s) {
        return String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function trUpper(s) {
        return String(s || '').toLocaleUpperCase('tr-TR');
    }

    function todayIso() {
        const d = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    }

    function nowTime() {
        const d = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }

    function formatDateTr(iso) {
        if (!iso) return '…… / …… / …………';
        const p = String(iso).split('-');
        return p.length === 3 ? `${p[2]}.${p[1]}.${p[0]}` : iso;
    }

    // -------------------------------------------------------------------------
    // Saf doğrulama fonksiyonları
    // -------------------------------------------------------------------------
    function tcknGecerliMi(val) {
        const s = String(val || '').trim();
        if (!/^\d{11}$/.test(s) || s[0] === '0') return false;
        const d = s.split('').map(Number);
        const odd = d[0] + d[2] + d[4] + d[6] + d[8];
        const even = d[1] + d[3] + d[5] + d[7];
        const h10 = ((odd * 7 - even) % 10 + 10) % 10;
        if (h10 !== d[9]) return false;
        const sum10 = d.slice(0, 10).reduce((a, b) => a + b, 0);
        return (sum10 % 10) === d[10];
    }

    function plakaBicimlendir(val) {
        return trUpper(val).replace(/[^A-Z0-9ÇĞİÖŞÜ\s]/g, '').replace(/\s+/g, ' ').trimStart();
    }

    function plakaGecerliMi(val) {
        const clean = trUpper(val).replace(/\s+/g, '');
        if (!clean) return true;
        const m = /^(\d{2})([A-Z]{1,3})(\d{2,5})$/.exec(clean);
        if (!m) return false;
        const il = parseInt(m[1], 10);
        return il >= 1 && il <= 81;
    }

    function sasiGecerliMi(val) {
        const clean = String(val || '').trim().toUpperCase();
        if (!clean) return true;
        return /^[A-HJ-NPR-Z0-9]{17}$/.test(clean);
    }

    function policeVadeUyari(kazaTarihi, baslangic, bitis) {
        if (!kazaTarihi || (!baslangic && !bitis)) return '';
        if (baslangic && kazaTarihi < baslangic) {
            return 'Kaza tarihi poliçe başlangıç tarihinden önce görünüyor.';
        }
        if (bitis && kazaTarihi > bitis) {
            return 'Kaza tarihinde poliçe süresi dolmuş görünüyor!';
        }
        return '';
    }

    // -------------------------------------------------------------------------
    // Varsayılan durum & kalıcı depolama
    // -------------------------------------------------------------------------
    function bosArac(tip) {
        return {
            // 4. Sürücü
            surucuAd: '',
            surucuTc: '',
            ehliyetNo: '',
            ehliyetSinif: 'B',
            ehliyetYer: '',
            surucuAdres: '',
            surucuTel: '',
            surucuEposta: '',
            // 5. Araç
            yabanciPlaka: false,
            plaka: '',
            sasiNo: '',
            markaModel: '',
            kullanim: tip === 'motosiklet' ? 'Motosiklet' : 'Hususi',
            // 6. Sigorta
            sigortaliAyni: false,
            sigortaliAd: '',
            sigortaliTcVkn: '',
            sigortaSirket: '',
            acenteNo: '',
            policeNo: '',
            tramerNo: '',
            policeBaslangic: '',
            policeBitis: '',
            // 8. Yeşil Kart
            yesilKartVar: false,
            yesilKartNo: '',
            yesilKartUlke: '',
            yesilKartGecerlilik: '',
            // 7. Hız & fren
            hiz: '',
            frenIzi: '',
            // 9. İlk darbe
            aracTipi: 'otomobil', // otomobil | kamyonet | motosiklet
            darbeler: [], // ['on', 'on-sag', ...]
            // 11. Görüş
            gorus: '',
            // 12. Dijital imza
            imzaDataUrl: '',
        };
    }

    function varsayilanDurum() {
        return {
            aktifTaraf: 'A', // Mobilde A / B sekme seçimi
            dijitalImzaAcik: false,
            polisKontrol: {
                ehliyetsiz: false,
                yasAlti: false,
                alkol: false,
                yaralanma: false,
                kamu: false,
                sigortasiz: false,
            },
            kazaTarihi: todayIso(),
            kazaSaati: nowTime(),
            il: '',
            ilce: '',
            mahalle: '',
            caddeSokak: '',
            adresDetay: '',
            gpsKoordinat: '',
            gpsHassasiyet: null,
            taniklar: [], // { ad, tel, adres }
            A: bosArac('otomobil'),
            B: bosArac('otomobil'),
            ihlaller: {}, // { '1': { A: bool, B: bool }, ... }
            kroki: {
                sablon: 'duz-cift',
                aracA: { x: 150, y: 120, angle: 0 },
                aracB: { x: 245, y: 120, angle: 0 },
                carpisma: { goster: true, x: 200, y: 120 },
                isik: { goster: false, x: 295, y: 55 },
                durLevha: { goster: false, x: 105, y: 185 },
                cadde1: '',
                cadde2: '',
                cizgiler: [], // [ [{x,y}, ...], ... ]
            },
        };
    }

    function durumYukle() {
        const base = varsayilanDurum();
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return base;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object') return base;
            return {
                ...base,
                ...parsed,
                polisKontrol: { ...base.polisKontrol, ...(parsed.polisKontrol || {}) },
                A: { ...base.A, ...(parsed.A || {}), darbeler: Array.isArray(parsed.A?.darbeler) ? parsed.A.darbeler : [] },
                B: { ...base.B, ...(parsed.B || {}), darbeler: Array.isArray(parsed.B?.darbeler) ? parsed.B.darbeler : [] },
                taniklar: Array.isArray(parsed.taniklar) ? parsed.taniklar : [],
                ihlaller: parsed.ihlaller && typeof parsed.ihlaller === 'object' ? parsed.ihlaller : {},
                kroki: {
                    ...base.kroki,
                    ...(parsed.kroki || {}),
                    aracA: { ...base.kroki.aracA, ...(parsed.kroki?.aracA || {}) },
                    aracB: { ...base.kroki.aracB, ...(parsed.kroki?.aracB || {}) },
                    carpisma: { ...base.kroki.carpisma, ...(parsed.kroki?.carpisma || {}) },
                    isik: { ...base.kroki.isik, ...(parsed.kroki?.isik || {}) },
                    durLevha: { ...base.kroki.durLevha, ...(parsed.kroki?.durLevha || {}) },
                    cizgiler: Array.isArray(parsed.kroki?.cizgiler) ? parsed.kroki.cizgiler : [],
                },
            };
        } catch (e) {
            return base;
        }
    }

    function durumKaydet() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) {
            /* gizli modda yerel depolama kapalı olabilir */
        }
    }

    let state = durumYukle();
    let initialized = false;
    let krokiArac = 'sec'; // 'sec' | 'ciz'
    let krokiSecili = 'A'; // 'A' | 'B'

    function notifyPreview() {
        durumKaydet();
        if (typeof window.renderPreview === 'function') {
            window.renderPreview();
        }
    }

    // -------------------------------------------------------------------------
    // SVG Çizim Yardımcıları (Darbe şeması & Kroki — hem editör hem baskı için)
    // -------------------------------------------------------------------------
    function aracSiluetPath(tip) {
        if (tip === 'motosiklet') {
            return `
                <!-- Ön tekerlek & çamurluk -->
                <rect x="55" y="14" width="10" height="24" rx="4.5" fill="#111" stroke="#000" stroke-width="1.3"/>
                <path d="M53 26 Q60 22 67 26 L66 36 L54 36 Z" fill="#fff" stroke="#000" stroke-width="1.3"/>
                <!-- Ön maşa & yuvarlak far -->
                <line x1="53" y1="32" x2="53" y2="45" stroke="#000" stroke-width="1.8"/>
                <line x1="67" y1="32" x2="67" y2="45" stroke="#000" stroke-width="1.8"/>
                <ellipse cx="60" cy="36" rx="5.5" ry="4" fill="#e5e7eb" stroke="#000" stroke-width="1.3"/>
                <!-- Kavisli geniş gidon, elcikler & yan aynalar -->
                <path d="M29 47 Q44 41 60 43 Q76 41 91 47" fill="none" stroke="#000" stroke-width="2.6" stroke-linecap="round"/>
                <rect x="25" y="45" width="8" height="4" rx="1.8" fill="#000"/>
                <rect x="87" y="45" width="8" height="4" rx="1.8" fill="#000"/>
                <line x1="39" y1="43" x2="35" y2="36" stroke="#000" stroke-width="1.2"/>
                <ellipse cx="34" cy="35" rx="4.5" ry="2.2" fill="#fff" stroke="#000" stroke-width="1.2"/>
                <line x1="81" y1="43" x2="85" y2="36" stroke="#000" stroke-width="1.2"/>
                <ellipse cx="86" cy="35" rx="4.5" ry="2.2" fill="#fff" stroke="#000" stroke-width="1.2"/>
                <!-- Sağ egzoz borusu & susturucu -->
                <path d="M68 68 L74 88 L74 128" fill="none" stroke="#000" stroke-width="2.2" stroke-linecap="round"/>
                <rect x="71" y="96" width="6" height="32" rx="2.5" fill="#d1d5db" stroke="#000" stroke-width="1.2"/>
                <!-- Damla formunda yakıt deposu + şasi + sele -->
                <path d="M47 47 Q60 44 73 47 Q76 62 71 73 L49 73 Q44 62 47 47 Z" fill="#fff" stroke="#000" stroke-width="1.8"/>
                <circle cx="60" cy="54" r="3" fill="#e5e7eb" stroke="#000" stroke-width="1"/>
                <path d="M50 73 L70 73 L68 118 Q60 124 52 118 Z" fill="#f3f4f6" stroke="#000" stroke-width="1.6"/>
                <path d="M52 75 Q60 72 68 75 L66 105 Q60 108 54 105 Z" fill="#e5e7eb" stroke="#000" stroke-width="1.1"/>
                <!-- Arka lastik & stop lambası -->
                <rect x="53" y="122" width="14" height="24" rx="5" fill="#111" stroke="#000" stroke-width="1.3"/>
                <path d="M51 118 Q60 123 69 118 L67 128 L53 128 Z" fill="#fff" stroke="#000" stroke-width="1.3"/>
                <rect x="55" y="123" width="10" height="3" rx="1" fill="#9ca3af" stroke="#000" stroke-width="0.9"/>
            `;
        }
        if (tip === 'kamyonet') {
            return `
                <!-- Tekerlek çıkıntıları -->
                <rect x="23" y="34" width="5" height="16" rx="1.5" fill="#111"/>
                <rect x="92" y="34" width="5" height="16" rx="1.5" fill="#111"/>
                <rect x="22" y="106" width="6" height="24" rx="1.5" fill="#111"/>
                <rect x="92" y="106" width="6" height="24" rx="1.5" fill="#111"/>
                <!-- Büyük yan aynalar -->
                <polyline points="29,34 21,32 21,42 29,40" fill="none" stroke="#000" stroke-width="1.4"/>
                <rect x="19" y="31" width="3.5" height="11" rx="1" fill="#fff" stroke="#000" stroke-width="1.2"/>
                <polyline points="91,34 99,32 99,42 91,40" fill="none" stroke="#000" stroke-width="1.4"/>
                <rect x="97.5" y="31" width="3.5" height="11" rx="1" fill="#fff" stroke="#000" stroke-width="1.2"/>
                <!-- Ön tampon & farlar -->
                <path d="M31 18 Q60 15 89 18 L92 54 L28 54 Z" fill="#fff" stroke="#000" stroke-width="1.9"/>
                <rect x="33" y="17.5" width="11" height="3.5" rx="1" fill="#e5e7eb" stroke="#000" stroke-width="1"/>
                <rect x="76" y="17.5" width="11" height="3.5" rx="1" fill="#e5e7eb" stroke="#000" stroke-width="1"/>
                <!-- Geniş kabin ön camı & tavan -->
                <path d="M33 27 Q60 22 87 27 L85 39 L35 39 Z" fill="#e5e7eb" stroke="#000" stroke-width="1.3"/>
                <rect x="36" y="40" width="48" height="11" rx="2" fill="#fff" stroke="#000" stroke-width="1"/>
                <!-- Kabin-kasa arası şasi boşluğu -->
                <rect x="44" y="54" width="32" height="4.5" fill="#374151" stroke="#000" stroke-width="1"/>
                <!-- Uzun yük kasası & boyuna nervür çizgileri -->
                <rect x="26" y="58.5" width="68" height="84" rx="2" fill="#fff" stroke="#000" stroke-width="2"/>
                <rect x="30" y="62.5" width="60" height="76" fill="#f9fafb" stroke="#000" stroke-width="1.2"/>
                <line x1="42" y1="62.5" x2="42" y2="138.5" stroke="#9ca3af" stroke-width="1"/>
                <line x1="54" y1="62.5" x2="54" y2="138.5" stroke="#9ca3af" stroke-width="1"/>
                <line x1="66" y1="62.5" x2="66" y2="138.5" stroke="#9ca3af" stroke-width="1"/>
                <line x1="78" y1="62.5" x2="78" y2="138.5" stroke="#9ca3af" stroke-width="1"/>
                <!-- Arka kapak menteşe çizgileri -->
                <rect x="36" y="140.5" width="8" height="3" fill="#000"/>
                <rect x="76" y="140.5" width="8" height="3" fill="#000"/>
            `;
        }
        if (tip === 'traktor') {
            return `
                <!-- Ön aks & küçük ince ön tekerlekler -->
                <line x1="27" y1="37" x2="93" y2="37" stroke="#000" stroke-width="2.4"/>
                <rect x="24" y="25" width="11" height="24" rx="3" fill="#111" stroke="#000" stroke-width="1.3"/>
                <line x1="25" y1="30" x2="34" y2="30" stroke="#fff" stroke-width="0.9"/>
                <line x1="25" y1="37" x2="34" y2="37" stroke="#fff" stroke-width="0.9"/>
                <line x1="25" y1="44" x2="34" y2="44" stroke="#fff" stroke-width="0.9"/>
                <rect x="85" y="25" width="11" height="24" rx="3" fill="#111" stroke="#000" stroke-width="1.3"/>
                <line x1="86" y1="30" x2="95" y2="30" stroke="#fff" stroke-width="0.9"/>
                <line x1="86" y1="37" x2="95" y2="37" stroke="#fff" stroke-width="0.9"/>
                <line x1="86" y1="44" x2="95" y2="44" stroke="#fff" stroke-width="0.9"/>
                <!-- Ön ağırlık / tampon & dar motor kaputu -->
                <rect x="46" y="17" width="28" height="6" rx="1.5" fill="#d1d5db" stroke="#000" stroke-width="1.4"/>
                <path d="M47 23 L73 23 L75 74 L45 74 Z" fill="#fff" stroke="#000" stroke-width="1.9"/>
                <!-- Kaput hava ızgarası & dikey egzoz -->
                <line x1="51" y1="27" x2="69" y2="27" stroke="#000" stroke-width="1.2"/>
                <line x1="51" y1="31" x2="69" y2="31" stroke="#000" stroke-width="1.2"/>
                <line x1="60" y1="35" x2="60" y2="69" stroke="#9ca3af" stroke-width="1.1"/>
                <circle cx="44" cy="52" r="3.5" fill="#111" stroke="#000" stroke-width="1"/>
                <!-- Büyük kalın dişli arka tekerlekler -->
                <rect x="16" y="88" width="21" height="48" rx="4" fill="#111" stroke="#000" stroke-width="1.5"/>
                <path d="M17 96 L36 93 M17 104 L36 101 M17 112 L36 109 M17 120 L36 117 M17 128 L36 125" stroke="#fff" stroke-width="1.3"/>
                <rect x="83" y="88" width="21" height="48" rx="4" fill="#111" stroke="#000" stroke-width="1.5"/>
                <path d="M84 93 L103 96 M84 101 L103 104 M84 109 L103 112 M84 117 L103 120 M84 125 L103 128" stroke="#fff" stroke-width="1.3"/>
                <!-- Arka çamurluklar & kabin çatısı -->
                <rect x="33" y="84" width="9" height="46" rx="2" fill="#e5e7eb" stroke="#000" stroke-width="1.3"/>
                <rect x="78" y="84" width="9" height="46" rx="2" fill="#e5e7eb" stroke="#000" stroke-width="1.3"/>
                <rect x="40" y="74" width="40" height="52" rx="5" fill="#fff" stroke="#000" stroke-width="2"/>
                <rect x="44" y="78" width="32" height="12" rx="2" fill="#e5e7eb" stroke="#000" stroke-width="1.2"/>
                <rect x="44" y="92" width="32" height="30" rx="3" fill="#f9fafb" stroke="#000" stroke-width="1.1"/>
                <!-- Arka çeki demiri & hidrolik kollar -->
                <line x1="48" y1="126" x2="46" y2="143" stroke="#000" stroke-width="2.2"/>
                <line x1="72" y1="126" x2="74" y2="143" stroke="#000" stroke-width="2.2"/>
                <rect x="56" y="126" width="8" height="16" rx="1.5" fill="#d1d5db" stroke="#000" stroke-width="1.2"/>
            `;
        }
        // otomobil
        return `
            <rect x="28" y="18" width="64" height="124" rx="14" fill="#fff" stroke="#000" stroke-width="2"/>
            <rect x="33" y="18" width="12" height="4" rx="1.5" fill="#e5e7eb" stroke="#000" stroke-width="1"/>
            <rect x="75" y="18" width="12" height="4" rx="1.5" fill="#e5e7eb" stroke="#000" stroke-width="1"/>
            <path d="M35 28 L40 40 M85 28 L80 40" stroke="#9ca3af" stroke-width="1.1"/>
            <path d="M35 42 Q60 35 85 42 L82 62 L38 62 Z" fill="#e5e7eb" stroke="#000" stroke-width="1.2"/>
            <rect x="38" y="64" width="44" height="40" rx="4" fill="#fff" stroke="#000" stroke-width="1.1"/>
            <path d="M38 106 L82 106 L84 124 Q60 128 36 124 Z" fill="#e5e7eb" stroke="#000" stroke-width="1.2"/>
            <rect x="33" y="137" width="11" height="3.5" rx="1" fill="#d1d5db" stroke="#000" stroke-width="1"/>
            <rect x="76" y="137" width="11" height="3.5" rx="1" fill="#d1d5db" stroke="#000" stroke-width="1"/>
            <line x1="28" y1="46" x2="21" y2="49" stroke="#000" stroke-width="2"/>
            <line x1="92" y1="46" x2="99" y2="49" stroke="#000" stroke-width="2"/>
        `;
    }

    function renderDarbeSvg(tarafKey, interactive, srcState) {
        const s = srcState || state;
        const arac = s[tarafKey];
        const seciliSet = new Set(arac.darbeler || []);
        const noktalar = DARBE_NOKTALARI.map((n) => {
            const aktif = seciliSet.has(n.id);
            const arrow = aktif ? `
                <line x1="${n.ax}" y1="${n.ay}" x2="${n.tx}" y2="${n.ty}" stroke="#000" stroke-width="2.6" marker-end="url(#kaza-arrow-${tarafKey})"/>
            ` : '';
            const hit = interactive ? `
                <circle class="kaza-darbe-hit ${aktif ? 'is-active' : ''}" data-taraf="${tarafKey}" data-darbe="${n.id}"
                    cx="${n.cx}" cy="${n.cy}" r="11" role="button" tabindex="0" aria-label="${tarafKey} aracı ${n.label} darbe noktası ${aktif ? '(seçili)' : ''}"
                    aria-pressed="${aktif ? 'true' : 'false'}">
                    <title>${n.label}</title>
                </circle>
            ` : (aktif ? `<circle cx="${n.cx}" cy="${n.cy}" r="4.5" fill="#000"/>` : '');
            return arrow + hit;
        }).join('');

        return `
            <svg viewBox="0 0 120 160" class="kaza-darbe-svg" aria-label="${tarafKey} aracı ilk darbe şeması">
                <defs>
                    <marker id="kaza-arrow-${tarafKey}" markerWidth="6" markerHeight="6" refX="4.5" refY="3" orient="auto">
                        <path d="M0,0 L6,3 L0,6 Z" fill="#000"/>
                    </marker>
                </defs>
                ${aracSiluetPath(arac.aracTipi)}
                <circle cx="60" cy="84" r="9.5" fill="#fff" stroke="#000" stroke-width="1.2"/>
                <text x="60" y="88.5" text-anchor="middle" font-size="12.5" font-weight="800" fill="#000">${tarafKey}</text>
                ${noktalar}
            </svg>
        `;
    }

    function yolArkaPlanSvg(sablon) {
        const w = 400;
        const h = 240;
        switch (sablon) {
            case 'duz-cift':
                return `
                    <rect x="0" y="75" width="${w}" height="90" fill="#f8fafc"/>
                    <line x1="0" y1="75" x2="${w}" y2="75" stroke="#000" stroke-width="2"/>
                    <line x1="0" y1="165" x2="${w}" y2="165" stroke="#000" stroke-width="2"/>
                    <line x1="0" y1="120" x2="${w}" y2="120" stroke="#000" stroke-width="1.4" stroke-dasharray="10 8"/>
                `;
            case 'duz-tek':
                return `
                    <rect x="0" y="80" width="${w}" height="80" fill="#f8fafc"/>
                    <line x1="0" y1="80" x2="${w}" y2="80" stroke="#000" stroke-width="2"/>
                    <line x1="0" y1="160" x2="${w}" y2="160" stroke="#000" stroke-width="2"/>
                    <line x1="0" y1="120" x2="${w}" y2="120" stroke="#000" stroke-width="1" stroke-dasharray="6 10"/>
                    <path d="M40 100 L70 100 M64 95 L70 100 L64 105" stroke="#64748b" stroke-width="1.5" fill="none"/>
                    <path d="M320 140 L350 140 M344 135 L350 140 L344 145" stroke="#64748b" stroke-width="1.5" fill="none"/>
                `;
            case 't-kavsak':
                return `
                    <path d="M0 80 L400 80 L400 160 L245 160 L245 240 L155 240 L155 160 L0 160 Z" fill="#f8fafc"/>
                    <line x1="0" y1="80" x2="${w}" y2="80" stroke="#000" stroke-width="2"/>
                    <line x1="0" y1="160" x2="155" y2="160" stroke="#000" stroke-width="2"/>
                    <line x1="245" y1="160" x2="${w}" y2="160" stroke="#000" stroke-width="2"/>
                    <line x1="155" y1="160" x2="155" y2="${h}" stroke="#000" stroke-width="2"/>
                    <line x1="245" y1="160" x2="245" y2="${h}" stroke="#000" stroke-width="2"/>
                    <line x1="0" y1="120" x2="150" y2="120" stroke="#000" stroke-width="1.2" stroke-dasharray="8 7"/>
                    <line x1="250" y1="120" x2="${w}" y2="120" stroke="#000" stroke-width="1.2" stroke-dasharray="8 7"/>
                    <line x1="200" y1="165" x2="200" y2="${h}" stroke="#000" stroke-width="1.2" stroke-dasharray="8 7"/>
                `;
            case 'dort-yol':
                return `
                    <path d="M155 0 L245 0 L245 80 L400 80 L400 160 L245 160 L245 240 L155 240 L155 160 L0 160 L0 80 L155 80 Z" fill="#f8fafc"/>
                    <polyline points="0,80 155,80 155,0" fill="none" stroke="#000" stroke-width="2"/>
                    <polyline points="245,0 245,80 400,80" fill="none" stroke="#000" stroke-width="2"/>
                    <polyline points="0,160 155,160 155,240" fill="none" stroke="#000" stroke-width="2"/>
                    <polyline points="245,240 245,160 400,160" fill="none" stroke="#000" stroke-width="2"/>
                    <line x1="0" y1="120" x2="148" y2="120" stroke="#000" stroke-width="1.2" stroke-dasharray="8 7"/>
                    <line x1="252" y1="120" x2="${w}" y2="120" stroke="#000" stroke-width="1.2" stroke-dasharray="8 7"/>
                    <line x1="200" y1="0" x2="200" y2="75" stroke="#000" stroke-width="1.2" stroke-dasharray="8 7"/>
                    <line x1="200" y1="165" x2="200" y2="${h}" stroke="#000" stroke-width="1.2" stroke-dasharray="8 7"/>
                `;
            case 'donel':
                return `
                    <path d="M160 0 L240 0 L240 85 L400 85 L400 155 L240 155 L240 240 L160 240 L160 155 L0 155 L0 85 L160 85 Z" fill="#f8fafc"/>
                    <circle cx="200" cy="120" r="64" fill="#f8fafc" stroke="#000" stroke-width="2"/>
                    <line x1="0" y1="85" x2="145" y2="85" stroke="#000" stroke-width="2"/>
                    <line x1="0" y1="155" x2="145" y2="155" stroke="#000" stroke-width="2"/>
                    <line x1="255" y1="85" x2="${w}" y2="85" stroke="#000" stroke-width="2"/>
                    <line x1="255" y1="155" x2="${w}" y2="155" stroke="#000" stroke-width="2"/>
                    <line x1="160" y1="0" x2="160" y2="68" stroke="#000" stroke-width="2"/>
                    <line x1="240" y1="0" x2="240" y2="68" stroke="#000" stroke-width="2"/>
                    <line x1="160" y1="172" x2="160" y2="${h}" stroke="#000" stroke-width="2"/>
                    <line x1="240" y1="172" x2="240" y2="${h}" stroke="#000" stroke-width="2"/>
                    <circle cx="200" cy="120" r="24" fill="#fff" stroke="#000" stroke-width="2"/>
                `;
            case 'park':
                return `
                    <rect x="0" y="95" width="${w}" height="105" fill="#f8fafc"/>
                    <line x1="0" y1="95" x2="${w}" y2="95" stroke="#000" stroke-width="2"/>
                    <line x1="0" y1="200" x2="${w}" y2="200" stroke="#000" stroke-width="2"/>
                    <line x1="0" y1="145" x2="${w}" y2="145" stroke="#000" stroke-width="1.2" stroke-dasharray="9 7"/>
                    <line x1="80" y1="45" x2="80" y2="95" stroke="#000" stroke-width="1.5"/>
                    <line x1="145" y1="45" x2="145" y2="95" stroke="#000" stroke-width="1.5"/>
                    <line x1="210" y1="45" x2="210" y2="95" stroke="#000" stroke-width="1.5"/>
                    <line x1="275" y1="45" x2="275" y2="95" stroke="#000" stroke-width="1.5"/>
                    <line x1="80" y1="45" x2="275" y2="45" stroke="#000" stroke-width="1.5"/>
                `;
            default:
                return '';
        }
    }

    function krokiAracGrup(key, obj, interactive) {
        const isSelected = interactive && krokiSecili === key;
        const tip = (state[key] && state[key].aracTipi) || 'otomobil';
        let bodyHtml = '';
        if (tip === 'motosiklet') {
            bodyHtml = `
                ${isSelected ? `<rect class="kaza-secim-cerceve" x="-30" y="-19" width="60" height="38" rx="6" fill="none" stroke="#2563eb" stroke-width="1.5" stroke-dasharray="3 2"/>` : ''}
                <!-- Arka & ön lastik -->
                <rect x="-25" y="-4" width="12" height="8" rx="3" fill="#111" stroke="#000" stroke-width="1"/>
                <rect x="13" y="-3.5" width="11" height="7" rx="3" fill="#111" stroke="#000" stroke-width="1"/>
                <!-- Geniş gidon & elcikler + aynalar -->
                <path d="M9 -14 Q14 -6 12 0 Q14 6 9 14" fill="none" stroke="#000" stroke-width="2.2" stroke-linecap="round"/>
                <rect x="7" y="-16" width="4" height="4" rx="1" fill="#000"/>
                <rect x="7" y="12" width="4" height="4" rx="1" fill="#000"/>
                <!-- Sağ egzoz -->
                <rect x="-22" y="5" width="15" height="3.2" rx="1.2" fill="#d1d5db" stroke="#000" stroke-width="0.9"/>
                <!-- Damla depo + sele gövdesi -->
                <path d="M-16 -5 L11 -5 Q16 0 11 5 L-16 5 Q-20 0 -16 -5 Z" fill="#fff" stroke="#000" stroke-width="1.6"/>
                <ellipse cx="15" cy="0" rx="2.5" ry="3.2" fill="#e5e7eb" stroke="#000" stroke-width="1"/>
                <line x1="24" y1="0" x2="43" y2="0" stroke="#000" stroke-width="1.8" marker-end="url(#kroki-yon-ok)"/>
                <circle cx="-3" cy="0" r="6.5" fill="#fff" stroke="#000" stroke-width="1"/>
                <text x="-3" y="3.5" text-anchor="middle" font-size="9.5" font-weight="800" fill="#000">${key}</text>
            `;
        } else if (tip === 'kamyonet') {
            bodyHtml = `
                ${isSelected ? `<rect class="kaza-secim-cerceve" x="-37" y="-21" width="74" height="42" rx="6" fill="none" stroke="#2563eb" stroke-width="1.5" stroke-dasharray="3 2"/>` : ''}
                <!-- Tekerlekler & yan aynalar -->
                <rect x="-26" y="-16" width="11" height="3" fill="#111"/>
                <rect x="-26" y="13" width="11" height="3" fill="#111"/>
                <rect x="13" y="-16" width="9" height="3" fill="#111"/>
                <rect x="13" y="13" width="9" height="3" fill="#111"/>
                <rect x="18" y="-17.5" width="5" height="2.5" rx="0.8" fill="#fff" stroke="#000" stroke-width="1"/>
                <rect x="18" y="15" width="5" height="2.5" rx="0.8" fill="#fff" stroke="#000" stroke-width="1"/>
                <!-- Uzun kasa + şasi boşluğu + sürücü kabini -->
                <rect x="-32" y="-13.5" width="40" height="27" rx="2" fill="#fff" stroke="#000" stroke-width="1.8"/>
                <line x1="-29" y1="-7" x2="5" y2="-7" stroke="#9ca3af" stroke-width="0.9"/>
                <line x1="-29" y1="0" x2="5" y2="0" stroke="#9ca3af" stroke-width="0.9"/>
                <line x1="-29" y1="7" x2="5" y2="7" stroke="#9ca3af" stroke-width="0.9"/>
                <rect x="8" y="-7" width="3" height="14" fill="#374151" stroke="#000" stroke-width="0.8"/>
                <path d="M11 -13 L29 -12 Q32 0 29 12 L11 13 Z" fill="#fff" stroke="#000" stroke-width="1.8"/>
                <path d="M21 -10.5 Q27 -6 27 0 Q27 6 21 10.5 L18 10.5 L18 -10.5 Z" fill="#e5e7eb" stroke="#000" stroke-width="1"/>
                <line x1="31" y1="0" x2="50" y2="0" stroke="#000" stroke-width="1.8" marker-end="url(#kroki-yon-ok)"/>
                <circle cx="-12" cy="0" r="8" fill="#fff" stroke="#000" stroke-width="1.1"/>
                <text x="-12" y="4" text-anchor="middle" font-size="11.5" font-weight="800" fill="#000">${key}</text>
            `;
        } else if (tip === 'traktor') {
            bodyHtml = `
                ${isSelected ? `<rect class="kaza-secim-cerceve" x="-34" y="-23" width="68" height="46" rx="6" fill="none" stroke="#2563eb" stroke-width="1.5" stroke-dasharray="3 2"/>` : ''}
                <!-- Büyük kalın dişli arka tekerlekler -->
                <rect x="-26" y="-20" width="22" height="9" rx="2.5" fill="#111" stroke="#000" stroke-width="1.2"/>
                <line x1="-22" y1="-20" x2="-20" y2="-11" stroke="#fff" stroke-width="1.1"/>
                <line x1="-15" y1="-20" x2="-13" y2="-11" stroke="#fff" stroke-width="1.1"/>
                <line x1="-8" y1="-20" x2="-6" y2="-11" stroke="#fff" stroke-width="1.1"/>
                <rect x="-26" y="11" width="22" height="9" rx="2.5" fill="#111" stroke="#000" stroke-width="1.2"/>
                <line x1="-22" y1="11" x2="-20" y2="20" stroke="#fff" stroke-width="1.1"/>
                <line x1="-15" y1="11" x2="-13" y2="20" stroke="#fff" stroke-width="1.1"/>
                <line x1="-8" y1="11" x2="-6" y2="20" stroke="#fff" stroke-width="1.1"/>
                <!-- Küçük ön tekerlekler & ön aks -->
                <line x1="17" y1="-16" x2="17" y2="16" stroke="#000" stroke-width="1.8"/>
                <rect x="11" y="-17" width="12" height="5.5" rx="1.8" fill="#111" stroke="#000" stroke-width="1"/>
                <rect x="11" y="11.5" width="12" height="5.5" rx="1.8" fill="#111" stroke="#000" stroke-width="1"/>
                <!-- Arka çeki kolları -->
                <line x1="-23" y1="-6" x2="-31" y2="-7" stroke="#000" stroke-width="1.8"/>
                <line x1="-23" y1="6" x2="-31" y2="7" stroke="#000" stroke-width="1.8"/>
                <!-- Kabin & dar motor kaputu -->
                <rect x="-23" y="-12" width="22" height="24" rx="3" fill="#fff" stroke="#000" stroke-width="1.8"/>
                <rect x="-1" y="-7.5" width="27" height="15" rx="2" fill="#fff" stroke="#000" stroke-width="1.7"/>
                <circle cx="9" cy="-9" r="2.2" fill="#111"/>
                <rect x="25" y="-5.5" width="3" height="11" rx="1" fill="#d1d5db" stroke="#000" stroke-width="1"/>
                <line x1="28" y1="0" x2="47" y2="0" stroke="#000" stroke-width="1.8" marker-end="url(#kroki-yon-ok)"/>
                <circle cx="-12" cy="0" r="7.5" fill="#fff" stroke="#000" stroke-width="1"/>
                <text x="-12" y="3.8" text-anchor="middle" font-size="11" font-weight="800" fill="#000">${key}</text>
            `;
        } else {
            bodyHtml = `
                ${isSelected ? `<rect class="kaza-secim-cerceve" x="-32" y="-19" width="64" height="38" rx="6" fill="none" stroke="#2563eb" stroke-width="1.5" stroke-dasharray="3 2"/>` : ''}
                <line x1="12" y1="-13" x2="10" y2="-16.5" stroke="#000" stroke-width="1.5"/>
                <line x1="12" y1="13" x2="10" y2="16.5" stroke="#000" stroke-width="1.5"/>
                <rect x="-26" y="-13" width="52" height="26" rx="6" fill="#fff" stroke="#000" stroke-width="1.8"/>
                <path d="M5 -10.5 Q14 -7 14 0 Q14 7 5 10.5 Z" fill="#e5e7eb" stroke="#000" stroke-width="1"/>
                <rect x="-16" y="-9.5" width="18" height="19" rx="2" fill="#fff" stroke="#000" stroke-width="0.9"/>
                <path d="M-23 -10 L-18 -9 L-18 9 L-23 10 Z" fill="#e5e7eb" stroke="#000" stroke-width="0.9"/>
                <line x1="26" y1="0" x2="46" y2="0" stroke="#000" stroke-width="1.8" marker-end="url(#kroki-yon-ok)"/>
                <text x="-7" y="4.2" text-anchor="middle" font-size="12" font-weight="800" fill="#000">${key}</text>
            `;
        }
        return `
            <g transform="translate(${obj.x}, ${obj.y}) rotate(${obj.angle})"
               class="${interactive ? 'kaza-kroki-drag' : ''}"
               data-kroki-item="arac${key}"
               data-arac-tip="${esc(tip)}"
               style="${interactive ? 'cursor: grab;' : ''}">
                ${interactive ? '<rect x="-36" y="-23" width="72" height="46" fill="transparent"/>' : ''}
                ${bodyHtml}
            </g>
        `;
    }

    function renderKrokiSvg(interactive) {
        const k = state.kroki;
        const cizgilerHtml = (k.cizgiler || []).map((pts) => {
            if (!Array.isArray(pts) || pts.length < 2) return '';
            const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
            return `<path d="${d}" fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
        }).join('');

        const cadde1 = (k.cadde1 || state.caddeSokak || '').trim();
        const cadde2 = (k.cadde2 || '').trim();

        const carpismaHtml = k.carpisma.goster ? `
            <g transform="translate(${k.carpisma.x}, ${k.carpisma.y})"
               class="${interactive ? 'kaza-kroki-drag' : ''}" data-kroki-item="carpisma"
               style="${interactive ? 'cursor: grab;' : ''}">
                ${interactive ? '<circle cx="0" cy="0" r="20" fill="transparent"/>' : ''}
                <circle cx="0" cy="0" r="10" fill="#fff" fill-opacity="0.85" stroke="#000" stroke-width="1.2"/>
                <path d="M-5,-5 L5,5 M5,-5 L-5,5" stroke="#000" stroke-width="2.2" stroke-linecap="round"/>
            </g>
        ` : '';

        const isikHtml = k.isik.goster ? `
            <g transform="translate(${k.isik.x}, ${k.isik.y})"
               class="${interactive ? 'kaza-kroki-drag' : ''}" data-kroki-item="isik"
               style="${interactive ? 'cursor: grab;' : ''}">
                ${interactive ? '<circle cx="0" cy="0" r="20" fill="transparent"/>' : ''}
                <rect x="-7" y="-15" width="14" height="30" rx="3" fill="#fff" stroke="#000" stroke-width="1.5"/>
                <circle cx="0" cy="-8" r="3" fill="#000"/>
                <circle cx="0" cy="0" r="3" fill="#9ca3af" stroke="#000" stroke-width="0.8"/>
                <circle cx="0" cy="8" r="3" fill="#fff" stroke="#000" stroke-width="0.8"/>
            </g>
        ` : '';

        const durHtml = k.durLevha.goster ? `
            <g transform="translate(${k.durLevha.x}, ${k.durLevha.y})"
               class="${interactive ? 'kaza-kroki-drag' : ''}" data-kroki-item="durLevha"
               style="${interactive ? 'cursor: grab;' : ''}">
                ${interactive ? '<circle cx="0" cy="0" r="20" fill="transparent"/>' : ''}
                <polygon points="-8,-13 8,-13 13,-8 13,8 8,13 -8,13 -13,8 -13,-8" fill="#fff" stroke="#000" stroke-width="1.6"/>
                <text x="0" y="3.5" text-anchor="middle" font-size="8" font-weight="800" fill="#000">DUR</text>
            </g>
        ` : '';

        return `
            <svg viewBox="0 0 400 240" class="kaza-kroki-svg ${interactive ? 'is-interactive' : ''}" id="${interactive ? 'kaza-kroki-editor-svg' : ''}" aria-label="Çarpışma yeri ve anı krokisi">
                <defs>
                    <marker id="kroki-yon-ok" markerWidth="6" markerHeight="6" refX="4.5" refY="3" orient="auto">
                        <path d="M0,0 L6,3 L0,6 Z" fill="#000"/>
                    </marker>
                </defs>
                <rect x="0" y="0" width="400" height="240" fill="#fff"/>
                ${yolArkaPlanSvg(k.sablon)}
                ${cadde1 ? `<text x="12" y="20" font-size="10.5" font-weight="700" fill="#000">${esc(cadde1)}</text>` : ''}
                ${cadde2 ? `<text x="388" y="228" text-anchor="end" font-size="10.5" font-weight="700" fill="#000">${esc(cadde2)}</text>` : ''}
                ${cizgilerHtml}
                ${isikHtml}
                ${durHtml}
                ${krokiAracGrup('A', k.aracA, interactive)}
                ${krokiAracGrup('B', k.aracB, interactive)}
                ${carpismaHtml}
            </svg>
        `;
    }

    // -------------------------------------------------------------------------
    // Form HTML Oluşturma (SBM 12 bölüm — mobil öncelikli & kompakt)
    // -------------------------------------------------------------------------
    function ilOptionsHtml() {
        return Object.keys(ILLER_ILCELER).sort((a, b) => a.localeCompare(b, 'tr'))
            .map((il) => `<option value="${esc(il)}"></option>`).join('');
    }

    function ilceOptionsHtml(ilAdi) {
        const list = ILLER_ILCELER[ilAdi] || [];
        return list.map((ilce) => `<option value="${esc(ilce)}"></option>`).join('');
    }

    function sigortaOptionsHtml() {
        return SIGORTA_SIRKETLERI.map((s) => `<option value="${esc(s)}"></option>`).join('');
    }

    function aracPanelHtml(key) {
        const d = state[key];
        const aktif = state.aktifTaraf === key;
        const tcUyari = d.surucuTc && /^\d+$/.test(d.surucuTc) && !tcknGecerliMi(d.surucuTc)
            ? '<div class="kaza-field-warn">TCKN 11 hane ve doğrulama hanesi geçerli olmalıdır.</div>' : '';
        const plakaUyari = !d.yabanciPlaka && d.plaka && !plakaGecerliMi(d.plaka)
            ? '<div class="kaza-field-warn">Örnek TR plaka: 34 ABC 123</div>' : '';
        const sasiUyari = d.sasiNo && !sasiGecerliMi(d.sasiNo)
            ? `<div class="kaza-field-warn">Şasi No (VIN) 17 karakter olmalı (${d.sasiNo.trim().length}/17; I, O, Q içermez).</div>` : '';
        const vadeMsg = policeVadeUyari(state.kazaTarihi, d.policeBaslangic, d.policeBitis);

        return `
        <div class="kaza-taraf-panel ${aktif ? 'is-active' : ''}" id="kaza-taraf-panel-${key}" data-taraf="${key}">
            <div class="kaza-subhead"><i class="fa-solid fa-id-card"></i> 4. Sürücü Bilgileri (Araç ${key})</div>
            <div class="form-grid">
                <div class="form-group">
                    <label for="kaza-${key}-surucuAd">Adı Soyadı</label>
                    <input type="text" id="kaza-${key}-surucuAd" data-bind="${key}.surucuAd" value="${esc(d.surucuAd)}" placeholder="Ad Soyad">
                </div>
                <div class="form-group">
                    <label for="kaza-${key}-surucuTc">T.C. Kimlik / Pasaport No</label>
                    <input type="text" id="kaza-${key}-surucuTc" data-bind="${key}.surucuTc" value="${esc(d.surucuTc)}" maxlength="20" inputmode="numeric" placeholder="11 haneli TCKN">
                    <div id="kaza-${key}-tc-warn">${tcUyari}</div>
                </div>
                <div class="form-group">
                    <label for="kaza-${key}-ehliyetNo">Sürücü Belge (Ehliyet) No</label>
                    <input type="text" id="kaza-${key}-ehliyetNo" data-bind="${key}.ehliyetNo" value="${esc(d.ehliyetNo)}" placeholder="Belge seri / no">
                </div>
                <div class="form-group">
                    <label for="kaza-${key}-ehliyetSinif">Ehliyet Sınıfı</label>
                    <select id="kaza-${key}-ehliyetSinif" data-bind="${key}.ehliyetSinif">
                        ${EHLIYET_SINIFLARI.map((s) => `<option value="${s}" ${d.ehliyetSinif === s ? 'selected' : ''}>${s}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label for="kaza-${key}-ehliyetYer">Alındığı Yer (İl / İlçe)</label>
                    <input type="text" id="kaza-${key}-ehliyetYer" data-bind="${key}.ehliyetYer" value="${esc(d.ehliyetYer)}" placeholder="Örn: Ankara / Çankaya">
                </div>
                <div class="form-group">
                    <label for="kaza-${key}-surucuTel">Cep Telefonu</label>
                    <input type="tel" id="kaza-${key}-surucuTel" data-bind="${key}.surucuTel" value="${esc(d.surucuTel)}" placeholder="05XX XXX XX XX">
                </div>
                <div class="form-group">
                    <label for="kaza-${key}-surucuEposta">E-posta</label>
                    <input type="email" id="kaza-${key}-surucuEposta" data-bind="${key}.surucuEposta" value="${esc(d.surucuEposta)}" placeholder="ornek@eposta.com">
                </div>
                <div class="form-group full">
                    <label for="kaza-${key}-surucuAdres">İkametgah Adresi</label>
                    <input type="text" id="kaza-${key}-surucuAdres" data-bind="${key}.surucuAdres" value="${esc(d.surucuAdres)}" placeholder="Açık adres">
                </div>
            </div>

            <div class="kaza-subhead"><i class="fa-solid fa-car"></i> 5. Araç Bilgileri (Araç ${key})</div>
            <div class="form-grid">
                <div class="form-group">
                    <label for="kaza-${key}-plaka">Plaka</label>
                    <input type="text" id="kaza-${key}-plaka" data-bind="${key}.plaka" value="${esc(d.plaka)}" placeholder="34 ABC 123" style="text-transform: uppercase;">
                    <div id="kaza-${key}-plaka-warn">${plakaUyari}</div>
                </div>
                <div class="form-group">
                    <label for="kaza-${key}-markaModel">Marka ve Model</label>
                    <input type="text" id="kaza-${key}-markaModel" data-bind="${key}.markaModel" value="${esc(d.markaModel)}" placeholder="Örn: Renault Megane 2022">
                </div>
                <div class="form-group">
                    <label for="kaza-${key}-sasiNo">Şasi No (17 Hane VIN)</label>
                    <input type="text" id="kaza-${key}-sasiNo" data-bind="${key}.sasiNo" value="${esc(d.sasiNo)}" maxlength="17" placeholder="17 haneli şasi no" style="text-transform: uppercase;">
                    <div id="kaza-${key}-sasi-warn">${sasiUyari}</div>
                </div>
                <div class="form-group">
                    <label for="kaza-${key}-kullanim">Kullanım Şekli</label>
                    <select id="kaza-${key}-kullanim" data-bind="${key}.kullanim">
                        ${KULLANIM_SEKILLERI.map((u) => `<option value="${esc(u)}" ${d.kullanim === u ? 'selected' : ''}>${esc(u)}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group full">
                    <label class="checkbox-card">
                        <input type="checkbox" id="kaza-${key}-yabanciPlaka" data-bind="${key}.yabanciPlaka" ${d.yabanciPlaka ? 'checked' : ''}>
                        <span>Yabancı plakalı araç (Yeşil Kart / Green Card bölümünü aç)</span>
                    </label>
                </div>
            </div>

            <div class="kaza-subhead" style="justify-content: space-between;">
                <span><i class="fa-solid fa-shield-halved"></i> 6. Trafik Sigortası Poliçe Bilgileri (Araç ${key})</span>
                <button type="button" class="btn btn-shadcn-outline kaza-mini-btn" data-action="sigortali-kopyala" data-taraf="${key}">
                    <i class="fa-solid fa-copy"></i> Sürücü ile aynı
                </button>
            </div>
            <div class="form-grid">
                <div class="form-group">
                    <label for="kaza-${key}-sigortaliAd">Sigortalının Adı Soyadı / Unvanı</label>
                    <input type="text" id="kaza-${key}-sigortaliAd" data-bind="${key}.sigortaliAd" value="${esc(d.sigortaliAd)}" placeholder="Ruhsat / Sigortalı Adı">
                </div>
                <div class="form-group">
                    <label for="kaza-${key}-sigortaliTcVkn">Sigortalı TCKN / Vergi No</label>
                    <input type="text" id="kaza-${key}-sigortaliTcVkn" data-bind="${key}.sigortaliTcVkn" value="${esc(d.sigortaliTcVkn)}" inputmode="numeric" placeholder="10 veya 11 hane">
                </div>
                <div class="form-group">
                    <label for="kaza-${key}-sigortaSirket">Sigorta Şirketi Unvanı</label>
                    <input type="text" id="kaza-${key}-sigortaSirket" data-bind="${key}.sigortaSirket" list="kaza-sigorta-datalist" value="${esc(d.sigortaSirket)}" placeholder="Şirket adı yazın veya seçin">
                </div>
                <div class="form-group">
                    <label for="kaza-${key}-acenteNo">Acente No</label>
                    <input type="text" id="kaza-${key}-acenteNo" data-bind="${key}.acenteNo" value="${esc(d.acenteNo)}" placeholder="Acente No">
                </div>
                <div class="form-group">
                    <label for="kaza-${key}-policeNo">Poliçe No</label>
                    <input type="text" id="kaza-${key}-policeNo" data-bind="${key}.policeNo" value="${esc(d.policeNo)}" placeholder="Poliçe Numarası">
                </div>
                <div class="form-group">
                    <label for="kaza-${key}-tramerNo">TRAMER Belge No</label>
                    <input type="text" id="kaza-${key}-tramerNo" data-bind="${key}.tramerNo" value="${esc(d.tramerNo)}" placeholder="TRAMER No (varsa)">
                </div>
                <div class="form-group">
                    <label for="kaza-${key}-policeBaslangic">Poliçe Başlangıç Tarihi</label>
                    <input type="date" id="kaza-${key}-policeBaslangic" data-bind="${key}.policeBaslangic" value="${esc(d.policeBaslangic)}">
                </div>
                <div class="form-group">
                    <label for="kaza-${key}-policeBitis">Poliçe Bitiş Tarihi</label>
                    <input type="date" id="kaza-${key}-policeBitis" data-bind="${key}.policeBitis" value="${esc(d.policeBitis)}">
                </div>
            </div>
            <div id="kaza-${key}-vade-warn">${vadeMsg ? `<div class="kaza-alert-warn"><i class="fa-solid fa-triangle-exclamation"></i> ${esc(vadeMsg)}</div>` : ''}</div>

            <div class="nested-group" id="kaza-${key}-yesilkart-box" style="display: ${d.yabanciPlaka || d.yesilKartVar ? 'block' : 'none'};">
                <div class="kaza-subhead" style="margin-top:0;"><i class="fa-solid fa-earth-europe"></i> 8. Yeşil Kart (Green Card) Bilgileri</div>
                <div class="form-grid">
                    <div class="form-group">
                        <label for="kaza-${key}-yesilKartNo">Yeşil Kart Belge No</label>
                        <input type="text" id="kaza-${key}-yesilKartNo" data-bind="${key}.yesilKartNo" value="${esc(d.yesilKartNo)}" placeholder="Belge No">
                    </div>
                    <div class="form-group">
                        <label for="kaza-${key}-yesilKartUlke">Ülke</label>
                        <input type="text" id="kaza-${key}-yesilKartUlke" data-bind="${key}.yesilKartUlke" value="${esc(d.yesilKartUlke)}" placeholder="Örn: DE / Almanya">
                    </div>
                    <div class="form-group">
                        <label for="kaza-${key}-yesilKartGecerlilik">Geçerlilik Tarihi</label>
                        <input type="text" id="kaza-${key}-yesilKartGecerlilik" data-bind="${key}.yesilKartGecerlilik" value="${esc(d.yesilKartGecerlilik)}" placeholder="GG.AA.YYYY">
                    </div>
                </div>
            </div>
        </div>
        `;
    }

    function taniklarHtml() {
        if (!state.taniklar.length) {
            return '<div class="kaza-muted-note">Görgü tanığı yoksa boş bırakılabilir; varsa eklemek süreci hızlandırır.</div>';
        }
        return state.taniklar.map((t, i) => `
            <div class="kaza-tanik-row" data-tanik-idx="${i}">
                <div class="form-grid">
                    <div class="form-group">
                        <label>Tanık ${i + 1} Adı Soyadı</label>
                        <input type="text" data-tanik-field="ad" data-tanik-idx="${i}" value="${esc(t.ad)}" placeholder="Ad Soyad">
                    </div>
                    <div class="form-group">
                        <label>Telefon</label>
                        <input type="tel" data-tanik-field="tel" data-tanik-idx="${i}" value="${esc(t.tel)}" placeholder="05XX XXX XX XX">
                    </div>
                    <div class="form-group">
                        <label>Adres</label>
                        <input type="text" data-tanik-field="adres" data-tanik-idx="${i}" value="${esc(t.adres)}" placeholder="Adres">
                    </div>
                </div>
                <button type="button" class="btn btn-shadcn-outline kaza-mini-btn kaza-tanik-sil" data-action="tanik-sil" data-tanik-idx="${i}" aria-label="Tanığı sil">
                    <i class="fa-solid fa-trash"></i> Kaldır
                </button>
            </div>
        `).join('');
    }

    function polisUyariHtml() {
        const aktif = POLIS_KONTROLLERI.filter((k) => state.polisKontrol[k.key]);
        if (!aktif.length) return '';
        return `
            <div class="kaza-alert-danger" role="alert">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <div>
                    <strong>DİKKAT — Bu durumda anlaşmalı Kaza Tespit Tutanağı DOLDURULAMAZ:</strong>
                    ${aktif.map((k) => esc(k.label)).join('; ')}.
                    Lütfen araçları hareket ettirmeden <strong>112 Acil / Trafik Polisi veya Jandarma</strong> çağırınız.
                </div>
            </div>
        `;
    }

    function renderForm(container) {
        container.innerHTML = `
            <datalist id="kaza-il-datalist">${ilOptionsHtml()}</datalist>
            <datalist id="kaza-ilce-datalist">${ilceOptionsHtml(state.il)}</datalist>
            <datalist id="kaza-sigorta-datalist">${sigortaOptionsHtml()}</datalist>

            <!-- Geçerlilik Kilidi -->
            <details class="form-section kaza-polis-details" ${Object.values(state.polisKontrol).some(Boolean) ? 'open' : ''}>
                <summary class="form-section-head" style="cursor: pointer; margin-bottom: 0;">
                    <i class="fa-solid fa-shield-halved"></i> Ön Kontrol: Polis Çağırma Zorunluluğu Var mı? (Kaza Tutanağı Şartları)
                </summary>
                <div class="kaza-polis-grid">
                    ${POLIS_KONTROLLERI.map((p) => `
                        <label class="checkbox-card kaza-compact-check">
                            <input type="checkbox" data-polis="${p.key}" ${state.polisKontrol[p.key] ? 'checked' : ''}>
                            <span>${esc(p.label)}</span>
                        </label>
                    `).join('')}
                </div>
            </details>
            <div id="kaza-polis-uyari">${polisUyariHtml()}</div>

            <!-- 1 & 2. Kaza Tarihi, Saati ve Yeri -->
            <div class="form-section">
                <div class="form-section-head" style="justify-content: space-between; flex-wrap: wrap;">
                    <span><i class="fa-solid fa-location-dot"></i> 1 & 2. Kaza Tarihi, Saati ve Yeri</span>
                    <div style="display:flex; gap:6px; flex-wrap:wrap;">
                        <button type="button" class="btn btn-shadcn-outline kaza-mini-btn" id="kaza-btn-simdi">
                            <i class="fa-solid fa-clock"></i> Şu An
                        </button>
                        <button type="button" class="btn btn-shadcn-outline kaza-mini-btn" id="kaza-btn-gps">
                            <i class="fa-solid fa-location-crosshairs"></i> GPS Koordinatı
                        </button>
                    </div>
                </div>
                <div class="form-grid">
                    <div class="form-group">
                        <label for="kaza-tarih">1. Kaza Tarihi</label>
                        <input type="date" id="kaza-tarih" data-root="kazaTarihi" value="${esc(state.kazaTarihi)}">
                    </div>
                    <div class="form-group">
                        <label for="kaza-saat">Kaza Saati</label>
                        <input type="time" id="kaza-saat" data-root="kazaSaati" value="${esc(state.kazaSaati)}">
                    </div>
                    <div class="form-group">
                        <label for="kaza-il">2. İl</label>
                        <input type="text" id="kaza-il" data-root="il" list="kaza-il-datalist" value="${esc(state.il)}" placeholder="Örn: İstanbul">
                    </div>
                    <div class="form-group">
                        <label for="kaza-ilce">İlçe</label>
                        <input type="text" id="kaza-ilce" data-root="ilce" list="kaza-ilce-datalist" value="${esc(state.ilce)}" placeholder="Örn: Kadıköy">
                    </div>
                    <div class="form-group">
                        <label for="kaza-mahalle">Semt / Mahalle</label>
                        <input type="text" id="kaza-mahalle" data-root="mahalle" value="${esc(state.mahalle)}" placeholder="Örn: Caferağa Mah.">
                    </div>
                    <div class="form-group">
                        <label for="kaza-cadde">Cadde / Sokak</label>
                        <input type="text" id="kaza-cadde" data-root="caddeSokak" value="${esc(state.caddeSokak)}" placeholder="Örn: Moda Cad.">
                    </div>
                    <div class="form-group full">
                        <label for="kaza-adres-detay">Kapı No / Kavşak / Mevki Tarifi</label>
                        <input type="text" id="kaza-adres-detay" data-root="adresDetay" value="${esc(state.adresDetay)}" placeholder="Örn: Havuzlu Kavşak çıkışı No: 14 önü">
                    </div>
                </div>
                <div id="kaza-gps-durum" class="kaza-muted-note" style="margin-top:8px; display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    ${gpsDurumHtml()}
                </div>
            </div>

            <!-- 3. Görgü Tanıkları -->
            <div class="form-section">
                <div class="form-section-head" style="justify-content: space-between;">
                    <span><i class="fa-solid fa-users"></i> 3. Görgü Tanıkları</span>
                    <button type="button" class="btn btn-shadcn-outline kaza-mini-btn" id="kaza-btn-tanik-ekle">
                        <i class="fa-solid fa-plus"></i> Tanık Ekle
                    </button>
                </div>
                <div id="kaza-taniklar-list">${taniklarHtml()}</div>
            </div>

            <!-- 4, 5, 6, 8. Taraflar (Araç A / Araç B geçişli) -->
            <div class="form-section">
                <div class="kaza-taraf-switcher" role="tablist" aria-label="Araç Taraf Seçimi">
                    <button type="button" class="kaza-taraf-btn ${state.aktifTaraf === 'A' ? 'is-active' : ''}" id="kaza-taraf-btn-A" data-taraf-sec="A" role="tab" aria-selected="${state.aktifTaraf === 'A'}">
                        <span class="kaza-taraf-badge">A</span> Araç A (Sürücü, Araç, Sigorta)
                    </button>
                    <button type="button" class="kaza-taraf-btn ${state.aktifTaraf === 'B' ? 'is-active' : ''}" id="kaza-taraf-btn-B" data-taraf-sec="B" role="tab" aria-selected="${state.aktifTaraf === 'B'}">
                        <span class="kaza-taraf-badge">B</span> Araç B (Sürücü, Araç, Sigorta)
                    </button>
                </div>
                ${aracPanelHtml('A')}
                ${aracPanelHtml('B')}
            </div>

            <!-- 7. İhlal Kutucukları (15 standart SBM maddesi) -->
            <div class="form-section">
                <div class="form-section-head"><i class="fa-solid fa-list-check"></i> 7. Uygun Kutulara (X) İşareti Koyunuz (Kaza İhlal Faktörleri)</div>
                <div class="kaza-ihlal-wrap">
                    <table class="kaza-ihlal-table">
                        <thead>
                            <tr>
                                <th class="col-ab">A</th>
                                <th>İhlal / Kural Dışı Durum</th>
                                <th class="col-ab">B</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${IHLAL_MADDELERI.map((m) => {
                                const row = state.ihlaller[String(m.id)] || {};
                                return `
                                    <tr>
                                        <td class="col-ab">
                                            <input type="checkbox" class="kaza-ihlal-chk" data-ihlal="${m.id}" data-taraf="A" ${row.A ? 'checked' : ''} aria-label="Araç A madde ${m.id}: ${esc(m.text)}">
                                        </td>
                                        <td><strong>${m.id}.</strong> ${esc(m.text)}</td>
                                        <td class="col-ab">
                                            <input type="checkbox" class="kaza-ihlal-chk" data-ihlal="${m.id}" data-taraf="B" ${row.B ? 'checked' : ''} aria-label="Araç B madde ${m.id}: ${esc(m.text)}">
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
                <div class="form-grid" style="margin-top: 12px;">
                    <div class="form-group">
                        <label for="kaza-A-hiz">Araç A Tahmini Hız (km/s)</label>
                        <input type="text" id="kaza-A-hiz" data-bind="A.hiz" value="${esc(state.A.hiz)}" inputmode="numeric" placeholder="Örn: 40">
                    </div>
                    <div class="form-group">
                        <label for="kaza-B-hiz">Araç B Tahmini Hız (km/s)</label>
                        <input type="text" id="kaza-B-hiz" data-bind="B.hiz" value="${esc(state.B.hiz)}" inputmode="numeric" placeholder="Örn: 50">
                    </div>
                    <div class="form-group">
                        <label for="kaza-A-fren">Araç A Fren İzi (m)</label>
                        <input type="text" id="kaza-A-fren" data-bind="A.frenIzi" value="${esc(state.A.frenIzi)}" placeholder="Varsa metre">
                    </div>
                    <div class="form-group">
                        <label for="kaza-B-fren">Araç B Fren İzi (m)</label>
                        <input type="text" id="kaza-B-fren" data-bind="B.frenIzi" value="${esc(state.B.frenIzi)}" placeholder="Varsa metre">
                    </div>
                </div>
            </div>

            <!-- 9. Aracın İlk Darbe Aldığı Yer -->
            <div class="form-section">
                <div class="form-section-head"><i class="fa-solid fa-bullseye"></i> 9. Aracın İlk Darbe Aldığı Yeri Okla İşaretleyiniz</div>
                <p class="kaza-muted-note" style="margin-bottom: 10px;">Şema üzerindeki dairelere dokunarak darbe noktasını işaretleyin (tekrar dokunursanız kalkar).</p>
                <div class="kaza-darbe-grid">
                    ${['A', 'B'].map((key) => `
                        <div class="kaza-darbe-card">
                            <div class="kaza-darbe-card-head">
                                <strong>Araç ${key}</strong>
                                <select data-arac-tip="${key}" aria-label="Araç ${key} tipi">
                                    <option value="otomobil" ${state[key].aracTipi === 'otomobil' ? 'selected' : ''}>Otomobil</option>
                                    <option value="kamyonet" ${state[key].aracTipi === 'kamyonet' ? 'selected' : ''}>Kamyon / Kamyonet</option>
                                    <option value="motosiklet" ${state[key].aracTipi === 'motosiklet' ? 'selected' : ''}>Motosiklet</option>
                                    <option value="traktor" ${state[key].aracTipi === 'traktor' ? 'selected' : ''}>Traktör</option>
                                </select>
                            </div>
                            <div id="kaza-darbe-wrap-${key}">${renderDarbeSvg(key, true)}</div>
                            <div class="kaza-darbe-ozet" id="kaza-darbe-ozet-${key}">${darbeOzetMetni(key)}</div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- 10. Çarpışma Yerinin ve Anının Taslağı (Kroki) -->
            <div class="form-section">
                <div class="form-section-head"><i class="fa-solid fa-road"></i> 10. Çarpışma Yerinin ve Anının Taslağı (Kroki)</div>
                <div class="kaza-kroki-toolbar">
                    <div class="form-group" style="min-width: 165px; flex: 1;">
                        <label for="kaza-kroki-sablon">Yol Şablonu</label>
                        <select id="kaza-kroki-sablon">
                            ${YOL_SABLONLARI.map((y) => `<option value="${y.id}" ${state.kroki.sablon === y.id ? 'selected' : ''}>${esc(y.label)}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group" style="min-width: 150px; flex: 1;">
                        <label for="kaza-kroki-cadde1">Ana Cadde / Sokak Adı</label>
                        <input type="text" id="kaza-kroki-cadde1" value="${esc(state.kroki.cadde1)}" placeholder="2. alandan otomatik/elle">
                    </div>
                    <div class="form-group" style="min-width: 150px; flex: 1;">
                        <label for="kaza-kroki-cadde2">Kesişen Sokak (varsa)</label>
                        <input type="text" id="kaza-kroki-cadde2" value="${esc(state.kroki.cadde2)}" placeholder="Kesişen yol adı">
                    </div>
                </div>

                <div class="kaza-kroki-controls">
                    <div class="kaza-kroki-btn-group">
                        <button type="button" class="btn btn-shadcn-outline kaza-mini-btn ${krokiArac === 'sec' ? 'is-selected' : ''}" id="kaza-kroki-mod-sec">
                            <i class="fa-solid fa-up-down-left-right"></i> Taşı / Seç
                        </button>
                        <button type="button" class="btn btn-shadcn-outline kaza-mini-btn ${krokiArac === 'ciz' ? 'is-selected' : ''}" id="kaza-kroki-mod-ciz">
                            <i class="fa-solid fa-pen"></i> Kalem
                        </button>
                        <button type="button" class="btn btn-shadcn-outline kaza-mini-btn" id="kaza-kroki-geri-ciz">
                            <i class="fa-solid fa-rotate-left"></i> Çizgi Geri
                        </button>
                        <button type="button" class="btn btn-shadcn-outline kaza-mini-btn" id="kaza-kroki-temizle-ciz">
                            <i class="fa-solid fa-eraser"></i> Çizimi Sil
                        </button>
                    </div>
                    <div class="kaza-kroki-btn-group">
                        <button type="button" class="btn btn-shadcn-outline kaza-mini-btn ${krokiSecili === 'A' ? 'is-selected' : ''}" data-kroki-sec="A">Seçili: A</button>
                        <button type="button" class="btn btn-shadcn-outline kaza-mini-btn ${krokiSecili === 'B' ? 'is-selected' : ''}" data-kroki-sec="B">Seçili: B</button>
                        <button type="button" class="btn btn-shadcn-outline kaza-mini-btn" id="kaza-kroki-dondur-sol" title="15° Sola Döndür"><i class="fa-solid fa-rotate-left"></i> 15°</button>
                        <button type="button" class="btn btn-shadcn-outline kaza-mini-btn" id="kaza-kroki-dondur-sag" title="15° Sağa Döndür"><i class="fa-solid fa-rotate-right"></i> 15°</button>
                    </div>
                    <div class="kaza-kroki-btn-group">
                        <label class="kaza-chip-check"><input type="checkbox" id="kaza-kroki-carpisma" ${state.kroki.carpisma.goster ? 'checked' : ''}> Çarpışma (✕)</label>
                        <label class="kaza-chip-check"><input type="checkbox" id="kaza-kroki-isik" ${state.kroki.isik.goster ? 'checked' : ''}> Trafik Işığı</label>
                        <label class="kaza-chip-check"><input type="checkbox" id="kaza-kroki-dur" ${state.kroki.durLevha.goster ? 'checked' : ''}> DUR Levhası</label>
                        <button type="button" class="btn btn-shadcn-outline kaza-mini-btn" id="kaza-kroki-adresten">Adresten Sokak Al</button>
                    </div>
                </div>

                <div class="kaza-kroki-canvas-wrap" id="kaza-kroki-wrap">
                    ${renderKrokiSvg(true)}
                </div>
                <div class="kaza-muted-note" style="margin-top: 6px;">İpucu: Araçları (A/B), çarpışma (✕) işaretini ve levhaları parmağınızla sürükleyip yerleştirebilirsiniz.</div>
            </div>

            <!-- 11. Sürücü Görüşleri -->
            <div class="form-section">
                <div class="form-section-head"><i class="fa-solid fa-comment-dots"></i> 11. Sürücü Görüşleri</div>
                ${['A', 'B'].map((key) => `
                    <div class="form-group" style="margin-bottom: 12px;">
                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                            <label for="kaza-${key}-gorus">Sürücü ${key} Görüşü</label>
                            <div class="kaza-gorus-chips">
                                ${GORUS_SABLONLARI.map((g, idx) => `
                                    <button type="button" class="kaza-chip-btn" data-gorus-taraf="${key}" data-gorus-idx="${idx}">${esc(g.ad)}</button>
                                `).join('')}
                            </div>
                        </div>
                        <textarea id="kaza-${key}-gorus" data-bind="${key}.gorus" rows="3" placeholder="Sürücü ${key} olay anlatımı...">${esc(state[key].gorus)}</textarea>
                    </div>
                `).join('')}
            </div>

            <!-- 12. İmza Seçeneği -->
            <div class="form-section">
                <div class="form-section-head"><i class="fa-solid fa-signature"></i> 12. Sürücü İmzaları</div>
                <label class="checkbox-card" style="margin-bottom: 10px;">
                    <input type="checkbox" id="kaza-dijital-imza-chk" ${state.dijitalImzaAcik ? 'checked' : ''}>
                    <span>Ekrandan parmakla imzala (Kapalıysa baskıda boş ıslak imza kutusu basılır)</span>
                </label>
                <div id="kaza-imza-pad-wrap" style="display: ${state.dijitalImzaAcik ? 'grid' : 'none'};" class="kaza-imza-grid">
                    ${['A', 'B'].map((key) => `
                        <div class="kaza-imza-box">
                            <div class="kaza-imza-head">
                                <span>Sürücü ${key} İmza</span>
                                <button type="button" class="btn btn-shadcn-outline kaza-mini-btn" data-imza-temizle="${key}">Temizle</button>
                            </div>
                            <canvas class="kaza-imza-canvas" id="kaza-imza-canvas-${key}" width="300" height="100" data-imza-taraf="${key}"></canvas>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="btn-bar">
                <button type="button" class="btn btn-shadcn-primary" id="kaza-btn-yazdir" onclick="handlePrint()">
                    <i class="fa-solid fa-print"></i> Yazdır / PDF Kaydet (Tek Sayfa A4)
                </button>
                <button type="button" class="btn btn-shadcn-outline" id="kaza-btn-bos-yazdir">
                    <i class="fa-regular fa-file-lines"></i> Boş Tutanak Yazdır (Elle Doldurmalık)
                </button>
                <button type="button" class="btn btn-shadcn-outline" id="kaza-btn-sifirla">
                    <i class="fa-solid fa-rotate-left"></i> Tutanağı Temizle
                </button>
            </div>
        `;
    }

    function gpsDurumHtml() {
        if (!state.gpsKoordinat) return '';
        const hassasiyet = Number.isFinite(state.gpsHassasiyet) && state.gpsHassasiyet > 0
            ? ` <span style="opacity:0.85;">(±${Math.round(state.gpsHassasiyet)} m)</span>`
            : '';
        return `
            <span>Konum kaydı: <strong>${esc(state.gpsKoordinat)}</strong>${hassasiyet}</span>
            <button type="button" class="btn btn-shadcn-outline kaza-mini-btn" id="kaza-btn-gps-sil" aria-label="GPS konumunu kaldır">
                <i class="fa-solid fa-xmark"></i> Kaldır
            </button>
        `;
    }

    function darbeOzetMetni(key) {
        const list = state[key].darbeler || [];
        if (!list.length) return 'Darbe noktası seçilmedi';
        const adlar = list.map((id) => DARBE_NOKTALARI.find((d) => d.id === id)?.label || id);
        return `İşaretli: ${adlar.join(', ')}`;
    }

    // -------------------------------------------------------------------------
    // Etkileşim & Olay Bağlama
    // -------------------------------------------------------------------------
    function setByPath(obj, path, value) {
        const parts = path.split('.');
        if (parts.length === 2) {
            obj[parts[0]][parts[1]] = value;
        }
    }

    function refreshFieldWarnings(key) {
        const d = state[key];
        const tcEl = document.getElementById(`kaza-${key}-tc-warn`);
        if (tcEl) {
            tcEl.innerHTML = d.surucuTc && /^\d+$/.test(d.surucuTc) && !tcknGecerliMi(d.surucuTc)
                ? '<div class="kaza-field-warn">TCKN 11 hane ve doğrulama hanesi geçerli olmalıdır.</div>' : '';
        }
        const plakaEl = document.getElementById(`kaza-${key}-plaka-warn`);
        if (plakaEl) {
            plakaEl.innerHTML = !d.yabanciPlaka && d.plaka && !plakaGecerliMi(d.plaka)
                ? '<div class="kaza-field-warn">Örnek TR plaka: 34 ABC 123</div>' : '';
        }
        const sasiEl = document.getElementById(`kaza-${key}-sasi-warn`);
        if (sasiEl) {
            sasiEl.innerHTML = d.sasiNo && !sasiGecerliMi(d.sasiNo)
                ? `<div class="kaza-field-warn">Şasi No (VIN) 17 karakter olmalı (${d.sasiNo.trim().length}/17; I, O, Q içermez).</div>` : '';
        }
        const vadeEl = document.getElementById(`kaza-${key}-vade-warn`);
        if (vadeEl) {
            const msg = policeVadeUyari(state.kazaTarihi, d.policeBaslangic, d.policeBitis);
            vadeEl.innerHTML = msg ? `<div class="kaza-alert-warn"><i class="fa-solid fa-triangle-exclamation"></i> ${esc(msg)}</div>` : '';
        }
    }

    function bindKrokiPointerEvents(container) {
        let dragState = null;

        function svgPoint(svg, clientX, clientY) {
            const rect = svg.getBoundingClientRect();
            if (!rect.width || !rect.height) return null;
            const x = Math.max(8, Math.min(392, ((clientX - rect.left) / rect.width) * 400));
            const y = Math.max(8, Math.min(232, ((clientY - rect.top) / rect.height) * 240));
            return { x, y };
        }

        function updateItemTransform(itemEl, itemKey, targetObj) {
            if (!itemEl || !targetObj) return;
            if (itemKey === 'aracA' || itemKey === 'aracB') {
                itemEl.setAttribute('transform', `translate(${targetObj.x}, ${targetObj.y}) rotate(${targetObj.angle})`);
            } else {
                itemEl.setAttribute('transform', `translate(${targetObj.x}, ${targetObj.y})`);
            }
        }

        container.addEventListener('pointerdown', (e) => {
            const svg = e.target.closest('#kaza-kroki-editor-svg');
            if (!svg) return;
            const pt = svgPoint(svg, e.clientX, e.clientY);
            if (!pt) return;

            if (krokiArac === 'ciz') {
                e.preventDefault();
                svg.setPointerCapture?.(e.pointerId);
                const stroke = [pt];
                state.kroki.cizgiler.push(stroke);
                const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                pathEl.setAttribute('fill', 'none');
                pathEl.setAttribute('stroke', '#000');
                pathEl.setAttribute('stroke-width', '1.8');
                pathEl.setAttribute('stroke-linecap', 'round');
                pathEl.setAttribute('stroke-linejoin', 'round');
                pathEl.setAttribute('d', `M${pt.x.toFixed(1)},${pt.y.toFixed(1)}`);
                svg.appendChild(pathEl);
                dragState = { mode: 'ciz', stroke, pathEl, svg };
                return;
            }

            const itemEl = e.target.closest('[data-kroki-item]');
            if (!itemEl) return;
            e.preventDefault();
            svg.setPointerCapture?.(e.pointerId);
            const item = itemEl.getAttribute('data-kroki-item');
            let targetObj = null;
            if (item === 'aracA') { targetObj = state.kroki.aracA; krokiSecili = 'A'; }
            else if (item === 'aracB') { targetObj = state.kroki.aracB; krokiSecili = 'B'; }
            else if (item === 'carpisma') targetObj = state.kroki.carpisma;
            else if (item === 'isik') targetObj = state.kroki.isik;
            else if (item === 'durLevha') targetObj = state.kroki.durLevha;

            if (targetObj) {
                container.querySelectorAll('[data-kroki-sec]').forEach((b) => {
                    b.classList.toggle('is-selected', b.getAttribute('data-kroki-sec') === krokiSecili);
                });
                dragState = { mode: 'drag', item, itemEl, targetObj, offsetX: targetObj.x - pt.x, offsetY: targetObj.y - pt.y, svg };
            }
        });

        container.addEventListener('pointermove', (e) => {
            if (!dragState) return;
            const pt = svgPoint(dragState.svg, e.clientX, e.clientY);
            if (!pt) return;
            if (dragState.mode === 'ciz') {
                const last = dragState.stroke[dragState.stroke.length - 1];
                if (Math.hypot(pt.x - last.x, pt.y - last.y) >= 2.5) {
                    dragState.stroke.push(pt);
                    const d = dragState.stroke.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
                    dragState.pathEl.setAttribute('d', d);
                }
            } else if (dragState.mode === 'drag') {
                dragState.targetObj.x = Math.round(Math.max(15, Math.min(385, pt.x + dragState.offsetX)));
                dragState.targetObj.y = Math.round(Math.max(15, Math.min(225, pt.y + dragState.offsetY)));
                updateItemTransform(dragState.itemEl, dragState.item, dragState.targetObj);
            }
        });

        const endDrag = () => {
            if (!dragState) return;
            if (dragState.mode === 'ciz' && dragState.stroke.length < 2) {
                state.kroki.cizgiler.pop();
            }
            dragState = null;
            const wrap = document.getElementById('kaza-kroki-wrap');
            if (wrap) wrap.innerHTML = renderKrokiSvg(true);
            notifyPreview();
        };
        container.addEventListener('pointerup', endDrag);
        container.addEventListener('pointercancel', endDrag);
    }

    function setupImzaCanvas(canvas) {
        const key = canvas.getAttribute('data-imza-taraf');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        if (state[key].imzaDataUrl) {
            const img = new Image();
            img.onload = () => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            };
            img.src = state[key].imzaDataUrl;
        }

        let drawing = false;
        function pos(e) {
            const r = canvas.getBoundingClientRect();
            return {
                x: ((e.clientX - r.left) / r.width) * canvas.width,
                y: ((e.clientY - r.top) / r.height) * canvas.height,
            };
        }

        canvas.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            canvas.setPointerCapture?.(e.pointerId);
            drawing = true;
            const p = pos(e);
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 2.2;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
        });

        canvas.addEventListener('pointermove', (e) => {
            if (!drawing) return;
            const p = pos(e);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
        });

        const finish = () => {
            if (!drawing) return;
            drawing = false;
            try { state[key].imzaDataUrl = canvas.toDataURL('image/png'); } catch (err) {}
            notifyPreview();
        };
        canvas.addEventListener('pointerup', finish);
        canvas.addEventListener('pointercancel', finish);
    }

    function bindEvents(container) {
        // Kök alanlar & Araç alanları
        container.addEventListener('input', (e) => {
            const el = e.target;
            const rootKey = el.getAttribute?.('data-root');
            if (rootKey) {
                state[rootKey] = el.value;
                if (rootKey === 'il') {
                    const dl = document.getElementById('kaza-ilce-datalist');
                    if (dl) dl.innerHTML = ilceOptionsHtml(state.il);
                }
                if (rootKey === 'kazaTarihi') {
                    refreshFieldWarnings('A');
                    refreshFieldWarnings('B');
                }
                notifyPreview();
                return;
            }

            const bind = el.getAttribute?.('data-bind');
            if (bind) {
                let val = el.type === 'checkbox' ? el.checked : el.value;
                if (bind.endsWith('.plaka')) {
                    val = plakaBicimlendir(val);
                    el.value = val;
                } else if (bind.endsWith('.sasiNo')) {
                    val = String(val).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 17);
                    el.value = val;
                }
                setByPath(state, bind, val);
                const tarafKey = bind.split('.')[0];
                if (bind.endsWith('.yabanciPlaka')) {
                    const box = document.getElementById(`kaza-${tarafKey}-yesilkart-box`);
                    if (box) box.style.display = val ? 'block' : 'none';
                }
                refreshFieldWarnings(tarafKey);
                notifyPreview();
                return;
            }

            const tanikField = el.getAttribute?.('data-tanik-field');
            if (tanikField) {
                const idx = parseInt(el.getAttribute('data-tanik-idx'), 10);
                if (state.taniklar[idx]) {
                    state.taniklar[idx][tanikField] = el.value;
                    notifyPreview();
                }
                return;
            }

            if (el.id === 'kaza-kroki-cadde1') {
                state.kroki.cadde1 = el.value;
                const wrap = document.getElementById('kaza-kroki-wrap');
                if (wrap) wrap.innerHTML = renderKrokiSvg(true);
                notifyPreview();
            } else if (el.id === 'kaza-kroki-cadde2') {
                state.kroki.cadde2 = el.value;
                const wrap = document.getElementById('kaza-kroki-wrap');
                if (wrap) wrap.innerHTML = renderKrokiSvg(true);
                notifyPreview();
            }
        });

        container.addEventListener('change', (e) => {
            const el = e.target;

            // Polis kontrol kutuları
            const polisKey = el.getAttribute?.('data-polis');
            if (polisKey) {
                state.polisKontrol[polisKey] = !!el.checked;
                const warn = document.getElementById('kaza-polis-uyari');
                if (warn) warn.innerHTML = polisUyariHtml();
                notifyPreview();
                return;
            }

            // İhlal kutuları
            if (el.classList?.contains('kaza-ihlal-chk')) {
                const id = el.getAttribute('data-ihlal');
                const taraf = el.getAttribute('data-taraf');
                if (!state.ihlaller[id]) state.ihlaller[id] = { A: false, B: false };
                state.ihlaller[id][taraf] = !!el.checked;
                notifyPreview();
                return;
            }

            // Araç tipi (darbe şeması + kroki simgesi)
            const tipKey = el.getAttribute?.('data-arac-tip');
            if (tipKey) {
                state[tipKey].aracTipi = el.value;
                const wrap = document.getElementById(`kaza-darbe-wrap-${tipKey}`);
                if (wrap) wrap.innerHTML = renderDarbeSvg(tipKey, true);
                const krokiWrap = document.getElementById('kaza-kroki-wrap');
                if (krokiWrap) krokiWrap.innerHTML = renderKrokiSvg(true);
                notifyPreview();
                return;
            }

            if (el.id === 'kaza-kroki-sablon') {
                state.kroki.sablon = el.value;
                const wrap = document.getElementById('kaza-kroki-wrap');
                if (wrap) wrap.innerHTML = renderKrokiSvg(true);
                notifyPreview();
            } else if (el.id === 'kaza-kroki-carpisma') {
                state.kroki.carpisma.goster = !!el.checked;
                const wrap = document.getElementById('kaza-kroki-wrap');
                if (wrap) wrap.innerHTML = renderKrokiSvg(true);
                notifyPreview();
            } else if (el.id === 'kaza-kroki-isik') {
                state.kroki.isik.goster = !!el.checked;
                const wrap = document.getElementById('kaza-kroki-wrap');
                if (wrap) wrap.innerHTML = renderKrokiSvg(true);
                notifyPreview();
            } else if (el.id === 'kaza-kroki-dur') {
                state.kroki.durLevha.goster = !!el.checked;
                const wrap = document.getElementById('kaza-kroki-wrap');
                if (wrap) wrap.innerHTML = renderKrokiSvg(true);
                notifyPreview();
            } else if (el.id === 'kaza-dijital-imza-chk') {
                state.dijitalImzaAcik = !!el.checked;
                const pad = document.getElementById('kaza-imza-pad-wrap');
                if (pad) pad.style.display = state.dijitalImzaAcik ? 'grid' : 'none';
                notifyPreview();
            }
        });

        container.addEventListener('click', (e) => {
            // Darbe noktası SVG tıklama
            const hit = e.target.closest?.('.kaza-darbe-hit');
            if (hit) {
                const taraf = hit.getAttribute('data-taraf');
                const darbeId = hit.getAttribute('data-darbe');
                const list = state[taraf].darbeler || [];
                const idx = list.indexOf(darbeId);
                if (idx >= 0) list.splice(idx, 1);
                else list.push(darbeId);
                state[taraf].darbeler = list;
                const wrap = document.getElementById(`kaza-darbe-wrap-${taraf}`);
                if (wrap) wrap.innerHTML = renderDarbeSvg(taraf, true);
                const ozet = document.getElementById(`kaza-darbe-ozet-${taraf}`);
                if (ozet) ozet.textContent = darbeOzetMetni(taraf);
                notifyPreview();
                return;
            }

            const btn = e.target.closest?.('button');
            if (!btn) return;

            // Araç A / Araç B geçişi
            const tarafSec = btn.getAttribute('data-taraf-sec');
            if (tarafSec) {
                state.aktifTaraf = tarafSec;
                ['A', 'B'].forEach((k) => {
                    const b = document.getElementById(`kaza-taraf-btn-${k}`);
                    const p = document.getElementById(`kaza-taraf-panel-${k}`);
                    if (b) {
                        b.classList.toggle('is-active', k === tarafSec);
                        b.setAttribute('aria-selected', k === tarafSec ? 'true' : 'false');
                    }
                    if (p) p.classList.toggle('is-active', k === tarafSec);
                });
                durumKaydet();
                return;
            }

            // Sigortalı = Sürücü kopyala
            if (btn.getAttribute('data-action') === 'sigortali-kopyala') {
                const k = btn.getAttribute('data-taraf');
                state[k].sigortaliAd = state[k].surucuAd;
                state[k].sigortaliTcVkn = state[k].surucuTc;
                const adEl = document.getElementById(`kaza-${k}-sigortaliAd`);
                const tcEl = document.getElementById(`kaza-${k}-sigortaliTcVkn`);
                if (adEl) adEl.value = state[k].sigortaliAd;
                if (tcEl) tcEl.value = state[k].sigortaliTcVkn;
                notifyPreview();
                return;
            }

            // Tanık ekle / sil
            if (btn.id === 'kaza-btn-tanik-ekle') {
                state.taniklar.push({ ad: '', tel: '', adres: '' });
                const listEl = document.getElementById('kaza-taniklar-list');
                if (listEl) listEl.innerHTML = taniklarHtml();
                notifyPreview();
                return;
            }
            if (btn.getAttribute('data-action') === 'tanik-sil') {
                const idx = parseInt(btn.getAttribute('data-tanik-idx'), 10);
                state.taniklar.splice(idx, 1);
                const listEl = document.getElementById('kaza-taniklar-list');
                if (listEl) listEl.innerHTML = taniklarHtml();
                notifyPreview();
                return;
            }

            // Şu an tarih/saat
            if (btn.id === 'kaza-btn-simdi') {
                state.kazaTarihi = todayIso();
                state.kazaSaati = nowTime();
                const tEl = document.getElementById('kaza-tarih');
                const sEl = document.getElementById('kaza-saat');
                if (tEl) tEl.value = state.kazaTarihi;
                if (sEl) sEl.value = state.kazaSaati;
                notifyPreview();
                return;
            }

            // GPS koordinatı sil (yalnızca konum kaydını temizler)
            if (btn.id === 'kaza-btn-gps-sil') {
                state.gpsKoordinat = '';
                state.gpsHassasiyet = null;
                const statusEl = document.getElementById('kaza-gps-durum');
                if (statusEl) statusEl.innerHTML = '';
                notifyPreview();
                return;
            }

            // GPS koordinatı (yalnızca yüksek doğruluklu cihaz konum sensörü — sapmalıysa eklemez)
            if (btn.id === 'kaza-btn-gps') {
                const statusEl = document.getElementById('kaza-gps-durum');
                const MAX_GPS_ACCURACY_M = 50;
                if (!navigator.geolocation) {
                    if (statusEl) statusEl.textContent = 'Tarayıcı konum özelliğini desteklemiyor.';
                    return;
                }
                const yazBasari = (pos) => {
                    const acc = pos && pos.coords ? pos.coords.accuracy : NaN;
                    if (!Number.isFinite(acc) || acc > MAX_GPS_ACCURACY_M) {
                        const metre = Number.isFinite(acc) ? `±${Math.round(acc)} m` : 'bilinmiyor';
                        if (statusEl) {
                            statusEl.textContent = `Konum hassasiyeti yetersiz (${metre}). Yanlış konum yazılmaması için koordinat eklenmedi; açık alanda tekrar deneyiniz.`;
                        }
                        return;
                    }
                    const lat = pos.coords.latitude.toFixed(6);
                    const lon = pos.coords.longitude.toFixed(6);
                    state.gpsKoordinat = `${lat}, ${lon}`;
                    state.gpsHassasiyet = Math.round(acc);
                    if (statusEl) statusEl.innerHTML = gpsDurumHtml();
                    notifyPreview();
                };
                const yazHata = (err) => {
                    if (!statusEl) return;
                    if (err && err.code === 1) {
                        statusEl.textContent = 'Konum izni reddedildi. Tarayıcı ayarlarından konum izni veriniz.';
                    } else if (err && err.code === 2) {
                        statusEl.textContent = 'Konum servisi kapalı veya GPS sinyali alınamıyor; koordinat eklenmedi.';
                    } else if (err && err.code === 3) {
                        statusEl.textContent = 'Yüksek doğruluklu GPS sinyali zaman aşımına uğradı; açık alanda tekrar deneyiniz.';
                    } else {
                        statusEl.textContent = 'Doğru konum alınamadı; koordinat eklenmedi.';
                    }
                };
                if (statusEl) statusEl.textContent = 'Yüksek doğruluklu GPS konumu alınıyor...';
                navigator.geolocation.getCurrentPosition(
                    yazBasari,
                    yazHata,
                    { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
                );
                return;
            }

            // Kroki kontrolleri
            if (btn.id === 'kaza-kroki-mod-sec') {
                krokiArac = 'sec';
                btn.classList.add('is-selected');
                document.getElementById('kaza-kroki-mod-ciz')?.classList.remove('is-selected');
                return;
            }
            if (btn.id === 'kaza-kroki-mod-ciz') {
                krokiArac = 'ciz';
                btn.classList.add('is-selected');
                document.getElementById('kaza-kroki-mod-sec')?.classList.remove('is-selected');
                return;
            }
            if (btn.id === 'kaza-kroki-geri-ciz') {
                state.kroki.cizgiler.pop();
                document.getElementById('kaza-kroki-wrap').innerHTML = renderKrokiSvg(true);
                notifyPreview();
                return;
            }
            if (btn.id === 'kaza-kroki-temizle-ciz') {
                state.kroki.cizgiler = [];
                document.getElementById('kaza-kroki-wrap').innerHTML = renderKrokiSvg(true);
                notifyPreview();
                return;
            }
            const krokiSec = btn.getAttribute('data-kroki-sec');
            if (krokiSec) {
                krokiSecili = krokiSec;
                container.querySelectorAll('[data-kroki-sec]').forEach((b) => {
                    b.classList.toggle('is-selected', b.getAttribute('data-kroki-sec') === krokiSec);
                });
                document.getElementById('kaza-kroki-wrap').innerHTML = renderKrokiSvg(true);
                return;
            }
            if (btn.id === 'kaza-kroki-dondur-sol' || btn.id === 'kaza-kroki-dondur-sag') {
                const delta = btn.id === 'kaza-kroki-dondur-sol' ? -15 : 15;
                const target = krokiSecili === 'A' ? state.kroki.aracA : state.kroki.aracB;
                target.angle = ((target.angle + delta) % 360 + 360) % 360;
                document.getElementById('kaza-kroki-wrap').innerHTML = renderKrokiSvg(true);
                notifyPreview();
                return;
            }
            if (btn.id === 'kaza-kroki-adresten') {
                state.kroki.cadde1 = state.caddeSokak || state.mahalle || '';
                const inp = document.getElementById('kaza-kroki-cadde1');
                if (inp) inp.value = state.kroki.cadde1;
                document.getElementById('kaza-kroki-wrap').innerHTML = renderKrokiSvg(true);
                notifyPreview();
                return;
            }

            // Hızlı görüş taslağı
            const gTaraf = btn.getAttribute('data-gorus-taraf');
            if (gTaraf) {
                const idx = parseInt(btn.getAttribute('data-gorus-idx'), 10);
                const sablon = GORUS_SABLONLARI[idx];
                if (sablon) {
                    state[gTaraf].gorus = sablon.metin;
                    const ta = document.getElementById(`kaza-${gTaraf}-gorus`);
                    if (ta) ta.value = sablon.metin;
                    notifyPreview();
                }
                return;
            }

            // İmza temizle
            const imzaTemizle = btn.getAttribute('data-imza-temizle');
            if (imzaTemizle) {
                state[imzaTemizle].imzaDataUrl = '';
                const canvas = document.getElementById(`kaza-imza-canvas-${imzaTemizle}`);
                if (canvas) {
                    const ctx = canvas.getContext('2d');
                    ctx?.clearRect(0, 0, canvas.width, canvas.height);
                }
                notifyPreview();
                return;
            }

            // Boş resmi tutanak yazdır (form state'ini bozmadan geçici boş A4 basar)
            if (btn.id === 'kaza-btn-bos-yazdir') {
                const target = document.getElementById('printable-area');
                if (target) {
                    renderKazaPreview(target, { bos: true });
                    let restored = false;
                    const restore = () => {
                        if (restored) return;
                        restored = true;
                        renderKazaPreview(target);
                    };
                    window.addEventListener('afterprint', restore, { once: true });
                    if (typeof window.handlePrint === 'function') window.handlePrint();
                    else window.print();
                    setTimeout(restore, 1000);
                }
                return;
            }

            // Tutanağı sıfırla
            if (btn.id === 'kaza-btn-sifirla') {
                state = varsayilanDurum();
                durumKaydet();
                renderForm(container);
                ['A', 'B'].forEach((k) => {
                    const c = document.getElementById(`kaza-imza-canvas-${k}`);
                    if (c) setupImzaCanvas(c);
                });
                notifyPreview();
            }
        });

        // Klavye erişilebilirliği: darbe noktası Enter/Space
        container.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            const hit = e.target.closest?.('.kaza-darbe-hit');
            if (!hit) return;
            e.preventDefault();
            hit.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        });

        bindKrokiPointerEvents(container);
    }

    // -------------------------------------------------------------------------
    // Resmi Tek Sayfa A4 SBM Önizleme & Baskı Şablonu
    // -------------------------------------------------------------------------
    function valOrDots(v, dots) {
        const s = String(v || '').trim();
        return s ? esc(s) : (dots || '………………………………');
    }

    function bosResmiDurum() {
        const temizArac = () => ({
            ...bosArac('otomobil'),
            ehliyetSinif: '',
            kullanim: '',
        });
        return {
            ...varsayilanDurum(),
            kazaTarihi: '',
            kazaSaati: '',
            A: temizArac(),
            B: temizArac(),
        };
    }

    function renderBosKrokiSvg() {
        const lines = [];
        for (let x = 20; x < 400; x += 20) {
            lines.push(`<line x1="${x}" y1="0" x2="${x}" y2="240" stroke="#e2e8f0" stroke-width="0.7"/>`);
        }
        for (let y = 20; y < 240; y += 20) {
            lines.push(`<line x1="0" y1="${y}" x2="400" y2="${y}" stroke="#e2e8f0" stroke-width="0.7"/>`);
        }
        return `<svg viewBox="0 0 400 240" preserveAspectRatio="none" class="kaza-kroki-svg is-bos-kroki" aria-label="Boş çarpışma yeri ve anı krokisi">
            <rect x="0" y="0" width="400" height="240" fill="#fff"/>
            ${lines.join('')}
            <g transform="translate(376,22)" stroke="#64748b" fill="#64748b">
                <line x1="0" y1="10" x2="0" y2="-10" stroke-width="1.2"/>
                <polygon points="0,-13 -3,-7 3,-7"/>
                <text x="0" y="20" text-anchor="middle" font-size="8" font-weight="700" stroke="none">K</text>
            </g>
            <text x="8" y="232" font-size="8.2" fill="#64748b" font-family="Arial, sans-serif">Yolları, şeritleri, yön oklarını (→) ve A / B araçlarını çiziniz</text>
        </svg>`;
    }

    function bosSatir(label) {
        return `<div class="sbm-fill-row"><span>${label}</span><span class="sbm-fill-line"></span></div>`;
    }

    function aracSutunHtml(key, srcState, isBos) {
        const d = srcState[key];
        if (isBos) {
            return `
                <div class="sbm-side-title">ARAÇ ${key}</div>
                <div class="sbm-box">
                    <div class="sbm-box-head">4. Sürücü Bilgileri</div>
                    ${bosSatir('Adı Soyadı:')}
                    ${bosSatir('TCKN / Pasaport:')}
                    ${bosSatir('Ehliyet No / Sınıf:')}
                    ${bosSatir('Alındığı Yer:')}
                    ${bosSatir('Adres:')}
                    <span class="sbm-extra-line"></span>
                    ${bosSatir('Cep Tel:')}
                    ${bosSatir('E-posta:')}
                </div>
                <div class="sbm-box">
                    <div class="sbm-box-head">5. Araç Bilgileri</div>
                    ${bosSatir('Plaka:')}
                    ${bosSatir('Marka ve Model:')}
                    ${bosSatir('Şasi No:')}
                    ${bosSatir('Kullanım Şekli:')}
                </div>
                <div class="sbm-box">
                    <div class="sbm-box-head">6. Trafik Sigortası Poliçe Bilgileri</div>
                    ${bosSatir('Sigortalı Ad / Unvan:')}
                    ${bosSatir('TCKN / VKN:')}
                    ${bosSatir('Sigorta Şirketi:')}
                    ${bosSatir('Acente / Poliçe No:')}
                    ${bosSatir('TRAMER Belge No:')}
                    <div class="sbm-fill-row"><span>Başlangıç / Bitiş:</span><span class="sbm-fill-line"></span><span class="sbm-hiz-unit">-</span><span class="sbm-fill-line"></span></div>
                </div>
                <div class="sbm-box">
                    <div class="sbm-box-head">8. Yeşil Kart (Yabancı Araç İse)</div>
                    ${bosSatir('Belge No / Ülke:')}
                    ${bosSatir('Geçerlilik:')}
                </div>
            `;
        }
        return `
            <div class="sbm-side-title">ARAÇ ${key}</div>
            <div class="sbm-box">
                <div class="sbm-box-head">4. Sürücü Bilgileri</div>
                <div class="sbm-row"><span>Adı Soyadı:</span> <strong>${valOrDots(d.surucuAd)}</strong></div>
                <div class="sbm-row"><span>T.C. Kimlik / Pasaport:</span> ${valOrDots(d.surucuTc)}</div>
                <div class="sbm-row"><span>Sürücü Belge No / Sınıf:</span> ${valOrDots(d.ehliyetNo, '……………')} (${esc(d.ehliyetSinif || '……')})</div>
                <div class="sbm-row"><span>Alındığı Yer:</span> ${valOrDots(d.ehliyetYer)}</div>
                <div class="sbm-row"><span>Adres:</span> ${valOrDots(d.surucuAdres)}</div>
                <div class="sbm-row"><span>Tel / E-posta:</span> ${valOrDots(d.surucuTel, '……………')} ${d.surucuEposta ? '· ' + esc(d.surucuEposta) : ''}</div>
            </div>
            <div class="sbm-box">
                <div class="sbm-box-head">5. Araç Bilgileri</div>
                <div class="sbm-row"><span>Plaka:</span> <strong>${valOrDots(d.plaka, '……………')}</strong></div>
                <div class="sbm-row"><span>Marka ve Model:</span> ${valOrDots(d.markaModel)}</div>
                <div class="sbm-row"><span>Şasi No:</span> ${valOrDots(d.sasiNo)}</div>
                <div class="sbm-row"><span>Kullanım Şekli:</span> ${valOrDots(d.kullanim)}</div>
            </div>
            <div class="sbm-box">
                <div class="sbm-box-head">6. Trafik Sigortası Poliçe Bilgileri</div>
                <div class="sbm-row"><span>Sigortalı Ad / Unvan:</span> ${valOrDots(d.sigortaliAd)}</div>
                <div class="sbm-row"><span>TCKN / VKN:</span> ${valOrDots(d.sigortaliTcVkn)}</div>
                <div class="sbm-row"><span>Sigorta Şirketi:</span> ${valOrDots(d.sigortaSirket)}</div>
                <div class="sbm-row"><span>Acente / Poliçe No:</span> ${valOrDots(d.acenteNo, '……')} / <strong>${valOrDots(d.policeNo, '………')}</strong></div>
                <div class="sbm-row"><span>TRAMER Belge No:</span> ${valOrDots(d.tramerNo)}</div>
                <div class="sbm-row"><span>Başlangıç - Bitiş:</span> ${d.policeBaslangic ? formatDateTr(d.policeBaslangic) : '……'} - ${d.policeBitis ? formatDateTr(d.policeBitis) : '……'}</div>
            </div>
            <div class="sbm-box">
                <div class="sbm-box-head">8. Yeşil Kart (Yabancı Araç İse)</div>
                <div class="sbm-row"><span>Belge No / Ülke:</span> ${d.yabanciPlaka ? `${valOrDots(d.yesilKartNo, '………')} / ${valOrDots(d.yesilKartUlke, '……')}` : '—'}</div>
                <div class="sbm-row"><span>Geçerlilik:</span> ${d.yabanciPlaka ? valOrDots(d.yesilKartGecerlilik, '………') : '—'}</div>
            </div>
        `;
    }

    function renderKazaPreview(target, opts) {
        if (!target) return;
        const isBos = !!(opts && opts.bos);
        const s = isBos ? bosResmiDurum() : state;

        const yerParcalari = [
            s.il ? `İl: ${esc(s.il)}` : '',
            s.ilce ? `İlçe: ${esc(s.ilce)}` : '',
            s.mahalle ? `Mahalle/Semt: ${esc(s.mahalle)}` : '',
            s.caddeSokak ? `Cadde/Sokak: ${esc(s.caddeSokak)}` : '',
            s.adresDetay ? esc(s.adresDetay) : '',
            s.gpsKoordinat ? `GPS: ${esc(s.gpsKoordinat)}` : '',
        ].filter(Boolean);

        const tanikMetni = s.taniklar.length
            ? s.taniklar.map((t, i) => `${i + 1}) ${valOrDots(t.ad, '……')} ${t.tel ? '(' + esc(t.tel) + ')' : ''} ${t.adres ? '- ' + esc(t.adres) : ''}`).join('<br>')
            : '……………………………………………………………………';

        const aktifPolis = POLIS_KONTROLLERI.filter((k) => s.polisKontrol[k.key]);
        const polisBant = aktifPolis.length
            ? `<div class="sbm-invalid-banner">UYARI: Polis / Jandarma çağırma şartı işaretli (${aktifPolis.map((p) => esc(p.label)).join('; ')}). Anlaşmalı tutanak geçersizdir!</div>`
            : '';

        const hizText = (arac) => {
            if (isBos) return '…… km/s / …… m';
            return `${arac.hiz ? esc(arac.hiz) + ' km/s' : '—'}${arac.frenIzi ? ' / ' + esc(arac.frenIzi) + 'm' : ''}`;
        };

        const gorusAlani = (arac) => {
            if (isBos) {
                return '<div class="sbm-write-lines"><span></span><span></span><span></span><span></span></div>';
            }
            return arac.gorus ? esc(arac.gorus).replace(/\n/g, '<br>') : '<br><br>';
        };

        target.innerHTML = `
            <div class="sbm-sheet ${isBos ? 'is-bos-sheet' : ''}">
                <div class="sbm-header">
                    <div class="sbm-title">MADDİ HASARLI TRAFİK KAZASI TESPİT TUTANAĞI</div>
                    <div class="sbm-dikkat">
                        <strong>DİKKAT:</strong> Bu tutanağın gerçeğe uygun doldurulması zorunludur. Gerçeğe aykırı düzenlenen tutanak özel evrakta sahtekarlık sayılır. Kazada yaralanma, ölüm, alkol şüphesi, ehliyetsizlik, trafik sigortasızlık veya kamu malına zarar varsa 112 / Trafik Polisi çağrılmalıdır.
                    </div>
                </div>
                ${polisBant}

                <!-- 1, 2, 3 Üst Bant -->
                <table class="sbm-top-grid">
                    <tr>
                        <td style="width: 22%;">
                            <div class="sbm-box-head">1. Kaza Tarihi ve Saati</div>
                            ${isBos
                                ? `${bosSatir('Tarih:')}${bosSatir('Saat:')}`
                                : `<div class="sbm-val">Tarih: <strong>${formatDateTr(s.kazaTarihi)}</strong><br>Saat: <strong>${valOrDots(s.kazaSaati, '……:……')}</strong></div>`}
                        </td>
                        <td style="width: 44%;">
                            <div class="sbm-box-head">2. Kaza Yeri</div>
                            ${isBos
                                ? `${bosSatir('İl / İlçe:')}${bosSatir('Mah. / Cad. / Sok.:')}<span class="sbm-extra-line"></span>`
                                : `<div class="sbm-val">${yerParcalari.length ? yerParcalari.join(' · ') : 'İl / İlçe / Mahalle / Cadde ve Sokak: …………………………………………………'}</div>`}
                        </td>
                        <td style="width: 34%;">
                            <div class="sbm-box-head">3. Görgü Tanıkları (Adı, Adresi, Tel)</div>
                            ${isBos
                                ? `${bosSatir('1)')}${bosSatir('2)')}<span class="sbm-extra-line"></span>`
                                : `<div class="sbm-val">${tanikMetni}</div>`}
                        </td>
                    </tr>
                </table>

                <!-- 4, 5, 6, 7, 8 Ana Matris -->
                <table class="sbm-main-grid">
                    <tr>
                        <td class="sbm-col-side">${aracSutunHtml('A', s, isBos)}</td>
                        <td class="sbm-col-mid">
                            <div class="sbm-mid-wrap">
                                <div class="sbm-box-head" style="text-align:center;">7. Uygun Kutulara (X) İşareti Koyunuz</div>
                                <table class="sbm-ihlal-table">
                                    <thead>
                                        <tr>
                                            <th style="width:22px;">A</th>
                                            <th>Kaza Faktörleri / İhlaller</th>
                                            <th style="width:22px;">B</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${IHLAL_MADDELERI.map((m) => {
                                            const r = s.ihlaller[String(m.id)] || {};
                                            return `
                                                <tr>
                                                    <td class="sbm-x">${r.A ? 'X' : ''}</td>
                                                    <td>${m.id}. ${esc(m.text)}</td>
                                                    <td class="sbm-x">${r.B ? 'X' : ''}</td>
                                                </tr>
                                            `;
                                        }).join('')}
                                    </tbody>
                                </table>
                                <div class="sbm-hiz-satir">
                                    ${isBos ? `
                                        <div class="sbm-fill-row sbm-hiz-row"><span>A Hız/Fren:</span><span class="sbm-fill-line"></span><span class="sbm-hiz-unit">km/s /</span><span class="sbm-fill-line sbm-fill-line-short"></span><span class="sbm-hiz-unit">m</span></div>
                                        <div class="sbm-fill-row sbm-hiz-row"><span>B Hız/Fren:</span><span class="sbm-fill-line"></span><span class="sbm-hiz-unit">km/s /</span><span class="sbm-fill-line sbm-fill-line-short"></span><span class="sbm-hiz-unit">m</span></div>
                                    ` : `
                                        <div class="sbm-hiz-row"><strong>A Hız/Fren:</strong> <span>${hizText(s.A)}</span></div>
                                        <div class="sbm-hiz-row"><strong>B Hız/Fren:</strong> <span>${hizText(s.B)}</span></div>
                                    `}
                                </div>
                            </div>
                        </td>
                        <td class="sbm-col-side">${aracSutunHtml('B', s, isBos)}</td>
                    </tr>
                </table>

                <!-- 9 & 10 İlk Darbe ve Kroki -->
                <table class="sbm-lower-grid">
                    <tr>
                        <td style="width: 21%; vertical-align: top;">
                            <div class="sbm-box-head">9. İlk Darbe Aldığı Yer (A)</div>
                            <div class="sbm-darbe-print">${renderDarbeSvg('A', false, s)}</div>
                            <div class="sbm-darbe-text">${s.A.darbeler.length ? esc(darbeOzetMetni('A')) : 'Ok (→) ile gösteriniz'}</div>
                        </td>
                        <td style="width: 58%; vertical-align: top;" class="sbm-kroki-cell">
                            <div class="sbm-kroki-wrap">
                                <div class="sbm-box-head">10. Çarpışma Yerinin ve Anının Taslağı (Kroki)</div>
                                <div class="sbm-kroki-print">${isBos ? renderBosKrokiSvg() : renderKrokiSvg(false)}</div>
                            </div>
                        </td>
                        <td style="width: 21%; vertical-align: top;">
                            <div class="sbm-box-head">9. İlk Darbe Aldığı Yer (B)</div>
                            <div class="sbm-darbe-print">${renderDarbeSvg('B', false, s)}</div>
                            <div class="sbm-darbe-text">${s.B.darbeler.length ? esc(darbeOzetMetni('B')) : 'Ok (→) ile gösteriniz'}</div>
                        </td>
                    </tr>
                </table>

                <!-- 11 & 12 Sürücü Görüşleri ve İmzalar -->
                <table class="sbm-bottom-grid">
                    <tr>
                        <td style="width: 50%; vertical-align: top;">
                            <div class="sbm-box-head">11. Sürücü A Görüşleri</div>
                            <div class="sbm-gorus-print">${gorusAlani(s.A)}</div>
                        </td>
                        <td style="width: 50%; vertical-align: top;">
                            <div class="sbm-box-head">11. Sürücü B Görüşleri</div>
                            <div class="sbm-gorus-print">${gorusAlani(s.B)}</div>
                        </td>
                    </tr>
                    <tr>
                        <td>
                            <div class="sbm-box-head">12. Sürücü A İmzası (İmzasız tutanak geçersizdir)</div>
                            <div class="sbm-imza-print">
                                ${isBos ? bosSatir('Ad Soyad:') : `<div class="sbm-imza-isim">${valOrDots(s.A.surucuAd, 'Ad Soyad')}</div>`}
                                ${s.dijitalImzaAcik && s.A.imzaDataUrl ? `<img src="${s.A.imzaDataUrl}" alt="Sürücü A İmzası" class="sbm-imza-img">` : '<div class="sbm-imza-bos">İmza</div>'}
                            </div>
                        </td>
                        <td>
                            <div class="sbm-box-head">12. Sürücü B İmzası (İmzasız tutanak geçersizdir)</div>
                            <div class="sbm-imza-print">
                                ${isBos ? bosSatir('Ad Soyad:') : `<div class="sbm-imza-isim">${valOrDots(s.B.surucuAd, 'Ad Soyad')}</div>`}
                                ${s.dijitalImzaAcik && s.B.imzaDataUrl ? `<img src="${s.B.imzaDataUrl}" alt="Sürücü B İmzası" class="sbm-imza-img">` : '<div class="sbm-imza-bos">İmza</div>'}
                            </div>
                        </td>
                    </tr>
                </table>
            </div>
        `;
    }

    function initKazaTutanagi() {
        const container = document.getElementById('kaza-form-block');
        if (!container) return;
        if (!initialized) {
            initialized = true;
            renderForm(container);
            bindEvents(container);
            ['A', 'B'].forEach((k) => {
                const c = document.getElementById(`kaza-imza-canvas-${k}`);
                if (c) setupImzaCanvas(c);
            });
        }
    }

    window.initKazaTutanagi = initKazaTutanagi;
    window.renderKazaPreview = renderKazaPreview;
    window.__kazaHelpers = {
        tcknGecerliMi,
        plakaGecerliMi,
        sasiGecerliMi,
        policeVadeUyari,
        IHLAL_MADDELERI,
        ILLER_ILCELER,
    };
})();
