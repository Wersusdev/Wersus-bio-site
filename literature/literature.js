const f = document.createElement('link');
f.rel = 'stylesheet';
f.href = 'https://fonts.' + 'googleapis.' + 'com/css2?family=Anonymous+Pro:wght@400;700&display=swap';
document.head.appendChild(f);

const PROJECT_URL = 'https://' + 'eftfuvwbzlreshgivyuo' + '.supabase.co';
const API_KEY = 'sb_publishable_n7zSeVNbd5GfCdLSAjlNkg_PzPyHK24';
const ADMIN_EMAIL = 'wersusdev@gmail.com';

let accessToken = localStorage.getItem('wersus_admin_token') || null;

if (!sessionStorage.getItem('wersus_tab_access')) {
  window.location.href = '../index.html';
}

const adminLoginBtn = document.getElementById('adminLoginBtn');
const openLitModalBtn = document.getElementById('openLitModalBtn');
const adminLogoutBtn = document.getElementById('adminLogoutBtn');
const loginModal = document.getElementById('loginModal');
const closeLoginModalBtn = document.getElementById('closeLoginModalBtn');
const loginForm = document.getElementById('loginForm');

const litModal = document.getElementById('litModal');
const closeLitModalBtn = document.getElementById('closeLitModalBtn');
const litForm = document.getElementById('litForm');
const litGrid = document.getElementById('litGrid');

async function verifyAdmin() {
  if (!accessToken) {
    updateAdminUI(false);
    return;
  }
  try {
    const res = await fetch(PROJECT_URL + '/auth/v1/user', {
      headers: {
        'apikey': API_KEY,
        'Authorization': 'Bearer ' + accessToken
      }
    });
    if (res.ok) {
      updateAdminUI(true);
    } else {
      localStorage.removeItem('wersus_admin_token');
      accessToken = null;
      updateAdminUI(false);
    }
  } catch (e) {
    localStorage.removeItem('wersus_admin_token');
    accessToken = null;
    updateAdminUI(false);
  }
}

function updateAdminUI(isOwner) {
  if (isOwner) {
    adminLoginBtn.style.display = 'none';
    openLitModalBtn.style.display = 'block';
    adminLogoutBtn.style.display = 'block';
  } else {
    adminLoginBtn.style.display = 'block';
    openLitModalBtn.style.display = 'none';
    adminLogoutBtn.style.display = 'none';
  }
  loadLiterature();
}

adminLoginBtn.addEventListener('click', () => {
  loginModal.classList.add('active');
});

closeLoginModalBtn.addEventListener('click', () => {
  loginModal.classList.remove('active');
});

adminLogoutBtn.addEventListener('click', () => {
  localStorage.removeItem('wersus_admin_token');
  accessToken = null;
  updateAdminUI(false);
});

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  let loginInput = document.getElementById('adminEmailInput').value.trim();
  const password = document.getElementById('adminPassInput').value.trim();

  if (loginInput.toLowerCase() === 'wersus') {
    loginInput = ADMIN_EMAIL;
  }

  try {
    const res = await fetch(PROJECT_URL + '/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: {
        'apikey': API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email: loginInput, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error('Доступ разрешён только главному админу');

    accessToken = data.access_token;
    localStorage.setItem('wersus_admin_token', accessToken);
    loginForm.reset();
    loginModal.classList.remove('active');
    updateAdminUI(true);
  } catch (err) {
    alert(err.message);
  }
});

openLitModalBtn.addEventListener('click', () => {
  litModal.classList.add('active');
});

closeLitModalBtn.addEventListener('click', () => {
  litModal.classList.remove('active');
});

async function loadLiterature() {
  try {
    const res = await fetch(PROJECT_URL + '/rest/v1/literature_items?select=*&order=created_at.desc', {
      headers: { 'apikey': API_KEY }
    });
    const data = await res.json();
    litGrid.innerHTML = '';

    if (!Array.isArray(data)) return;

    data.forEach(item => {
      const card = document.createElement('div');
      card.className = 'item-card';

      const title = document.createElement('div');
      title.className = 'item-title';
      title.textContent = item.title;

      const opinion = document.createElement('div');
      opinion.className = 'item-opinion';
      opinion.textContent = item.opinion;

      card.appendChild(title);
      card.appendChild(opinion);

      if (accessToken) {
        const delBtn = document.createElement('button');
        delBtn.className = 'del-card-btn';
        delBtn.textContent = '✕';
        delBtn.onclick = () => deleteLit(item.id);
        card.appendChild(delBtn);
      }

      litGrid.appendChild(card);
    });
  } catch (err) {
    console.error(err);
  }
}

litForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('litTitleInput').value.trim();
  const opinion = document.getElementById('litOpinionInput').value.trim();

  try {
    const res = await fetch(PROJECT_URL + '/rest/v1/literature_items', {
      method: 'POST',
      headers: {
        'apikey': API_KEY,
        'Authorization': 'Bearer ' + accessToken,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({ title, opinion })
    });
    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.message || 'Ошибка сохранения');
    }
    litForm.reset();
    litModal.classList.remove('active');
    loadLiterature();
  } catch (err) {
    alert(err.message);
  }
});

async function deleteLit(id) {
  if (!confirm('Удалить запись?')) return;
  try {
    await fetch(PROJECT_URL + '/rest/v1/literature_items?id=eq.' + id, {
      method: 'DELETE',
      headers: {
        'apikey': API_KEY,
        'Authorization': 'Bearer ' + accessToken
      }
    });
    loadLiterature();
  } catch (err) {
    alert(err.message);
  }
}

verifyAdmin();
