# 📱 Google Play Store Ekran Görüntüsü (Screenshot) Metinleri ve Tasarım Rehberi

Bu dosya, **Kira Sözleşme Mevzuat** uygulamasının Google Play Store mağaza görsel şablonları (Figma, Canva, Photoshop vb.) için hazırlanmış 15 adet hazır başlık, alt açıklama ve tasarım ipucunu içerir.

---

| No | Ekran Adı | Ana Başlık (Bold / Vurgulu) | Alt Başlık (Açıklayıcı) | Önerilen Ekran / Görsel İçeriği |
| :-: | :--- | :--- | :--- | :--- |
| **01** | **Giriş / Karşılama** | Kira Sözleşmenizi İmzalamadan Önce Yapay Zekayla Denetleyin! | 6098 sayılı Türk Borçlar Kanunu standartlarında gizli riskleri saniyeler içinde yakalayın. | Ana sayfa (`HomeScreen`) genel görünümü ve hero skor alanı |
| **02** | **Belge Yükleme** | Word (.docx), PDF veya Metin Yapıştırarak Kolayca Yükleyin | Sözleşmenizi tek dokunuşla tarayıp madde madde analize hazır hale getirin. | Yükleme ekranı (`UploadDropzone` & Metin Yapıştır Modalı) |
| **03** | **Canlı RAG Analizi** | 1.5 Saniyede 30'dan Fazla Maddeyi Ayrıştırın | Tek istekli yapay zeka mimarisiyle tüm sözleşmenin hukuki haritasını çıkarın. | 4 aşamalı dikey ilerleme ekranı (`UploadProcessingScreen`) |
| **04** | **Dinamik Risk Skoru** | Sözleşmenizin Genel Risk Puanını Anında Görün | Renkli güvenlik etiketleriyle riskli, uyarı niteliğinde ve güvenli maddeleri filtreleyin. | Radial Skor (0-100) ve Renkli Risk Filtreleme Çipleri |
| **05** | **Kira Artış Sınırı (TBK 344)** | Yasal Sınırı Aşan Keyfi Kira Zamlarına Son! | TÜFE 12 aylık ortalama tavanını aşan tüm maddeleri ve keyfi zam şartlarını yakalayın. | Madde 3.2 Keyfi Kira Artışı Kırmızı Risk Kartı |
| **06** | **Cezai Şart Yasağı (TBK 346)** | 500.000 TL'lik Geçersiz Cezai Şartları İptal Edin | Kiracı aleyhine konulan fahiş ceza ve peşin muacceliyet tuzaklarını tespit edin. | Madde 8.1 500.000 TL Cezai Şart Kırmızı Risk Kartı |
| **07** | **Depozito Güvencesi (TBK 342)** | Depozitoda 3 Ay Sınırı ve Vadeli Hesap Koruması | 3 ayı aşan depozito taleplerini ve şahsi hesaba alma hilelerini denetleyin. | Madde 4.1 100.000 TL Depozito Risk Kartı |
| **08** | **Tahliye Taahhüdü (TBK 352)** | Geçersiz Tahliye Taahhütnamesi Oyunlarına Düşmeyin! | Sözleşmeyle aynı gün imzalatılan baskı altındaki taahhütlerin geçersizliğini öğrenin. | Tahliye Taahhüdü Emsal Yargıtay HGK Karar Kartı |
| **09** | **Onarım & Masraflar (TBK 301)** | Kombi, Çatı ve Dış Cephe Masrafı Ev Sahibine Aittir | Yapısal esaslı onarım giderlerinin kiracıya yüklenmesini yasal olarak engelleyin. | Madde 6.1 Çatı/Asansör Masrafları Uyarı Kartı |
| **10** | **Revizyon Şablonları** | Hukuka Aykırı Maddeler İçin Hazır Revizyon Şablonları | Yasalara uygun alternatif madde metinleriyle sözleşmenizi güvenli hale getirin. | `✍️ Önerilen Düzeltme` yeşil kutusu açık haldeki kart |
| **11** | **Resmi Kanun Maddeleri** | Tıklanabilir Kanun Atıfları ve Mevzuat.gov.tr Erişimi | Her risk analizinin arkasındaki resmi kanun metnini ve Yargıtay emsalini inceleyin. | `⚖️ Kanundaki Karşılığı` Tıklanabilir Detay Modalı |
| **12** | **PDF Rapor İndirme** | Tek Tıkla A4 Formatında Hukuki Denetim Raporu İndirin | Renkli etiketli profesyonel raporunuzu kaydedin; WhatsApp ve e-posta ile paylaşın. | A4 formatında oluşturulan şık HTML/PDF rapor önizlemesi |
| **13** | **20+ Rehber İpucu** | 20 Kapsamlı Rehber ve Yargıtay Emsal Kararları | 5 yıllık kira tespiti, evcil hayvan, boya-badana ve aidat haklarınıza anında erişin. | `DidYouKnowScreen` kategori filtreli ipucu kartları |
| **14** | **14 Sayfalı Onboarding** | Adım Adım Rehberle Haklarınızı Keşfedin | İstediğiniz an ana sayfadaki "?" butonuna dokunarak rehber turunu tekrar açın. | `OnboardingScreen` 14 adımlı renkli kart ekranı |
| **15** | **%100 Gizlilik & KVKK** | Sıfır Sunucu Kaydı ve Cihaz İçi Otomatik Kimlik Maskeleme | T.C. Kimlik No, İsim, IBAN ve Telefon bilgileriniz asla kaydedilmez ve paylaşılmaz. | `LegalDisclaimerScreen` ve Güvenlik Güvencesi Kartı |

---

### 🎨 Görsel Tasarım İpuçları:
1. **Çözünürlük:** Google Play Store için önerilen dikey format `1080 x 1920 px` veya `1242 x 2688 px` (9:16 oran).
2. **Arka Plan Rengi:** Koyu Safir Lacivert (`#0F172A`), Modern Gece Grisi (`#1E293B`) veya Ferah Beyaz/Açık Gri (`#F8FAFC`).
3. **Tipografi:** Ana başlıklar kalın ve yüksek kontrastlı (`#FFFFFF` veya `#0F172A`), alt açıklamalar `#94A3B8` veya `#475569`.
4. **Vurgular:** Riskler için kırmızı (`#DC2626`), güvenlik için zümrüt yeşili (`#16A34A`), yapay zeka için kobalt mavisi (`#2563EB`).
