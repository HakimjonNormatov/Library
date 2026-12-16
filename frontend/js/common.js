// 1-ISHTIROKCHI: FRONTEND - hamma sahifalarda ishlatiladigan umumiy funksiyalar

// Matnni xavfsiz chiqarish
function esc(text) {
  const div = document.createElement('div');
  div.textContent = text == null ? '' : text;
  return div.innerHTML;
}

function getUser() {
  try { return JSON.parse(localStorage.getItem('user')); } catch (e) { return null; }
}

// Serverga so'rov yuborish (token avtomatik qo'shiladi)
async function api(path, method, body) {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('token');
  if (token) headers.Authorization = 'Bearer ' + token;

  const res = await fetch('/api' + path, {
    method: method || 'GET',
    headers: headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(function () { return {}; });

  if (!res.ok) {
    if (res.status === 401 && token) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    throw new Error(data.message || 'Xatolik yuz berdi');
  }
  return data;
}

// Kichik xabar chiqarish
function toast(text, type) {
  let box = document.querySelector('.toast-box');
  if (!box) {
    box = document.createElement('div');
    box.className = 'toast-box';
    document.body.appendChild(box);
  }
  const t = document.createElement('div');
  t.className = 'toast ' + (type || '');
  t.textContent = text;
  box.appendChild(t);
  setTimeout(function () { t.remove(); }, 4000);
}

// Yulduzchalar (1-5)
function stars(n) {
  const full = Math.round(n);
  return '<span class="stars" aria-label="' + n + ' / 5">' + '★'.repeat(full) +
         '<span class="off">' + '★'.repeat(5 - full) + '</span></span>';
}

// Raqam 0 dan sanab chiqadi
function countUp(el, to, decimals) {
  const from = Number(el.dataset.value || 0);
  el.dataset.value = to;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = to.toFixed(decimals || 0);
    return;
  }
  const start = performance.now();
  function step(now) {
    const t = Math.min((now - start) / 1200, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    el.textContent = (from + (to - from) * ease).toFixed(decimals || 0);
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// Yorug' / qorong'i rejim
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
}
applyTheme(localStorage.getItem('theme') ||
  (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

// Yuqoridagi menyu
function renderNavbar() {
  const nav = document.getElementById('navbar');
  if (!nav) return;
  const user = getUser();

  nav.innerHTML =
    '<a class="logo" href="index.html"><span class="logo-mark">UK</span><span>Universitet kutubxonasi</span></a>' +
    '<nav class="links">' +
      '<a href="index.html#catalog">Katalog</a>' +
      '<a href="index.html#reviews">Fikrlar</a>' +
      (user ? '<a href="profile.html">Mening kitoblarim</a>' : '') +
    '</nav>' +
    '<div class="nav-right">' +
      '<button class="icon-btn" id="themeBtn" aria-label="Rejimni almashtirish">◐</button>' +
      (user
        ? '<span class="hello">' + esc(user.full_name.split(' ')[0]) + '</span><button class="btn ghost" id="logoutBtn">Chiqish</button>'
        : '<a class="btn ghost" href="login.html">Kirish</a><a class="btn" href="register.html">Ro\'yxatdan o\'tish</a>') +
    '</div>';

  document.getElementById('themeBtn').onclick = function () {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem('theme', next);
  };
  const logout = document.getElementById('logoutBtn');
  if (logout) {
    logout.onclick = function () {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      location.href = 'index.html';
    };
  }
}
renderNavbar();
