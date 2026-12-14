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

let accessToken = localStorage.getItem('wersus_admin_token') || null;
let isSubAdmin = localStorage.getItem('wersus_sub_admin') === 'true';

function hasAnyAdminRights() {
  return Boolean(accessToken || isSubAdmin);
}

const form = document.getElementById('messageForm');
const input = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const wall = document.getElementById('messagesWall');

async function loadMessages() {
  try {
    const res = await fetch(API_URL + '?select=*&order=created_at.asc', {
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
      pill.textContent = item.text;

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
  if (!confirm('Удалить это сообщение?')) return;
  try {
    const res = await fetch(API_URL + '?id=eq.' + id, {
      method: 'DELETE',
      headers: {
        'apikey': API_KEY,
        'Authorization': 'Bearer ' + (accessToken || API_KEY)
      }
    });
    if (!res.ok) throw new Error('Ошибка удаления');
    loadMessages();
  } catch (err) {
    alert(err.message);
  }
}

form.addEventListener('submit', async function(e) {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;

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

    input.value = '';
    await loadMessages();
  } catch (err) {
    alert('Ошибка отправки: ' + err.message);
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = 'Отправить';
  }
});

loadMessages();
