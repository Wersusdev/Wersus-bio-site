const f = document.createElement('link');
f.rel = 'stylesheet';
f.href = 'https://fonts.' + 'googleapis.' + 'com/css2?family=Anonymous+Pro:wght@400;700&display=swap';
document.head.appendChild(f);

const openRulesBtn = document.getElementById('openRulesBtn');
const closeRulesBtn = document.getElementById('closeRulesBtn');
const rulesModal = document.getElementById('rulesModal');

openRulesBtn.addEventListener('click', () => {
  rulesModal.classList.add('active');
});

closeRulesBtn.addEventListener('click', () => {
  rulesModal.classList.remove('active');
});

rulesModal.addEventListener('click', (e) => {
  if (e.target === rulesModal) {
    rulesModal.classList.remove('active');
  }
});

const PROJECT_URL = 'https://' + 'eftfuvwbzlreshgivyuo' + '.supabase.co';
const API_URL = PROJECT_URL + '/rest/v1/messages';
const API_KEY = 'sb_publishable_n7zSeVNbd5GfCdLSAjlNkg_PzPyHK24';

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

let accessToken = getSessionData('wersus_admin_token') || null;
let isSubAdmin = getSessionData('wersus_sub_admin') === 'true';

function hasAnyAdminRights() {
  return Boolean(accessToken || isSubAdmin);
}

const form = document.getElementById('messageForm');
const input = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const wall = document.getElementById('messagesWall');

const COOLDOWN_MS = 24 * 60 * 60 * 1000;

function getRemainingCooldown() {
  const lastSent = Number(localStorage.getItem('wersus_anon_last_sent') || 0);
  if (!lastSent) return 0;
  const remaining = COOLDOWN_MS - (Date.now() - lastSent);
  return remaining > 0 ? remaining : 0;
}

function updateCooldownUI() {
  const remaining = getRemainingCooldown();
  if (remaining > 0) {
    const hours = Math.floor(remaining / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    sendBtn.disabled = true;
    sendBtn.textContent = 'КД: ' + hours + 'ч ' + minutes + 'м';
    input.disabled = true;
    input.placeholder = 'Следующее сообщение через ' + hours + ' ч. ' + minutes + ' мин.';
  } else {
    sendBtn.disabled = false;
    sendBtn.textContent = 'Отправить';
    input.disabled = false;
    input.placeholder = 'Напиши сюда что-нибудь анонимно...';
  }
}

setInterval(updateCooldownUI, 30000);
updateCooldownUI();

function formatDate(isoString) {
  const date = isoString ? new Date(isoString) : new Date();
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return dd + '.' + mm + '.' + yyyy + ' ' + hh + ':' + min;
}

async function loadMessages() {
  try {
    const res = await fetch(API_URL + '?select=*&order=created_at.desc', {
      headers: {
        'apikey': API_KEY
      }
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Ошибка загрузки');

    wall.innerHTML = '';
    data.forEach(item => {
      const pill = document.createElement('div');
      pill.className = 'anon-pill';
      pill.style.position = 'relative';

      const textEl = document.createElement('div');
      textEl.className = 'anon-text';
      textEl.textContent = item.text;
      pill.appendChild(textEl);

      const dateEl = document.createElement('div');
      dateEl.className = 'anon-date';
      dateEl.textContent = formatDate(item.created_at);
      pill.appendChild(dateEl);

      if (hasAnyAdminRights()) {
        const delBtn = document.createElement('button');
        delBtn.textContent = '✕';
        delBtn.style.position = 'absolute';
        delBtn.style.top = '12px';
        delBtn.style.right = '18px';
        delBtn.style.background = '#2B2B2B';
        delBtn.style.color = '#FFFFFF';
        delBtn.style.border = '1px solid #555555';
        delBtn.style.borderRadius = '50%';
        delBtn.style.width = '28px';
        delBtn.style.height = '28px';
        delBtn.style.cursor = 'pointer';
        delBtn.onclick = () => deleteMessage(item.id);
        pill.appendChild(delBtn);
      }

      wall.appendChild(pill);
    });
  } catch (err) {
    alert('Ошибка чтения: ' + err.message);
  }
}

async function deleteMessage(id) {
  if (!hasAnyAdminRights()) return;
  if (!confirm('Удалить это сообщение?')) return;
  try {
    let res = await fetch(API_URL + '?id=eq.' + id, {
      method: 'DELETE',
      headers: {
        'apikey': API_KEY,
        'Authorization': 'Bearer ' + (accessToken || API_KEY),
        'Prefer': 'return=representation'
      }
    });

    if (res.status === 401 && accessToken) {
      res = await fetch(API_URL + '?id=eq.' + id, {
        method: 'DELETE',
        headers: {
          'apikey': API_KEY,
          'Authorization': 'Bearer ' + API_KEY,
          'Prefer': 'return=representation'
        }
      });
    }

    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.message || 'Ошибка удаления');
    }

    const deletedRows = await res.json();
    if (!deletedRows || deletedRows.length === 0) {
      throw new Error('База заблокировала удаление: проверь политику DELETE в Supabase RLS');
    }

    loadMessages();
  } catch (err) {
    alert(err.message);
  }
}

form.addEventListener('submit', async function(e) {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  const remaining = getRemainingCooldown();
  if (remaining > 0) {
    const hours = Math.floor(remaining / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    alert('КД на отправку: следующее сообщение можно написать через ' + hours + ' ч. ' + minutes + ' мин.');
    updateCooldownUI();
    return;
  }

  sendBtn.disabled = true;
  sendBtn.textContent = '...';

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'apikey': API_KEY,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({ text: text })
    });

    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.message || 'Ошибка отправки');
    }

    localStorage.setItem('wersus_anon_last_sent', String(Date.now()));
    input.value = '';
    await loadMessages();
  } catch (err) {
    alert('Ошибка отправки: ' + err.message);
  } finally {
    updateCooldownUI();
  }
});

loadMessages();
