// ---------- Konverter suhu (signature interactive) ----------
const slider = document.getElementById('tempSlider');
const rC = document.getElementById('rC');
const rF = document.getElementById('rF');
const rR = document.getElementById('rR');
const rK = document.getElementById('rK');
const thermoFill = document.getElementById('thermoFill');

function updateThermo(){
  const c = parseFloat(slider.value);
  const f = (9/5)*c + 32;
  const r = (4/5)*c;
  const k = c + 273.15;

  rC.textContent = c.toFixed(1) + ' °C';
  rF.textContent = f.toFixed(1) + ' °F';
  rR.textContent = r.toFixed(1) + ' °R';
  rK.textContent = k.toFixed(1) + ' K';

  // map -20..120 to 5%..95% fill height
  const min = -20, max = 120;
  const pct = Math.min(100, Math.max(0, ((c - min) / (max - min)) * 90 + 5));
  thermoFill.style.height = pct + '%';
}
slider.addEventListener('input', updateThermo);
updateThermo();

// ---------- Accordion contoh soal ----------
document.querySelectorAll('.soal-q').forEach(q => {
  q.addEventListener('click', () => {
    q.parentElement.classList.toggle('open');
  });
});

// ---------- Asesmen / quiz scoring ----------
const checkBtn = document.getElementById('checkBtn');
const resultEl = document.getElementById('quiz-result');

checkBtn.addEventListener('click', () => {
  const quizzes = document.querySelectorAll('.quiz');
  let correctCount = 0;
  let answeredAll = true;

  quizzes.forEach(quiz => {
    const correct = quiz.dataset.correct;
    const name = quiz.querySelector('input[type="radio"]').name;
    const selected = quiz.querySelector(`input[name="${name}"]:checked`);

    quiz.querySelectorAll('.quiz-options label').forEach(l => l.classList.remove('correct', 'incorrect'));

    if(!selected){
      answeredAll = false;
      return;
    }
    const selectedLabel = selected.closest('label');
    if(selected.value === correct){
      correctCount++;
      selectedLabel.classList.add('correct');
    } else {
      selectedLabel.classList.add('incorrect');
      const correctInput = quiz.querySelector(`input[value="${correct}"]`);
      if(correctInput) correctInput.closest('label').classList.add('correct');
    }
  });

  const total = quizzes.length;
  if(!answeredAll){
    resultEl.textContent = 'Mohon jawab semua soal terlebih dahulu.';
    resultEl.className = 'fail';
    return;
  }

  const score = Math.round((correctCount / total) * 100);
  resultEl.textContent = `Skor kamu: ${correctCount}/${total} (${score})`;
  resultEl.className = score >= 60 ? 'pass' : 'fail';
});
