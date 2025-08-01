// --- User Data and Constants ---
const SUBJECTS = [
  { key: 'math', label: "Mathématiques" },
  { key: 'physique-chimie', label: "Physique-Chimie" },
  { key: 'svt', label: "SVT" },
  { key: 'francais', label: "Français" },
  { key: 'arabe', label: "Arabe" },
  { key: 'philosophie', label: "Philosophie" },
  { key: 'histoire-geographie', label: "Histoire-Géographie" },
  { key: 'education-islamique', label: "Éducation Islamique" }
];
const TERMS = ["1st Term", "2nd Term"];
const HOST = {name: "Host", city: "AdminCity", email: "common.core26@gmail.com", isHost: true};
const HOST_EMAIL = "common.core26@gmail.com";

// --- UI Selectors ---
const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebarToggle');
const sidebarBtns = document.querySelectorAll('.sidebar-btn');
const lessonsDropdown = document.getElementById('lessonsDropdown');
const exercisesDropdown = document.getElementById('exercisesDropdown');
const summariesDropdown = document.getElementById('summariesDropdown');
const main = document.getElementById('main');
const welcomeSection = document.getElementById('welcomeSection');
const registerSection = document.getElementById('registerSection');
const registerBtn = document.getElementById('registerBtn');
const registerForm = document.getElementById('registerForm');
const homeSection = document.getElementById('homeSection');
const greeting = document.getElementById('greeting');
const scheduleTable = document.getElementById('scheduleTable');
const dynamicSection = document.getElementById('dynamicSection');
const notificationBtn = document.getElementById('notificationBtn');
const notifCount = document.getElementById('notifCount');
const modalOverlay = document.getElementById('modalOverlay');

// --- Utility Functions ---
function getUser() {
  return JSON.parse(localStorage.getItem('cc26_user') || 'null');
}
function setUser(user) {
  localStorage.setItem('cc26_user', JSON.stringify(user));
}
function getSchedule() {
  return JSON.parse(localStorage.getItem('cc26_schedule') || 'null');
}
function setSchedule(schedule) {
  localStorage.setItem('cc26_schedule', JSON.stringify(schedule));
}
function isHost(user) {
  return user && user.email && user.email === HOST_EMAIL;
}

// --- Registration & Welcome Handling ---
if (!getUser()) {
  showSection('welcomeSection');
} else {
  showSection('homeSection');
  updateGreeting();
  renderScheduleTable();
}

registerBtn.onclick = () => {
  showSection('registerSection');
};

registerForm.onsubmit = (e) => {
  e.preventDefault();
  const name = document.getElementById('regName').value.trim();
  const city = document.getElementById('regCity').value.trim();
  if (name && city) {
    setUser({ name, city, email: '', isHost: false });
    showSection('homeSection');
    updateGreeting();
    renderScheduleTable();
    showNotification("Welcome to Common Core 26, " + name + "!");
  }
};

// --- Sidebar Animation & Logic ---
sidebarToggle.onclick = () => {
  sidebar.classList.toggle('closed');
};

function closeAllDropdowns() {
  [lessonsDropdown, exercisesDropdown, summariesDropdown].forEach(drop => {
    drop.classList.remove('open');
    drop.innerHTML = '';
  });
}

sidebarBtns.forEach(btn => {
  btn.onclick = (e) => {
    const section = btn.dataset.section;
    if (section === 'lessons' || section === 'exercises' || section === 'summaries') {
      const dropdown = section === 'lessons' ? lessonsDropdown : section === 'exercises' ? exercisesDropdown : summariesDropdown;
      if (dropdown.classList.contains('open')) {
        dropdown.classList.remove('open');
        dropdown.innerHTML = '';
        btn.classList.remove('active');
      } else {
        closeAllDropdowns();
        dropdown.classList.add('open');
        btn.classList.add('active');
        animateDropdownSubjects(dropdown, section);
      }
    } else if (section === 'comments') {
      closeAllDropdowns();
      showCommentSection();
    }
  };
});

function animateDropdownSubjects(dropdown, section) {
  dropdown.innerHTML = '';
  SUBJECTS.forEach((subj, i) => {
    setTimeout(() => {
      const subjBtn = document.createElement('button');
      subjBtn.textContent = subj.label;
      subjBtn.onclick = () => {
        animateTermButtons(dropdown, section, subj);
      };
      dropdown.appendChild(subjBtn);
    }, 60 * i);
  });
}

function animateTermButtons(dropdown, section, subj) {
  dropdown.innerHTML = '';
  TERMS.forEach((term, idx) => {
    setTimeout(() => {
      const termBtn = document.createElement('button');
      termBtn.textContent = term;
      termBtn.onclick = () => {
        closeAllDropdowns();
        renderContentPage(section, subj, idx);
      };
      dropdown.appendChild(termBtn);
    }, 70 * idx);
  });
}

// --- Content Pages (Lessons/Exercises/Summaries/Requests) ---
function renderContentPage(section, subj, termIdx) {
  showSection('dynamicSection');
  let title = `${capitalize(section)} - ${subj.label} - ${TERMS[termIdx]}`;
  dynamicSection.innerHTML = `
    <div class="intro-card">
      <h2>${title}</h2>
      <div id="uploadsList"></div>
      <button class="primary-btn" id="requestUploadBtn">Request to Upload</button>
      ${isHost(getUser()) ? '<button class="primary-btn" id="hostUploadBtn">Host Upload</button>' : ''}
    </div>
  `;
  renderUploadsList(section, subj, termIdx);
  document.getElementById('requestUploadBtn').onclick = () => showUploadModal(section, subj, termIdx, false);
  if (isHost(getUser())) {
    document.getElementById('hostUploadBtn').onclick = () => showUploadModal(section, subj, termIdx, true);
  }
}

function renderUploadsList(section, subj, termIdx) {
  const uploads = getUploads(section, subj, termIdx);
  const listDiv = document.getElementById('uploadsList');
  if (!uploads.length) {
    listDiv.innerHTML = "<p style='color:#888'>No content yet. Be the first to upload!</p>";
    return;
  }
  listDiv.innerHTML = uploads.map(up =>
    `<div style="margin-bottom:1rem">
      <b>${up.title}</b>
      <p>${up.content}</p>
      <span style="font-size:0.95rem;color:#666">By: ${up.author}${up.approved ? "" : " <i>(pending)</i>"}</span>
      ${isHost(getUser()) && !up.approved ? `<button class="primary-btn" style="margin-left:1rem" onclick="approveUpload('${up.id}')">Approve</button>
      <button class="primary-btn" style="background:crimson" onclick="rejectUpload('${up.id}')">Reject</button>` : ""}
    </div>`
  ).join('');
}

function showUploadModal(section, subj, termIdx, asHost) {
  modalOverlay.classList.remove('hidden');
  modalOverlay.innerHTML = `
    <div class="form-card" style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:99;min-width:270px">
      <h3>${asHost ? "Host" : "Request"} Upload</h3>
      <form id="uploadForm">
        <input type="text" id="uploadTitle" placeholder="Title" required style="margin-bottom:10px">
        <textarea id="uploadContent" placeholder="Content" rows="4" required style="width:100%;border-radius:14px"></textarea>
        <button type="submit" class="primary-btn">${asHost ? "Upload" : "Request"}</button>
        <button type="button" id="closeModal" class="primary-btn" style="background:gray">Cancel</button>
      </form>
    </div>
  `;
  document.getElementById('closeModal').onclick = () => { modalOverlay.classList.add('hidden'); };
  document.getElementById('uploadForm').onsubmit = (e) => {
    e.preventDefault();
    let user = getUser();
    let newUpload = {
      id: "" + Date.now(),
      section, subj: subj.key, termIdx,
      title: document.getElementById('uploadTitle').value,
      content: document.getElementById('uploadContent').value,
      author: user.name,
      approved: asHost
    };
    saveUpload(newUpload);
    modalOverlay.classList.add('hidden');
    showNotification(asHost ? "Upload added!" : "Request sent to host.");
    renderContentPage(section, subj, termIdx);
  };
}
modalOverlay.onclick = (e) => { if (e.target === modalOverlay) modalOverlay.classList.add('hidden'); };

function saveUpload(upload) {
  let uploads = JSON.parse(localStorage.getItem('cc26_uploads') || '[]');
  uploads.push(upload);
  localStorage.setItem('cc26_uploads', JSON.stringify(uploads));
}
function getUploads(section, subj, termIdx) {
  let uploads = JSON.parse(localStorage.getItem('cc26_uploads') || '[]');
  let user = getUser();
  return uploads.filter(u => u.section === section && u.subj === subj.key && u.termIdx === termIdx && (u.approved || isHost(user)));
}
window.approveUpload = function(id) {
  let uploads = JSON.parse(localStorage.getItem('cc26_uploads') || '[]');
  let idx = uploads.findIndex(u => u.id === id);
  if (idx > -1) uploads[idx].approved = true;
  localStorage.setItem('cc26_uploads', JSON.stringify(uploads));
  showNotification("Content approved!");
  renderUploadsList(uploads[idx].section, {key: uploads[idx].subj, label:""}, uploads[idx].termIdx);
}
window.rejectUpload = function(id) {
  let uploads = JSON.parse(localStorage.getItem('cc26_uploads') || '[]');
  let idx = uploads.findIndex(u => u.id === id);
  if (idx > -1) uploads.splice(idx,1);
  localStorage.setItem('cc26_uploads', JSON.stringify(uploads));
  showNotification("Content rejected.");
  dynamicSection.innerHTML = '';
}

// --- Schedule Table Logic ---
function updateGreeting() {
  const user = getUser();
  greeting.textContent = `Hello, ${user.name}!`;
}
function renderScheduleTable() {
  let days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  let hours = ['8h', '9h', '10h', '11h', '12h', '14h', '15h', '16h', '17h', '18h'];
  let schedule = getSchedule() || Array(days.length).fill().map(()=>Array(hours.length).fill(''));
  let table = `<table class="schedule-table"><tr><th></th>${hours.map(h=>`<th>${h}</th>`).join('')}</tr>`;
  days.forEach((day, i) => {
    table += `<tr><th>${day}</th>`;
    for(let j=0;j<hours.length;j++) {
      table += `<td><input type="text" value="${schedule[i][j]||''}" data-day="${i}" data-hour="${j}" /></td>`;
    }
    table += '</tr>';
  });
  table += '</table>';
  scheduleTable.innerHTML = table;
  scheduleTable.querySelectorAll('input').forEach(input => {
    input.onchange = (e) => {
      let d = +input.getAttribute('data-day');
      let h = +input.getAttribute('data-hour');
      schedule[d][h] = input.value;
      setSchedule(schedule);
    };
  });
}

// --- Comments Section ---
function showCommentSection() {
  showSection('dynamicSection');
  dynamicSection.innerHTML = `
    <div class="comment-section">
      <h2 style="color:var(--dark-indigo)">Community Comments</h2>
      <div class="comment-list" id="commentList"></div>
      <form class="comment-form" id="commentForm">
        <input type="text" id="commentInput" placeholder="Write a comment..." required>
        <button type="submit">Send</button>
      </form>
    </div>
  `;
  renderComments();
  document.getElementById('commentForm').onsubmit = (e) => {
    e.preventDefault();
    let user = getUser();
    let content = document.getElementById('commentInput').value;
    let comments = JSON.parse(localStorage.getItem('cc26_comments') || '[]');
    comments.push({
      id: Date.now(),
      name: user.name,
      email: user.email,
      content,
      isHost: isHost(user),
      time: new Date().toLocaleString()
    });
    localStorage.setItem('cc26_comments', JSON.stringify(comments));
    document.getElementById('commentInput').value = '';
    renderComments();
    showNotification("Comment added!");
  };
}
function renderComments() {
  let list = document.getElementById('commentList');
  let comments = JSON.parse(localStorage.getItem('cc26_comments') || '[]');
  list.innerHTML = comments.map(c => `
    <div class="comment">
      <div class="avatar">${c.name[0].toUpperCase()}${c.isHost ? '<span class="crown">👑</span>' : ''}</div>
      <div class="comment-content">
        <div class="meta">${c.name} • ${c.time}</div>
        <div>${c.content}</div>
      </div>
    </div>
  `).join('');
}

// --- Notifications ---
function showNotification(msg) {
  notifCount.textContent = "!";
  notifCount.style.display = "inline";
  setTimeout(() => { notifCount.style.display = "none"; }, 2000);
  // Optionally, could show more complex notification UI
}
notificationBtn.onclick = () => {
  alert("Notifications feature coming soon!");
};

// --- Section Visibility Utility ---
function showSection(sectionId) {
  [welcomeSection, registerSection, homeSection, dynamicSection].forEach(sec => sec.classList.add('hidden'));
  document.getElementById(sectionId).classList.remove('hidden');
}

// --- Helpers ---
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// --- Sidebar: Initial State ---
sidebar.classList.add('closed');

// --- Host Admin Access (for demo) ---
window.setHost = function() {
  setUser({...HOST});
  location.reload();
}
// In browser devtools, call setHost() to become admin
