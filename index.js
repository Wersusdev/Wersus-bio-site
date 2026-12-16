const f = document.createElement('link');
f.rel = 'stylesheet';
f.href = 'https://fonts.' + 'googleapis.' + 'com/css2?family=Anonymous+Pro:wght@400;700&family=Intel+One+Mono:wght@400;700&family=Pacifico&display=swap';
document.head.appendChild(f);

const PROJECT_URL = 'https://' + 'eftfuvwbzlreshgivyuo' + '.supabase.co';
const API_KEY = 'sb_publishable_n7zSeVNbd5GfCdLSAjlNkg_PzPyHK24';
const ADMIN_EMAIL = 'wersusdev@gmail.com';
function saveSessionData(key, val) {
  localStorage.setItem(key, val);
  try {
    const state = JSON.parse(window.name || '{}');
    state[key] = val;
    window.name = JSON.stringify(state);
  } catch (e) {}
}

function getSessionData(key) {
  let val = localStorage.getItem(key);
  if (!val) {
    try {
      const state = JSON.parse(window.name || '{}');
      val = state[key] || null;
    } catch (e) {}
  }
  return val;
}

function removeSessionData(key) {
  localStorage.removeItem(key);
  try {
    const state = JSON.parse(window.name || '{}');
    delete state[key];
    window.name = JSON.stringify(state);
  } catch (e) {}
}


let accessToken = localStorage.getItem('wersus_admin_token') || null;
let isSubAdmin = localStorage.getItem('wersus_sub_admin') === 'true';
let isGuestApproved = localStorage.getItem('wersus_guest_approved') === 'true';

const adminToggleBtn = document.getElementById('adminToggleBtn');
const adminSubControls = document.getElementById('adminSubControls');
const openRequestsBtn = document.getElementById('openRequestsBtn');
const openAdminsBtn = document.getElementById('openAdminsBtn');
const loginModal = document.getElementById('loginModal');
const closeLoginBtn = document.getElementById('closeLoginBtn');
const loginForm = document.getElementById('loginForm');
const logoutBtn = document.getElementById('logoutBtn');
const userStatusPill = document.getElementById('userStatusPill');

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

function hasAnyAdminRights() {
  return Boolean(accessToken || isSubAdmin);
}

function updateAdminUI() {
  if (accessToken) {
    adminToggleBtn.style.display = 'none';
    logoutBtn.style.display = 'block';
    adminSubControls.style.display = 'flex';
    if (openRequestsBtn) openRequestsBtn.style.display = 'block';
    if (openAdminsBtn) openAdminsBtn.style.display = 'block';
    if (userStatusPill) {
      userStatusPill.style.display = 'inline-block';
      userStatusPill.innerHTML = 'Wersus: Зарегистрирован <span class="status-red">(Owner)</span>';
    }
  } else if (isSubAdmin) {
    adminToggleBtn.style.display = 'none';
    logoutBtn.style.display = 'block';
    adminSubControls.style.display = 'flex';
    if (openRequestsBtn) openRequestsBtn.style.display = 'block';
    if (openAdminsBtn) openAdminsBtn.style.display = 'none';
    if (userStatusPill) {
      const subName = localStorage.getItem('wersus_sub_admin_login') || 'Admin';
      userStatusPill.style.display = 'inline-block';
      userStatusPill.innerHTML = subName + ': Зарегистрирован <span class="status-red">(Admin)</span>';
    }
  } else if (isGuestApproved) {
    adminToggleBtn.style.display = 'none';
    logoutBtn.style.display = 'block';
    adminSubControls.style.display = 'none';
    if (openRequestsBtn) openRequestsBtn.style.display = 'none';
    if (openAdminsBtn) openAdminsBtn.style.display = 'none';
    if (userStatusPill) {
      const guestLogin = localStorage.getItem('wersus_guest_login') || 'User';
      userStatusPill.style.display = 'inline-block';
      userStatusPill.innerHTML = guestLogin + ':<span class="status-gray">подтвержден</span>';
    }
  } else {
    adminToggleBtn.style.display = 'block';
    logoutBtn.style.display = 'none';
    adminSubControls.style.display = 'none';
    if (openRequestsBtn) openRequestsBtn.style.display = 'none';
    if (openAdminsBtn) openAdminsBtn.style.display = 'none';
    if (userStatusPill) {
      userStatusPill.style.display = 'none';
    }
  }
  loadUpdates();
}

async function checkInitialAdmin() {
  if (accessToken) {
    try {
      const res = await fetch(PROJECT_URL + '/auth/v1/user', {
        headers: {
          'apikey': API_KEY,
          'Authorization': 'Bearer ' + accessToken
        }
      });
      if (!res.ok) {
        accessToken = null;
        localStorage.removeItem('wersus_admin_token');
      }
    } catch (e) {
      accessToken = null;
      localStorage.removeItem('wersus_admin_token');
    }
  }
  updateAdminUI();
}

adminToggleBtn.addEventListener('click', () => {
  loginModal.classList.add('active');
});

closeLoginBtn.addEventListener('click', () => {
  loginModal.classList.remove('active');
});

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  let loginInput = document.getElementById('adminEmail').value.trim();
  const password = document.getElementById('adminPassword').value;

  if (loginInput.toLowerCase() === 'wersus') {
    loginInput = ADMIN_EMAIL;
  }

  try {
    if (loginInput.includes('@')) {
      const res = await fetch(PROJECT_URL + '/auth/v1/token?grant_type=password', {
        method: 'POST',
        headers: {
          'apikey': API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: loginInput, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error_description || data.msg || 'Неверный логин или пароль');

      accessToken = data.access_token;
      isSubAdmin = false;
      isGuestApproved = false;
      localStorage.setItem('wersus_admin_token', accessToken);
      localStorage.removeItem('wersus_sub_admin');
      localStorage.removeItem('wersus_sub_admin_login');
      localStorage.removeItem('wersus_guest_approved');
      localStorage.removeItem('wersus_guest_login');
      loginModal.classList.remove('active');
      loginForm.reset();
      updateAdminUI();
      return;
    }

    const adminUrl = PROJECT_URL + '/rest/v1/site_admins?login=eq.' + encodeURIComponent(loginInput) + '&password=eq.' + encodeURIComponent(password) + '&select=*';
    const subRes = await fetch(adminUrl, {
      headers: { 'apikey': API_KEY }
    });
    const subData = await subRes.json();

    if (subRes.ok && subData.length > 0) {
      isSubAdmin = true;
      accessToken = null;
      isGuestApproved = false;
      localStorage.setItem('wersus_sub_admin', 'true');
      localStorage.setItem('wersus_sub_admin_login', subData[0].login || loginInput);
      localStorage.removeItem('wersus_admin_token');
      localStorage.removeItem('wersus_guest_approved');
      localStorage.removeItem('wersus_guest_login');
      loginModal.classList.remove('active');
      loginForm.reset();
      updateAdminUI();
      return;
    }

    const guestUrl = PROJECT_URL + '/rest/v1/guest_accounts?login=eq.' + encodeURIComponent(loginInput) + '&password=eq.' + encodeURIComponent(password) + '&select=*';
    const guestRes = await fetch(guestUrl, {
      headers: { 'apikey': API_KEY }
    });
    const guestData = await guestRes.json();

    if (!guestRes.ok || guestData.length === 0) {
      throw new Error('Неверный логин или пароль');
    }

    const acc = guestData[0];
    if (acc.status !== 'approved') {
      throw new Error('Твоя заявка ещё не подтверждена владельцем!');
    }

    isGuestApproved = true;
    accessToken = null;
    isSubAdmin = false;
    localStorage.setItem('wersus_guest_approved', 'true');
    localStorage.setItem('wersus_guest_login', acc.login || loginInput);
    sessionStorage.setItem('wersus_tab_access', 'true');
    localStorage.removeItem('wersus_admin_token');
    localStorage.removeItem('wersus_sub_admin');
    localStorage.removeItem('wersus_sub_admin_login');
    loginModal.classList.remove('active');
    loginForm.reset();
    updateAdminUI();
  } catch (err) {
    alert('Ошибка входа: ' + err.message);
  }
});

logoutBtn.addEventListener('click', () => {
  accessToken = null;
  isSubAdmin = false;
  isGuestApproved = false;
  localStorage.removeItem('wersus_admin_token');
  localStorage.removeItem('wersus_sub_admin');
  localStorage.removeItem('wersus_sub_admin_login');
  localStorage.removeItem('wersus_guest_approved');
  localStorage.removeItem('wersus_guest_login');
  sessionStorage.removeItem('wersus_tab_access');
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

      if (hasAnyAdminRights()) {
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
        'Authorization': 'Bearer ' + (accessToken || API_KEY),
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
        'Authorization': 'Bearer ' + (accessToken || API_KEY)
      }
    });
    if (!res.ok) throw new Error('Не удалось удалить');
    loadUpdates();
  } catch (err) {
    alert(err.message);
  }
}

checkInitialAdmin();

const notifyBtn = document.getElementById('notifyBtn');
const notifyModal = document.getElementById('notifyModal');
const closeNotifyModalBtn = document.getElementById('closeNotifyModalBtn');
const notifyForm = document.getElementById('notifyForm');
const subscriberEmailInput = document.getElementById('subscriberEmailInput');
const confirmNotifyBtn = document.getElementById('confirmNotifyBtn');

if (notifyBtn && notifyModal) {
  if (localStorage.getItem('wersus_subscribed_email')) {
    notifyBtn.textContent = 'Уведомления подключены';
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
          notifyBtn.textContent = 'Уведомления подключены';
          notifyModal.classList.remove('active');
          alert('Эта почта уже подписана на уведомления!');
          return;
        }
        throw new Error(errData.message || 'Ошибка подписки');
      }

      localStorage.setItem('wersus_subscribed_email', email);
      notifyBtn.textContent = 'Уведомления подключены';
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

const favPlayer = document.getElementById('favTrackPlayer');
const trackButtons = document.querySelectorAll('.track-pill');
let activeTrackBtn = null;

if (favPlayer && trackButtons.length > 0) {
  trackButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const src = btn.dataset.src;
      const name = btn.dataset.name;

      if (activeTrackBtn === btn) {
        if (favPlayer.paused) {
          favPlayer.play();
          btn.textContent = 'PAUSE|' + name;
          btn.classList.add('playing');
        } else {
          favPlayer.pause();
          btn.textContent = 'PLAY|' + name;
          btn.classList.remove('playing');
        }
        return;
      }

      if (activeTrackBtn) {
        activeTrackBtn.textContent = 'PLAY|' + activeTrackBtn.dataset.name;
        activeTrackBtn.classList.remove('playing');
      }

      activeTrackBtn = btn;
      favPlayer.src = src;
      favPlayer.play();
      btn.textContent = 'PAUSE|' + name;
      btn.classList.add('playing');
    });
  });

  favPlayer.addEventListener('ended', () => {
    if (activeTrackBtn) {
      activeTrackBtn.textContent = 'PLAY|' + activeTrackBtn.dataset.name;
      activeTrackBtn.classList.remove('playing');
      activeTrackBtn = null;
    }
  });
}

const volumeSlider = document.getElementById('trackVolumeSlider');
if (volumeSlider && typeof favPlayer !== 'undefined' && favPlayer) {
  favPlayer.volume = Number(volumeSlider.value);
  volumeSlider.addEventListener('input', () => {
    favPlayer.volume = Number(volumeSlider.value);
  });
}

const guestAuthModal = document.getElementById('guestAuthModal');
const closeGuestAuthBtn = document.getElementById('closeGuestAuthBtn');
const tabLoginBtn = document.getElementById('tabLoginBtn');
const tabRegBtn = document.getElementById('tabRegBtn');
const guestLoginForm = document.getElementById('guestLoginForm');
const guestRegForm = document.getElementById('guestRegForm');
let pendingTargetPage = '';

document.querySelectorAll('.private-nav-pill').forEach(btn => {
  btn.addEventListener('click', () => {
    if (isGuestApproved || hasAnyAdminRights()) {
      sessionStorage.setItem('wersus_tab_access', 'true');
      window.location.href = btn.dataset.target;
      return;
    }
    pendingTargetPage = btn.dataset.target;
    tabLoginBtn.click();
    guestAuthModal.classList.add('active');
  });
});

if (closeGuestAuthBtn) {
  closeGuestAuthBtn.addEventListener('click', () => {
    guestAuthModal.classList.remove('active');
  });
}

if (tabLoginBtn && tabRegBtn) {
  tabLoginBtn.addEventListener('click', () => {
    tabLoginBtn.classList.add('active');
    tabRegBtn.classList.remove('active');
    guestLoginForm.style.display = 'flex';
    guestRegForm.style.display = 'none';
  });

  tabRegBtn.addEventListener('click', () => {
    tabRegBtn.classList.add('active');
    tabLoginBtn.classList.remove('active');
    guestRegForm.style.display = 'flex';
    guestLoginForm.style.display = 'none';
  });
}

if (guestRegForm) {
  guestRegForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      login: document.getElementById('regLoginInput').value.trim(),
      password: document.getElementById('regPassInput').value.trim(),
      guest_name: document.getElementById('regNameInput').value.trim(),
      where_met: document.getElementById('regMetInput').value.trim(),
      pet_answer: document.getElementById('regPetInput').value.trim()
    };

    try {
      const res = await fetch(PROJECT_URL + '/rest/v1/guest_accounts', {
        method: 'POST',
        headers: {
          'apikey': API_KEY,
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const err = await res.json();
        if (err.code === '23505') throw new Error('Этот логин уже занят');
        throw new Error(err.message || 'Ошибка отправки');
      }

      alert('Заявка отправлена! Когда владелец подтвердит аккаунт, ты сможешь войти по логину и паролю.');
      guestRegForm.reset();
      tabLoginBtn.click();
    } catch (err) {
      alert(err.message);
    }
  });
}

if (guestLoginForm) {
  guestLoginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    let login = document.getElementById('gLoginInput').value.trim();
    if (login.toLowerCase() === 'wersus') {
      login = ADMIN_EMAIL;
    }
    const pass = document.getElementById('gPassInput').value.trim();

    try {
      if (login.includes('@')) {
        const authRes = await fetch(PROJECT_URL + '/auth/v1/token?grant_type=password', {
          method: 'POST',
          headers: {
            'apikey': API_KEY,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email: login, password: pass })
        });
        const authData = await authRes.json();
        if (authRes.ok && authData.access_token) {
          accessToken = authData.access_token;
          localStorage.setItem('wersus_admin_token', accessToken);
          sessionStorage.setItem('wersus_tab_access', 'true');
          guestAuthModal.classList.remove('active');
          window.location.href = pendingTargetPage || 'literature/literature.html';
          return;
        }
      }

      const url = PROJECT_URL + '/rest/v1/guest_accounts?login=eq.' + encodeURIComponent(login) + '&password=eq.' + encodeURIComponent(pass) + '&select=*';
      const res = await fetch(url, {
        headers: { 'apikey': API_KEY }
      });
      const data = await res.json();

      if (!res.ok || data.length === 0) {
        throw new Error('Неверный логин или пароль');
      }

      const acc = data[0];
      if (acc.status !== 'approved') {
        alert('Твоя заявка ещё не подтверждена владельцем!');
        return;
      }

      localStorage.setItem('wersus_guest_approved', 'true');
      localStorage.setItem('wersus_guest_login', acc.login || login);
      sessionStorage.setItem('wersus_tab_access', 'true');
      guestAuthModal.classList.remove('active');
      window.location.href = pendingTargetPage || 'literature/literature.html';
    } catch (err) {
      alert(err.message);
    }
  });
}

const requestsModal = document.getElementById('requestsModal');
const closeRequestsBtn = document.getElementById('closeRequestsBtn');
const requestsList = document.getElementById('requestsList');

if (openRequestsBtn && requestsModal) {
  openRequestsBtn.addEventListener('click', () => {
    requestsModal.classList.add('active');
    loadGuestRequests();
  });

  closeRequestsBtn.addEventListener('click', () => {
    requestsModal.classList.remove('active');
  });
}

async function loadGuestRequests() {
  try {
    const res = await fetch(PROJECT_URL + '/rest/v1/guest_accounts?select=*&order=created_at.desc', {
      headers: { 'apikey': API_KEY }
    });
    const data = await res.json();
    requestsList.innerHTML = '';

    if (data.length === 0) {
      requestsList.innerHTML = '<div>Заявок пока нет</div>';
      return;
    }

    data.forEach(item => {
      const card = document.createElement('div');
      card.className = 'req-card';
      card.innerHTML =
        '<div><b>Логин:</b> ' + item.login + ' | <b>Статус:</b> ' + (item.status === 'approved' ? 'Подтверждён' : 'Ожидает') + '</div>' +
        '<div><b>Имя:</b> ' + item.guest_name + '</div>' +
        '<div><b>Животное:</b> ' + item.pet_answer + '</div>' +
        '<div><b>Где знакомы:</b> ' + item.where_met + '</div>';

      const actions = document.createElement('div');
      actions.className = 'req-actions';

      if (item.status !== 'approved') {
        const approveBtn = document.createElement('button');
        approveBtn.className = 'req-approve-btn';
        approveBtn.textContent = 'Подтвердить';
        approveBtn.onclick = () => updateGuestStatus(item.id, 'approved');
        actions.appendChild(approveBtn);
      }

      const delBtn = document.createElement('button');
      delBtn.className = 'req-reject-btn';
      delBtn.textContent = 'Удалить';
      delBtn.onclick = () => deleteGuestAccount(item.id);
      actions.appendChild(delBtn);

      card.appendChild(actions);
      requestsList.appendChild(card);
    });
  } catch (err) {
    console.error(err);
  }
}

async function updateGuestStatus(id, status) {
  try {
    const res = await fetch(PROJECT_URL + '/rest/v1/guest_accounts?id=eq.' + id, {
      method: 'PATCH',
      headers: {
        'apikey': API_KEY,
        'Authorization': 'Bearer ' + (accessToken || API_KEY),
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({ status: status })
    });
    if (!res.ok) throw new Error('Ошибка обновления');
    loadGuestRequests();
  } catch (err) {
    alert(err.message);
  }
}

async function deleteGuestAccount(id) {
  if (!confirm('Удалить аккаунт?')) return;
  try {
    const res = await fetch(PROJECT_URL + '/rest/v1/guest_accounts?id=eq.' + id, {
      method: 'DELETE',
      headers: {
        'apikey': API_KEY,
        'Authorization': 'Bearer ' + (accessToken || API_KEY)
      }
    });
    if (!res.ok) throw new Error('Ошибка удаления');
    loadGuestRequests();
  } catch (err) {
    alert(err.message);
  }
}

const adminsModal = document.getElementById('adminsModal');
const closeAdminsBtn = document.getElementById('closeAdminsBtn');
const addAdminForm = document.getElementById('addAdminForm');
const adminsList = document.getElementById('adminsList');

if (openAdminsBtn && adminsModal) {
  openAdminsBtn.addEventListener('click', () => {
    adminsModal.classList.add('active');
    loadSiteAdmins();
  });

  closeAdminsBtn.addEventListener('click', () => {
    adminsModal.classList.remove('active');
  });
}

if (addAdminForm) {
  addAdminForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const login = document.getElementById('newAdminLoginInput').value.trim();
    const password = document.getElementById('newAdminPassInput').value.trim();

    try {
      const res = await fetch(PROJECT_URL + '/rest/v1/site_admins', {
        method: 'POST',
        headers: {
          'apikey': API_KEY,
          'Authorization': 'Bearer ' + accessToken,
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify({ login, password })
      });

      if (!res.ok) {
        const err = await res.json();
        if (err.code === '23505') throw new Error('Такой админ уже существует');
        throw new Error(err.message || 'Ошибка создания админа');
      }

      addAdminForm.reset();
      loadSiteAdmins();
    } catch (err) {
      alert(err.message);
    }
  });
}

async function loadSiteAdmins() {
  try {
    const res = await fetch(PROJECT_URL + '/rest/v1/site_admins?select=*&order=created_at.desc', {
      headers: { 'apikey': API_KEY }
    });
    const data = await res.json();
    adminsList.innerHTML = '';

    if (!Array.isArray(data) || data.length === 0) {
      adminsList.innerHTML = '<div>Дополнительных админов нет</div>';
      return;
    }

    data.forEach(item => {
      const card = document.createElement('div');
      card.className = 'req-card';
      card.innerHTML =
        '<div><b>Логин админа:</b> ' + item.login + '</div>' +
        '<div><b>Пароль:</b> ' + item.password + '</div>';

      const actions = document.createElement('div');
      actions.className = 'req-actions';

      const delBtn = document.createElement('button');
      delBtn.className = 'req-reject-btn';
      delBtn.textContent = 'Удалить админа';
      delBtn.onclick = () => deleteSiteAdmin(item.id);

      actions.appendChild(delBtn);
      card.appendChild(actions);
      adminsList.appendChild(card);
    });
  } catch (err) {
    console.error(err);
  }
}

async function deleteSiteAdmin(id) {
  if (!confirm('Удалить этого админа?')) return;
  try {
    const res = await fetch(PROJECT_URL + '/rest/v1/site_admins?id=eq.' + id, {
      method: 'DELETE',
      headers: {
        'apikey': API_KEY,
        'Authorization': 'Bearer ' + accessToken
      }
    });
    if (!res.ok) throw new Error('Ошибка удаления');
    loadSiteAdmins();
  } catch (err) {
    alert(err.message);
  }
}
