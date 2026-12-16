// 1-ISHTIROKCHI: FRONTEND - bosh sahifa (katalog, sharhlar, statistika)
const state = { tab: 'books', category: '', sort: 'title', search: '' };
let favorites = new Set();   // sevimlilar: "physical-3", "online-1" ...
let shown = [];              // ekrandagi kitoblar
let shownType = 'physical';
let current = null;          // ochilgan kitob (oyna)
let myRating = 0;

const grid = document.getElementById('bookList');
const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');
const chipsBox = document.getElementById('chips');
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modalBody');
const track = document.getElementById('track');

const COVERS = ['#22358F', '#0B7A7C', '#B5472B', '#6B3FA0', '#2F6B3A', '#9A6B0C'];
const SPINES = ['#2BB3B5', '#F2A93B', '#F3EBDD', '#E4694B', '#8FB4FF', '#7FD1A8'];

function coverColor(title) {
  let h = 0;
  for (const ch of title) h = (h * 31 + ch.charCodeAt(0)) % 1000;
  return COVERS[h % COVERS.length];
}

// ---------- Hero: animatsiyali javon ----------
function buildShelves() {
  const box = document.getElementById('shelves');
  let html = '';
  let n = 0;
  for (let s = 0; s < 3; s++) {
    html += '<div class="shelf">';
    for (let i = 0; i < 16; i++) {
      const h = 60 + Math.floor(Math.random() * 55);
      const w = 14 + Math.floor(Math.random() * 14);
      const c = SPINES[Math.floor(Math.random() * SPINES.length)];
      html += '<span class="spine" style="--h:' + h + 'px;--w:' + w + 'px;--c:' + c + ';--i:' + (n++) + '"></span>';
    }
    html += '</div>';
  }
  box.innerHTML = html;

  // Vaqti-vaqti bilan bitta kitob javondan "chiqib" turadi
  const spines = box.querySelectorAll('.spine');
  setInterval(function () {
    const el = spines[Math.floor(Math.random() * spines.length)];
    el.classList.add('pull');
    setTimeout(function () { el.classList.remove('pull'); }, 1400);
  }, 2200);
}

// ---------- Statistika ----------
async function loadStats() {
  try {
    const s = await api('/stats');
    document.querySelectorAll('[data-stat]').forEach(function (el) {
      const key = el.dataset.stat;
      countUp(el, Number(s[key]), key === 'avg_rating' ? 1 : 0);
    });
  } catch (e) { /* statistika bo'lmasa ham sayt ishlayveradi */ }
}

// ---------- Oxirgi sharhlar ----------
async function loadLatest() {
  try {
    const list = await api('/reviews/latest');
    if (list.length === 0) {
      track.style.animation = 'none';
      track.innerHTML = '<p class="empty">Hali sharhlar yo\'q. Birinchi bo\'ling!</p>';
      return;
    }
    const html = list.map(function (r) {
      return '<div class="quote">' + stars(r.rating) +
        '<p>' + esc(r.comment) + '</p>' +
        '<div class="q-meta"><b>' + esc(r.full_name) + '</b>, ' + esc(r.book_title) + '</div></div>';
    }).join('');
    track.innerHTML = html + html;   // ikki marta, to'xtovsiz aylanishi uchun
  } catch (e) { /* jim */ }
}

// ---------- Sevimlilar va kategoriyalar ----------
async function loadFavorites() {
  if (!getUser()) return;
  try {
    const list = await api('/favorites');
    favorites = new Set(list.map(function (f) { return f.book_type + '-' + f.book_id; }));
  } catch (e) { /* jim */ }
}

async function loadCategories() {
  try {
    const cats = await api('/categories');
    chipsBox.innerHTML = ['Hammasi'].concat(cats).map(function (c, i) {
      return '<button class="chip' + (i === 0 ? ' active' : '') + '" data-cat="' + (i === 0 ? '' : esc(c)) + '">' + esc(c) + '</button>';
    }).join('');
  } catch (e) { /* jim */ }
}

chipsBox.addEventListener('click', function (e) {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  chipsBox.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('active'); });
  chip.classList.add('active');
  state.category = chip.dataset.cat;
  loadBooks();
});

// ---------- Kitoblar ro'yxati ----------
function cardHTML(b, index) {
  const key = shownType + '-' + b.id;
  const rating = b.review_count > 0
    ? stars(b.rating) + ' <b>' + b.rating + '</b> <span class="muted">(' + b.review_count + ')</span>'
    : '<span class="muted">Hali baholanmagan</span>';

  let badge, action;
  if (shownType === 'physical') {
    badge = '<span class="badge ok">Javon ' + esc(b.shelf) + '</span>';
    action = '<button class="btn small reserve-btn">Band qilish</button>';
  } else if (b.is_free) {
    badge = '<span class="badge ok">Bepul</span>';
    action = '<a class="btn small" href="' + esc(b.url) + '" target="_blank" rel="noopener">O\'qish</a>';
  } else {
    badge = '<span class="badge gold">$' + Number(b.price) + '</span>';
    action = '<a class="btn small gold" href="' + esc(b.url) + '" target="_blank" rel="noopener">Sotib olish</a>';
  }

  return '<article class="card" data-index="' + index + '">' +
    '<div class="cover" style="--c:' + coverColor(b.title) + '">' +
      '<button class="heart' + (favorites.has(key) ? ' on' : '') + '" aria-label="Sevimlilarga qo\'shish">♥</button>' +
      '<b>' + esc(b.title[0]) + '</b><small>' + esc(b.category) + '</small>' +
    '</div>' +
    '<div class="card-body">' +
      '<h3>' + esc(b.title) + '</h3>' +
      '<p class="muted">' + esc(b.author) + '</p>' +
      '<div>' + rating + '</div>' +
      '<div class="card-foot">' + badge + action + '</div>' +
    '</div></article>';
}

function renderBooks() {
  if (shown.length === 0) {
    grid.innerHTML = '<p class="empty">Hozircha mos kitob topilmadi. Boshqa so\'z yoki kategoriya bilan urinib ko\'ring.</p>';
    return;
  }
  grid.innerHTML = shown.map(cardHTML).join('');
}

async function loadBooks() {
  const q = 'search=' + encodeURIComponent(state.search) +
            '&category=' + encodeURIComponent(state.category) +
            '&sort=' + state.sort;
  const type = state.tab === 'books' ? 'physical' : 'online';
  const path = type === 'physical' ? '/books?' + q : '/online-books?type=' + state.tab + '&' + q;
  try {
    shown = await api(path);
    shownType = type;
    renderBooks();
  } catch (err) {
    grid.innerHTML = '<p class="empty">Serverga ulanib bo\'lmadi.</p>';
  }
}

// Tablar, qidiruv, saralash
document.querySelectorAll('.tab').forEach(function (tab) {
  tab.onclick = function () {
    document.querySelectorAll('.tab').forEach(function (t) { t.classList.remove('active'); });
    tab.classList.add('active');
    state.tab = tab.dataset.tab;
    loadBooks();
  };
});

let timer;
searchInput.oninput = function () {
  clearTimeout(timer);
  timer = setTimeout(function () {
    state.search = searchInput.value.trim();
    loadBooks();
  }, 250);
};
sortSelect.onchange = function () { state.sort = sortSelect.value; loadBooks(); };

document.getElementById('heroForm').onsubmit = function (e) {
  e.preventDefault();
  searchInput.value = document.getElementById('heroSearch').value.trim();
  state.search = searchInput.value;
  loadBooks();
  document.getElementById('catalog').scrollIntoView();
};

// ---------- Kartadagi tugmalar ----------
grid.addEventListener('click', function (e) {
  const card = e.target.closest('.card');
  if (!card || e.target.closest('a')) return;
  const book = shown[card.dataset.index];

  if (e.target.closest('.heart')) return toggleFavorite(card, book);
  if (e.target.closest('.reserve-btn')) return reserve(book, e.target.closest('.reserve-btn'));
  openModal(book);
});

async function toggleFavorite(card, book) {
  if (!getUser()) return toast('Sevimlilarga qo\'shish uchun avval tizimga kiring', 'error');
  try {
    const data = await api('/favorites/toggle', 'POST', { book_type: shownType, book_id: book.id });
    const key = shownType + '-' + book.id;
    if (data.favorite) favorites.add(key); else favorites.delete(key);

    const heart = card.querySelector('.heart');
    heart.classList.toggle('on', data.favorite);
    heart.classList.remove('pop');
    void heart.offsetWidth;          // animatsiyani qayta ishga tushirish
    heart.classList.add('pop');
    toast(data.favorite ? 'Sevimlilarga qo\'shildi' : 'Sevimlilardan olib tashlandi');
  } catch (err) {
    toast(err.message, 'error');
  }
}

async function reserve(book, btn) {
  if (!getUser()) return toast('Kitobni band qilish uchun avval tizimga kiring', 'error');
  btn.disabled = true;
  try {
    const data = await api('/reservations', 'POST', { book_id: book.id });
    toast('"' + book.title + '" sizga biriktirildi. Qaytarish muddati: ' + data.due_date);
    loadBooks();
    loadStats();
  } catch (err) {
    toast(err.message, 'error');
    btn.disabled = false;
  }
}

// ---------- Kitob oynasi va sharhlar ----------
function openModal(book) {
  current = { type: shownType, book: book };
  myRating = 0;
  const meta = shownType === 'physical'
    ? 'Javon: ' + esc(book.shelf)
    : (book.is_free ? 'Bepul kitob' : 'Narxi: $' + Number(book.price));

  modalBody.innerHTML =
    '<div class="m-head">' +
      '<div class="m-cover" style="--c:' + coverColor(book.title) + '">' + esc(book.title[0]) + '</div>' +
      '<div><h2>' + esc(book.title) + '</h2>' +
      '<p class="muted">' + esc(book.author) + ', ' + esc(book.category) + '</p>' +
      '<p>' + meta + '</p></div>' +
    '</div>' +
    '<p>' + esc(book.description || 'Tavsif kiritilmagan.') + '</p>' +
    '<h3 class="m-title">Sharhlar</h3><div id="reviewList"></div>' +
    '<div id="reviewForm"></div>';

  modal.classList.add('open');
  loadReviews();
  renderReviewForm();
}

function closeModal() { modal.classList.remove('open'); }
document.getElementById('closeModal').onclick = closeModal;
modal.onclick = function (e) { if (e.target === modal) closeModal(); };
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

async function loadReviews() {
  const box = document.getElementById('reviewList');
  try {
    const list = await api('/reviews/' + current.type + '/' + current.book.id);
    box.innerHTML = list.length === 0
      ? '<p class="empty">Hali sharh yo\'q. Birinchi bo\'lib fikr bildiring.</p>'
      : list.map(function (r) {
          return '<div class="review"><header><b>' + esc(r.full_name) + '</b>' +
                 '<span>' + stars(r.rating) + ' <span class="muted">' + esc(r.date) + '</span></span></header>' +
                 (r.comment ? '<div>' + esc(r.comment) + '</div>' : '') + '</div>';
        }).join('');
  } catch (err) {
    box.innerHTML = '<p class="empty">Sharhlarni yuklab bo\'lmadi.</p>';
  }
}

function renderReviewForm() {
  const box = document.getElementById('reviewForm');
  if (!getUser()) {
    box.innerHTML = '<p class="muted"><a href="login.html">Kiring</a>, shunda sharh qoldira olasiz.</p>';
    return;
  }
  box.innerHTML =
    '<h3 class="m-title">Sizning bahoyingiz</h3>' +
    '<div class="star-pick" id="starPick">' +
      [1, 2, 3, 4, 5].map(function (i) {
        return '<button type="button" class="star" data-v="' + i + '" aria-label="' + i + ' yulduz">★</button>';
      }).join('') +
    '</div>' +
    '<textarea id="reviewText" rows="3" maxlength="500" placeholder="Kitob haqida fikringiz..."></textarea>' +
    '<button class="btn" id="sendReview">Yuborish</button>';

  document.getElementById('starPick').onclick = function (e) {
    const star = e.target.closest('.star');
    if (!star) return;
    myRating = Number(star.dataset.v);
    document.querySelectorAll('#starPick .star').forEach(function (s) {
      s.classList.toggle('on', Number(s.dataset.v) <= myRating);
    });
  };
  document.getElementById('sendReview').onclick = sendReview;
}

async function sendReview() {
  if (!myRating) return toast('Avval yulduzcha bilan baho bering', 'error');
  try {
    await api('/reviews', 'POST', {
      book_type: current.type,
      book_id: current.book.id,
      rating: myRating,
      comment: document.getElementById('reviewText').value.trim(),
    });
    toast('Sharhingiz saqlandi. Rahmat!');
    loadReviews();
    loadBooks();
    loadStats();
    loadLatest();
  } catch (err) {
    toast(err.message, 'error');
  }
}

// ---------- Boshlash ----------
buildShelves();
loadStats();
loadLatest();
loadCategories();
loadFavorites().then(loadBooks);
