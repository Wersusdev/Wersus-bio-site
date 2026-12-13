const f = document.createElement('link');
f.rel = 'stylesheet';
f.href = 'https://fonts.' + 'googleapis.' + 'com/css2?family=Anonymous+Pro:wght@400;700&display=swap';
document.head.appendChild(f);

const PROJECT_URL = 'https://' + 'eftfuvwbzlreshgivyuo' + '.supabase.co';
const API_KEY = 'sb_publishable_n7zSeVNbd5GfCdLSAjlNkg_PzPyHK24';

let accessToken = localStorage.getItem('wersus_admin_token') || null;
let viewedItems = JSON.parse(sessionStorage.getItem('viewed_life') || '[]');

const adminToggleBtn = document.getElementById('adminToggleBtn');
const adminPanel = document.getElementById('adminPanel');
const loginModal = document.getElementById('loginModal');
const closeLoginBtn = document.getElementById('closeLoginBtn');
const loginForm = document.getElementById('loginForm');
const logoutBtn = document.getElementById('logoutBtn');
const photoFileInput = document.getElementById('photoFileInput');
const photoCommentInput = document.getElementById('photoCommentInput');
const uploadPhotoBtn = document.getElementById('uploadPhotoBtn');
const photosGrid = document.getElementById('photosGrid');

function formatDateTime(isoString) {
  const d = new Date(isoString);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return dd + '.' + mm + '.' + yyyy + ' ' + hh + ':' + min;
}

function updateAdminUI() {
  if (accessToken) {
    adminToggleBtn.style.display = 'none';
    adminPanel.style.display = 'flex';
  } else {
    adminToggleBtn.style.display = 'block';
    adminPanel.style.display = 'none';
  }
  loadPhotos();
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

const viewObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = Number(entry.target.dataset.id);
      if (!viewedItems.includes(id)) {
        viewedItems.push(id);
        sessionStorage.setItem('viewed_life', JSON.stringify(viewedItems));

        const viewSpan = entry.target.querySelector('.view-count');
        if (viewSpan) viewSpan.textContent = Number(viewSpan.textContent) + 1;

        fetch(PROJECT_URL + '/rest/v1/rpc/increment_view', {
          method: 'POST',
          headers: {
            'apikey': API_KEY,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ table_name: 'life_photos', row_id: id })
        });
      }
      viewObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

async function loadPhotos() {
  try {
    const res = await fetch(PROJECT_URL + '/rest/v1/life_photos?select=*&order=created_at.desc', {
      headers: { 'apikey': API_KEY }
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Ошибка загрузки');

    photosGrid.innerHTML = '';
    const total = data.length;

    data.forEach((item, index) => {
      const postNumber = total - index;

      const wrapper = document.createElement('div');
      wrapper.className = 'photo-item-wrapper';
      wrapper.dataset.id = item.id;

      const meta = document.createElement('div');
      meta.className = 'photo-meta';
      meta.textContent = '#' + postNumber + ' • ' + formatDateTime(item.created_at);

      const card = document.createElement('div');
      card.className = 'photo-card';

      const img = document.createElement('img');
      img.src = item.image_url;
      img.className = 'photo-img';
      card.appendChild(img);

      if (accessToken) {
        const controls = document.createElement('div');
        controls.className = 'photo-controls';

        const editBtn = document.createElement('button');
        editBtn.className = 'photo-ctrl-btn edit-photo-btn';
        editBtn.textContent = '✎';
        editBtn.onclick = () => editPhotoComment(item.id, item.comment || '');

        const delBtn = document.createElement('button');
        delBtn.className = 'photo-ctrl-btn delete-photo-btn';
        delBtn.textContent = '✕';
        delBtn.onclick = () => deletePhoto(item.id);

        controls.appendChild(editBtn);
        controls.appendChild(delBtn);
        card.appendChild(controls);
      }

      wrapper.appendChild(meta);
      wrapper.appendChild(card);

      if (item.comment && item.comment.trim() !== '') {
        const commentBelow = document.createElement('div');
        commentBelow.className = 'photo-comment-below';
        commentBelow.textContent = item.comment;
        wrapper.appendChild(commentBelow);
      }

      const viewsBox = document.createElement('div');
      viewsBox.className = 'views-box';
      viewsBox.innerHTML = '<span class="view-count">' + (item.views || 0) + '</span> 👁️';
      wrapper.appendChild(viewsBox);

      photosGrid.appendChild(wrapper);
      viewObserver.observe(wrapper);
    });
  } catch (err) {
    console.error(err);
  }
}

uploadPhotoBtn.addEventListener('click', async () => {
  const file = photoFileInput.files[0];
  if (!file) {
    alert('Сначала выбери фотку!');
    return;
  }

  const commentText = photoCommentInput.value.trim();

  uploadPhotoBtn.disabled = true;
  uploadPhotoBtn.textContent = 'Загрузка...';

  try {
    const ext = file.name.split('.').pop();
    const fileName = Date.now() + '.' + ext;

    const uploadRes = await fetch(PROJECT_URL + '/storage/v1/object/photos/' + fileName, {
      method: 'POST',
      headers: {
        'apikey': API_KEY,
        'Authorization': 'Bearer ' + accessToken,
        'Content-Type': file.type
      },
      body: file
    });

    if (!uploadRes.ok) {
      const errData = await uploadRes.json();
      throw new Error(errData.message || 'Ошибка загрузки файла');
    }

    const publicUrl = PROJECT_URL + '/storage/v1/object/public/photos/' + fileName;

    const dbRes = await fetch(PROJECT_URL + '/rest/v1/life_photos', {
      method: 'POST',
      headers: {
        'apikey': API_KEY,
        'Authorization': 'Bearer ' + accessToken,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({
        image_url: publicUrl,
        comment: commentText
      })
    });

    if (!dbRes.ok) {
      const errData = await dbRes.json();
      throw new Error(errData.message || 'Ошибка записи в базу');
    }

    photoFileInput.value = '';
    photoCommentInput.value = '';
    await loadPhotos();
  } catch (err) {
    alert(err.message);
  } finally {
    uploadPhotoBtn.disabled = false;
    uploadPhotoBtn.textContent = 'Выложить фотку';
  }
});

async function editPhotoComment(id, oldComment) {
  const newComment = prompt('Новый комментарий под фоткой:', oldComment);
  if (newComment === null) return;

  try {
    const res = await fetch(PROJECT_URL + '/rest/v1/life_photos?id=eq.' + id, {
      method: 'PATCH',
      headers: {
        'apikey': API_KEY,
        'Authorization': 'Bearer ' + accessToken,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({ comment: newComment.trim() })
    });
    if (!res.ok) throw new Error('Не удалось обновить комментарий');
    loadPhotos();
  } catch (err) {
    alert(err.message);
  }
}

async function deletePhoto(id) {
  if (!confirm('Удалить эту фотку?')) return;

  try {
    const res = await fetch(PROJECT_URL + '/rest/v1/life_photos?id=eq.' + id, {
      method: 'DELETE',
      headers: {
        'apikey': API_KEY,
        'Authorization': 'Bearer ' + accessToken
      }
    });
    if (!res.ok) throw new Error('Не удалось удалить');
    loadPhotos();
  } catch (err) {
    alert(err.message);
  }
}

updateAdminUI();
