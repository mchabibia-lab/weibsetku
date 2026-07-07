// ================= TAB SWITCHING =================
document.querySelectorAll('.tab-btn').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p=>p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('panel-'+btn.dataset.tab).classList.add('active');
  });
});
document.querySelectorAll('.subtab-btn').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('.subtab-btn').forEach(b=>b.classList.remove('active'));
    document.querySelectorAll('.subtab-panel').forEach(p=>p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('sub-'+btn.dataset.sub).classList.add('active');
  });
});

const fmt = (n, d=2) => Number(n).toLocaleString('id-ID', {minimumFractionDigits:d, maximumFractionDigits:d});

// ================= TAB 1: KALOR & SUHU =================
(function(){
  const zat = document.getElementById('ks-zat');
  const mEl = document.getElementById('ks-m');
  const t0El = document.getElementById('ks-t0');
  const pEl = document.getElementById('ks-p');
  const timeEl = document.getElementById('ks-time');
  const runBtn = document.getElementById('ks-run');

  const mVal = document.getElementById('ks-m-val');
  const t0Val = document.getElementById('ks-t0-val');
  const pVal = document.getElementById('ks-p-val');
  const timeVal = document.getElementById('ks-time-val');

  const outDt = document.getElementById('ks-out-dt');
  const outTf = document.getElementById('ks-out-tf');
  const outQ = document.getElementById('ks-out-q');
  const steps = document.getElementById('ks-steps');
  const thermoFill = document.getElementById('ks-thermo-fill');
  const flame = document.getElementById('ks-flame');
  const glow = document.getElementById('ks-glow');

  function updateLabels(){
    mVal.textContent = fmt(mEl.value,1) + ' kg';
    t0Val.textContent = t0El.value + ' °C';
    pVal.textContent = pEl.value + ' W';
    timeVal.textContent = timeEl.value + ' s';
  }
  function setThermo(temp){
    const pct = Math.min(100, Math.max(3, ((temp - (-10)) / (150 - (-10))) * 100));
    thermoFill.style.height = pct + '%';
  }

  function run(){
    const c = parseFloat(zat.value);
    const m = parseFloat(mEl.value);
    const t0 = parseFloat(t0El.value);
    const P = parseFloat(pEl.value);
    const t = parseFloat(timeEl.value);

    const Q = P * t;
    const dT = Q / (m * c);
    const tf = t0 + dT;

    outDt.textContent = fmt(dT,1) + ' °C';
    outTf.textContent = fmt(tf,1) + ' °C';
    outQ.textContent = fmt(Q,0) + ' J';

    steps.classList.add('show');
    steps.textContent =
`Q = P · t = ${P} × ${t} = ${fmt(Q,0)} J
ΔT = Q / (m·c) = ${fmt(Q,0)} / (${m} × ${c}) = ${fmt(dT,1)} °C
T akhir = T awal + ΔT = ${t0} + ${fmt(dT,1)} = ${fmt(tf,1)} °C`;

    setThermo(tf);
    flame.classList.add('on');
    glow.style.background = 'radial-gradient(circle at 50% 100%, rgba(225,87,31,0.55), rgba(225,87,31,0))';
  }

  [mEl,t0El,pEl,timeEl].forEach(el=>el.addEventListener('input', ()=>{ updateLabels(); }));
  runBtn.addEventListener('click', run);
  updateLabels();
  setThermo(25);
})();

// ================= TAB 2: PERPINDAHAN KALOR =================
// --- Konduksi ---
(function(){
  const bahan = document.getElementById('kd-bahan');
  const aEl = document.getElementById('kd-a');
  const lEl = document.getElementById('kd-l');
  const dtEl = document.getElementById('kd-dt');
  const aVal = document.getElementById('kd-a-val');
  const lVal = document.getElementById('kd-l-val');
  const dtVal = document.getElementById('kd-dt-val');
  const out = document.getElementById('kd-out');
  const particlesG = document.getElementById('kd-particles');

  function calc(){
    const k = parseFloat(bahan.value);
    const A = parseFloat(aEl.value);
    const L = parseFloat(lEl.value);
    const dT = parseFloat(dtEl.value);
    aVal.textContent = fmt(A,4) + ' m²';
    lVal.textContent = fmt(L,1) + ' m';
    dtVal.textContent = dT + ' K';
    const rate = k * A * dT / L;
    out.textContent = fmt(rate,2) + ' W';
    animateParticles(k);
  }

  let particleTimer = null;
  function animateParticles(k){
    particlesG.innerHTML = '';
    const n = 8;
    for(let i=0;i<n;i++){
      const c = document.createElementNS('http://www.w3.org/2000/svg','circle');
      c.setAttribute('cy', 72);
      c.setAttribute('r', 5);
      c.setAttribute('fill', '#FAF6EE');
      c.setAttribute('stroke', '#201C16');
      c.setAttribute('cx', 20 + i*38);
      particlesG.appendChild(c);
    }
    if(particleTimer) clearInterval(particleTimer);
    let phase = 0;
    const speed = Math.max(0.02, k/390*0.12);
    particleTimer = setInterval(()=>{
      phase += speed;
      const dots = particlesG.querySelectorAll('circle');
      dots.forEach((d,i)=>{
        const wobble = Math.sin(phase + i)* (2 + k/100);
        d.setAttribute('cy', 72 + wobble*0.4);
      });
    }, 60);
  }

  [bahan,aEl,lEl,dtEl].forEach(el=>el.addEventListener('input', calc));
  calc();
})();

// --- Konveksi ---
(function(){
  const fluida = document.getElementById('kv-fluida');
  const aEl = document.getElementById('kv-a');
  const dtEl = document.getElementById('kv-dt');
  const aVal = document.getElementById('kv-a-val');
  const dtVal = document.getElementById('kv-dt-val');
  const out = document.getElementById('kv-out');
  const dotsG = document.getElementById('kv-dots');

  const positions = [
    {x:90,dir:1},{x:130,dir:1},{x:170,dir:-1},{x:210,dir:-1},{x:250,dir:1}
  ];
  let dots = [];
  function initDots(){
    dotsG.innerHTML = '';
    dots = positions.map(p=>{
      const c = document.createElementNS('http://www.w3.org/2000/svg','circle');
      c.setAttribute('r', 5);
      c.setAttribute('cx', p.x);
      c.setAttribute('cy', 140);
      c.setAttribute('fill', p.dir===1 ? '#E1571F' : '#2B6CB0');
      dotsG.appendChild(c);
      return {el:c, y:140, dir:p.dir};
    });
  }
  let timer=null;
  function animate(h){
    if(timer) clearInterval(timer);
    const speed = Math.max(0.4, h/500*3);
    timer = setInterval(()=>{
      dots.forEach(d=>{
        d.y -= d.dir*speed;
        if(d.dir===1 && d.y<50){ d.y=150; }
        if(d.dir===-1 && d.y>150){ d.y=50; }
        d.el.setAttribute('cy', d.y);
      });
    }, 40);
  }
  function calc(){
    const h = parseFloat(fluida.value);
    const A = parseFloat(aEl.value);
    const dT = parseFloat(dtEl.value);
    aVal.textContent = fmt(A,2) + ' m²';
    dtVal.textContent = dT + ' K';
    const rate = h*A*dT;
    out.textContent = fmt(rate,2) + ' W';
    animate(h);
  }
  [fluida,aEl,dtEl].forEach(el=>el.addEventListener('input', calc));
  initDots();
  calc();
})();

// --- Radiasi ---
(function(){
  const tEl = document.getElementById('rd-t');
  const aEl = document.getElementById('rd-a');
  const tVal = document.getElementById('rd-t-val');
  const aVal = document.getElementById('rd-a-val');
  const out = document.getElementById('rd-out');
  const wavesG = document.getElementById('rd-waves');
  const source = document.getElementById('rd-source');
  const sigma = 5.67e-8;

  function drawWaves(intensity){
    wavesG.innerHTML = '';
    const n = 3;
    for(let i=0;i<n;i++){
      const y = 60 + i*30;
      const path = document.createElementNS('http://www.w3.org/2000/svg','path');
      const amp = 8 + intensity*4;
      path.setAttribute('d', `M115 ${y} Q 190 ${y-amp} 260 ${y}`);
      path.setAttribute('opacity', 0.5 + intensity*0.5);
      wavesG.appendChild(path);
    }
  }

  function calc(){
    const T = parseFloat(tEl.value);
    const A = parseFloat(aEl.value);
    tVal.textContent = T + ' K';
    aVal.textContent = fmt(A,3) + ' m²';
    const P = sigma * A * Math.pow(T,4);
    out.textContent = fmt(P,2) + ' W';
    const intensity = Math.min(1, T/1500);
    drawWaves(intensity);
    const hue = 20 + intensity*15;
    source.setAttribute('fill', `hsl(${hue}, 85%, ${45+intensity*15}%)`);
    source.setAttribute('r', 30 + intensity*14);
  }
  [tEl,aEl].forEach(el=>el.addEventListener('input', calc));
  calc();
})();

// ================= TAB 3: ASAS BLACK =================
(function(){
  const zatA = document.getElementById('ab-zatA');
  const mA = document.getElementById('ab-mA');
  const tA = document.getElementById('ab-tA');
  const zatB = document.getElementById('ab-zatB');
  const mB = document.getElementById('ab-mB');
  const tB = document.getElementById('ab-tB');

  const mAVal = document.getElementById('ab-mA-val');
  const tAVal = document.getElementById('ab-tA-val');
  const mBVal = document.getElementById('ab-mB-val');
  const tBVal = document.getElementById('ab-tB-val');

  const outT = document.getElementById('ab-out-t');
  const steps = document.getElementById('ab-steps');
  const thermoA = document.getElementById('ab-thermo-A');
  const thermoB = document.getElementById('ab-thermo-B');

  function pct(t){ return Math.min(100, Math.max(3, ((t - 0) / 100) * 100)); }

  function calc(){
    const cA = parseFloat(zatA.value), mA_ = parseFloat(mA.value), tA_ = parseFloat(tA.value);
    const cB = parseFloat(zatB.value), mB_ = parseFloat(mB.value), tB_ = parseFloat(tB.value);

    mAVal.textContent = fmt(mA_,2) + ' kg';
    tAVal.textContent = tA_ + ' °C';
    mBVal.textContent = fmt(mB_,2) + ' kg';
    tBVal.textContent = tB_ + ' °C';

    const tAkhir = (mA_*cA*tA_ + mB_*cB*tB_) / (mA_*cA + mB_*cB);

    outT.textContent = fmt(tAkhir,1) + ' °C';
    steps.classList.add('show');
    steps.textContent =
`Q lepas = Q terima
m_A·c_A·(T_A − Takhir) = m_B·c_B·(Takhir − T_B)
Takhir = (m_A·c_A·T_A + m_B·c_B·T_B) / (m_A·c_A + m_B·c_B)
Takhir = (${mA_}×${cA}×${tA_} + ${mB_}×${cB}×${tB_}) / (${mA_}×${cA} + ${mB_}×${cB})
Takhir = ${fmt(tAkhir,1)} °C`;

    thermoA.style.height = pct(tAkhir) + '%';
    thermoB.style.height = pct(tAkhir) + '%';
  }

  [zatA,mA,tA,zatB,mB,tB].forEach(el=>el.addEventListener('input', calc));
  calc();
})();

// ================= TAB 4: PEMUAIAN =================
(function(){
  const objek = document.getElementById('pm-objek');
  const l0El = document.getElementById('pm-l0');
  const dtEl = document.getElementById('pm-dt');
  const l0Val = document.getElementById('pm-l0-val');
  const dtVal = document.getElementById('pm-dt-val');
  const outDl = document.getElementById('pm-out-dl');
  const outLt = document.getElementById('pm-out-lt');
  const outDa = document.getElementById('pm-out-da');
  const outDv = document.getElementById('pm-out-dv');
  const bar = document.getElementById('pm-bar');
  const lenLabel = document.getElementById('pm-len-label');

  function calc(){
    const alpha = parseFloat(objek.value);
    const L0 = parseFloat(l0El.value);
    const dT = parseFloat(dtEl.value);

    l0Val.textContent = fmt(L0,1) + ' m';
    dtVal.textContent = dT + ' °C';

    const dL = L0*alpha*dT;
    const Lt = L0 + dL;
    const A0 = L0*L0, dA = A0*2*alpha*dT;
    const V0 = L0*L0*L0, dV = V0*3*alpha*dT;

    outDl.textContent = fmt(dL*1000,3) + ' mm';
    outLt.textContent = fmt(Lt,5) + ' m';
    outDa.textContent = fmt(dA*1e4,3) + ' cm²';
    outDv.textContent = fmt(dV*1e6,3) + ' cm³';

    lenLabel.textContent = fmt(Lt,3) + ' m';

    // visual: exaggerate elongation factor for visibility
    const baseWidth = 200;
    const visualFactor = 1 + (dL/L0)*40; // amplify ~40x for visibility
    const newWidth = Math.min(280, baseWidth * visualFactor);
    bar.setAttribute('width', newWidth);
  }

  [objek,l0El,dtEl].forEach(el=>el.addEventListener('input', calc));
  calc();
})();
