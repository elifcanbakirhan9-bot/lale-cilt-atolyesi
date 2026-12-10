# Lâle Cilt Atölyesi

Güzellik ve cilt bakımı randevularını tanıtmak ve yönetmek için hazırlanmış, responsive çok sayfalı bir web sitesi. Marka ve iletişim bilgileri proje demosu için örnektir.

## Ekran Görüntüleri

![Masaüstü ana sayfa](screenshots/home-desktop.png)

![Mobil randevu sayfası](screenshots/booking-mobile.png)

## Sayfalar ve Özellikler

- Ana sayfa, hakkımızda, randevu, iletişim, panel, giriş ve kayıt sayfaları
- Hizmetleri JavaScript dizi ve nesneleriyle listeleme
- Randevu oluşturma, dolu saatleri gizleme, geçmiş tarih ve form doğrulaması
- Randevu panelinde özet bilgiler, yaklaşan/geçmiş filtreleri ve silme
- Demo hesap oluşturma ve giriş; parola özeti PBKDF2 ile tarayıcıda saklanır
- Mobil gezinme menüsü, erişilebilir form mesajları ve hareket azaltma tercihi

## Teknolojiler

HTML5, CSS3 (Grid/Flexbox ve media query) ve vanilla JavaScript. Harici kütüphane veya sunucu kullanılmaz. Yazı tipleri ve fotoğraflar internet bağlantısıyla yüklenir.

## Dosya Yapısı

- HTML sayfaları proje kökünde
- `css/style.css` ortak tasarım ve responsive düzen
- `js/script.js` menü, formlar, randevu ve panel etkileşimleri
- `screenshots/` masaüstü ve mobil ekran görüntüleri

## Çalıştırma

`index.html` dosyasını tarayıcıda açabilir veya proje klasörünü VS Code'da açıp Live Server kullanabilirsin. Hesap ve randevu akışları aynı tarayıcıdaki `localStorage` alanında çalışır.

## Demo Sınırları

Bu çalışma yalnızca ön yüz projesidir. Randevular ve demo hesap bilgileri sunucuya gönderilmez; başka cihazlarla paylaşılmaz. Gerçek kullanıcı hesabı, e-posta gönderimi ve rezervasyon teyidi için sunucu/API gerekir. Gerçek kişisel bilgi kullanma. Yayınlamadan önce örnek telefon ve adresi kendi proje içeriğinle değiştir.

GitHub Pages'te yayınlamak için depoyu `main` dalının kök klasöründen yayınla. Rubrik teslimi için canlı bağlantıyı, proje raporunu ve proje klasörünün ZIP arşivini ayrıca hazırla; GitHub'a göndermeden önce klasör adında boşluk ve Türkçe karakter kullanma.