# ✨ İlham — Kişisel Gelişim Uygulaması

Kişisel gelişim, pozitif odak ve ilham için basit bir mobil uygulama. Tek bir büyük butona
basıyorsun; rastgele bir kategoriden bir alıntı, kısa bir yazı, bir olumlama görseli ya da bir
video karşına çıkıyor.

**iOS ve Android** için tek kod tabanıyla ([Expo](https://expo.dev) / React Native) yazıldı.

*English summary: A simple Expo (iOS + Android) app. Tap one big button to get a random quote,
short text, affirmation image or YouTube video from personal-growth categories you can edit.*

## Özellikler

- **Tek buton, rastgele ilham:** Her basışta açık kategorilerden biri ve içinden bir içerik seçilir. Aynı içerik arka arkaya gelmez.
- **8 varsayılan kategori:** Rezonans kanunu, Varoluş seçimi, Bereket bilinci, Bolluk bilinci, Öz değer, Öz sevgi, Öz güven, Çekim yasası.
- **İçerik türleri:** Alıntı · Yazı · Olumlama görseli · Video · Kısa video · Keşfet (anahtar kelimeyle YouTube/web araması).
- **Kategori yönetimi:** **☰ Menü → Kategoriler** ile kategori ekle, düzenle, kapat/aç, sil; anahtar kelimeleri değiştir; kendi alıntını, yazını, görselini ya da YouTube bağlantını ekle.
- **Hatırlatıcılar:** Her gün belirli saatlerde ya da her N saatte bir bildirim; her bildirimde farklı bir söz, yazı ya da olumlama.
- **Favoriler ve Paylaş:** ♡ ile kaydet, ↗ ile WhatsApp/Instagram vb. üzerinden paylaş.
- **Günün niyeti** ve **Kanıt defteri:** Güne bir niyetle başla; hayatındaki küçük kanıtları (tesadüfler, güzel anlar) kaydet.
- **Frekans kontrolü:** Nasıl hissettiğini seç; bir üst basamağa çıkaran düşünce, küçük bir adım ve içerik önerisi al.
- **Nefes molası:** Kutu nefesi, 4-7-8, sakin nefes (1/3/5 dk) ve **🎧 Karın nefesi**: gözler kapalı, sadece sesle takip edilen 30 dakikalık seans (alış/veriş süresi ayarlanabilir, kilitli ekranda da çalar).
- **Hayal panosu:** Galeriden görsel ekle, hayalini gerçekleşmiş gibi yaz.
- **21 günlük yolculuklar:** Her kategori için 21 gün; her gün küçük bir görev ve bir düşünce. Her gün yeni gün açılır.
- **Günün sözü widget'ı (Android):** Ana ekrana ekle; her gün yeni bir söz, “↻ Yenile” ile başkası, “🌬️ 1 dk nefes” ile tek dokunuşla nefes egzersizi.
- **Hedefler ve alışkanlıklar:** Günlük alışkanlıklar (her birinin kendi serisi ve haftalık şeridi), adımlara bölünmüş hedefler.
- **Günlük:** Her gün değişen yönlendirici soru (60+ soru), geçmiş yazılarda arama.
- **30 günlük programlar:** Öz değer, Bolluk bilinci, Sakin zihin; her gün kısa içerik + görev + soru. Kaçırılan gün programı bozmaz.
- **Aylık gelişim karnesi:** Aktif gün, rutin, ruh hali, alışkanlık oranı, kanıt ve günlükten otomatik özet; geçen ayla kıyas.
- **Akıllı hatırlatıcı:** Uygulamayı en çok açtığın saati öğrenir; o gün henüz bir şey yapmadıysan o saatte hatırlatır.
- **Favori klasörleri ve Olumlamalarım:** Favorileri klasörlere ayır; kendi olumlamalarını yaz ve sesli dinle (1×/3×/5× tekrar).
- **Söz kartı:** Söz ve olumlamaları 6 arka plan ve 4 yazı stiliyle kare görsel olarak paylaş.
- **Uygulama kilidi:** 4 haneli PIN ve parmak izi / yüz tanıma.
- **Kendiliğinden büyüyen içerik:** İçerikler [Google E-Tablolar tablosundan](https://docs.google.com/spreadsheets/d/142MZwj20p5d3y-HhYA8HTxdBejbPbM8UeWZ-X2FuBqE/edit) gelir; tabloya eklenen satırlar yeni APK gerekmeden uygulamada görünür. Tablo her 2 günde bir otomatik büyür.
- **Yedekleme:** Tüm verini tek dosya olarak dışa aktar, yeni telefonda geri yükle (geri yüklemeden önce içindekiler gösterilir; son yedek tarihi takip edilir).
- Tüm değişiklikler telefonda saklanır. İnternet gerekir (görseller ve videolar için).

## Android telefona kurulum

Bilgisayar ya da hesap gerekmez; her şey telefondan yapılır.

1. Telefonundan [Releases sayfasını](https://github.com/cihadaslan/kisiselgelisimapp/releases/latest) aç (GitHub hesabınla giriş yapmış olmalısın).
2. **Assets** bölümündeki **Ilham-vX.Y.Z.apk** dosyasına dokun ve indir.
3. İndirme bitince bildirime ya da **Dosyalar → İndirilenler** içindeki APK'ya dokun.
4. Telefon “Bilinmeyen uygulamalar” uyarısı verirse **Ayarlar**'a dokun, tarayıcın (ör. Chrome) için **Bu kaynaktan izin ver**'i aç, geri dön.
5. **Yükle**'ye dokun. Google Play Protect uyarı verirse **Yine de yükle**'yi seç (uygulama mağazadan gelmediği için bu uyarı normaldir).
6. Ana ekrandaki **İlham** simgesiyle uygulamayı aç.

Yeni sürüm çıktığında aynı adımlarla yenisini kurman yeterli; eski sürümün üzerine yüklenir, ayarların korunur.

> iPhone için: Apple, mağaza dışından uygulama kurmaya izin vermez. iPhone sürümü için yıllık ücretli bir Apple Geliştirici hesabı ve App Store / TestFlight gerekir.

APK, `main` dalına her gönderimde GitHub Actions tarafından otomatik derlenir ve Release'e eklenir ([.github/workflows/android-apk.yml](.github/workflows/android-apk.yml)).

## Geliştirirken deneme (Expo Go, bilgisayar gerekir)

1. Telefona Expo Go'yu kur: [iPhone](https://apps.apple.com/app/expo-go/id982107779) · [Android](https://play.google.com/store/apps/details?id=host.exp.exponent)
2. Bilgisayarda [Node.js LTS](https://nodejs.org/) kurulu olsun; proje klasöründe `npm install` ve `npx expo start` çalıştır.
3. Çıkan QR kodu telefonla okut (aynı Wi-Fi ağında olmalısınız).

## İçerikleri ve kategorileri düzenleme

Üç yol var:

0. **Google E-Tablolar (önerilen, yeni APK gerekmez):** [İlham – İçerikler](https://docs.google.com/spreadsheets/d/142MZwj20p5d3y-HhYA8HTxdBejbPbM8UeWZ-X2FuBqE/edit) tablosunun `Icerikler` sekmesine satır ekle (sütunların açıklaması `Nasil` sekmesinde). Uygulama açılışta (en çok 3 saatte bir) tabloyu indirir. Tablodaki içerik, uygulamayla gelen `items.json` yerine geçer; tablo okunamazsa `items.json` kullanılır.
1. **Uygulama içinden (kolay):** ☰ Menü → Kategoriler → bir kategoriye dokun → düzenle ya da “Kendi içeriğini ekle”. Bu değişiklikler yalnızca o telefonda saklanır.
2. **Dosyadan (herkes için varsayılan içerik):**
   - Kategoriler: [`src/content/categories.json`](src/content/categories.json)
   - İçerikler: [`src/content/items.json`](src/content/items.json)

   Örnek içerikler:
   ```json
   { "id": "sab-q1", "categoryId": "sabir", "type": "quote", "text": "Sabır acıdır, meyvesi tatlıdır.", "author": "" }
   { "id": "sab-y1", "categoryId": "sabir", "type": "youtube", "videoId": "VIDEO_ID", "title": "Başlık", "speaker": "Konuşmacı", "short": false }
   { "id": "sab-a1", "categoryId": "sabir", "type": "image", "text": "Her şey zamanında güzel.", "imageSeed": "sabir-deniz" }
   ```
   Değiştirdikten sonra `npm run validate-content` ile dosyaları kontrol edebilirsin.

## İçerik kaynakları ve telif

- **Yazılar ve olumlamalar** bu uygulama için özgün olarak yazıldı.
- **Alıntılar** kamu malı olmuş klasik düşünürlerden (Marcus Aurelius, Epiktetos, Cicero, Lao Tzu, Oscar Wilde) ve kısa alıntı olarak Viktor Frankl ile Jean-Paul Sartre'dan; kaynak belirtilerek.
- **Videolar** yalnızca resmi **TED, TEDx ve TED-Ed** YouTube kanallarından, YouTube'un kendi gömülü oynatıcısıyla gösterilir (video dosyası kopyalanmaz). Birçoğunda Türkçe altyazı vardır (oynatıcıdaki ⚙ ayarlarından açılabilir).
- **Görseller** [Lorem Picsum](https://picsum.photos) üzerinden [Unsplash lisanslı](https://unsplash.com/license) telifsiz fotoğraflardır.

## Geliştirici notları

| Komut | Ne yapar |
| --- | --- |
| `npm start` | Geliştirme sunucusunu açar (Expo Go için QR kod) |
| `npm test` | Birim testleri |
| `npm run typecheck` | TypeScript tip kontrolü |
| `npm run lint` | Kod stili kontrolü |
| `npm run validate-content` | İçerik JSON dosyalarını doğrular |

Klasör yapısı:

```
App.tsx                     Giriş noktası
src/content/                Varsayılan kategoriler ve içerikler (JSON)
src/lib/                    Rastgele seçim, veri birleştirme, kayıt
src/components/             İçerik kartı, YouTube oynatıcı
src/screens/                Ana ekran, kategori yönetimi
```

Sürümler [GitHub Releases](https://github.com/cihadaslan/kisiselgelisimapp/releases) sayfasında, değişiklikler [CHANGELOG.md](CHANGELOG.md) dosyasında (Türkçe + İngilizce).
