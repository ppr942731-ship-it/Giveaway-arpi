// ============== PENDAFTARAN & PENYIMPANAN ==============
const nameInput = document.getElementById('name-input');
const joinBtn = document.getElementById('join-btn');
const successMsg = document.getElementById('success-msg');
const participantsListHome = document.getElementById('participants-list');
const totalCount = document.getElementById('total-count');
const clearBtn = document.getElementById('clear-btn');

// Ambil data dari penyimpanan
function getParticipants() {
  const stored = localStorage.getItem('giveawayParticipants');
  return stored ? JSON.parse(stored) : [];
}

// Simpan data ke penyimpanan
function saveParticipants(list) {
  localStorage.setItem('giveawayParticipants', JSON.stringify(list));
}

// Tambah peserta baru
function addParticipant(name) {
  if (!name.trim()) return alert('Masukkan nama dulu ya! 😊');
  
  let list = getParticipants();
  const cleanName = name.trim();
  
  if (list.includes(cleanName)) {
    return alert('Nama ini sudah terdaftar! Silakan gunakan nama lain ya~');
  }
  
  list.push(cleanName);
  saveParticipants(list);
  nameInput.value = '';
  
  successMsg.classList.remove('hidden');
  setTimeout(() => successMsg.classList.add('hidden'), 3000);
  
  renderParticipantsHome();
}

// Tampilkan daftar di halaman beranda
function renderParticipantsHome() {
  const list = getParticipants();
  participantsListHome.innerHTML = '';
  totalCount.textContent = list.length;
  
  list.forEach(name => {
    const tag = document.createElement('span');
    tag.className = 'participant-tag';
    tag.textContent = name;
    participantsListHome.appendChild(tag);
  });
}

// Kosongkan semua peserta
function clearParticipants() {
  if (confirm('Yakin mau hapus semua peserta?')) {
    localStorage.removeItem('giveawayParticipants');
    renderParticipantsHome();
  }
}

// Event listener halaman beranda
if (joinBtn) {
  joinBtn.addEventListener('click', () => addParticipant(nameInput.value));
  nameInput.addEventListener('keypress', e => {
    if (e.key === 'Enter') addParticipant(nameInput.value);
  });
  clearBtn.addEventListener('click', clearParticipants);
  renderParticipantsHome();
}

// ============== RODA PUTAR ==============
const wheel = document.getElementById('wheel');
const spinBtn = document.getElementById('spin-btn');
const resultBox = document.getElementById('result-box');
const winnerName = document.getElementById('winner-name');
const resetBtn = document.getElementById('reset-btn');
const participantsListSpin = document.getElementById('participants-list');
const countSpan = document.getElementById('count');

let names = [];
let isSpinning = false;
let currentRotation = 0;

// Muat daftar nama ke halaman spin
function loadNamesForSpin() {
  names = getParticipants();
  countSpan.textContent = names.length;
  participantsListSpin.innerHTML = '';
  
  names.forEach(name => {
    const tag = document.createElement('span');
    tag.className = 'participant-tag';
    tag.textContent = name;
    participantsListSpin.appendChild(tag);
  });
}

function spinWheel() {
  if (isSpinning) return;
  if (names.length === 0) return alert('Belum ada peserta! Daftarkan dulu di halaman utama ya 😊');
  
  isSpinning = true;
  spinBtn.disabled = true;
  resultBox.classList.add('hidden');
  wheel.classList.remove('transparent');

  const winnerIndex = Math.floor(Math.random() * names.length);
  const winner = names[winnerIndex];
  
  const segmentAngle = 360 / names.length;
  const randomOffset = Math.random() * segmentAngle;
  const targetRotation = currentRotation + 1800 + (360 - (winnerIndex * segmentAngle + randomOffset));
  
  currentRotation = targetRotation;
  
  wheel.style.transition = 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)';
  wheel.style.transform = `rotate(${targetRotation}deg)`;

  setTimeout(() => {
    wheel.classList.add('transparent');
    winnerName.textContent = winner;
    resultBox.classList.remove('hidden');
    isSpinning = false;
    spinBtn.disabled = false;
  }, 4200);
}

function resetWheel() {
  wheel.style.transition = 'none';
  wheel.style.transform = `rotate(${currentRotation % 360}deg)`;
  resultBox.classList.add('hidden');
  wheel.classList.remove('transparent');
}

if (spinBtn) {
  spinBtn.addEventListener('click', spinWheel);
  resetBtn.addEventListener('click', resetWheel);
  loadNamesForSpin();
}
