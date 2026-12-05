RIDZHAN CRM TANISHTIRUV SAHIFASI

Lokal ko‘rish
  python3 -m http.server 8000
  http://localhost:8000/

index.html — o‘zbek tilidagi sahifa, 12 ta imkoniyat va ularning namunaviy jarayonlari.
styles.css — moslashuvchan dizayn, tun/kun mavzusi va interaktiv bloklar uslubi.
app.js — qadamlar bo‘yicha namoyish, menyu, savollar qidiruvi va tarif so‘rovi.
config.js — tasdiqlangan tariflar va aloqa manzillarini o‘zgartirish joyi.
ridzhan-logo.webp — Ridzhan logosi.
media/ — Ridzhan uchun yaratilgan WebP tasvirlar va Manrope shrifti. Shrift litsenziyasi manrope-OFL.txt faylida.

Demo namunalari CRM bazasiga ulanmaydi. Tarif so‘rovi matn tayyorlaydi.
So‘rovni yuborish uchun foydalanuvchi Telegram’da xabar jo‘natadi.

ridzhan.site Cloudflare’dagi ridzhan-public Worker orqali ishlaydi.
Sahifa va media fayllari shu Worker’da .site domeni uchun uzatiladi.
Avvalgi Ridzhan Studio sahifasi production’da /studio manzilida ochiladi.
