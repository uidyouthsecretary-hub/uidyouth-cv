# UID Gençlik Kolları – Özgeçmiş Formu (Firebase + GitHub)

- **index.html**: paylaşacağınız link. Açan herkes boş bir form görür, doldurur, kaydeder ve isterse kendi CV'sini PDF olarak indirir. Sayfa yenilenince form sıfırdan başlar. Aynı anda çok sayıda kişi birbirinden bağımsız doldurabilir.
- **admin.html**: sadece sizin girdiğiniz sayfa. Gelen bütün CV'leri, kimin ne zaman doldurduğunu ve son düzenleme tarihini listeler. Bir CV'yi açıp sadece değişen alanı (örn. telefon) düzeltebilir, silebilir ve PDF indirebilirsiniz.

Link GitHub Pages'te, CV'ler ve fotoğraflar Firebase Firestore'da durur. Hepsi ücretsiz planda (Spark) çalışır, kredi kartı gerekmez.

## Kurulum

### A. Firebase
1. https://console.firebase.google.com → **Proje oluştur** → ad: `uid-cv`. Google Analytics'i kapatabilirsiniz.
2. Sol menü **Build → Firestore Database → Create database**.
   - Konum: **eur3 (Europe)** veya **europe-west3 (Frankfurt)**. Bu sonradan değiştirilemez.
   - **Production mode** seçin → **Create**.
3. Sol menü **Build → Authentication → Get started → Sign-in method → Email/Password** → **Enable** → Save.
4. **Authentication → Users → Add user**: kendi e-postanız ve bir şifre. Oluşan satırdaki **User UID**'yi kopyalayın.
5. `firebase/firestore.rules` dosyasını not defteriyle açın, `ADMIN-UID-BURAYA` yazısını kopyaladığınız UID ile değiştirin.
   Firestore Database → **Rules** sekmesindeki her şeyi silin, dosyanın tamamını yapıştırın → **Publish**.
6. Sol üstte ⚙ **Project settings → General → Your apps** → **</>** (Web) simgesi → takma ad `uid-cv` → **Register app** (Hosting kutusunu işaretlemeyin).
   Gösterilen `firebaseConfig` içindeki değerleri `config.js` dosyasına kopyalayın (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId).

> `config.js`'teki değerlerin herkese görünmesi normaldir. Güvenliği kurallar sağlar: herkes sadece **yeni CV gönderebilir**, sadece sizin UID'niz **okuyabilir, düzenleyebilir, silebilir**.

### B. GitHub Pages
1. github.com → **+ → New repository** → ad: `uid-cv`, **Public** → Create.
2. **uploading an existing file** → bu klasörün **içindekileri** sürükleyin (index.html, admin.html, config.js, README.md, assets ve firebase klasörleri) → **Commit changes**.
3. **Settings → Pages → Deploy from a branch → main / (root) → Save**. 1–2 dakika sonra link: `https://KULLANICIADINIZ.github.io/uid-cv/`
4. Firebase'e dönün: **Authentication → Settings → Authorized domains → Add domain** → `KULLANICIADINIZ.github.io`.

### C. Test
1. Form linkini açın, deneme bir CV doldurup kaydedin, PDF'ini indirin.
2. `…/uid-cv/admin.html` açın, A.4'teki e-posta ve şifreyle girin. Deneme CV'si listede olmalı. PDF indirip silin.
3. Çalışıyorsa sadece form linkini paylaşın.

## Sorun giderme
- **"Form henüz yapılandırılmadı"**: config.js doldurulmamış veya yüklenmemiş.
- **Kaydederken hata**: Firestore kuralları yayınlanmamış olabilir (A.5).
- **Admin'de "görme yetkisi yok"**: kurallardaki UID, giriş yaptığınız kullanıcının UID'siyle aynı değil.
- **Dosya değiştirmek**: GitHub'da dosyayı açın → ✏️ → düzenleyin → Commit changes.

## Formdaki kurallar
Fotoğraf zorunlu. Doğum tarihi sadece `01.12.1999` biçiminde. Memleket tek kelime. Adres beş ayrı alan (sokak, no, posta kodu, şehir, ülke). Telefon `+` ve ülke koduyla. En az 2 dil. Sağlık ve siyaset sorularında Evet seçilirse açıklama zorunlu. Onay kutusu zorunlu. Birinci sayfa eksiksiz olmadan ikinci sayfaya geçilemez.

## Logo
`assets/logo.png` dosyasını aynı isimle orijinal logonuzla değiştirebilirsiniz.

## Gizlilik
Sağlık ve siyasi görüş bilgileri DSGVO/GDPR Madde 9'a göre özel kategori verilerdir. Formdaki onay kutusu açık rızayı alır. Onay metnini derneğinizin veri koruma sorumlusuna göstermeniz önerilir.
