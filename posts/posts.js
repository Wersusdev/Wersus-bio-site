const PROJECT_URL = 'https://' + 'eftfuvwbzlreshgivyuo' + '.supabase.co';
const API_KEY = 'sb_publishable_n7zSeVNbd5GfCdLSAjlNkg_PzPyHK24';

let accessToken = localStorage.getItem('wersus_admin_token') || null;

const adminToggleBtn = document.getElementById('adminToggleBtn');
const adminPanel = document.getElementById('adminPanel');
const loginModal = document.getElementById('loginModal');
const closeLoginBtn = document.getElementById('closeLoginBtn');
const loginForm = document.getElementById('loginForm');
const logoutBtn = document.getElementById('logoutBtn');

const postModal = document.getElementById('postModal');
const postModalTitle = document.getElementById('postModalTitle');
const openCreateModalBtn = document.getElementById('openCreateModalBtn');
const closePostModalBtn = document.getElementById('closePostModalBtn');
const postForm = document.getElementById('postForm');
const editPostId = document.getElementById('editPostId');
const postDateInput = document.getElementById('postDateInput');
const postMoodInput = document.getElementById('postMoodInput');
const postContentInput = document.getElementById('postContentInput');
const savePostBtn = document.getElementById('savePostBtn');
const postsGrid = document.getElementById('postsGrid');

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
    adminPanel.style.display = 'flex';
  } else {
    adminToggleBtn.style.display = 'block';
    adminPanel.style.display = 'none';
  }
  loadPosts();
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

openCreateModalBtn.addEventListener('click', () => {
  editPostId.value = '';
  postModalTitle.textContent = 'Новый пост';
  savePostBtn.textContent = 'Опубликовать';
  postDateInput.value = getTodayDate();
  postMoodInput.value = '';
  postContentInput.value = '';
  postModal.classList.add('active');
});

closePostModalBtn.addEventListener('click', () => {
  postModal.classList.remove('active');
});

function openEditModal(post) {
  editPostId.value = post.id;
  postModalTitle.textContent = 'Редактировать пост';
  savePostBtn.textContent = 'Сохранить';
  postDateInput.value = post.post_date;
  postMoodInput.value = post.mood;
  postContentInput.value = post.content;
  postModal.classList.add('active');
}

async function loadPosts() {
  try {
    const res = await fetch(PROJECT_URL + '/rest/v1/posts?select=*&order=created_at.desc', {
      headers: { 'apikey': API_KEY }
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Ошибка загрузки постов');

    postsGrid.innerHTML = '';

    data.forEach(post => {
      const card = document.createElement('div');
      card.className = 'post-card';

      const header = document.createElement('div');
      header.className = 'post-card-header';

      const dateEl = document.createElement('div');
      dateEl.className = 'post-date';
      dateEl.textContent = 'Дата: ' + post.post_date;

      const moodEl = document.createElement('div');
      moodEl.className = 'post-mood';
      moodEl.textContent = 'Настроение: ' + post.mood;

      header.appendChild(dateEl);
      header.appendChild(moodEl);

      const bodyEl = document.createElement('div');
      bodyEl.className = 'post-body';
      bodyEl.textContent = post.content;

      card.appendChild(header);
      card.appendChild(bodyEl);

      if (accessToken) {
        const controls = document.createElement('div');
        controls.className = 'post-controls';

        const editBtn = document.createElement('button');
        editBtn.className = 'control-btn edit-btn';
        editBtn.textContent = '✎';
        editBtn.title = 'Редактировать';
        editBtn.onclick = () => openEditModal(post);

        const delBtn = document.createElement('button');
        delBtn.className = 'control-btn delete-btn';
        delBtn.textContent = '✕';
        delBtn.title = 'Удалить';
        delBtn.onclick = () => deletePost(post.id);

        controls.appendChild(editBtn);
        controls.appendChild(delBtn);
        card.appendChild(controls);
      }

      postsGrid.appendChild(card);
    });
  } catch (err) {
    console.error(err);
  }
}

postForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = editPostId.value;
  const payload = {
    post_date: postDateInput.value.trim(),
    mood: postMoodInput.value.trim(),
    content: postContentInput.value.trim()
  };

  savePostBtn.disabled = true;
  savePostBtn.textContent = '...';

  try {
    let url = PROJECT_URL + '/rest/v1/posts';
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

    postModal.classList.remove('active');
    await loadPosts();
  } catch (err) {
    alert(err.message);
  } finally {
    savePostBtn.disabled = false;
  }
});

async function deletePost(id) {
  if (!confirm('Удалить этот пост?')) return;

  try {
    const res = await fetch(PROJECT_URL + '/rest/v1/posts?id=eq.' + id, {
      method: 'DELETE',
      headers: {
        'apikey': API_KEY,
        'Authorization': 'Bearer ' + accessToken
      }
    });
    if (!res.ok) throw new Error('Не удалось удалить пост');
    loadPosts();
  } catch (err) {
    alert(err.message);
  }
}

updateAdminUI();
