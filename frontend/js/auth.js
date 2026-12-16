// 2-ISHTIROKCHI: FRONTEND - kirish va ro'yxatdan o'tish
const message = document.getElementById('message');
const registerBtn = document.getElementById('registerBtn');
const loginBtn = document.getElementById('loginBtn');

function showMessage(text, type) {
  message.textContent = text;
  message.className = type;
}

// ---------- Ro'yxatdan o'tish ----------
if (registerBtn) {
  registerBtn.onclick = async function () {
    const full_name = document.getElementById('full_name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    registerBtn.disabled = true;
    try {
      const data = await api('/auth/register', 'POST', { full_name, email, password });
      showMessage(data.message + ' Kirish sahifasiga o\'tilmoqda...', 'success');
      setTimeout(function () { location.href = 'login.html'; }, 1500);
    } catch (err) {
      showMessage(err.message, 'error');
      registerBtn.disabled = false;
    }
  };
}

// ---------- Kirish ----------
if (loginBtn) {
  loginBtn.onclick = async function () {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    loginBtn.disabled = true;
    try {
      const data = await api('/auth/login', 'POST', { email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      location.href = 'index.html';
    } catch (err) {
      showMessage(err.message, 'error');
      loginBtn.disabled = false;
    }
  };
}

// Enter bosilganda ham yuborilsin
document.addEventListener('keydown', function (e) {
  if (e.key === 'Enter') (loginBtn || registerBtn).click();
});
