const wheel = document.getElementById('wheel');
const spinBtn = document.getElementById('spin-btn');
const resultBox = document.getElementById('result-box');
const winnerName = document.getElementById('winner-name');
const resetBtn = document.getElementById('reset-btn');
const participantsList = document.getElementById('participants-list');
const countSpan = document.getElementById('count');
const pageTitle = document.getElementById('page-title');
const prizeDisplay = document.getElementById('prize-display');

let names = [];
let isSpinning = false;
let currentRotation = 0;

// Muat nama dari names.json
async function loadNames() {
  try {
    const res = await fetch('names.json');
    const data = await res.json();
    names = data.participants;
    pageTitle.textContent = data.title || 'JOIN & LUCKY SPIN ✨';
    prizeDisplay.textContent = data.prize || '';
    renderParticipants();
  } catch (err) {
    console.error('Gagal memuat daftar nama:', err);
  }
}

function renderParticipants() {
  participantsList.innerHTML = '';
  countSpan.textContent = names.length;
  names.forEach(name => {
    const tag = document.createElement('span');
    tag.className = 'participant-tag';
    tag.textContent = name;
    participantsList.appendChild(tag);
  });
}

function spinWheel() {
  if (isSpinning || names.length === 0) return;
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
    wheel.classList.add('transparent'); // ✨ Efek transparan pas berhenti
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

spinBtn.addEventListener('click', spinWheel);
resetBtn.addEventListener('click', resetWheel);

// Mulai
loadNames();
