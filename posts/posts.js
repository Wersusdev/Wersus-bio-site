const f = document.createElement('link');
f.rel = 'stylesheet';
f.href = 'https://fonts.' + 'googleapis.' + 'com/css2?family=Anonymous+Pro:wght@400;700&display=swap';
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

let accessToken = getSessionData('wersus_admin_token') || null;
let isSubAdmin = getSessionData('wersus_sub_admin') === 'true';
let viewedPosts = JSON.parse(localStorage.getItem('viewed_posts') || '[]');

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
const existingImageUrl = document.getElementById('existingImageUrl');
const postDateInput = document.getElementById('postDateInput');
const postMoodInput = document.getElementById('postMoodInput');
const postImageInput = document.getElementById('postImageInput');
const postContentInput = document.getElementById('postContentInput');
const savePostBtn = document.getElementById('savePostBtn');
const postsGrid = document.getElementById('postsGrid');

const commentsWall = document.getElementById('commentsWall');
const commentsModal = document.getElementById('commentsModal');
const commentsModalTitle = document.getElementById('commentsModalTitle');
const closeCommentsModalBtn = document.getElementById('closeCommentsModalBtn');
const commentForm = document.getElementById('commentForm');
const commentPostId = document.getElementById('commentPostId');
const commentPostNum = document.getElementById('commentPostNum');
const commentAuthorInput = document.getElementById('commentAuthorInput');
const commentTextInput = document.getElementById('commentTextInput');
const sendCommentBtn = document.getElementById('sendCommentBtn');

function hasAnyAdminRights() {
  return Boolean(accessToken || isSubAdmin);
}

function getCurrentStaffNick() {
  if (accessToken) return 'Wersus';
  return getSessionData('wersus_sub_admin_login') || 'Admin';
}

function getNowDateTime() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return dd + '.' + mm + '.' + yyyy + ' ' + hh + ':' + min;
}

function updateAdminUI() {
  if (hasAnyAdminRights()) {
    adminToggleBtn.style.display = 'none';
    adminPanel.style.display = 'flex';
  } else {
    adminToggleBtn.style.display = 'block';
    adminPanel.style.display = 'none';
  }
  loadPosts();
  loadAllComments();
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
      saveSessionData('wersus_admin_token', accessToken);
      removeSessionData('wersus_sub_admin');
      removeSessionData('wersus_sub_admin_login');
      loginModal.classList.remove('active');
      loginForm.reset();
      updateAdminUI();
      return;
    }

    const url = PROJECT_URL + '/rest/v1/site_admins?login=eq.' + encodeURIComponent(loginInput) + '&password=eq.' + encodeURIComponent(password) + '&select=*';
    const subRes = await fetch(url, {
      headers: { 'apikey': API_KEY }
    });
    const subData = await subRes.json();

    if (!subRes.ok || subData.length === 0) {
      throw new Error('Неверный логин или пароль');
    }

    isSubAdmin = true;
    accessToken = null;
    saveSessionData('wersus_sub_admin', 'true');
    saveSessionData('wersus_sub_admin_login', loginInput);

    removeSessionData('wersus_admin_token');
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
  removeSessionData('wersus_admin_token');
  removeSessionData('wersus_sub_admin');
  removeSessionData('wersus_sub_admin_login');
  updateAdminUI();
});

openCreateModalBtn.addEventListener('click', () => {
  editPostId.value = '';
  existingImageUrl.value = '';
  postModalTitle.textContent = 'Новый пост';
  savePostBtn.textContent = 'Опубликовать';
  postDateInput.value = getNowDateTime();
  postMoodInput.value = '';
  postImageInput.value = '';
  postContentInput.value = '';
  postModal.classList.add('active');
});

closePostModalBtn.addEventListener('click', () => {
  postModal.classList.remove('active');
});

function openEditModal(post) {
  editPostId.value = post.id;
  existingImageUrl.value = post.image_url || '';
  postModalTitle.textContent = 'Редактировать пост';
  savePostBtn.textContent = 'Сохранить';
  postDateInput.value = post.post_date;
  postMoodInput.value = post.mood;
  postImageInput.value = '';
  postContentInput.value = post.content || '';
  postModal.classList.add('active');
}

const postViewObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = Number(entry.target.dataset.id);
      if (!hasAnyAdminRights() && !viewedPosts.includes(id)) {
        viewedPosts.push(id);
        localStorage.setItem('viewed_posts', JSON.stringify(viewedPosts));

        const viewSpan = entry.target.querySelector('.view-count');
        if (viewSpan) viewSpan.textContent = Number(viewSpan.textContent) + 1;

        fetch(PROJECT_URL + '/rest/v1/rpc/increment_view', {
          method: 'POST',
          headers: {
            'apikey': API_KEY,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ table_name: 'posts', row_id: id })
        });
      }
      postViewObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

async function loadPosts() {
  try {
    const res = await fetch(PROJECT_URL + '/rest/v1/posts?select=*&order=created_at.desc', {
      headers: { 'apikey': API_KEY }
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Ошибка загрузки постов');

    postsGrid.innerHTML = '';
    const total = data.length;

    data.forEach((post, index) => {
      const postNumber = total - index;

      const wrapper = document.createElement('div');
      wrapper.className = 'post-item-wrapper';
      if (post.content && post.content.trim().length > 180) {
        wrapper.classList.add('post-item-wide');
      }
      wrapper.dataset.id = post.id;

      const card = document.createElement('div');
      card.className = 'post-card';

      const header = document.createElement('div');
      header.className = 'post-card-header';

      const numEl = document.createElement('div');
      numEl.className = 'post-number';
      numEl.textContent = 'Пост #' + postNumber;

      const dateEl = document.createElement('div');
      dateEl.className = 'post-date';
      dateEl.textContent = 'Дата: ' + post.post_date;

      const moodEl = document.createElement('div');
      moodEl.className = 'post-mood';
      moodEl.textContent = 'Настроение: ' + post.mood;

      header.appendChild(numEl);
      header.appendChild(dateEl);
      header.appendChild(moodEl);

      const contentArea = document.createElement('div');
      contentArea.className = 'post-content-area';

      if (post.image_url) {
        const imgEl = document.createElement('img');
        imgEl.src = post.image_url;
        imgEl.className = 'post-image';
        contentArea.appendChild(imgEl);
      }

      if (post.content && post.content.trim() !== '') {
        const bodyEl = document.createElement('div');
        bodyEl.className = 'post-body';
        bodyEl.textContent = post.content;
        contentArea.appendChild(bodyEl);
      }

      card.appendChild(header);
      card.appendChild(contentArea);

      const authorEl = document.createElement('div');
      authorEl.className = 'post-author';
      authorEl.textContent = 'Автор: ' + (post.author || 'Wersus');
      card.appendChild(authorEl);

      const commentBtn = document.createElement('button');
      commentBtn.className = 'open-comments-btn';
      commentBtn.textContent = 'Оставить комментарий';
      commentBtn.onclick = () => openCommentFormModal(post.id, postNumber);

      card.appendChild(commentBtn);

      if (hasAnyAdminRights()) {
        const controls = document.createElement('div');
        controls.className = 'post-controls';

        const editBtn = document.createElement('button');
        editBtn.className = 'control-btn edit-btn';
        editBtn.textContent = '✎';
        editBtn.onclick = () => openEditModal(post);

        const delBtn = document.createElement('button');
        delBtn.className = 'control-btn delete-btn';
        delBtn.textContent = '✕';
        delBtn.onclick = () => deletePost(post.id);

        controls.appendChild(editBtn);
        controls.appendChild(delBtn);

        card.appendChild(controls);
      }

      const viewsBox = document.createElement('div');
      viewsBox.className = 'views-box';
      viewsBox.innerHTML = '<span class="view-count">' + (post.views || 0) + '</span> 👁️';

      wrapper.appendChild(card);
      wrapper.appendChild(viewsBox);

      postsGrid.appendChild(wrapper);
      postViewObserver.observe(wrapper);
    });
  } catch (err) {
    console.error(err);
  }
}

postForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = editPostId.value;
  const textVal = postContentInput.value.trim();
  const file = postImageInput.files[0];
  let finalImageUrl = existingImageUrl.value || null;

  if (!textVal && !file && !finalImageUrl) {
    alert('Добавь хотя бы текст или картинку!');
    return;
  }

  savePostBtn.disabled = true;
  savePostBtn.textContent = '...';

  try {
    if (file) {
      const ext = file.name.split('.').pop();
      const fileName = 'post_' + Date.now() + '.' + ext;

      const uploadRes = await fetch(PROJECT_URL + '/storage/v1/object/photos/' + fileName, {
        method: 'POST',
        headers: {
          'apikey': API_KEY,
          'Authorization': 'Bearer ' + (accessToken || API_KEY),
          'Content-Type': file.type
        },
        body: file
      });

      if (!uploadRes.ok) {
        const errData = await uploadRes.json();
        throw new Error(errData.message || 'Ошибка загрузки картинки');
      }

      finalImageUrl = PROJECT_URL + '/storage/v1/object/public/photos/' + fileName;
    }

    const payload = {
      post_date: postDateInput.value.trim(),
      mood: postMoodInput.value.trim(),
      content: textVal,
      image_url: finalImageUrl
    };

    if (!id) {
      payload.author = getCurrentStaffNick();
    }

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

    postModal.classList.remove('active');
    await loadPosts();
  } catch (err) {
    alert(err.message);
  } finally {
    savePostBtn.disabled = false;
    savePostBtn.textContent = 'Опубликовать';
  }
});

async function deletePost(id) {
  if (!confirm('Удалить этот пост?')) return;

  try {
    const res = await fetch(PROJECT_URL + '/rest/v1/posts?id=eq.' + id, {
      method: 'DELETE',
      headers: {
        'apikey': API_KEY,
        'Authorization': 'Bearer ' + (accessToken || API_KEY)
      }
    });
    if (!res.ok) throw new Error('Не удалось удалить пост');
    loadPosts();
    loadAllComments();
  } catch (err) {
    alert(err.message);
  }
}

closeCommentsModalBtn.addEventListener('click', () => {
  commentsModal.classList.remove('active');
});

commentsModal.addEventListener('click', (e) => {
  if (e.target === commentsModal) {
    commentsModal.classList.remove('active');
  }
});

function openCommentFormModal(postId, postNumber) {
  commentPostId.value = postId;
  commentPostNum.value = postNumber;
  commentsModalTitle.textContent = 'Комментарий к посту #' + postNumber;
  if (hasAnyAdminRights()) {
    commentAuthorInput.value = getCurrentStaffNick();
  } else {
    commentAuthorInput.value = getSessionData('wersus_guest_login') || getSessionData('wersus_guest_nick') || '';
  }
  commentTextInput.value = '';
  commentsModal.classList.add('active');
}

async function loadAllComments() {
  try {
    const res = await fetch(PROJECT_URL + '/rest/v1/post_comments?select=*&order=created_at.asc', {
      headers: { 'apikey': API_KEY }
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Ошибка загрузки комментариев');

    commentsWall.innerHTML = '';

    if (data.length === 0) {
      commentsWall.innerHTML = '<div class="no-comments-msg">Пока комментариев нет</div>';
      return;
    }

    data.forEach(c => {
      const pill = document.createElement('div');
      pill.className = 'comment-pill';

      const textSpan = document.createElement('span');
      const author = c.author || 'AnonUser';
      const num = c.post_number || '?';

      if (c.is_admin) {
        const nickSpan = document.createElement('span');
        nickSpan.className = 'admin-nick';
        nickSpan.textContent = author;

        const restText = document.createTextNode('(' + num + ') : ' + c.comment_text);
        textSpan.appendChild(nickSpan);
        textSpan.appendChild(restText);
      } else {
        textSpan.textContent = author + '(' + num + ') : ' + c.comment_text;
      }

      pill.appendChild(textSpan);

      if (hasAnyAdminRights()) {
        const actions = document.createElement('div');
        actions.className = 'comment-admin-actions';

        const editBtn = document.createElement('button');
        editBtn.className = 'c-admin-btn c-edit-btn';
        editBtn.textContent = '✎';
        editBtn.onclick = () => editComment(c);

        const delBtn = document.createElement('button');
        delBtn.className = 'c-admin-btn c-del-btn';
        delBtn.textContent = '✕';
        delBtn.onclick = () => deleteComment(c.id);

        actions.appendChild(editBtn);
        actions.appendChild(delBtn);
        pill.appendChild(actions);
      }

      commentsWall.appendChild(pill);
    });
  } catch (err) {
    console.error(err);
  }
}

commentForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const postId = Number(commentPostId.value);
  const postNum = Number(commentPostNum.value);
  const rawNick = commentAuthorInput.value.trim();
  const authorVal = rawNick || (hasAnyAdminRights() ? getCurrentStaffNick() : 'AnonUser');
  const textVal = commentTextInput.value.trim();
  const isAdminComment = hasAnyAdminRights();
  if (!textVal) return;

  if (!hasAnyAdminRights()) {
    if (rawNick) {
      saveSessionData('wersus_guest_nick', rawNick);
    } else {
      removeSessionData('wersus_guest_nick');
    }
  }

  sendCommentBtn.disabled = true;
  sendCommentBtn.textContent = '...';

  try {
    const res = await fetch(PROJECT_URL + '/rest/v1/post_comments', {
      method: 'POST',
      headers: {
        'apikey': API_KEY,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({
        post_id: postId,
        post_number: postNum,
        author: authorVal,
        comment_text: textVal,
        is_admin: isAdminComment
      })
    });

    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.message || 'Ошибка отправки комментария');
    }

    commentsModal.classList.remove('active');
    await loadAllComments();
  } catch (err) {
    alert(err.message);
  } finally {
    sendCommentBtn.disabled = false;
    sendCommentBtn.textContent = 'Отправить';
  }
});

async function editComment(comment) {
  const newAuthor = prompt('Новый ник (оставь пустым для AnonUser):', comment.author);
  if (newAuthor === null) return;

  const newText = prompt('Новый текст комментария:', comment.comment_text);
  if (newText === null || !newText.trim()) return;

  try {
    const res = await fetch(PROJECT_URL + '/rest/v1/post_comments?id=eq.' + comment.id, {
      method: 'PATCH',
      headers: {
        'apikey': API_KEY,
        'Authorization': 'Bearer ' + (accessToken || API_KEY),
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({
        author: newAuthor.trim() || 'AnonUser',
        comment_text: newText.trim()
      })
    });
    if (!res.ok) throw new Error('Не удалось изменить');
    await loadAllComments();
  } catch (err) {
    alert(err.message);
  }
}

async function deleteComment(commentId) {
  if (!confirm('Удалить комментарий?')) return;

  try {
    const res = await fetch(PROJECT_URL + '/rest/v1/post_comments?id=eq.' + commentId, {
      method: 'DELETE',
      headers: {
        'apikey': API_KEY,
        'Authorization': 'Bearer ' + (accessToken || API_KEY)
      }
    });
    if (!res.ok) throw new Error('Не удалось удалить');
    await loadAllComments();
  } catch (err) {
    alert(err.message);
  }
}

updateAdminUI();
