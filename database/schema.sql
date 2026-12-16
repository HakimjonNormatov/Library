-- 4-ISHTIROKCHI: DATABASE
-- Ishga tushirish: psql -U postgres -d kutubxona -f database/schema.sql
-- DIQQAT: eski jadvallar o'chirilib, qaytadan yaratiladi

DROP TABLE IF EXISTS favorites, reviews, reservations, online_books, books, users CASCADE;

-- Foydalanuvchilar
CREATE TABLE users (
    id            SERIAL PRIMARY KEY,
    full_name     VARCHAR(100) NOT NULL,
    email         VARCHAR(100) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at    TIMESTAMP DEFAULT NOW()
);

-- Universitetdagi qog'oz kitoblar (is_available = TRUE bo'lsa, olish mumkin)
CREATE TABLE books (
    id           SERIAL PRIMARY KEY,
    title        VARCHAR(200) NOT NULL,
    author       VARCHAR(100) NOT NULL,
    category     VARCHAR(50),
    shelf        VARCHAR(30),
    description  TEXT,
    is_available BOOLEAN DEFAULT TRUE
);

-- Online kitoblar (bepul va pullik)
CREATE TABLE online_books (
    id          SERIAL PRIMARY KEY,
    title       VARCHAR(200) NOT NULL,
    author      VARCHAR(100) NOT NULL,
    category    VARCHAR(50),
    description TEXT,
    is_free     BOOLEAN DEFAULT TRUE,
    price       NUMERIC(10,2) DEFAULT 0,
    url         TEXT NOT NULL
);

-- Kitob band qilish (olish) tarixi
CREATE TABLE reservations (
    id          SERIAL PRIMARY KEY,
    user_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    book_id     INT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    reserved_at TIMESTAMP DEFAULT NOW(),
    due_date    DATE NOT NULL,
    returned_at TIMESTAMP
);

-- Sharh va baholar (qog'oz va online kitoblar uchun umumiy)
CREATE TABLE reviews (
    id         SERIAL PRIMARY KEY,
    user_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    book_type  VARCHAR(10) NOT NULL CHECK (book_type IN ('physical', 'online')),
    book_id    INT NOT NULL,
    rating     INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment    TEXT DEFAULT '',
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE (user_id, book_type, book_id)
);

-- Sevimli kitoblar
CREATE TABLE favorites (
    id        SERIAL PRIMARY KEY,
    user_id   INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    book_type VARCHAR(10) NOT NULL CHECK (book_type IN ('physical', 'online')),
    book_id   INT NOT NULL,
    UNIQUE (user_id, book_type, book_id)
);

CREATE INDEX idx_reviews_book ON reviews (book_type, book_id);
