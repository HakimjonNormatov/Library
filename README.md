# Universitet kutubxonasi

Frontend: HTML + CSS + JavaScript | Backend: Node.js + Express | Database: PostgreSQL

## Imkoniyatlar

- Universitetdagi hozir band bo'lmagan kitoblar ro'yxati
- Bepul va pullik online kitoblar
- Ro'yxatdan o'tish / kirish (parollar hash qilinadi)
- Bosh sahifada jonli statistika: foydalanuvchilar, kitoblar, sharhlar soni, o'rtacha baho
- Kitobni band qilish (14 kunga, ko'pi bilan 3 ta) va qaytarish
- Sharh va yulduzcha bilan baho berish
- Sevimli kitoblar (yurakcha)
- Kategoriya, qidiruv va saralash (nomi / baho bo'yicha)
- Profil sahifasi: menda turgan kitoblar, muddat, tarix
- Qorong'i rejim
- Animatsiyalar: javondagi kitoblar, sanaydigan raqamlar, aylanuvchi sharhlar lentasi, oyna va xabarlar

## Vazifalar taqsimoti

| Ishtirokchi | Rol | Fayllar |
|---|---|---|
| 1 | Frontend (bosh sahifa) | `frontend/index.html`, `css/style.css`, `css/home.css`, `js/common.js`, `js/books.js` |
| 2 | Frontend (hisob) | `login.html`, `register.html`, `profile.html`, `css/account.css`, `js/auth.js`, `js/profile.js` |
| 3 | Backend | `backend/` papkasi (`server.js`, `db.js`, `middleware/`, `routes/`) |
| 4 | Database | `database/schema.sql`, `database/seed.sql` |

## Ishga tushirish

1. Backend papkasida kutubxonalarni o'rnating va `.env` yarating:
```
cd backend
npm install
copy .env.example .env      (Mac/Linux: cp .env.example .env)
```
`.env` ichida `DB_PASSWORD` ni PostgreSQL parolingizga almashtiring.

2. Bazani avtomatik yarating va boshlang'ich ma'lumotlarni kiriting (psql shart emas):
```
npm run setup
```
3. Serverni ishga tushiring:
```
npm start
```
4. Brauzerda oching: http://localhost:3000

Demo hisob: `aziza@demo.uz`, parol `demo123` (seed.sql ichida yana 5 ta demo foydalanuvchi bor).

## API qisqacha

| Yo'l | Vazifa |
|---|---|
| POST `/api/auth/register`, `/api/auth/login` | Hisob |
| GET `/api/books`, `/api/online-books`, `/api/categories` | Kitoblar |
| GET `/api/stats` | Umumiy statistika |
| GET `/api/reviews/latest`, `/api/reviews/:type/:id`, POST `/api/reviews` | Sharhlar |
| POST `/api/reservations`, GET `/api/reservations/my`, POST `/api/reservations/:id/return` | Band qilish |
| GET `/api/favorites`, POST `/api/favorites/toggle` | Sevimlilar |

## Git bilan ishlash

```
git clone <repo-link>
git checkout -b ism-vazifa        # masalan: ali-frontend
git add .
git commit -m "Nima qildingiz"
git push origin ism-vazifa
```
Keyin GitHub'da Pull Request oching.

## Tez-tez uchraydigan xatolar

- `npm : ... выполнение сценариев отключено` (PowerShell): `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser`
- `Cannot find module 'express'`: `backend` papkasida `npm install` qilinmagan.
- `password authentication failed`: `.env` dagi `DB_PASSWORD` noto'g'ri.
- `ECONNREFUSED`: PostgreSQL ishga tushmagan (Services -> postgresql).
- Node.js uchun LTS versiyani (22 yoki 24) o'rnating: https://nodejs.org
