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
      pill.textContent = item.text;
      wall.appendChild(pill);
    });
  } catch (err) {
    alert('Ошибка чтения: ' + err.message);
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
