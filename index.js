const f = document.createElement('link');
f.rel = 'stylesheet';
f.href = 'https://fonts.' + 'googleapis.' + 'com/css2?family=Anonymous+Pro:wght@400;700&family=Intel+One+Mono:wght@400;700&family=Pacifico&display=swap';
document.head.appendChild(f);

const PROJECT_URL = 'https://' + 'eftfuvwbzlreshgivyuo' + '.supabase.co';
const API_KEY = 'sb_publishable_n7zSeVNbd5GfCdLSAjlNkg_PzPyHK24';

let accessToken = localStorage.getItem('wersus_admin_token') || null;

const adminToggleBtn = document.getElementById('adminToggleBtn');
const adminSubControls = document.getElementById('adminSubControls');
const loginModal = document.getElementById('loginModal');
const closeLoginBtn = document.getElementById('closeLoginBtn');
const loginForm = document.getElementById('loginForm');
const logoutBtn = document.getElementById('logoutBtn');

const updateModal = document.getElementById('updateModal');
const updateModalTitle = document.getElementById('updateModalTitle');
const openCreateUpdateBtn = document.getElementById('openCreateUpdateBtn');
const closeUpdateModalBtn = document.getElementById('closeUpdateModalBtn');
const updateForm = document.getElementById('updateForm');
const editUpdateId = document.getElementById('editUpdateId');
const updateDateInput = document.getElementById('updateDateInput');
const updateContentInput = document.getElementById('updateContentInput');
const saveUpdateBtn = document.getElementById('saveUpdateBtn');
const updatesGrid = document.getElementById('updatesGrid');

function getTodayDate() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return dd + '.' + mm + '.' + yyyy;
}

function updateAdminUI() {
  if (accessToken) {
    adminToggleBtn.style.display = 'none';
    adminSubControls.style.display = 'flex';
  } else {
    adminToggleBtn.style.display = 'block';
    adminSubControls.style.display = 'none';
  }
  loadUpdates();
}

adminToggleBtn.addEventListener('click', () => {
  loginModal.classList.add('active');
});

closeLoginBtn.addEventListener('click', () => {
  loginModal.classList.remove('active');
});

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('adminEmail').value.trim();
  const password = document.getElementById('adminPassword').value;

  try {
    const res = await fetch(PROJECT_URL + '/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: {
        'apikey': API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error_description || data.msg || 'Неверный логин или пароль');

    accessToken = data.access_token;
    localStorage.setItem('wersus_admin_token', accessToken);
    loginModal.classList.remove('active');
    loginForm.reset();
    updateAdminUI();
  } catch (err) {
    alert('Ошибка входа: ' + err.message);
  }
});

logoutBtn.addEventListener('click', () => {
  accessToken = null;
  localStorage.removeItem('wersus_admin_token');
  updateAdminUI();
});

openCreateUpdateBtn.addEventListener('click', () => {
  editUpdateId.value = '';
  updateModalTitle.textContent = 'Новое обновление';
  saveUpdateBtn.textContent = 'Опубликовать';
  updateDateInput.value = getTodayDate();
  updateContentInput.value = '';
  updateModal.classList.add('active');
});

closeUpdateModalBtn.addEventListener('click', () => {
  updateModal.classList.remove('active');
});

function openEditModal(item) {
  editUpdateId.value = item.id;
  updateModalTitle.textContent = 'Редактировать';
  saveUpdateBtn.textContent = 'Сохранить';
  updateDateInput.value = item.update_date;
  updateContentInput.value = item.content;
  updateModal.classList.add('active');
}

async function loadUpdates() {
  try {
    const res = await fetch(PROJECT_URL + '/rest/v1/updates?select=*&order=created_at.desc', {
      headers: { 'apikey': API_KEY }
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Ошибка загрузки');

    updatesGrid.innerHTML = '';

    data.forEach(item => {
      const card = document.createElement('div');
      card.className = 'update-card';

      const dateEl = document.createElement('div');
      dateEl.className = 'update-date';
      dateEl.textContent = 'Дата: ' + item.update_date;

      const textEl = document.createElement('div');
      textEl.className = 'update-text';
      textEl.textContent = item.content;

      card.appendChild(dateEl);
      card.appendChild(textEl);

      if (accessToken) {
        const controls = document.createElement('div');
        controls.className = 'update-controls';

        const editBtn = document.createElement('button');
        editBtn.className = 'u-ctrl-btn u-edit-btn';
        editBtn.textContent = '✎';
        editBtn.onclick = () => openEditModal(item);

        const delBtn = document.createElement('button');
        delBtn.className = 'u-ctrl-btn u-del-btn';
        delBtn.textContent = '✕';
        delBtn.onclick = () => deleteUpdate(item.id);

        controls.appendChild(editBtn);
        controls.appendChild(delBtn);
        card.appendChild(controls);
      }

      updatesGrid.appendChild(card);
    });
  } catch (err) {
    console.error(err);
  }
}

updateForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = editUpdateId.value;
  const payload = {
    update_date: updateDateInput.value.trim(),
    content: updateContentInput.value.trim()
  };

  saveUpdateBtn.disabled = true;
  saveUpdateBtn.textContent = '...';

  try {
    let url = PROJECT_URL + '/rest/v1/updates';
    let method = 'POST';

    if (id) {
      url += '?id=eq.' + id;
      method = 'PATCH';
    }

    const res = await fetch(url, {
      method: method,
      headers: {
        'apikey': API_KEY,
        'Authorization': 'Bearer ' + accessToken,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.message || 'Ошибка сохранения');
    }

    updateModal.classList.remove('active');
    await loadUpdates();
  } catch (err) {
    alert(err.message);
  } finally {
    saveUpdateBtn.disabled = false;
  }
});

async function deleteUpdate(id) {
  if (!confirm('Удалить это обновление?')) return;

  try {
    const res = await fetch(PROJECT_URL + '/rest/v1/updates?id=eq.' + id, {
      method: 'DELETE',
      headers: {
        'apikey': API_KEY,
        'Authorization': 'Bearer ' + accessToken
      }
    });
    if (!res.ok) throw new Error('Не удалось удалить');
    loadUpdates();
  } catch (err) {
    alert(err.message);
  }
}

updateAdminUI();
const notifyBtn = document.getElementById('notifyBtn');
const notifyModal = document.getElementById('notifyModal');
const closeNotifyModalBtn = document.getElementById('closeNotifyModalBtn');
const notifyForm = document.getElementById('notifyForm');
const subscriberEmailInput = document.getElementById('subscriberEmailInput');
const confirmNotifyBtn = document.getElementById('confirmNotifyBtn');

if (notifyBtn && notifyModal) {
  if (localStorage.getItem('wersus_subscribed_email')) {
    notifyBtn.textContent = 'Уведомления подключены ✓';
  }

  notifyBtn.addEventListener('click', () => {
    notifyModal.classList.add('active');
  });

  closeNotifyModalBtn.addEventListener('click', () => {
    notifyModal.classList.remove('active');
  });

  notifyModal.addEventListener('click', (e) => {
    if (e.target === notifyModal) {
      notifyModal.classList.remove('active');
    }
  });

  notifyForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = subscriberEmailInput.value.trim().toLowerCase();
    if (!email) return;

    confirmNotifyBtn.disabled = true;
    confirmNotifyBtn.textContent = '...';

    try {
      const res = await fetch(PROJECT_URL + '/rest/v1/subscribers', {
        method: 'POST',
        headers: {
          'apikey': API_KEY,
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify({ email: email })
      });

      if (!res.ok) {
        const errData = await res.json();
        if (errData.code === '23505') {
          localStorage.setItem('wersus_subscribed_email', email);
          notifyBtn.textContent = 'Уведомления подключены ✓';
          notifyModal.classList.remove('active');
          alert('Эта почта уже подписана на уведомления!');
          return;
        }
        throw new Error(errData.message || 'Ошибка подписки');
      }

      localStorage.setItem('wersus_subscribed_email', email);
      notifyBtn.textContent = 'Уведомления подключены ✓';
      notifyForm.reset();
      notifyModal.classList.remove('active');
      alert('Уведомления успешно подключены на ' + email + '!');
    } catch (err) {
      alert('Ошибка: ' + err.message);
    } finally {
      confirmNotifyBtn.disabled = false;
      confirmNotifyBtn.textContent = 'Подключить';
    }
  });
}
