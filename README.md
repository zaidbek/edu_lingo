# EEDU Platform (bitta papka: CRM + EEDU Lingo)

Bu papka ikkita mustaqil loyihani (backend'lari alohida, o'z `package.json`lari bilan) bitta joydan boshqarish uchun yig'ib beradi. Kodlar birlashtirilmagan — shunchaki bitta ota-papkada, va bitta buyruq bilan barchasi birga ishga tushadi.

```
eedu-platform/
├── backend/        ← Education CRM backend (Express + MongoDB), port 5000
├── lingo/          ← EEDU Lingo (o'quvchilar ilovasi), port 3000
├── frontend-crm/   ← CRM'ning o'z admin paneli (ixtiyoriy), port 5173
└── package.json    ← hammasini birga ishga tushiradigan buyruqlar
```

## 1-marta sozlash

```bash
npm run install:all
```

Bu uchala papkaga ham kirib, `npm install` qiladi (birinchi marta 2-3 daqiqa vaqt olishi mumkin).

### MongoDB

`backend/.env` faylida `MONGODB_URI` bor. Agar kompyuteringizda MongoDB ishlamasa:

- Eng oson yo'l — [MongoDB Atlas](https://mongodb.com/cloud/atlas)'da bepul cluster yarating, ulanish satrini shu qatorga qo'ying, **yoki**
- Kompyuteringizga MongoDB Community Server o'rnatib, orqa fonda ishga tushiring.

`.env` fayllar (`backend/.env`, `lingo/.env`) allaqachon bir-biriga mos qilib to'ldirilgan — odatda hech narsani o'zgartirish shart emas.

## Ishga tushirish

```bash
npm run dev
```

Bitta shu buyruq **CRM backend'ni (5000-port), CRM admin panelni (5173-port) va EEDU Lingo'ni (3000-port) birga** ishga tushiradi, barchasining logi bitta terminalda rangli (`CRM-API` ko'k, `CRM-WEB` pushti, `LINGO` yashil) chiqadi. To'xtatish uchun `Ctrl+C`.

`dev` va `dev:all` endi bir xil — ikkalasi ham uchala qismni birga ishga tushiradi.

EEDU Lingo saytida `Admin` nomli hisob bilan kirilsa, yuqori menyuda CRM belgisi (dashboard ikonkasi) chiqadi — u bosilganda CRM admin panel (`http://localhost:5173`) yangi tabda ochiladi.

Yakka-yakka ishga tushirish kerak bo'lsa:

```bash
npm run dev:backend    # faqat CRM API
npm run dev:lingo      # faqat EEDU Lingo
npm run dev:crm-web    # faqat CRM admin panel
```

## Sinash

1. `npm run dev` dan keyin brauzerda `http://localhost:3000` (EEDU Lingo) oching, "Ro'yxatdan o'tish" orqali hisob yarating.
2. `http://localhost:5173` (agar `dev:all` ishlatgan bo'lsangiz — CRM admin panel) ochib, Talabalar bo'limida o'sha hisobni ko'ring.
3. EEDU Lingo'da mashq/o'yin o'ynang — XP CRM tomonda ham yangilanganini tekshiring.

## Muammo bo'lsa

- **`MongoDB connection error`** — `backend/.env` dagi `MONGODB_URI` noto'g'ri yoki MongoDB ishlamayapti.
- **CORS xatosi** — `backend/.env` dagi `LINGO_CLIENT_URL` va `CLIENT_URL` portlar bilan mos kelishini tekshiring.
- **Port band (`EADDRINUSE`)** — o'sha portni band qilgan boshqa dasturni yoping, yoki `.env`/`vite.config` dagi portni o'zgartiring.
