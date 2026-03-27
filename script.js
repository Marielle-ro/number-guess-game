let secret, attempts, low, high, gameOver, guesses;
const MAX = 10;

function id(s) { return document.getElementById(s); }
function setEl(elId, val) { id(elId).textContent = val; }

function initGame() {
  secret = Math.floor(Math.random() * 100) + 1;
  attempts = 0;
  low = 1;
  high = 100;
  gameOver = false;
  guesses = [];

  setEl('attempts', '0');
  setEl('remaining', MAX);
  updateRange(1, 100);

  setHint('default', '🎯', 'Enter your first guess above and hit <strong>Guess</strong>!', '');

  id('history').style.display = 'none';
  id('chips').innerHTML = '';

  const banner = id('result-banner');
  banner.style.display = 'none';
  banner.className = 'result-banner';

  const inp = id('guess-input');
  inp.disabled = false;
  inp.value = '';
  id('guess-btn').disabled = false;

  loadBest();
}

function submitGuess() {
  if (gameOver) return;

  const inp = id('guess-input');
  const val = parseInt(inp.value);

  if (isNaN(val) || val < 1 || val > 100) {
    inp.classList.add('shake');
    setHint('cold', '⚠️', 'Enter number between 1 and 100', '');
    return;
  }

  if (guesses.includes(val)) {
    inp.classList.add('shake');
    setHint('cold', '🔁', 'Already guessed!', '');
    return;
  }

  attempts++;
  guesses.push(val);
  inp.value = '';

  setEl('attempts', attempts);
  setEl('remaining', Math.max(0, MAX - attempts));

  if (val === secret) {
    endGame(true);
  } else if (attempts >= MAX) {
    endGame(false);
  } else {
    if (val < secret) low = val + 1;
    else high = val - 1;

    updateRange(low, high);

    setHint(
      val < secret ? 'cold' : 'hot',
      val < secret ? '📈' : '📉',
      val < secret ? 'Too low!' : 'Too high!',
      ''
    );
  }
}

function endGame(won) {
  gameOver = true;
  id('guess-input').disabled = true;
  id('guess-btn').disabled = true;

  const banner = id('result-banner');
  banner.style.display = 'block';
  banner.className = 'result-banner ' + (won ? 'win' : 'lose');

  if (won) {
    setHint('win', '🎉', `Correct! Number was ${secret}`, '');
    saveBest(attempts);
  } else {
    setHint('lose', '💀', `Game over! Number was ${secret}`, '');
  }
}

function updateRange(lo, hi) {
  const fill = id('range-fill');
  fill.style.left = ((lo - 1) / 99) * 100 + '%';
  fill.style.width = ((hi - lo) / 99) * 100 + '%';
}

function setHint(cls, icon, text, extra) {
  const box = id('hint-box');
  box.className = 'hint-box ' + cls;
  box.innerHTML = `<span>${icon}</span> ${text}`;
}

function saveBest(a) {
  const prev = localStorage.getItem('ngBest');
  if (!prev || a < prev) {
    localStorage.setItem('ngBest', a);
    id('best').textContent = a;
  }
}

function loadBest() {
  const b = localStorage.getItem('ngBest');
  id('best').textContent = b ? b : '--';
}

/* EVENTS */
document.getElementById('guess-btn').addEventListener('click', submitGuess);
document.getElementById('reset-btn').addEventListener('click', initGame);

document.getElementById('guess-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') submitGuess();
});

/* START */
initGame();