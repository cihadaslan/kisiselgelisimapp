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
- **Kategori yönetimi (uygulama içinden):** Sağ üstteki **☰ Kategoriler** ile kategori ekle, düzenle, kapat/aç, sil; anahtar kelimeleri değiştir; kendi alıntını, yazını, görselini ya da YouTube bağlantını ekle.
- Tüm değişiklikler telefonda saklanır. İnternet gerekir (görseller ve videolar için).

## Telefonda deneme (Expo Go)

Kod yazmana gerek yok; bilgisayarda bir komut çalıştırıp telefonla QR kodu okutman yeterli.

1. **Telefona Expo Go'yu kur:**
   [iPhone (App Store)](https://apps.apple.com/app/expo-go/id982107779) ·
   [Android (Google Play)](https://play.google.com/store/apps/details?id=host.exp.exponent)
2. **Bilgisayara Node.js kur:** [nodejs.org](https://nodejs.org/) → “LTS” sürümünü indir ve kur.
3. **Projeyi indir:** Bu sayfada yeşil **Code** → **Download ZIP**. ZIP'i aç.
   (Ya da Git biliyorsan: `git clone https://github.com/cihadaslan/kisiselgelisimapp.git`)
4. **Terminali aç ve proje klasörüne gir:**
   - Windows: klasörü aç, adres çubuğuna `cmd` yazıp Enter'a bas.
   - Mac: Terminal'i aç, `cd ` yazıp klasörü pencereye sürükle, Enter'a bas.
5. **Şu iki komutu sırayla çalıştır:**
   ```bash
   npm install
   npx expo start
   ```
6. Ekranda bir **QR kod** çıkacak.
   - **iPhone:** Kamera uygulamasıyla QR kodu okut → “Expo Go'da aç”.
   - **Android:** Expo Go'yu aç → **Scan QR code**.
7. Telefon ve bilgisayar **aynı Wi-Fi ağında** olmalı. Bağlanamazsa `npx expo start --tunnel` dene.

> Not: Expo Go'nun telefondaki sürümü, projenin Expo SDK sürümünü (şu an **SDK 58**) desteklemelidir. Expo Go'yu mağazadan güncel tut.

## İçerikleri ve kategorileri düzenleme

İki yol var:

1. **Uygulama içinden (kolay):** ☰ Kategoriler → bir kategoriye dokun → düzenle ya da “Kendi içeriğini ekle”. Bu değişiklikler yalnızca o telefonda saklanır.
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
