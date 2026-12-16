-- 4-ISHTIROKCHI: DATABASE
-- Ishga tushirish: psql -U postgres -d kutubxona -f database/seed.sql
-- Demo foydalanuvchilarning paroli hammasida: demo123

INSERT INTO users (full_name, email, password_hash, created_at) VALUES
('Aziza Karimova',  'aziza@demo.uz',  '$2b$10$jUrbbMhuVMTaG10R6KuJVubOvaWvER0GXou5wlXy8OT0V7.s4pT0q', NOW() - INTERVAL '60 days'),
('Jasur Toshmatov', 'jasur@demo.uz',  '$2b$10$jUrbbMhuVMTaG10R6KuJVubOvaWvER0GXou5wlXy8OT0V7.s4pT0q', NOW() - INTERVAL '45 days'),
('Malika Yusupova', 'malika@demo.uz', '$2b$10$jUrbbMhuVMTaG10R6KuJVubOvaWvER0GXou5wlXy8OT0V7.s4pT0q', NOW() - INTERVAL '30 days'),
('Bekzod Rahimov',  'bekzod@demo.uz', '$2b$10$jUrbbMhuVMTaG10R6KuJVubOvaWvER0GXou5wlXy8OT0V7.s4pT0q', NOW() - INTERVAL '20 days'),
('Nodira Saidova',  'nodira@demo.uz', '$2b$10$jUrbbMhuVMTaG10R6KuJVubOvaWvER0GXou5wlXy8OT0V7.s4pT0q', NOW() - INTERVAL '10 days'),
('Sardor Aliyev',   'sardor@demo.uz', '$2b$10$jUrbbMhuVMTaG10R6KuJVubOvaWvER0GXou5wlXy8OT0V7.s4pT0q', NOW() - INTERVAL '3 days');

INSERT INTO books (title, author, category, shelf, description, is_available) VALUES
('Algoritmlar asoslari', 'Thomas Cormen', 'Dasturlash', 'A-1', 'Algoritmlar va ma''lumotlar tuzilmalari bo''yicha klassik darslik.', TRUE),
('Toza kod', 'Robert Martin', 'Dasturlash', 'A-2', 'O''qilishi oson va qo''llab-quvvatlanadigan kod yozish san''ati.', TRUE),
('Ma''lumotlar bazasi', 'Abdullayev R.', 'Dasturlash', 'A-3', 'SQL va relyatsion ma''lumotlar bazalari asoslari.', FALSE),
('Matematik tahlil', 'Azlarov T.', 'Matematika', 'B-1', 'Limit, hosila va integral bo''yicha to''liq kurs.', TRUE),
('Fizika kursi', 'Savelyev I.', 'Fizika', 'B-2', 'Mexanika, elektr va optika bo''limlari bir kitobda.', TRUE),
('O''tkan kunlar', 'Abdulla Qodiriy', 'Adabiyot', 'C-1', 'O''zbek adabiyotining birinchi romani.', FALSE),
('Mehrobdan chayon', 'Abdulla Qodiriy', 'Adabiyot', 'C-2', 'Xon saroyi va oddiy odamlar taqdiri haqida roman.', TRUE),
('Ingliz tili grammatikasi', 'Raymond Murphy', 'Til', 'D-1', 'Misollar va mashqlar bilan grammatika qo''llanmasi.', TRUE),
('Chiziqli algebra', 'Gilbert Strang', 'Matematika', 'B-3', 'Matritsalar va vektor fazolarini tushunarli tushuntiradi.', TRUE),
('Kimyo asoslari', 'Glinka N.', 'Kimyo', 'E-1', 'Umumiy kimyo bo''yicha masalalar to''plami.', TRUE),
('Sapiens', 'Yuval Harari', 'Tarix', 'F-1', 'Insoniyat tarixi qisqacha.', TRUE),
('Alkimyogar', 'Paulo Coelho', 'Adabiyot', 'C-3', 'O''z orzusi ortidan ketgan cho''pon haqida hikoya.', TRUE),
('Iqtisodiyot nazariyasi', 'Mankiw G.', 'Iqtisodiyot', 'G-1', 'Mikro va makroiqtisodiyot asoslari.', TRUE),
('Ikki eshik orasi', 'O''tkir Hoshimov', 'Adabiyot', 'C-4', 'Urush yillari va inson taqdiri haqida roman.', TRUE);

-- Qo'shimcha 6 ta boshlang'ich kitob
INSERT INTO books (title, author, category, shelf, description, is_available) VALUES
('Operatsion tizimlar', 'Andrew Tanenbaum', 'Dasturlash', 'A-4', 'Operatsion tizimlarning tuzilishi va ishlash prinsiplari.', TRUE),
('Kompyuter tarmoqlari', 'Andrew Tanenbaum', 'Dasturlash', 'A-5', 'Tarmoq protokollari va internet asoslari.', TRUE),
('Ehtimollar nazariyasi', 'Gmurman V.', 'Matematika', 'B-4', 'Ehtimollar nazariyasi va statistika bo''yicha masalalar bilan darslik.', TRUE),
('Biologiya asoslari', 'Neil Campbell', 'Biologiya', 'E-2', 'Hujayradan ekotizimgacha: biologiyaning umumiy kursi.', TRUE),
('Qisqa jahon tarixi', 'Ernst Gombrich', 'Tarix', 'F-2', 'Jahon tarixi sodda va qiziqarli tilda.', TRUE),
('Jamila', 'Chingiz Aytmatov', 'Adabiyot', 'C-5', 'Muhabbat va erkinlik haqida mashhur qissa.', TRUE);

INSERT INTO online_books (title, author, category, description, is_free, price, url) VALUES
('JavaScript darslik', 'MDN', 'Dasturlash', 'JavaScript tilini noldan o''rganish uchun rasmiy qo''llanma.', TRUE, 0, 'https://developer.mozilla.org/en-US/docs/Learn/JavaScript'),
('Python asoslari', 'Python.org', 'Dasturlash', 'Python bo''yicha rasmiy boshlang''ich qo''llanma.', TRUE, 0, 'https://docs.python.org/3/tutorial/'),
('Eloquent JavaScript', 'Marijn Haverbeke', 'Dasturlash', 'Interaktiv misollarga boy JavaScript kitobi.', TRUE, 0, 'https://eloquentjavascript.net/'),
('Pro Git', 'Scott Chacon', 'Dasturlash', 'Git va GitHub bilan ishlash bo''yicha to''liq kitob.', TRUE, 0, 'https://git-scm.com/book'),
('Clean Architecture', 'Robert Martin', 'Dasturlash', 'Dasturiy ta''minot arxitekturasi tamoyillari.', FALSE, 25.00, 'https://example.com/clean-architecture'),
('Design Patterns', 'Gang of Four', 'Dasturlash', '23 ta klassik loyihalash andozasi.', FALSE, 30.00, 'https://example.com/design-patterns'),
('IELTS Premium kitobi', 'Cambridge', 'Til', 'IELTS imtihoniga tayyorlanish uchun mashqlar to''plami.', FALSE, 15.00, 'https://example.com/ielts'),
('Matematika olimpiada masalalari', 'Jamoa', 'Matematika', 'Olimpiada darajasidagi masalalar va yechimlar.', FALSE, 9.00, 'https://example.com/olimpiada'),
('Atomic Habits', 'James Clear', 'Rivojlanish', 'Kichik odatlar orqali katta natijaga erishish.', FALSE, 12.00, 'https://example.com/atomic-habits');

INSERT INTO reservations (user_id, book_id, reserved_at, due_date, returned_at) VALUES
(1, 3, NOW() - INTERVAL '5 days',  CURRENT_DATE + 9,  NULL),
(2, 6, NOW() - INTERVAL '20 days', CURRENT_DATE - 6,  NULL),
(1, 1, NOW() - INTERVAL '40 days', CURRENT_DATE - 26, NOW() - INTERVAL '30 days');

INSERT INTO reviews (user_id, book_type, book_id, rating, comment) VALUES
(1, 'physical', 1, 5, 'Algoritmlarni juda tushunarli tushuntiradi, imtihonga tayyorlanishda katta yordam berdi.'),
(2, 'physical', 1, 4, 'Qalin kitob, lekin har bir bobi foydali.'),
(3, 'physical', 2, 5, 'Har bir dasturchi o''qishi kerak. Kodim ancha toza bo''ldi.'),
(4, 'physical', 2, 5, 'Misollari hayotiy, tavsiya qilaman.'),
(5, 'physical', 4, 4, 'Masalalari ko''p, mustaqil ishlash uchun juda qulay.'),
(6, 'physical', 7, 5, 'Til go''zalligi va voqealar rivoji ajoyib.'),
(1, 'physical', 7, 5, 'Qayta-qayta o''qigim keladi.'),
(2, 'physical', 8, 4, 'Grammatikani noldan o''rganish uchun yaxshi.'),
(3, 'online', 1, 5, 'Bepul va juda tushunarli, boshlovchilar uchun ideal.'),
(4, 'online', 2, 4, 'Python o''rganishni shu yerdan boshladim.'),
(5, 'online', 3, 5, 'Interaktiv misollari zo''r.'),
(6, 'online', 5, 4, 'Narxiga arziydi, arxitektura haqida chuqur bilim beradi.'),
(1, 'online', 7, 3, 'IELTS uchun foydali, lekin narxi biroz baland.'),
(2, 'online', 4, 5, 'Git o''rganmoqchi bo''lganlarga eng yaxshi manba.');

INSERT INTO favorites (user_id, book_type, book_id) VALUES
(1, 'physical', 2), (1, 'online', 1), (2, 'online', 3), (3, 'physical', 7);
