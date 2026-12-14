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
const openCreatModalBtn = document.getElementById('openCreatModalBtn');
const adminLogoutBtn = document.getElementById('adminLogoutBtn');
const loginModal = document.getElementById('loginModal');
const closeLoginModalBtn = document.getElementById('closeLoginModalBtn');
const loginForm = document.getElementById('loginForm');

const creatModal = document.getElementById('creatModal');
const closeCreatModalBtn = document.getElementById('closeCreatModalBtn');
const creatForm = document.getElementById('creatForm');
const saveCreatBtn = document.getElementById('saveCreatBtn');
const creatGrid = document.getElementById('creatGrid');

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
    openCreatModalBtn.style.display = 'block';
    adminLogoutBtn.style.display = 'block';
  } else {
    adminLoginBtn.style.display = 'block';
    openCreatModalBtn.style.display = 'none';
    adminLogoutBtn.style.display = 'none';
  }
  loadCreativity();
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

openCreatModalBtn.addEventListener('click', () => {
  creatModal.classList.add('active');
});

closeCreatModalBtn.addEventListener('click', () => {
  creatModal.classList.remove('active');
});

async function loadCreativity() {
  try {
    const res = await fetch(PROJECT_URL + '/rest/v1/creativity_items?select=*&order=created_at.desc', {
      headers: { 'apikey': API_KEY }
    });
    const data = await res.json();
    creatGrid.innerHTML = '';

    if (!Array.isArray(data)) return;

    data.forEach(item => {
      const card = document.createElement('div');
      card.className = 'item-card';

      const title = document.createElement('div');
      title.className = 'item-title';
      title.textContent = item.title;
      card.appendChild(title);

      if (item.description) {
        const desc = document.createElement('div');
        desc.className = 'item-desc';
        desc.textContent = item.description;
        card.appendChild(desc);
      }

      if (item.audio_url) {
        const audio = document.createElement('audio');
        audio.controls = true;
        audio.src = item.audio_url;
        audio.className = 'item-audio';
        card.appendChild(audio);
      }

      if (item.external_link) {
        const link = document.createElement('a');
        link.href = item.external_link;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className = 'item-link-btn';
        link.textContent = 'Перейти / Открыть';
        card.appendChild(link);
      }

      if (accessToken) {
        const delBtn = document.createElement('button');
        delBtn.className = 'del-card-btn';
        delBtn.textContent = '✕';
        delBtn.onclick = () => deleteCreat(item.id);
        card.appendChild(delBtn);
      }

      creatGrid.appendChild(card);
    });
  } catch (err) {
    console.error(err);
  }
}

creatForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('creatTitleInput').value.trim();
  const description = document.getElementById('creatDescInput').value.trim();
  const external_link = document.getElementById('creatLinkInput').value.trim();
  const file = document.getElementById('creatAudioInput').files[0];
  let audio_url = null;

  saveCreatBtn.disabled = true;
  saveCreatBtn.textContent = 'Загрузка...';

  try {
    if (file) {
      const ext = file.name.split('.').pop();
      const fileName = 'track_' + Date.now() + '.' + ext;

      const uploadRes = await fetch(PROJECT_URL + '/storage/v1/object/photos/' + fileName, {
        method: 'POST',
        headers: {
          'apikey': API_KEY,
          'Authorization': 'Bearer ' + accessToken,
          'Content-Type': file.type
        },
        body: file
      });

      if (!uploadRes.ok) throw new Error('Ошибка загрузки аудио');
      audio_url = PROJECT_URL + '/storage/v1/object/public/photos/' + fileName;
    }

    const res = await fetch(PROJECT_URL + '/rest/v1/creativity_items', {
      method: 'POST',
      headers: {
        'apikey': API_KEY,
        'Authorization': 'Bearer ' + accessToken,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({ title, description, audio_url, external_link })
    });

    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.message || 'Ошибка сохранения');
    }

    creatForm.reset();
    creatModal.classList.remove('active');
    loadCreativity();
  } catch (err) {
    alert(err.message);
  } finally {
    saveCreatBtn.disabled = false;
    saveCreatBtn.textContent = 'Опубликовать';
  }
});

async function deleteCreat(id) {
  if (!confirm('Удалить работу?')) return;
  try {
    await fetch(PROJECT_URL + '/rest/v1/creativity_items?id=eq.' + id, {
      method: 'DELETE',
      headers: {
        'apikey': API_KEY,
        'Authorization': 'Bearer ' + accessToken
      }
    });
    loadCreativity();
  } catch (err) {
    alert(err.message);
  }
}

verifyAdmin();
