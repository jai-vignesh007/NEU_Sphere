// adminUsers.js

// ─── 0) Server & Auth Setup ───────────────────────────────────────────────
const SERVER_URL = 'http://localhost:5001';

// Pull the token you stored at sign‑in
const token = localStorage.getItem("authToken");

// If missing, kick the user back to login
if (!token) {
  alert("You must be signed in as an admin to view this page.");
  window.location.href = "login.html";
}

// ─── Global State ─────────────────────────────────────────────────────────
let allUsers = [];

// ─── DOMContentLoaded ──────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  fetchUsers();
  setupModal();
  setupSearch();
});

// ─── Modal Elements & Handlers ─────────────────────────────────────────────
const loadingIndicator = document.getElementById('loading');
const modal            = document.getElementById('modal');
const modalClose       = document.getElementById('modal-close');
const confirmDeleteBtn = document.getElementById('confirm-delete');
const cancelDeleteBtn  = document.getElementById('cancel-delete');
let currentUserId      = null;

function setupModal() {
  modalClose.addEventListener('click', closeModal);
  cancelDeleteBtn.addEventListener('click', closeModal);

  confirmDeleteBtn.addEventListener('click', () => {
    if (currentUserId) {
      deleteUser(currentUserId);
      closeModal();
    }
  });

  window.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
}

function openModal(userId, email) {
  currentUserId = userId;
  document.getElementById('modal-message').textContent =
    `Are you sure you want to delete ${email}?`;
  modal.style.display = 'block';
}

function closeModal() {
  modal.style.display = 'none';
  currentUserId = null;
}

// ─── Search Filtering ───────────────────────────────────────────────────────
function setupSearch() {
  const searchInput = document.getElementById('searchInput');
  searchInput.addEventListener('input', function () {
    const q = this.value.trim().toLowerCase();
    const filtered = allUsers.filter(u =>
      u.email.toLowerCase().includes(q)
    );
    displayUsers(filtered);
  });
}

// ─── Fetch & Display Users ─────────────────────────────────────────────────
async function fetchUsers() {
  showLoading(true);
  try {
    const res = await fetch(`${SERVER_URL}/api/users`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    if (!res.ok) throw new Error('Failed to fetch users');
    allUsers = await res.json();
    displayUsers(allUsers);
  } catch (err) {
    console.error('Error fetching users:', err);
    alert('Could not load users. See console for details.');
  } finally {
    showLoading(false);
  }
}

function displayUsers(users) {
  const tbody = document.getElementById('usersTableBody');
  tbody.innerHTML = '';

  users.forEach(user => {
    const row = document.createElement('tr');

    // Name
    const nameCell = document.createElement('td');
    nameCell.textContent = `${user.firstName} ${user.lastName}`;
    row.appendChild(nameCell);

    // Email
    const emailCell = document.createElement('td');
    emailCell.textContent = user.email;
    row.appendChild(emailCell);

    // DOB
    const dobCell = document.createElement('td');
    dobCell.textContent = new Date(user.dob).toLocaleDateString();
    row.appendChild(dobCell);

    // Gender
    const genderCell = document.createElement('td');
    genderCell.textContent = user.gender;
    row.appendChild(genderCell);

    // Actions
    const actionsCell = document.createElement('td');

    // Delete button
    const delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.className = 'delete-btn';
    delBtn.addEventListener('click', () =>
      openModal(user._id, user.email)
    );
    actionsCell.appendChild(delBtn);

    // Warn button
    const warnBtn = document.createElement('button');
    warnBtn.textContent = 'Warn';
    warnBtn.className = 'warn-btn';
    warnBtn.style.marginLeft = '8px';
    warnBtn.addEventListener('click', () => {
      const msg = prompt(
        "Enter warning message:",
        "You have violated our policies. Please be cautious."
      );
      if (msg) warnUser(user._id, msg);
    });
    actionsCell.appendChild(warnBtn);

    row.appendChild(actionsCell);
    tbody.appendChild(row);
  });
}

// ─── Delete User ───────────────────────────────────────────────────────────
async function deleteUser(userId) {
  // find the email for this userId
  const user = allUsers.find(u => u._id === userId);
  if (!user) return alert("Couldn’t find that user in memory.");

  try {
    const res = await fetch(`${SERVER_URL}/api/users/delete`, {
      method: 'DELETE',
      headers: {
        'Content-Type':  'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ email: user.email })
    });
    const json = await res.json();
    if (res.ok) {
      alert(json.message);
      fetchUsers();
    } else {
      alert(json.error);
    }
  } catch (err) {
    console.error(err);
    alert("Could not delete user. See console for details.");
  }
}

// ─── Warn User ─────────────────────────────────────────────────────────────
async function warnUser(userId, warningMessage) {
  try {
    const res = await fetch(`${SERVER_URL}/api/users/${userId}/warn`, {
      method: 'POST',
      headers: {
        'Content-Type':  'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ warningMessage })
    });
    const json = await res.json();
    if (res.ok) {
      alert(json.message || 'Warning sent.');
    } else {
      alert(json.error || 'Warn failed.');
    }
  } catch (err) {
    console.error('Error sending warning:', err);
    alert('Could not send warning. See console for details.');
  }
}

// ─── Loading Indicator ─────────────────────────────────────────────────────
function showLoading(isLoading) {
  loadingIndicator.style.display = isLoading ? 'block' : 'none';
}
