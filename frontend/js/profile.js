// 2-ISHTIROKCHI: FRONTEND - profil sahifasi (mening kitoblarim, sevimlilar)
const me = getUser();

function activeRow(r) {
  return '<div class="row' + (r.overdue ? ' late' : '') + '">' +
    '<div class="info"><h3>' + esc(r.title) + '</h3>' +
    '<p class="muted">' + esc(r.author) + ', javon ' + esc(r.shelf) + '</p></div>' +
    '<div>' + (r.overdue ? '<span class="badge danger">Muddati o\'tgan</span> ' : '') +
    '<span class="muted">Qaytarish: <b>' + esc(r.due_date) + '</b></span></div>' +
    '<button class="btn small" data-return="' + r.id + '">Qaytarish</button></div>';
}

function historyRow(r) {
  return '<div class="row"><div class="info"><h3>' + esc(r.title) + '</h3>' +
    '<p class="muted">' + esc(r.author) + '</p></div>' +
    '<span class="muted">Olingan: ' + esc(r.reserved_at) + '</span>' +
    '<span class="badge ok">Qaytarilgan</span></div>';
}

function favRow(f) {
  const open = f.book_type === 'online'
    ? '<a class="btn small ghost" href="' + esc(f.url) + '" target="_blank" rel="noopener">Ochish</a>'
    : '<a class="btn small ghost" href="index.html#catalog">Katalogda ko\'rish</a>';
  return '<div class="row"><div class="info"><h3>' + esc(f.title) + '</h3>' +
    '<p class="muted">' + esc(f.author) + ', ' + esc(f.category) + '</p></div>' +
    '<span class="badge ' + (f.book_type === 'online' ? 'gold' : 'ok') + '">' +
    (f.book_type === 'online' ? 'Online' : 'Universitet') + '</span>' + open +
    '<button class="btn small ghost" data-unfav="' + f.book_type + ':' + f.book_id + '">Olib tashlash</button></div>';
}

async function loadProfile() {
  document.getElementById('hello').textContent = 'Salom, ' + me.full_name.split(' ')[0];
  document.getElementById('email').textContent = me.email;

  try {
    const [list, favs] = await Promise.all([api('/reservations/my'), api('/favorites')]);
    const active = list.filter(function (r) { return !r.returned; });
    const done = list.filter(function (r) { return r.returned; });

    countUp(document.getElementById('nActive'), active.length);
    countUp(document.getElementById('nDone'), done.length);
    countUp(document.getElementById('nFav'), favs.length);

    document.getElementById('active').innerHTML = active.length
      ? active.map(activeRow).join('')
      : '<p class="empty">Hozir sizda kitob yo\'q. <a href="index.html#catalog">Katalogdan tanlang</a>.</p>';
    document.getElementById('favs').innerHTML = favs.length
      ? favs.map(favRow).join('')
      : '<p class="empty">Sevimlilar bo\'sh. Katalogda kitob ustidagi yurakchani bosing.</p>';
    document.getElementById('history').innerHTML = done.length
      ? done.map(historyRow).join('')
      : '<p class="empty">Qaytarilgan kitoblar hali yo\'q.</p>';
  } catch (err) {
    toast(err.message, 'error');
    if (!localStorage.getItem('token')) setTimeout(function () { location.href = 'login.html'; }, 1200);
  }
}

// Qaytarish va sevimlidan olib tashlash tugmalari
document.addEventListener('click', async function (e) {
  const ret = e.target.closest('[data-return]');
  const unfav = e.target.closest('[data-unfav]');
  try {
    if (ret) {
      await api('/reservations/' + ret.dataset.return + '/return', 'POST');
      toast('Kitob qaytarildi. Rahmat!');
      loadProfile();
    }
    if (unfav) {
      const parts = unfav.dataset.unfav.split(':');
      await api('/favorites/toggle', 'POST', { book_type: parts[0], book_id: Number(parts[1]) });
      toast('Sevimlilardan olib tashlandi');
      loadProfile();
    }
  } catch (err) {
    toast(err.message, 'error');
  }
});

if (!me || !localStorage.getItem('token')) {
  location.href = 'login.html';
} else {
  loadProfile();
}
