# Talaş Atölye: mağaza yayını ve gelir rehberi

Uygulama kimliği (paket adı): `com.talasatolye.app`. İlk yüklemeden sonra değiştirilemez; başka bir ad istiyorsan `capacitor.config.json` içinde şimdi değiştir.

Gelir üç yoldan gelir: **reklam** (AdMob, yalnız mağaza uygulamasında, Premium'da yok), **Premium abonelik** (RevenueCat ile Google Play ve App Store satın alması), **ortaklık bağlantıları** (malzeme ve alet listelerinde Amazon "Satın al"). Web sürümü şimdilik ücretsiz ve reklamsızdır (`ticari.js` → `TICARI.webAllFree`).

## Paintline ile ortak hesaplar (2026-11-10)

Paintline için açılan hesaplar Talaş'ta da kullanılır; yeni hesap değil, aynı hesapta yeni uygulama açılır.

| Hesap | Talaş için durum | Yapılacak |
|---|---|---|
| Google Play Console (EB Design TR) | Ortak, hazır | "Uygulama oluştur" → Talaş Atölye, paket `com.talasatolye.app`. Ödeme profili, satıcı adı, %15 ücret programı hesap düzeyinde geçerli. Kişisel hesap kuralı her yeni uygulama için yine 12 test kullanıcısı / 14 gün ister; Paintline'ın test listesi yeniden kullanılabilir. |
| Apple Developer (Team ID `775SY2VSNK`) | Ortak, hazır | 2026-11-11: paket kimliği `com.talasatolye.app` kaydedildi (In-App Purchase varsayılan açık); App Store Connect kaydı "Talaş Atölye: Ahşap Projeler" (Apple ID 6833600302, SKU talas-ios, ana dil Türkçe). Paid Apps, banka, W-8BEN ve Küçük İşletme hesap düzeyinde, yeniden yapılmaz. |
| App Store Connect API anahtarı | Ortak | Key ID `UM5XAZ929H`, Issuer ID `197b8898-eade-4118-9bb4-08a9436a3483`, Team ID `775SY2VSNK`. Talaş deposuna `APPLE_TEAM_ID`, `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` gizli değerlerini kullanıcı ekler (`.p8` dosyası kullanıcıda). Yükleme: Actions > "iOS App Store" (`.github/workflows/ios.yml`). |
| AdSense (PUB-6247665234607957) | Ortak ödeme hesabı | AdMob, aynı Google hesabıyla açılınca bu yayıncı kimliğine ve ödeme profiline bağlanır; AdMob'a ilk girişte kayıt formu çıkar. |
| Android yükleme anahtarı | Paintline'ınki `boya-yolu/android/paintline-upload.jks` | Aynı anahtar Talaş'ta da kullanılabilir (Google izin verir); daha güvenlisi Talaş için ayrı anahtar. Şifreleri GitHub gizli değerlerine sen girersin. |
| RevenueCat | Paintline kullanmıyor | Yeni ücretsiz hesap gerekir. |
| Amazon Ortaklık | Paintline kullanmıyor | Yeni başvuru gerekir (isteğe bağlı). |

**Play Console (2026-11-10):** Uygulama oluşturuldu: "Talaş Atölye: Ahşap Projeler", `com.talasatolye.app`, varsayılan dil tr-TR, uygulama, ücretsiz (uygulama kimliği 4972176167883117271). Doldurulanlar (2026-11-10): gizlilik politikası, reklam (var), reklam kimliği (reklam + analiz), resmi kurum/finans/sağlık (hayır), içerik derecelendirmesi (PEGI 3 / Tüm yaşlar, uygulama içi satın alma), mağaza ayarları (Ev ve dekorasyon, mobilyaaser@gmail.com, site), varsayılan mağaza girişi (tr-TR metinler, simge, tanıtım görseli, 5 ekran görüntüsü; simge, tanıtım ve fotoğraflı 3 ekran yapay zekâ etiketli), veri güvenliği taslağı (yaklaşık konum, cihaz kimliği, uygulama etkileşimleri, teşhis: toplanır+paylaşılır, reklam/analiz; işlem geçmişi: toplanır, isteğe bağlı, uygulama işlevi; aktarımda şifreli; hesap yok). Tamamlanan (2026-11-10): oturum açma bilgileri (kullanıcı), hedef kitle 16+, veri güvenliği, satıcı durumu + koşullar bağlantısı. Kapalı test (Alpha): 178 ülke, test listesi "Paintline testcileri" (15 kişi), geri bildirim mobilyaaser@gmail.com, sürüm 2 (1.0) AAB (Capacitor 8, hedef SDK 36) yüklendi ve kaydedildi. 16 değişiklik kullanıcı onayıyla incelemeye gönderildi (2026-11-10; Google ön kontrolleri bitince otomatik iletilir). 2026-11-11: inceleme geçti, Alpha kanalı etkin (sürüm 2). Katılma bağlantıları: web https://play.google.com/apps/testing/com.talasatolye.app · Android https://play.google.com/store/apps/details?id=com.talasatolye.app. Sırada: 12 test kullanıcısı / 14 gün. 2026-11-11: sürüm 3 (versionCode 3, AdMob + RevenueCat, testAds açık) bulutta imzalı derlendi (Actions çalışması 43055206392, `talas-android` çıktısı); Kullanıcı Alpha kanalına yükledi, sürüm notu eklendi; incelemeye gönderilmeyi bekliyor. Hizmet hesabı Play kullanıcılarında etkin, JSON RevenueCat panelinde yüklü; satın alma doğrulaması izin yayılımını (24-36 saat) bekliyor.

## Senin yapacakların (sırayla)

1. **Hesaplar**
   - Google Play Console geliştirici hesabı: tek seferlik 25 USD. Kişisel hesapta Google, yayından önce 12 kişilik 14 günlük kapalı test ister.
   - Apple Developer Program: yıllık 99 USD.
   - AdMob hesabı (admob.google.com), RevenueCat hesabı (ücretsiz başlangıç), Amazon Ortaklık Programı (ortaklik.amazon.com.tr).
   - Gelir alacağın için vergi mükellefiyeti gerekir (şahıs şirketi ya da mevcut şirket); mali müşavirine danış.
2. **Yasal metinler:** ✓ Dolduruldu (2026-11-10): EB DESİGN TR, Ortaca/Muğla adresi, mobilyaaser@gmail.com. Mağaza kayıtlarında "iletişim e-postası" ve "gizlilik politikası" olarak bunları kullan. Adresler: `https://edonardo-creator.github.io/talas/gizlilik.html` ve `.../kosullar.html`.
3. **AdMob:** ✓ 2026-11-10 kuruldu (Android `~3537180394` / banner `/1453767529`, iOS `~7364744769` / banner `/9719445366`; koda yazıldı). ✓ 2026-11-17 app-ads.txt yayında: https://edonardo-creator.github.io/app-ads.txt (ayrı herkese açık depo `edonardo-creator/edonardo-creator.github.io`, yalnız bu dosya; mağazadaki geliştirici sitesi edonardo-creator.github.io/talas olmalı). ✓ 2026-12-11 iOS App Store kaydına bağlandı; ödüllü birimler: Android `/4518690199`, iOS `/5844601348`. Kalan: Play yayını sonrası AdMob'da Android için "Mağaza ekle" ile uygulamayı bağla, onay gelince `testAds: false`; GDPR mesajı. Eski not: Android ve iOS için iki uygulama oluştur, her birinde bir "Uyarlanabilir banner" reklam birimi aç.
   - Uygulama kimliklerini `android/app/src/main/AndroidManifest.xml` (`APPLICATION_ID`) ve `ios/App/App/Info.plist` (`GADApplicationIdentifier`) dosyalarına yaz; şu an Google test kimlikleri var.
   - Banner kimliklerini `ticari.js` → `TICARI.admob` içine yaz, yayından önce `testAds: false` yap.
   - AdMob > Gizlilik ve mesajlaşma bölümünde GDPR onay mesajını ve iOS izleme açıklamasını oluştur.
4. **Satın alma ürünleri** (Play Console > Abonelikler ve App Store Connect > Abonelikler, aynı kimliklerle):
   - `talas_premium_aylik` (aylık), `talas_premium_yillik` (yıllık); istersen `talas_premium_omur` (tek seferlik, ömür boyu).
   - Önerilen fiyat: aylık 49,99 TL, yıllık 349,99 TL (yaklaşık %40 indirim), ömür boyu 899,99 TL.
5. **RevenueCat:** ✓ Android kısmı 2026-11-11 kuruldu (abonelik `talas_premium` aylık 49,99 / yıllık 349,99 TL; yetki `premium`; `default` teklif; anahtar koda yazıldı). Hizmet hesabı: Google Cloud `paintline-513412` projesinde `revenuecat@paintline-513412.iam.gserviceaccount.com` (Pub/Sub Admin + Monitoring Viewer; Play Developer, Reporting, Pub/Sub API'leri açık). JSON anahtarı yalnız kullanıcının bilgisayarında, repoya konmaz. Kalan: Play Console'da daveti gönder (hesap izinleri: uygulama bilgisi, finansal veri, sipariş/abonelik yönetimi), JSON'u RevenueCat'e yükle, iOS. Eski not: Projeye Play ve App Store uygulamalarını bağla, ürünleri içe aktar, `premium` adlı yetki (entitlement) oluşturup ürünleri ona ekle, `default` teklifine paketleri koy. Genel SDK anahtarlarını (`goog_...`, `appl_...`) `ticari.js` → `TICARI.revenuecat` içine yaz.
6. **Amazon takip kimliği:** `ticari.js` → `TICARI.affiliate.amazonTag`.
7. **Android imza anahtarı** (bir kez; dosyayı ve şifreyi güvenli sakla, kaybedersen güncelleme yayınlayamazsın):
   - Android Studio > Build > Generate Signed Bundle ile oluştur, ya da Java kuruluysa: `keytool -genkey -v -keystore upload.jks -alias talas -keyalg RSA -keysize 2048 -validity 10000`.
   - GitHub deposu > Settings > Secrets > Actions altına `ANDROID_KEYSTORE_BASE64` (dosyanın base64 hali), `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` ekle. Play App Signing'i açık bırak.
8. **Derleme:** GitHub > Actions > "Mobil derleme" > Run workflow.
   - Android: deneme için `app-debug.apk`, Play için `app-release.aab` üretilir.
   - iOS: bulutta yalnız derleme denetimi yapılır. App Store'a yüklemek için Mac'te Xcode (`npx cap open ios` > Product > Archive) ya da Codemagic gibi bir bulut hizmeti ve Apple sertifikası gerekir.
9. **Mağaza kayıtları:** Aşağıdaki metinleri, ekran görüntülerini, veri güvenliği ve yaş derecelendirmesi yanıtlarını gir; önce kapalı testte dene, sonra yayına al.

**App Store (2026-11-11):** Kayıt "Talaş Atölye: Ahşap Projeler" (Apple ID 6833600302). Doldurulanlar: tanıtım metni, açıklama, anahtar kelimeler, destek/pazarlama adresi, telif "2026 EB Design TR", alt başlık "Kesim listesi ve yapım planı", kategori Yaşam Tarzı, yaş 4+ (reklam: evet), fiyat ücretsiz, 148 ülke (AB'nin 27 ülkesi yok, Paintline gibi), gizlilik URL ve 7 veri türü (konum, cihaz kimliği, reklam verisi: izleme; ürün etkileşimi, satın alma, çökme, performans: izleme yok; hiçbiri kimliğe bağlı değil). Ekran görüntüleri: 6,3" iPhone (1206×2622, `talas-magaza/appstore-6.3-1206x2622/`) ve 13" iPad, beşer. İnceleme iletişimi Paintline'dakiyle aynı, giriş gerekmez, İngilizce inceleme notu yazıldı. Abonelik grubu "Talas Premium": `talas_premium_aylik` (1 ay, ₺49,99) ve `talas_premium_yillik` (1 yıl, ₺349,99), 175 ülke, Türkçe ad/açıklama. Derleme: macos-26 ve macos-15 (arm) kuyruğu dolu, `macos-15-intel` ile çalışıyor. Abonelik grubu Türkçe adı "Talaş Premium"; iki aboneliğe inceleme görüntüsü `talas-magaza/appstore-inceleme/premium-ekrani.png` (uygulamanın Premium ekranı, App Store metniyle). RevenueCat iOS: "Talaş Atölye (iOS)" (app6fd0036d99), uygulama içi satın alma anahtarı kullanıcı yükledi (Key ID W35S6HBY5Q, dosya yalnız kullanıcıda), SDK anahtarı `ticari.js`'te; ürünler `talas_premium_aylik`/`_yillik` `premium` yetkisine ve `default` teklifinin aylık/yıllık paketlerine bağlı. Derleme 3 (anahtarsız, yalnız deneme) ve derleme 4 (anahtarlı) yüklendi. Gizlilik etiketi ve içerik hakları ("Yes") kullanıcı tarafından onaylandı. Derleme 4 sürüme bağlandı, yayın elle. 2026-11-11 kullanıcı incelemeye gönderdi (iOS 1.0 (4) + Talas Premium grubu + 2 abonelik), durum "Waiting for Review"; onay gelince yayını kullanıcı başlatır. 2026-11-13 Apple 3.1.2 (açıklamada EULA yok) ile durdurdu; 2026-11-14 açıklama düzeltilip yeniden gönderildi. 2026-11-19 Apple 2.1(a) ile reddetti (iPad'de "Fotoğraf Çek" çöküyor: Info.plist'te kamera izin metni yoktu); düzeltildi; derleme 5 yüklendi ve sürüme bağlandı (derleme 4 çıkarıldı), yeniden gönderme kullanıcıda. Aynı gün Çin satış ülkelerinden çıkarıldı (147 ülke).

## Mağaza metinleri

**Ad (30 karakter):** Talaş Atölye: Ahşap Projeler

**Kısa açıklama (80 karakter):** Ölçüyü gir; kesim listesi, plaka yerleşimi ve adım adım ahşap yapım planı hazır.

**Uzun açıklama:**

Talaş Atölye, ahşapla bir şey yapmak isteyen herkes için ölçüsü ayarlanabilir proje kütüphanesidir. Kitaplıktan bahçe bankına, çocuk mobilyasından atölye tezgâhına 177 ürün ve 288 model seni bekliyor.

Ölçüyü değiştir, gerisini Talaş hesaplasın:
• Parça parça kesim listesi ve numaralı çizimler
• Kereste ve plaka yerleşimi, en az fireyle; artan parçalar
• Malzeme ve hırdavat listesi, maliyet tahmini
• Gereken aletler; elindekileri işaretle, eksiklerini gör
• Ön, yan ve üst görünüşlü planlar
• Adım adım, resimli yapım kılavuzu ve güvenlik uyarıları
• Ağaç türleri, birleştirmeler ve alet rehberi

Kesim listesini ebatlama servisine, alışveriş listesini hırdavatçıya tek dokunuşla gönder. Favorilerini ve yarım kalan projelerini Atölyem'de takip et.

İlk yapım kılavuzu ücretsiz; diğerleri kısa bir reklam izleyerek ya da Premium ile açılır. Kesim listesi, malzeme ve planlar her projede ücretsizdir.

Talaş Premium ile bütün kılavuzları aç, reklamsız kullan, kesimden artan parçaları sakla ve yeni projelerin önce onlardan kesilsin, her parçanın sana kaça mal olduğunu gör.

Ürün fotoğrafları yapay zekâ ile üretilmiş ilham görselleridir; yapım için çizim ve ölçüler esas alınır.

Talaş Premium aylık ve yıllık, otomatik yenilenen abonelik olarak sunulur. Ödeme Apple hesabından alınır; abonelik, dönem bitmeden en az 24 saat önce iptal edilmezse yenilenir. Aboneliği App Store hesap ayarlarından yönetip iptal edebilirsin.

Kullanım Koşulları (EULA): https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
Talaş kullanım koşulları: https://edonardo-creator.github.io/talas/kosullar.html
Gizlilik politikası: https://edonardo-creator.github.io/talas/gizlilik.html

> App Store açıklamasının sonundaki abonelik paragrafı ve bağlantılar zorunludur (Apple 3.1.2: otomatik yenilenen abonelikte açıklamada EULA bağlantısı). Play açıklamasında "Apple hesabından" yerine "Google Play hesabından" yazılabilir ya da bu kısım çıkarılabilir.

**Kategori:** Ev ve Bahçe (Play) · Yaşam Tarzı (App Store). **Etiketler:** ahşap, marangoz, kendin yap, mobilya, kesim listesi.

## Veri güvenliği (Play) ve gizlilik etiketi (App Store) yanıtları

- **Toplanan veriler:**
  - Cihaz ya da diğer kimlikler (reklam kimliği, AdMob): reklam ve analiz için, üçüncü tarafla paylaşılır.
  - Satın alma geçmişi (RevenueCat): uygulama işlevi için.
  - Yaklaşık konum (IP'den, AdMob): reklam için.
- **Toplanmayan veriler:** ad, e-posta, kişiler, fotoğraflar (cihazdan çıkmaz), sağlık, finans bilgisi.
- **Diğer yanıtlar:**
  - Veriler aktarımda şifrelenir.
  - Hesap olmadığı için hesap silme gerekmez; yerel veriler uygulama silinince gider.
  - Apple "Takip": evet (yalnız izin verilirse, AdMob).
- **Yaş derecelendirmesi:** Herkes / 4+ (şiddet, kumar, kullanıcı içeriği yok; reklam var). Hedef kitle: 18 yaş ve üstü (Play "Hedef kitle" bölümünde çocukları seçme; seçersen Aileler politikası ve sertifikalı reklam ağları gerekir).
- **Reklam içerir:** evet.

## Ekran görüntüleri

- **Gereken boyutlar:**
  - Play: en az 2 telefon görüntüsü (1080×1920), 512×512 simge (`assets/app-icon-512.png`), 1024×500 tanıtım görseli.
  - App Store: 6,9" (1320×2868) ve 6,5" (1284×2778) iPhone görüntüleri; uygulama iPad'de de çalıştığı için 13" iPad (2064×2752) görüntüleri de zorunlu.
- **Önerilen ekranlar:** Ana sayfa, bir ürün sayfası (fotoğraf + çizim), Kesim sekmesi (plaka yerleşimi), Yapım adımı, Atölyem.
- **Hazır (2026-11-09):** `Projeler/talas-magaza` klasöründe (depoya alınmadı): `play-1080x1920/`, `appstore-6.9-1320x2868/`, `appstore-6.5-1284x2778/`, `appstore-ipad-13-2064x2752/` içinde beşer ekran (1-kesfet … 5-atolyem) ve `play-tanitim-1024x500.png`. Tanıtım görselinin kaynağı `tanitim.html`.

## Kod tarafı (hazır)

- `ticari.js`: reklam (AdMob, alt menünün ya da eylem çubuğunun üstünde banner), Premium (RevenueCat), satın alma ekranı, kilitler (artan parça takibi, parça başına maliyet) ve Amazon bağlantıları.
- `capacitor.config.json`, `android/`, `ios/`: Capacitor 6 projeleri; web kodu `python tools/pages.py` ile `docs/`'a üretilir, `npx cap sync` ile uygulamaya kopyalanır.
- `.github/workflows/mobil.yml`: bulutta Android APK/AAB ve iOS derleme denetimi.
