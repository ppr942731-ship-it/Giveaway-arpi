const { auth, db, getDoc, doc, collection, getDocs, setDoc, addDoc, deleteDoc, query, signInAnonymously, onAuthStateChanged } = window.$app;

const loginSection = document.getElementById('login-section');
const dashboard = document.getElementById('dashboard');
const authStatus = document.getElementById('auth-status');
const userEmailDisplay = document.getElementById('user-email-display');
const userRole = document.getElementById('user-role');
const adminControls = document.getElementById('admin-controls');

let currentUser = null;
let currentUserEmail = null;
let userRoleValue = 'member';

document.getElementById('join-btn').addEventListener('click', validateInviteCode);
document.getElementById('add-participant-btn').addEventListener('click', addParticipant);
document.getElementById('logout-btn').addEventListener('click', () => {
  auth.signOut();
  location.reload();
});

if (document.getElementById('clear-btn')) {
  document.getElementById('clear-btn').addEventListener('click', clearParticipants);
}
if (document.getElementById('create-code-btn')) {
  document.getElementById('create-code-btn').addEventListener('click', createInviteCode);
}

onAuthStateChanged(auth, async (user) => {
  if (user) {
    currentUser = user;
    await loadUserData();
    showDashboard();
  } else {
    showLogin();
  }
});

function showAuthStatus(msg, type) {
  authStatus.innerHTML = `<span class="${type}">${msg}</span>`;
  setTimeout(() => authStatus.innerHTML = '', 4000);
}

async function validateInviteCode() {
  const code = document.getElementById('invite-code').value.trim().toUpperCase();
  const email = document.getElementById('user-email').value.trim();

  if (!code) return showAuthStatus('⚠️ Masukkan kode undangan dulu!', 'error');

  try {
    const codeRef = doc(db, 'inviteCodes', code);
    const codeSnap = await getDoc(codeRef);
    
    if (!codeSnap.exists()) {
      return showAuthStatus('❌ Kode undangan tidak ditemukan', 'error');
    }
    
    const codeData = codeSnap.data();
    if (codeData.isActive === false) {
      return showAuthStatus('❌ Kode undangan sudah dinonaktifkan', 'error');
    }

    await signInAnonymously(auth);
    
    if (email && email.includes('@')) {
      currentUserEmail = email;
      const userRef = doc(db, 'users', email);
      const userSnap = await getDoc(userRef);
      
      if (!userSnap.exists()) {
        await setDoc(doc(db, 'users', email), {
          name: email.split('@')[0],
          role: 'member'
        });
      }
    } else {
      currentUserEmail = 'Tamu';
    }
    
    showAuthStatus('✅ Berhasil masuk! Selamat datang 🎉', 'success');
  } catch (err) {
    console.error(err);
    showAuthStatus('❌ Gagal masuk: ' + err.message, 'error');
  }
}

async function loadUserData() {
  if (!currentUser) return;

  let foundOwner = false;
  const ownerEmail = 'arpi@gmail.com';
  
  if (currentUserEmail === ownerEmail) {
    userRoleValue = 'owner';
    userEmailDisplay.textContent = ownerEmail;
    userRole.textContent = 'Owner';
    adminControls.classList.remove('hidden');
    foundOwner = true;
  }

  if (!foundOwner && currentUserEmail && currentUserEmail !== 'Tamu') {
    const userRef = doc(db, 'users', currentUserEmail);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      userRoleValue = userSnap.data().role || 'member';
      userEmailDisplay.textContent = currentUserEmail;
      userRole.textContent = userRoleValue;
      
      if (userRoleValue === 'admin') {
        adminControls.classList.remove('hidden');
      }
    } else {
      userEmailDisplay.textContent = currentUserEmail;
      userRole.textContent = 'Tamu';
    }
  } else if (!foundOwner) {
    userEmailDisplay.textContent = 'Pengguna Tamu';
    userRole.textContent = 'Tamu';
  }

  await loadParticipants();
}

function showDashboard() {
  loginSection.classList.add('hidden');
  dashboard.classList.remove('hidden');
}

function showLogin() {
  loginSection.classList.remove('hidden');
  dashboard.classList.add('hidden');
}

async function getParticipantsData() {
  const q = query(collection(db, 'participants'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
}

async function loadParticipants() {
  const listEl = document.getElementById('participants-list');
  const countEl = document.getElementById('total-count');
  
  const items = await getParticipantsData();
  
  countEl.textContent = items.length;
  listEl.innerHTML = '';
  
  items.forEach(item => {
    const tag = document.createElement('span');
    tag.className = 'participant-tag';
    tag.textContent = item.name;
    listEl.appendChild(tag);
  });
}

async function addParticipant() {
  const nameInput = document.getElementById('name-input');
  const name = nameInput.value.trim();
  
  if (!name) return alert('⚠️ Masukkan nama dulu ya!');

  const items = await getParticipantsData();
  if (items.some(p => p.name.toLowerCase() === name.toLowerCase())) {
    return alert('⚠️ Nama ini sudah terdaftar!');
  }

  await addDoc(collection(db, 'participants'), {
    name: name,
    addedAt: new Date()
  });

  nameInput.value = '';
  document.getElementById('success-msg').classList.remove('hidden');
  setTimeout(() => {
    document.getElementById('success-msg').classList.add('hidden');
  }, 3000);

  await loadParticipants();
}

async function clearParticipants() {
  if (userRoleValue !== 'owner' && userRoleValue !== 'admin') {
    return alert('🔒 Hanya Admin yang boleh melakukan ini!');
  }
  
  if (!confirm('⚠️ Yakin ingin menghapus SEMUA peserta? Tindakan ini tidak bisa dibatalkan!')) return;
  
  const items = await getParticipantsData();
  for (const item of items) {
    await deleteDoc(doc(db, 'participants', item.id));
  }
  
  await loadParticipants();
  alert('✅ Daftar peserta telah dikosongkan!');
}

async function createInviteCode() {
  if (userRoleValue !== 'owner' && userRoleValue !== 'admin') {
    return alert('🔒 Hanya Admin yang boleh membuat kode undangan!');
  }
  
  const code = prompt('Masukkan kode undangan baru:');
  if (!code) return;  
   const codeUpper = code.toUpperCase();
  await setDoc(doc(db, 'inviteCodes', codeUpper), {
    isActive: true,
    createdAt: new Date()
  });
  
  alert(`✅ Kode undangan berhasil dibuat: ${codeUpper}`);
}
