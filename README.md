# KiraAI — On-Device Legal-Tech RAG Kira Sözleşmesi Analiz Platformu

<p align="center">
  <img src="https://img.shields.io/badge/Platform-React%20Native%20%7C%20Android-059669?style=for-the-badge&logo=react&logoColor=white" alt="Platform" />
  <img src="https://img.shields.io/badge/Yapay%20Zeka-Google%20Gemini%20Flash%20%2B%20Local%20RAG-2563EB?style=for-the-badge&logo=google&logoColor=white" alt="AI" />
  <img src="https://img.shields.io/badge/Hukuki%20Dayanak-6098%20Sayılı%20TBK-D97706?style=for-the-badge" alt="TBK" />
  <img src="https://img.shields.io/badge/Mimari-Serverless%20On--Device%20AI-7C3AED?style=for-the-badge" alt="Architecture" />
  <img src="https://img.shields.io/badge/Sürüm-v2.0.0--Release-10B981?style=for-the-badge" alt="Release" />
</p>

---

## 1. Proje Vizyonu, Amacı ve Çözülen Problem

Türkiye kira piyasasında, özellikle son yıllardaki sosyoekonomik dalgalanmalar, fahiş kira artışları ve tahliye davalarındaki artış sebebiyle kiracılar ve ev sahipleri arasında ciddi hukuki uyuşmazlıklar yaşanmaktadır. Standart kırtasiye sözleşmelerine veya matbu metinlere sonradan eklenen:
- Yasal sınırın (TÜFE 12 aylık ortalaması) üzerindeki keyfi artış kayıtları,
- Kiracı aleyhine konulan fahiş cezai şartlar ve erken muacceliyet hükümleri,
- 3 aylık yasal sınırı aşan ve vadeli hesapta tutulmayan depozito maddeleri,
- Sözleşmeyle aynı gün imzalatılarak irade sakatlığı oluşturan tahliye taahhütnameleri,
- Binanın dış cephe, çatı, asansör gibi yapısal onarımlarını kiracıya yükleyen şartlar,
- Dava açma ve savunma hakkından önceden feragat ettiren geçersiz maddeler

hem kiracıyı ağır bir mağduriyete sürüklemekte hem de yargı mercilerinde yıllar süren davalara neden olmaktadır.

**KiraAI**, bu uyuşmazlıkları henüz sözleşme imzalanma aşamasındayken önlemeyi amaçlayan bir **Yapay Zeka Destekli Hukuki Ön İnceleme ve Risk Denetim Platformudur.**

Sıradan sohbet botlarının aksine KiraAI; Türk Borçlar Kanunu'nun (TBK) "Konut ve Çatılı İşyeri Kiraları"na ilişkin emredici hükümlerini doğrudan cihaz içindeki yerel vektör tabanında barındırır. Sözleşmedeki her bir cümleyi tek tek ayıklar, ilgili kanun maddesiyle eşleştirir, halk dilinde net açıklamalar sunar ve tarafların anlaşmasını yasal zemine oturtacak düzeltme önerileri üretir.

---

## 2. Uçtan Uca Sistem Mimarisi ve Veri Akışı

KiraAI'ın veri işleme boru hattı (pipeline), ham dosya okumadan nihai rapor üretimine kadar 6 ardışık katmanda tam bir veri bütünlüğü sağlar:

```mermaid
flowchart TD
    subgraph INGESTION["1. Belge Girişi & Saf İstemci Taraflı Çözümleme"]
        RAW["Kullanıcı Girdisi\n(.docx, .pdf, .txt veya Metin Yapıştır)"] --> P1["DocxExtractor\n(Saf JS Pako ZIP / XML Inflator)"]
        P1 --> P2["DocumentBinaryParser\n(Base64 Çözümleme & Unicode NFC Normalizasyonu)"]
    end

    subgraph SEGMENTATION["2. Akıllı Madde Ayrıştırma Katmanı"]
        P2 --> S1["ClientClauseSegmenter\n(Negatif Lookahead Regex Motoru)"]
        S1 --> S2["30+ Bağımsız Madde Dizisi\n[1. Taraflar, 3.1, 4.1, 8.1, 10.1...]"]
    end

    subgraph RAG_RETRIEVAL["3. Yerel RAG & Vektör Eşleme Katmanı"]
        S2 --> R1["LocalRAGEngine\n(Hibrit Cosine Sim + BM25 Eşleme)"]
        CORPUS[("Gömülü Mevzuat Kütüphanesi\nTBK 344, 346, 342, 325, 301, 120, 27\nHMK 17, VUK 268, Anayasa 36")] --> R1
        R1 --> R2["Maddeye Özel Resmi Kanun Metni Bağlamı\n(Legal Grounding Context)"]
    end

    subgraph INFERENCE["4. Hukuki Çıkarım & Yapay Zeka Katmanı"]
        R2 --> DECISION{"Ağ / API Durumu"}
        DECISION -- Çevrimiçi --> BATCH_AI["ClientLLMService\n(Tek İstekli Single-Batch Gemini Flash)"]
        DECISION -- Çevrimdışı / Hata --> LOCAL_RULE["Yerel Deterministik Hukuk Motoru\n(0 ms Kesin Kural Değerlendirmesi)"]
        BATCH_AI --> GUARD["Guardrails Atıf & Format Doğrulama"]
        LOCAL_RULE --> GUARD
    end

    subgraph OUTPUT["5. Raporlama ve Dışa Aktarma Katmanı"]
        GUARD --> UI["İnteraktif Madde Kartları\n& Dinamik Risk Skoru (0-100)"]
        UI --> MODAL["Tıklanabilir Kanun Detay Modalı\n(Mevzuat.gov.tr Bağlantısı)"]
        UI --> PDF["PDFReportService\n(Android Yerel Paylaşım & İndirme)"]
    end
```

---

## 3. Derinlemesine Katman Analizi ve Teknik Çözümler

### Katman 1: Saf İstemci Taraflı Belge Ayrıştırma (`docxExtractor.ts` & `documentBinaryParser.ts`)
* **Problem:** Mobil cihazlarda standart dosya okuyucular Word (`.docx`) dosyalarını doğrudan UTF-8 metin olarak okumaya çalıştığında, dosya aslında bir PK-ZIP arşivi olduğu için binary çöp veri üretmekte veya çökmektedir.
* **KiraAI Çözümü:** İstemci tarafında `pako` deflate algoritması çalıştırılır. Dosya önce Base64 olarak belleğe alınır, ZIP yerel başlıkları (`PK\x03\x04`) taranır ve `word/document.xml` dosyası saf JavaScript içinde şişirilir (inflate).
* **Unicode Normalizasyonu:** Ayrıştırılan metinler `normalize("NFC")` işlemine tabi tutularak Türkçe karakterlerin (`ğ, ü, ş, ı, ö, ç, Ğ, Ü, Ş, İ, Ö, Ç`) bayt seviyesinde bozulması engellenir.

### Katman 2: Akıllı Madde Ayrıştırma Motoru (`clauseSegmenter.ts`)
* **Problem:** Kira sözleşmeleri tek bir standartta yazılmaz. Kimi sözleşmelerde maddeler alt alta yazılırken (`\n`), taranmış veya XML'den çıkarılmış metinlerde tüm sözleşme tek bir satırda peş peşe gelebilmektedir.
* **KiraAI Çözümü:** İleriye dönük negatif lookahead düzenli ifadeler (`splitRegex`) kullanılarak hem satır başı olan hem de satır içi ardışık gelen şu kalıplar dinamik olarak ayrıştırılır:
  - Ana Başlıklar: `1. TARAFLAR`, `2. KONU`, `3. KİRA BEDELİ`, `4. DEPOZİTO`, `8. CEZAİ ŞARTLAR`, `10. DİĞER HÜKÜMLER`
  - Alt Maddeler: `3.1.`, `3.2.`, `3.3.`, `4.1.`, `4.2.`, `5.1.`, `5.2.`, `6.1.`, `8.1.`, `9.2.`, `10.1.`
  - Numaralı Bentler: `MADDE 1:`, `Madde 2 -`, `§ 3`, `1-`, `1.`

```mermaid
graph LR
    RAW_TXT["Ham Sözleşme Metni"] --> REGEX["Negatif Lookahead Regex Motoru"]
    REGEX --> C1["Madde 1: Taraflar"]
    REGEX --> C2["Madde 3.1: Aylık Kira"]
    REGEX --> C3["Madde 3.2: Keyfi Artış"]
    REGEX --> C4["Madde 4.1: 100.000 TL Depozito"]
    REGEX --> C5["Madde 8.1: 500.000 TL Ceza"]
    REGEX --> C6["Madde 10.1: TBK Uygulanmaz"]
```

### Katman 3: Yerel Vektör Veritabanı ve RAG Arama Motoru (`localRagEngine.ts`)
* **Mevzuat Tabanı:** Uygulama içinde yerel JSON olarak gömülü 6098 sayılı Türk Borçlar Kanunu, HMK, VUK ve Anayasa hükümleri yer alır.
* **Hibrit Benzerlik Formülü:** Her madde hem semantik yoğun vektör (dense vector) hem de anahtar kelime sıklığı (sparse BM25) ile puanlanır:
  $$\text{Benzerlik Skoru} = 0.70 \times \text{Kosinüs Benzerliği} + 0.30 \times \text{Anahtar Kelime Eşleşmesi}$$
* **Kosinüs Benzerliği:**
  $$\text{Cosine Similarity}(A, B) = \frac{A \cdot B}{\|A\| \|B\|} = \frac{\sum_{i=1}^n A_i B_i}{\sqrt{\sum_{i=1}^n A_i^2} \sqrt{\sum_{i=1}^n B_i^2}}$$
* **Benzerlik Eşiği Filtresi:** Skoru `0.40`'ın altında kalan maddelere rastgele kanun atanması engellenir; `TBK Genel (Sözleşme Serbestisi)` statüsü verilir.

### Katman 4: Tek İstekli (Single-Shot Batch) Hukuk Yapay Zekası (`llmService.ts`)
* **Problem:** 30 maddelik bir sözleşmede her madde için ayrı bir API çağrısı yapmak 30 ayrı ağ gecikmesi yaratır, token maliyetini 30 katına çıkarır ve Google Gemini ücretsiz kota sınırında anında `429 Too Many Requests` hatasına yol açar.
* **KiraAI Çözümü:** 30 maddenin tamamı tek bir JSON dizisi halinde Google Gemini Flash modeline gönderilir. Model tüm sözleşmeyi tek seferde inceler ve 1.5 saniye içinde yapılandırılmış toplu analiz dizisini geri döndürür.

```mermaid
sequenceDiagram
    autonumber
    actor User as Kullanıcı
    participant UI as React Native Arayüzü
    participant Extractor as DocxExtractor (Pako)
    participant Segmenter as ClientClauseSegmenter
    participant RAG as LocalRAGEngine
    participant LLM as ClientLLMService (Gemini Flash)
    participant Storage as AsyncStorage

    User->>UI: Sözleşme Dosyasını Seçer (.docx)
    UI->>Extractor: Base64 İkili Verisini İletir
    Extractor->>Extractor: word/document.xml Zip Arşivini Açar
    Extractor-->>UI: Ham Metin Akışı
    UI->>Segmenter: segment(rawText)
    Segmenter-->>UI: 30 Maddelik Segment Dizisi
    UI->>RAG: retrieveLegalReferences(Her Madde İçin)
    RAG-->>UI: Eşleşen TBK/VUK Kanun Bağlamları
    UI->>LLM: analyzeContractBatch(30 Madde Tek İstek)
    LLM->>LLM: Google Gemini Flash Çıkarımı (1.5 sn)
    LLM-->>UI: 30 Maddelik Risk & Açıklama JSON Dizisi
    UI->>Storage: Analiz Sonucunu Yerel Olarak Kaydet
    UI-->>User: İnteraktif Sonuç Ekranı ve Risk Puanı Gösterilir
```

### Katman 5: Deterministik Yerel Hukuk Motoru (Çevrimdışı Güvence)
* İnternet bağlantısı kesildiğinde veya harici API erişilemez olduğunda sistem durmaz.
* Yerel kural motoru (`evaluateLocally`), Türk kira hukukunun tüm temel emredici kurallarını deterministik bir mantıkla 0 milisaniyede işletir.

```mermaid
flowchart TD
    START["Madde Metni Girişi"] --> Q1{"Borçlar Kanunu Uygulanmaz / Feragat Var mı?"}
    Q1 -- Evet --> R1["CRITICAL (98/100)\nTBK Madde 27\nKesin Hükümsüzlük"]
    
    Q1 -- Hayır --> Q2{"Dava Açma Hakkından Feragat / Tek Taraflı Beyan mı?"}
    Q2 -- Evet --> R2["CRITICAL (95/100)\nAnayasa m.36 & HMK 17\nHak Arama Hürriyeti İhlali"]
    
    Q2 -- Hayır --> Q3{"Cezai Şart / Muacceliyet / 500.000 TL Şartı var mı?"}
    Q3 -- Evet --> R3["CRITICAL (95/100)\nTBK Madde 346\nKiracı Aleyhine Cezai Şart Yasağı"]
    
    Q3 -- Hayır --> Q4{"Kira Artışı Keyfi veya TÜFE Üstü mü?"}
    Q4 -- Evet --> R4["CRITICAL (90/100)\nTBK Madde 344\nTÜFE 12 Aylık Ortalama Tavanı"]
    
    Q4 -- Hayır --> Q5{"Günlük Faiz veya Fahiş Temerrüt Faizi var mı?"}
    Q5 -- Evet --> R5["CRITICAL (90/100)\nTBK Madde 120 & 88\nFahiş Faiz Yasağı"]
    
    Q5 -- Hayır --> Q6{"Depozito > 3 Aylık Kira veya Şahsi Kanaat Şartı mı?"}
    Q6 -- Evet --> R6["CRITICAL (85/100)\nTBK Madde 342\nAzami 3 Ay & Banka Bloke Kuralı"]
    
    Q6 -- Hayır --> Q7{"Elden Nakit Ödeme / Dekontsuzluk mu?"}
    Q7 -- Evet --> R7["CRITICAL (85/100)\nVUK 268 & TBK 313\nBanka Yoluyla Ödeme Zorunluluğu"]
    
    Q6 -- Hayır --> Q8{"Çatı, Asansör, Dış Cephe Masrafları Kiracıya mı?"}
    Q8 -- Evet --> R8["WARNING (70/100)\nTBK Madde 301 & 317\nEsaslı Onarım Ev Sahibine Aittir"]
    
    Q8 -- Hayır --> R9["SAFE (10-20/100)\nTBK Genel Hükümler\nSözleşme Serbestisi"]
```

---

## 4. Kullanıcı Deneyimi ve Ekran Durum Diyagramı

Kullanıcının uygulamadaki tüm durumları ve ekran etkileşimleri şu şekilde modellenmiştir:

```mermaid
stateDiagram-v2
    [*] --> HomeScreen: Uygulama Başlatılır
    
    HomeScreen --> UploadModal: "Sözleşme Tara" Butonuna Dokunulur
    
    state UploadModal {
        [*] --> DosyaSecimi: .docx / .pdf / .txt Seç
        [*] --> MetinYapistir: Çok Sayfalı Metin Yapıştır
    }
    
    UploadModal --> ProcessingScreen: Belge Doğrulanır ve Yüklenir
    
    state ProcessingScreen {
        [*] --> Asama1: 1. Belge Okunuyor & Metin Çıkarılıyor
        Asama1 --> Asama2: 2. Sözleşme Maddeleri Ayrıştırılıyor
        Asama2 --> Asama3: 3. TBK & Emsal Kararlar Taranıyor
        Asama3 --> Asama4: 4. Hukuki Risk Raporu Üretiliyor
    }
    
    ProcessingScreen --> AnalysisResultScreen: Analiz Tamamlandı (1.5 sn)
    
    state AnalysisResultScreen {
        [*] --> GenelRiskSkoru: Dinamik Radial Skor (0-100)
        [*] --> MaddeListesi: 30+ İnteraktif Madde Kartı
        MaddeListesi --> Filtreleme: Risk Çipleri (Kritik, Uyarı, Güvenli)
        MaddeListesi --> KanunDetayi: Tıklanabilir Kanun Modalı
        MaddeListesi --> RaporIndir: PDF / Metin İndir ve Paylaş
    }
    
    AnalysisResultScreen --> HomeScreen: Ana Sayfaya Dön
```

---

## 5. Arayüz Bileşenleri ve Kart Mimarisi

Her bir analiz kartı kullanıcıya hukuki durumu anlaşılır ve net bir hiyerarşiyle aktarır:

```mermaid
classDiagram
    class ContractClauseCard {
        +String clauseNumber "Madde 3.2"
        +String title "Keyfi Kira Artışı"
        +RiskLevel riskLevel "CRITICAL"
        +Number riskScore "90/100"
        +String originalText "Sözleşmede Yazan Metin..."
        +String legalReferenceTitle "Kira Bedelinin Belirlenmesi"
        +String legalReferenceCitation "[Kaynak: TBK 344]"
        +String plainLanguageExplanation "Kiracının Hakları ve Açıklama..."
        +String suggestedRevision "Önerilen Hukuki Düzeltme..."
        +onPressCitation() "Kanun Detay Modalı Açar"
    }

    class LegalDetailModal {
        +String title "TBK Madde 344"
        +String content "Kanunun Resmi Metni..."
        +String precedentNote "Yargıtay HGK Emsal Kararı"
        +openMevzuatUrl() "Mevzuat.gov.tr'ye Yönlendirir"
    }

    class ScoreRadial {
        +Number score "85/100"
        +String riskStatus "YÜKSEK RİSKLİ"
        +renderSvgCircle()
    }

    ContractClauseCard --> LegalDetailModal: Kanun Kutusuna Tıklama
    ScoreRadial ..> ContractClauseCard: Genel Değerlendirme
```

---

## 6. Türk Borçlar Kanunu (TBK) Denetim Matrisi

KiraAI motorunun sözleşmelerde denetlediği tüm emredici kanun maddeleri, risk puanlama aralıkları ve hukuki yaptırımları:

| No | İncelenen Hüküm | Yasal Dayanak | Risk Seviyesi | Hukuki Yaptırım & Gerekçe |
| :--- | :--- | :--- | :---: | :--- |
| 1 | **Borçlar Kanunu Bertarafı** | **TBK m. 27** | `CRITICAL (98/100)` | Kanunun emredici hükümlerine aykırı sözleşme şartları **kesin olarak hükümsüzdür (butlan)**. Yok hükmündedir. |
| 2 | **Dava Açma Feragati** | **Anayasa m. 36 & HMK 17** | `CRITICAL (95/100)` | Hak arama hürriyeti ve adil yargılanma hakkından önceden feragat edilemez. Uyuşmazlığın ev sahibinin tek taraflı beyanına bırakılması geçersizdir. |
| 3 | **Cezai Şart ve Muacceliyet**| **TBK m. 346** | `CRITICAL (95/100)` | Konut kiralarında kiracıya kira bedeli ve yan giderler dışında başka bir ödeme yükümlülüğü getirilemez. Gecikmede cezai şart veya peşin muacceliyet hükümleri **kesin hükümsüzdür**. |
| 4 | **Tahliye Taahhütnamesi** | **TBK m. 352** | `CRITICAL (92/100)` | Kira sözleşmesiyle aynı gün veya baskı altında verilen tahliye taahhütleri kiracının serbest iradesini yansıtmadığı gerekçesiyle **Yargıtay HGK kararları uyarınca geçersizdir**. |
| 5 | **Keyfi Kira Artışı** | **TBK m. 344** | `CRITICAL (90/100)` | Kira artışı yılda yalnızca bir kez yapılabilir ve bir önceki kira yılının **TÜFE 12 aylık ortalamasını aşamaz**. Tek taraflı artış yetkisi geçersizdir. |
| 6 | **Fahiş / Günlük Faiz** | **TBK m. 120 & 88** | `CRITICAL (90/100)` | Sözleşmeyle kararlaştırılacak temerrüt faizi yasal faiz oranının yüzde yüz fazlasını aşamaz. Günlük %5 gibi yıllık %1800'e varan faiz hükümleri geçersizdir. |
| 7 | **Depozito Sınırı & İade** | **TBK m. 342** | `CRITICAL (85/100)` | Güvence bedeli **en fazla 3 aylık kira bedeli** olabilir ve vadeli tasarruf hesabında bloke edilmelidir. Şahsi kanaate göre iade veya 3 ayı aşan tutar hukuka aykırıdır. |
| 8 | **Erken Tahliye Kısıtı** | **TBK m. 325 & 347** | `CRITICAL (85/100)` | Kiracı makul bildirim süresine uyarak veya benzer koşullarda kiralanabilecek makul süre (2-3 ay) tazminatını karşılayarak sözleşmeyi feshedebilir. 2 yıl çıkamama veya tüm kalan ayları peşin ödeme şartı geçersizdir. |
| 9 | **Elden Nakit Ödeme** | **VUK 268 & TBK 313** | `CRITICAL (85/100)` | Gelir İdaresi Tebliği gereği 500 TL üzeri kira ödemelerinin **banka veya PTT aracılığıyla yapılması ve tevsiki zorunludur**. Elden nakit ve makbuzsuzluk vergi mevzuatına aykırıdır. |
| 10 | **Çatı / Asansör Onarımı** | **TBK m. 301 & 317** | `WARNING (70/100)` | Kiralananın ayıpsız teslimi ve esaslı yapısal onarımları (dış cephe, çatı, asansör, kombi arızası) **ev sahibine aittir**; kiracıya yüklenemez. |
| 11 | **Taraflar ve Konu** | **TBK Genel Hükümler** | `SAFE (10/100)` | Tarafların kimlik bilgileri, taşınmaz adresi ve yetkili mahkeme tespiti sözleşme serbestisi kapsamında geçerlidir. |

---

## 7. Modüler Proje Mimarisi

```
sozlesmetarayici/
├── KiraAI-v2.0.0-release.apk       # Derlenmiş güncel Android Release APK
├── frontend/                       # React Native Mobil İstemci
│   ├── src/
│   │   ├── components/             # Yeniden kullanılabilir UI bileşenleri
│   │   │   ├── ContractClauseCard.tsx   # Tıklanabilir Kanun Detaylı Madde Kartı
│   │   │   ├── ScoreRadial.tsx          # SVG Genel Risk Skoru Göstergesi
│   │   │   ├── FilterChipGroup.tsx      # Risk Filtreleme Çipleri
│   │   │   └── UploadDropzone.tsx       # Dosya Yükleme & Metin Yapıştır Modalı
│   │   ├── data/
│   │   │   └── legal_references_embedded.json # 6098 Sayılı TBK & VUK Hukuk Korpusu
│   │   ├── screens/                # Mobil Ekranlar
│   │   │   ├── HomeScreen.tsx           # Ana Karşılama Ekranı
│   │   │   ├── UploadProcessingScreen.tsx # 4 Aşamalı RAG İlerleme Ekranı
│   │   │   └── AnalysisResultScreen.tsx # Madde Dökümü ve PDF Rapor Ekranı
│   │   ├── services/               # Çekirdek İş Mantığı & RAG
│   │   │   ├── clauseSegmenter.ts       # 30+ Madde Akıllı Regex Ayrıştırıcı
│   │   │   ├── docxExtractor.ts         # Pako Tabanlı Saf JS DOCX Açıcı
│   │   │   ├── documentBinaryParser.ts  # Base64 & İkili Veri Çözücü
│   │   │   ├── localRagEngine.ts        # Hibrit Cosine + BM25 Vektör Motoru
│   │   │   ├── llmService.ts            # Tek İstekli Batch Gemini & Deterministik Motor
│   │   │   ├── contractAnalysisService.ts # Uçtan Uca Sözleşme Analiz Servisi
│   │   │   ├── pdfReportService.ts      # PDF & Hukuki Denetim Raporu Exporter
│   │   │   └── contractStorage.ts       # Yerel AsyncStorage Kalıcı Hafıza
│   │   └── tokens/                 # Tasarım Sistemi (Renkler, Tipografi, Boşluklar)
│   └── android/                    # Android Native Gradle Projesi
├── teknikaltyapi.yaml               # Proje Teknik Altyapı ve RAG Spesifikasyonu
└── frontend.yaml                   # UI/UX & Ekran Akış Şartnamesi
```

---

## 8. Gizlilik, Veri Güvenliği ve KVKK Uyumu

- **Merkezi Veri Tabanı Yoktur:** Kullanıcının kimlik bilgileri, kira bedeli veya taşınmaz adresi hiçbir merkezi sunucuya depolanmaz.
- **Cihaz İçi Şifreli Depolama:** Analiz geçmişi yalnızca kullanıcının telefonundaki yerel `AsyncStorage` alanında şifreli olarak barındırılır.
- **Sıfır Üçüncü Taraf İzleme:** Uygulama içerisinde kullanıcı takip kodu, telemetri veya üçüncü taraf analitik aracı yer almaz.

---

## 9. Yasal Uyarı

KiraAI, 6098 sayılı Türk Borçlar Kanunu ve ilgili mevzuat hükümleri doğrultusunda sözleşmeleri denetleyen bir yapay zeka destekli ön inceleme aracıdır. Bilgilendirme amaçlı hazırlanmıştır; 1136 sayılı Avukatlık Kanunu kapsamında resmi hukuki danışmanlık veya avukatlık hizmeti yerine geçmez.

---

<p align="center">
  <b>KiraAI</b> — Güvenli Kira Sözleşmeleri İçin Yeni Nesil Akıllı Hukuk Teknolojisi.
</p>
