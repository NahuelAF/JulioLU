/* ===================== configuracion editable ===================== */

const NOMBRE = 'Luciana';
const INICIAL_CORRECTA = 'L';
const ABECEDARIO = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');

// Reemplaza estas 9 frases por tus dedicatorias
const DEDICATORIAS = [
  'Sin importar que tan lejos estés, mientras estemos bajo el mismo cielo, siempre tendré la esperanza de verte en algun día, en algún momento.',
  'Contigo hasta lo simple se vuelve mi momento favorito del dia.',
  'Yo siempre estaré agradecido contigo, porque hubo un momento donde no estaba mamá ni papá, pero estabas tú.',
  'Lo más bonito de mi día siempre será saber de ti, escuchar como te fue, reír contigo para terminan alegrándome el corazón.',
  'Si pudiera estar donde realmente quiero estar, estaría abrazándote mientras huelo tu perfume y escucho los latidos de tu corazón.',
  'En mis días eres mi sol, en mis noches mi luna, en mis sueños una estrella y ante mis ojos la persona más bella.',
  'Nunca fui bueno demostrando mis sentimientos, pero tú tienes una versión mía que nadie más conoce.',
  'Contigo entedí que el amor no es solo decir cosas bonitas. El amor es cuando alguien ve tu peor lado y aún asi elige quedarse prefiriendo enseñarte y ayudarte.',
  'No quiero un beso, quiero tus besos, no quiero amor, quiero tu amor y no quiero a alguien, te quiero a vos.'
];

/* ===================================================================== */

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rand = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, t) => a + (b - a) * t;

function easeOutBounce(t) {
  const n1 = 7.5625, d1 = 2.75;
  if (t < 1 / d1) return n1 * t * t;
  if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
  if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
  return n1 * (t -= 2.625 / d1) * t + 0.984375;
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

/* ---------------------- fondo de estrellas ambiental ---------------------- */

function initStarfield() {
  const canvas = document.getElementById('starfield');
  const ctx = canvas.getContext('2d');
  let stars = [];
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.floor((window.innerWidth * window.innerHeight) / 8500);
    stars = Array.from({ length: count }, () => ({
      x: rand(0, window.innerWidth),
      y: rand(0, window.innerHeight),
      r: rand(0.4, 1.5),
      phase: rand(0, Math.PI * 2),
      speed: rand(0.4, 1.1)
    }));
  }

  function draw(t) {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const s of stars) {
      const twinkle = reducedMotion ? 0.6 : 0.35 + 0.65 * Math.abs(Math.sin(t / 1700 * s.speed + s.phase));
      ctx.globalAlpha = twinkle * 0.75;
      ctx.fillStyle = '#f7ece0';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (!reducedMotion) requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  draw(0);
}

/* ---------------------- musica de fondo ---------------------- */

function initMusic() {
  const audio = document.getElementById('bg-audio');
  const btn = document.getElementById('music-toggle');

  function setPressed(playing) {
    btn.setAttribute('aria-pressed', String(playing));
  }

  async function tryPlay() {
    try {
      await audio.play();
      setPressed(true);
    } catch (err) {
      setPressed(false);
    }
  }

  btn.addEventListener('click', () => {
    if (audio.paused) {
      tryPlay();
    } else {
      audio.pause();
      setPressed(false);
    }
  });

  return { tryPlay };
}

/* ---------------------- navegacion por secciones ---------------------- */

function initSectionNav(onPreguntaVisible, onPreguntaVisibilityChange) {
  const dots = document.querySelectorAll('.dot');
  const sections = document.querySelectorAll('.section');
  let alphabetTriggered = false;

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      document.getElementById(dot.dataset.target).scrollIntoView({ behavior: 'smooth' });
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          dots.forEach((d) => d.classList.toggle('activo', d.dataset.target === entry.target.id));
          if (entry.target.id === 'pregunta' && !alphabetTriggered) {
            alphabetTriggered = true;
            onPreguntaVisible();
          }
        }
        if (entry.target.id === 'pregunta') {
          onPreguntaVisibilityChange(entry.isIntersecting);
        }
      });
    },
    { threshold: 0.15 }
  );

  sections.forEach((s) => observer.observe(s));
}

/* ---------------------- secuencia del abecedario ---------------------- */

function buildAbecedario() {
  const container = document.getElementById('abecedario');
  container.innerHTML = '';

  const cursor = document.createElement('div');
  cursor.id = 'cursor-glow';
  cursor.className = 'cursor-glow';
  container.appendChild(cursor);

  ABECEDARIO.forEach((letra) => {
    const el = document.createElement('span');
    el.className = 'letra';
    el.textContent = letra;
    el.dataset.letra = letra;
    container.appendChild(el);
  });
}

function moverCursor(cursor, container, el) {
  const cRect = container.getBoundingClientRect();
  const eRect = el.getBoundingClientRect();
  const x = eRect.left + eRect.width / 2 - cRect.left;
  const y = eRect.top + eRect.height / 2 - cRect.top;
  cursor.style.opacity = '1';
  cursor.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
}

async function runAlphabetSequence(onDone) {
  const container = document.getElementById('abecedario');
  const cursor = document.getElementById('cursor-glow');
  const letras = Array.from(document.querySelectorAll('.letra'));

  const glide = reducedMotion ? 0 : 150;
  const pausa = reducedMotion ? 0 : 60;
  const hold = reducedMotion ? 0 : 100;

  for (const el of letras) {
    moverCursor(cursor, container, el);
    await sleep(glide);
    el.classList.add('activa');
    await sleep(pausa);
    el.classList.remove('activa');

    if (el.dataset.letra === INICIAL_CORRECTA) {
      el.classList.add('correcta');
      await sleep(hold * 2.2);
    } else {
      el.classList.add('incorrecta');
      await sleep(hold);
      el.classList.add('apagada');
    }
  }

  cursor.style.opacity = '0';
  await sleep(reducedMotion ? 100 : 650);
  container.classList.add('secuencia-lista');
  const letraFinal = document.querySelector('.letra.correcta');
  onDone(letraFinal);
}

/* ================================================================
   CORAZON 3D DE PARTICULAS (Canvas 2D puro, sin librerias externas)
   ----------------------------------------------------------------
   Secuencia:
     1) LLUVIA   -> las particulas caen desde la letra "L" y arman
                    un monton de arena en el suelo.
     2) ASCENSO  -> el monton gira y se eleva formando un corazon 3D.
     3) EN BUCLE -> el corazon gira suavemente, luego se "desarma"
                    (estalla en particulas sueltas) y esas mismas
                    particulas se reagrupan formando la palabra
                    "Luciana"; se sostiene, se vuelve a desarmar y
                    reforma el corazon. Y asi indefinidamente.
   ================================================================ */

const FLOOR_Y = -1.9;
const MOUND_RADIUS = 1.9;
const MOUND_PEAK = 0.55;
const PUDDLE_RADIUS = 2.3;

// Duraciones de cada etapa (ms). Con "reduced motion" todo colapsa casi a 0.
const FASES = reducedMotion
  ? {
      rainStagger: 0, rainDurMin: 1, rainDurMax: 1, pileHold: 0,
      riseStagger: 0, riseDurMin: 1, riseDurMax: 1,
      shapeHold: 1, shatterStagger: 0, shatterDurMin: 1, shatterDurMax: 1
    }
  : {
      rainStagger: 900, rainDurMin: 1650, rainDurMax: 2150, pileHold: 420,
      riseStagger: 650, riseDurMin: 2150, riseDurMax: 2650,
      shapeHold: 5200, shatterStagger: 550, shatterDurMin: 2150, shatterDurMax: 2650
    };

const RAIN_END = FASES.rainStagger + FASES.rainDurMax;
const RISE_START = RAIN_END + FASES.pileHold;
const RISE_END = RISE_START + FASES.riseStagger + FASES.riseDurMax;
const LOOP_START = RISE_END + 150;
const HALF_CICLO = FASES.shapeHold + FASES.shatterStagger + FASES.shatterDurMax;
const CICLO_COMPLETO = HALF_CICLO * 2;

function pointInPolygon(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x, yi = poly[i].y;
    const xj = poly[j].x, yj = poly[j].y;
    const intersect = (yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function pilePosition() {
  const r = MOUND_RADIUS * Math.pow(Math.random(), 0.7);
  const theta = Math.random() * Math.PI * 2;
  const x = Math.cos(theta) * r;
  const z = Math.sin(theta) * r;
  const heightFactor = Math.max(0, 1 - r / MOUND_RADIUS);
  const y = FLOOR_Y + MOUND_PEAK * Math.pow(heightFactor, 1.4) + rand(-0.04, 0.04);
  return { x, y, z };
}

function puddlePosition() {
  const r = PUDDLE_RADIUS * Math.pow(Math.random(), 0.5);
  const theta = Math.random() * Math.PI * 2;
  return { x: Math.cos(theta) * r, y: FLOOR_Y + rand(-0.02, 0.05), z: Math.sin(theta) * r };
}

// Punto de control para un arco (bezier cuadratica) entre dos puntos, con un
// leve giro aleatorio: da la sensacion de que las particulas "vuelan" en
// espiral en vez de moverse en linea recta.
function swirlControl(a, b, altura = [0.9, 1.6], giro = [0.5, 1.4]) {
  const midX = (a.x + b.x) / 2;
  const midZ = (a.z + b.z) / 2;
  const midY = Math.max(a.y, b.y) + rand(altura[0], altura[1]);
  const angle = rand(giro[0], giro[1]) * (Math.random() < 0.5 ? -1 : 1);
  const cos = Math.cos(angle), sin = Math.sin(angle);
  return { x: midX * cos - midZ * sin, y: midY, z: midX * sin + midZ * cos };
}

// Punto de "estallido": empuja a la particula lejos de su forma actual en
// una direccion aleatoria propia, simulando que la figura se desarma.
function shatterPoint(from, radius) {
  const theta = rand(0, Math.PI * 2);
  const phi = rand(-0.6, 0.6);
  return {
    x: from.x + Math.cos(theta) * Math.cos(phi) * radius,
    y: from.y + Math.sin(phi) * radius * 1.1,
    z: from.z + Math.sin(theta) * Math.cos(phi) * radius
  };
}

function buildHeartContour(targetW, targetH, segments) {
  const raw = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    raw.push({ x, y });
  }
  const xs = raw.map((p) => p.x), ys = raw.map((p) => p.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const scale = Math.min(targetW / (maxX - minX), targetH / (maxY - minY));
  const offX = -((minX + maxX) / 2) * scale;
  const offY = -((minY + maxY) / 2) * scale;
  return raw.map((p) => ({ x: p.x * scale + offX, y: p.y * scale + offY }));
}

function buildHeartFill(contour, count) {
  const xs = contour.map((p) => p.x), ys = contour.map((p) => p.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const pts = [];
  let attempts = 0;
  const maxAttempts = count * 60;

  while (pts.length < count && attempts < maxAttempts) {
    attempts++;
    const x = rand(minX, maxX);
    const y = rand(minY, maxY);
    if (pointInPolygon(x, y, contour)) {
      pts.push({ x, y, z: rand(-0.3, 0.3) });
    }
  }
  while (pts.length < count) {
    pts.push({ x: rand(minX, maxX) * 0.3, y: rand(minY, maxY) * 0.3, z: rand(-0.3, 0.3) });
  }
  return pts;
}

function buildNamePoints(targetWidth, targetHeight, desiredCount) {
  const off = document.createElement('canvas');
  off.width = 1200;
  off.height = 420;
  const octx = off.getContext('2d');
  octx.fillStyle = '#ffffff';
  if ('letterSpacing' in octx) octx.letterSpacing = '10px';
  octx.font = "700 190px 'Playfair Display', serif";
  octx.textAlign = 'center';
  octx.textBaseline = 'middle';
  octx.fillText(NOMBRE, off.width / 2, off.height / 2);

  const data = octx.getImageData(0, 0, off.width, off.height).data;
  const raw = [];
  const step = 2;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;

  for (let y = 0; y < off.height; y += step) {
    for (let x = 0; x < off.width; x += step) {
      const idx = (y * off.width + x) * 4;
      if (data[idx + 3] > 120) {
        raw.push({ x, y });
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (!raw.length) {
    const pts = [];
    for (let i = 0; i < desiredCount; i++) pts.push({ x: 0, y: 0, z: rand(-0.12, 0.12) });
    return pts;
  }

  const rawW = Math.max(1, maxX - minX);
  const rawH = Math.max(1, maxY - minY);
  const scale = Math.min(targetWidth / rawW, targetHeight / rawH);
  const offX = -((minX + maxX) / 2) * scale;
  const offY = -((minY + maxY) / 2) * scale;

  for (let i = raw.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = raw[i]; raw[i] = raw[j]; raw[j] = tmp;
  }

  // si sobran particulas y hay que repetir puntos, las esparcimos un poco
  // en vez de apilarlas exactamente encima, para que la letra se vea solida
  const jitter = step * scale * 0.6;

  const picked = [];
  for (let i = 0; i < desiredCount; i++) {
    const src = raw[i % raw.length];
    const vuelta = Math.floor(i / raw.length);
    const jx = vuelta > 0 ? rand(-jitter, jitter) : 0;
    const jy = vuelta > 0 ? rand(-jitter, jitter) : 0;
    picked.push({
      x: src.x * scale + offX + jx,
      y: -(src.y * scale + offY) - jy,
      z: rand(-0.1, 0.1)
    });
  }
  return picked;
}

function makeGlowSprite(core, mid, edge) {
  const size = 48;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, core);
  g.addColorStop(0.45, mid);
  g.addColorStop(1, edge);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return c;
}

// Crea una particula que: cae del cielo -> se apila en el suelo ->
// asciende en espiral hacia el corazon -> en bucle se desarma/reforma
// entre el corazon y el nombre.
function makeParticle(heartTarget, nameTarget, origin) {
  const pile = pilePosition();
  const sky = { x: origin.x + rand(-0.15, 0.15), y: origin.y + rand(0.4, 2.4), z: origin.z + rand(-0.12, 0.12) };

  return {
    sky, pile,
    heart: heartTarget,
    name: nameTarget,

    // etapa 1: lluvia
    rainStart: rand(0, FASES.rainStagger),
    rainDur: rand(FASES.rainDurMin, FASES.rainDurMax),

    // etapa 2: ascenso del monton hacia el corazon
    riseStagger: rand(0, FASES.riseStagger),
    riseDur: rand(FASES.riseDurMin, FASES.riseDurMax),
    ctrlPileHeart: swirlControl(pile, heartTarget),

    // etapa 3: bucle desarmar/reformar (corazon <-> nombre)
    cycleStaggerFrac: Math.random(),
    cycleDurFrac: Math.random(),
    shatterHeartToName: shatterPoint(heartTarget, rand(1.6, 3.1)),
    shatterNameToHeart: shatterPoint(nameTarget, rand(1.6, 3.1)),

    idlePhase: rand(0, Math.PI * 2),
    pos: { x: sky.x, y: sky.y, z: sky.z }
  };
}

function updateParticle(p, elapsed, loopElapsed, now) {
  // --- 1) esperando en el cielo, encima de la letra ---
  if (elapsed < p.rainStart) {
    p.pos.x = p.sky.x; p.pos.y = p.sky.y; p.pos.z = p.sky.z;
    return;
  }

  // --- 2) cayendo y apilandose en el suelo ---
  if (elapsed < p.rainStart + p.rainDur) {
    const t = (elapsed - p.rainStart) / p.rainDur;
    const e = easeOutBounce(t);
    p.pos.x = lerp(p.sky.x, p.pile.x, Math.min(1, t * 1.3));
    p.pos.y = lerp(p.sky.y, p.pile.y, e);
    p.pos.z = p.pile.z;
    return;
  }

  const riseStart = RISE_START + p.riseStagger;

  // --- 3) monton quieto (leve vibracion) esperando a subir ---
  if (elapsed < riseStart) {
    p.pos.x = p.pile.x + Math.sin(now / 900 + p.idlePhase) * 0.012;
    p.pos.y = p.pile.y + Math.cos(now / 1000 + p.idlePhase) * 0.01;
    p.pos.z = p.pile.z;
    return;
  }

  // --- 4) el monton gira y asciende, tomando forma de corazon ---
  if (elapsed < riseStart + p.riseDur) {
    const t = (elapsed - riseStart) / p.riseDur;
    const e = easeInOutCubic(t);
    const mt = 1 - e;
    p.pos.x = mt * mt * p.pile.x + 2 * mt * e * p.ctrlPileHeart.x + e * e * p.heart.x;
    p.pos.y = mt * mt * p.pile.y + 2 * mt * e * p.ctrlPileHeart.y + e * e * p.heart.y;
    p.pos.z = mt * mt * p.pile.z + 2 * mt * e * p.ctrlPileHeart.z + e * e * p.heart.z;
    return;
  }

  if (reducedMotion) {
    p.pos.x = p.heart.x; p.pos.y = p.heart.y; p.pos.z = p.heart.z;
    return;
  }

  // --- 5) bucle infinito: corazon en reposo -> se desarma -> nombre en
  //        reposo -> se desarma -> corazon ... ---
  const cyclePos = loopElapsed % CICLO_COMPLETO;
  const enPrimeraMitad = cyclePos < HALF_CICLO;
  const localPos = enPrimeraMitad ? cyclePos : cyclePos - HALF_CICLO;
  const from = enPrimeraMitad ? p.heart : p.name;
  const to = enPrimeraMitad ? p.name : p.heart;
  const shatter = enPrimeraMitad ? p.shatterHeartToName : p.shatterNameToHeart;

  const idleWobble = (base) => ({
    x: base.x + Math.cos(now / 1400 + p.idlePhase) * 0.016,
    y: base.y + Math.sin(now / 1200 + p.idlePhase) * 0.02,
    z: base.z
  });

  // 5a) la figura actual se sostiene, con una leve rotacion/respiracion
  if (localPos < FASES.shapeHold) {
    const w = idleWobble(from);
    p.pos.x = w.x; p.pos.y = w.y; p.pos.z = w.z;
    return;
  }

  const t2 = localPos - FASES.shapeHold;
  const myStagger = p.cycleStaggerFrac * FASES.shatterStagger;
  const myDur = FASES.shatterDurMin + p.cycleDurFrac * (FASES.shatterDurMax - FASES.shatterDurMin);

  // 5b) todavia no le toca desarmarse (stagger por particula)
  if (t2 < myStagger) {
    const w = idleWobble(from);
    p.pos.x = w.x; p.pos.y = w.y; p.pos.z = w.z;
    return;
  }

  // 5c) desarma (estalla hacia afuera) y luego se reforma en la figura destino
  if (t2 < myStagger + myDur) {
    const tt = (t2 - myStagger) / myDur;

    if (tt < 0.42) {
      // estalla: sale disparada desde "from" hacia su punto de estallido
      const e = easeOutCubic(tt / 0.42);
      p.pos.x = lerp(from.x, shatter.x, e);
      p.pos.y = lerp(from.y, shatter.y, e);
      p.pos.z = lerp(from.z, shatter.z, e);
    } else {
      // se reagrupa: viaja desde el punto de estallido hasta la figura destino
      const e = easeInOutCubic((tt - 0.42) / 0.58);
      p.pos.x = lerp(shatter.x, to.x, e);
      p.pos.y = lerp(shatter.y, to.y, e);
      p.pos.z = lerp(shatter.z, to.z, e);
    }
    return;
  }

  // 5d) ya llego a la figura destino, espera al resto con leve wobble
  const w = idleWobble(to);
  p.pos.x = w.x; p.pos.y = w.y; p.pos.z = w.z;
}

function makeCharcoParticle(target, origin) {
  const sky = { x: origin.x + rand(-0.2, 0.2), y: origin.y + rand(0.2, 1.6), z: origin.z + rand(-0.15, 0.15) };
  return {
    sky, floor: target,
    rainStart: rand(0, FASES.rainStagger * 1.3),
    rainDur: rand(FASES.rainDurMin, FASES.rainDurMax * 1.1),
    idlePhase: rand(0, Math.PI * 2),
    pos: { x: sky.x, y: sky.y, z: sky.z }
  };
}

function updateCharcoParticle(p, elapsed, now) {
  if (elapsed < p.rainStart) {
    p.pos.x = p.sky.x; p.pos.y = p.sky.y; p.pos.z = p.sky.z;
    return;
  }

  if (elapsed < p.rainStart + p.rainDur) {
    const t = (elapsed - p.rainStart) / p.rainDur;
    const e = easeOutBounce(t);
    p.pos.x = lerp(p.sky.x, p.floor.x, Math.min(1, t * 1.3));
    p.pos.y = lerp(p.sky.y, p.floor.y, e);
    p.pos.z = p.floor.z;
    return;
  }

  p.pos.x = p.floor.x + Math.sin(now / 1500 + p.idlePhase) * 0.012;
  p.pos.y = p.floor.y + Math.cos(now / 1700 + p.idlePhase) * 0.008;
  p.pos.z = p.floor.z;
}

class HeartScene {
  constructor(container, canvas) {
    this.container = container;
    this.canvas = canvas;
    this.ctx = null;
    this.raf = null;
    this.dragging = false;
    this.yaw = 0;
    this.pitch = 0;
    this.w = 300;
    this.h = 300;
    this.particulas = [];
    this.charco = [];
    this.formationStartTime = undefined;
    this.loopStartTime = undefined;
    this.ready = false;
  }

  init() {
    this.ctx = this.canvas.getContext('2d');
    this.spriteFill = makeGlowSprite('rgba(212,31,58,1)', 'rgba(212,31,58,0.55)', 'rgba(212,31,58,0)');
    this.spriteBrillo = makeGlowSprite('rgba(255,150,165,1)', 'rgba(255,84,112,0.7)', 'rgba(255,84,112,0)');
    this.spriteCharco = makeGlowSprite('rgba(240,110,120,1)', 'rgba(232,60,80,0.6)', 'rgba(232,40,63,0)');
    this.bindDrag();
    window.addEventListener('resize', () => this.resizeCanvas());
    this.resizeCanvas();
    this.ready = true;
  }

  resizeCanvas() {
    const rect = this.container.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(rect.width * dpr);
    this.canvas.height = Math.round(rect.height * dpr);
    this.canvas.style.width = rect.width + 'px';
    this.canvas.style.height = rect.height + 'px';
    if (this.ctx) this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.w = rect.width;
    this.h = rect.height;
  }

  bindDrag() {
    const el = this.canvas;
    let lastX = 0, lastY = 0;

    el.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      el.style.cursor = 'grabbing';
      lastX = e.clientX;
      lastY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      this.yaw += dx * 0.009;
      this.pitch = Math.max(-0.5, Math.min(0.5, this.pitch + dy * 0.009));
    });

    window.addEventListener('pointerup', () => {
      this.dragging = false;
      el.style.cursor = 'grab';
    });

    window.addEventListener('pointercancel', () => {
      this.dragging = false;
      el.style.cursor = 'grab';
    });

    el.style.cursor = 'grab';
  }

  projScale() {
    return Math.max(40, Math.min(this.w, this.h) / 5);
  }

  computeOrigin(el) {
    if (!el) return { x: 0, y: 3, z: 0 };
    const canvasRect = this.canvas.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const clientX = elRect.left + elRect.width / 2;
    const clientY = elRect.top + elRect.height / 2;
    const relX = clientX - (canvasRect.left + this.w / 2);
    const relY = clientY - (canvasRect.top + this.h / 2);
    const ps = this.projScale();
    return { x: relX / ps, y: Math.max(-relY / ps, 2.2), z: 0 };
  }

  project(x, y, z) {
    const cosY = Math.cos(this.yaw), sinY = Math.sin(this.yaw);
    const rx = x * cosY - z * sinY;
    const rz = x * sinY + z * cosY;
    const cosX = Math.cos(this.pitch), sinX = Math.sin(this.pitch);
    const ry = y * cosX - rz * sinX;
    const rz2 = y * sinX + rz * cosX;

    const D = 8;
    const denom = D - rz2 > 1 ? D - rz2 : 1;
    const scale = D / denom;
    const ps = this.projScale();

    return {
      sx: this.w / 2 + rx * scale * ps,
      sy: this.h / 2 - ry * scale * ps,
      scale,
      depth: rz2
    };
  }

  async formar(origenEl) {
    if (!this.ready) this.init();
    this.resizeCanvas();

    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch (err) { /* seguimos igual */ }
    }

    const origin = this.computeOrigin(origenEl);

    const heartContour = buildHeartContour(3.9, 4.25, 149);
    const heartFill = buildHeartFill(heartContour, 380);
    const heartBrillo = heartContour.map((p) => ({ x: p.x, y: p.y, z: rand(-0.14, 0.14) }));

    const totalName = heartFill.length + heartBrillo.length;
    const nameAll = buildNamePoints(3.7, 1.95, totalName);
    const namePrincipal = nameAll.slice(0, heartFill.length);
    const nameBrillo = nameAll.slice(heartFill.length, totalName);

    const now = performance.now();
    this.formationStartTime = now;
    this.loopStartTime = now + LOOP_START;

    this.particulas = [];
    for (let i = 0; i < heartFill.length; i++) {
      const p = makeParticle(heartFill[i], namePrincipal[i], origin);
      p.baseSize = 0.062; p.opacity = 0.6; p.sprite = this.spriteFill;
      this.particulas.push(p);
    }
    for (let i = 0; i < heartBrillo.length; i++) {
      const p = makeParticle(heartBrillo[i], nameBrillo[i], origin);
      p.baseSize = 0.1; p.opacity = 0.95; p.sprite = this.spriteBrillo;
      this.particulas.push(p);
    }

    this.charco = Array.from({ length: 130 }, () => makeCharcoParticle(puddlePosition(), origin));

    this.resume();

    const totalTime = reducedMotion ? 300 : LOOP_START + 300;
    return sleep(totalTime);
  }

  // Devuelve true durante los tramos donde conviene que la escena gire un
  // poco mas rapido: mientras el monton sube y toma forma, y mientras la
  // figura se esta desarmando/reformando.
  isBoosted(now) {
    if (this.formationStartTime === undefined) return false;
    const elapsed = now - this.formationStartTime;
    if (elapsed >= RISE_START && elapsed <= RISE_END) return true;
    if (reducedMotion || this.loopStartTime === undefined) return false;
    const loopElapsed = now - this.loopStartTime;
    if (loopElapsed < 0) return false;
    const cyclePos = loopElapsed % CICLO_COMPLETO;
    const localPos = cyclePos < HALF_CICLO ? cyclePos : cyclePos - HALF_CICLO;
    return localPos >= FASES.shapeHold;
  }

  render(now) {
    const ctx = this.ctx;
    if (!ctx || !this.w || !this.h) return;

    ctx.clearRect(0, 0, this.w, this.h);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const floorScreen = this.project(0, FLOOR_Y, 0);
    const grad = ctx.createRadialGradient(
      floorScreen.sx, floorScreen.sy, 2,
      floorScreen.sx, floorScreen.sy, Math.min(this.w, this.h) * 0.5
    );
    grad.addColorStop(0, 'rgba(228,40,60,0.35)');
    grad.addColorStop(1, 'rgba(228,40,60,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.w, this.h);

    const elapsed = now - this.formationStartTime;
    const loopElapsed = this.loopStartTime !== undefined ? Math.max(0, now - this.loopStartTime) : 0;

    const drawList = [];

    for (const p of this.charco) {
      updateCharcoParticle(p, elapsed, now);
      const proj = this.project(p.pos.x, p.pos.y, p.pos.z);
      drawList.push({ proj, size: 0.085, sprite: this.spriteCharco, opacity: 0.7 });
    }

    for (const p of this.particulas) {
      updateParticle(p, elapsed, loopElapsed, now);
      const proj = this.project(p.pos.x, p.pos.y, p.pos.z);
      drawList.push({ proj, size: p.baseSize, sprite: p.sprite, opacity: p.opacity });
    }

    drawList.sort((a, b) => a.proj.depth - b.proj.depth);

    const ps = this.projScale();
    for (const item of drawList) {
      const r = Math.max(1, item.size * item.proj.scale * ps);
      ctx.globalAlpha = item.opacity;
      ctx.drawImage(item.sprite, item.proj.sx - r, item.proj.sy - r, r * 2, r * 2);
    }

    ctx.globalAlpha = 1;
    ctx.restore();
  }

  resume() {
    if (!this.ready || this.raf) return;
    const tick = (now) => {
      this.raf = requestAnimationFrame(tick);
      if (!this.dragging) {
        this.yaw += this.isBoosted(now) ? 0.013 : 0.0024;
      }
      if (this.formationStartTime !== undefined) this.render(now);
    };
    this.raf = requestAnimationFrame(tick);
  }

  pause() {
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = null;
    }
  }
}

/* ---------------------- tarjetas / fichas ---------------------- */

function buildCartas() {
  const grid = document.getElementById('grid-cartas');
  grid.innerHTML = '';

  DEDICATORIAS.forEach((texto, i) => {
    const carta = document.createElement('div');
    carta.className = 'carta';

    carta.innerHTML = `
      <div class="carta-inner">
        <div class="carta-cara carta-frente">
          <span class="carta-numero">${i + 1}</span>
          <span class="carta-linea"></span>
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        </div>
        <div class="carta-cara carta-trasera">
          <p>${texto}</p>
        </div>
      </div>
    `;

    carta.addEventListener('click', () => carta.classList.toggle('volteada'));
    grid.appendChild(carta);
  });
}

/* ---------------------- inicio ---------------------- */

document.addEventListener('DOMContentLoaded', () => {
  initStarfield();
  buildAbecedario();
  buildCartas();

  const music = initMusic();
  const heartScene = new HeartScene(document.querySelector('.reveal-stage'), document.getElementById('particle-canvas'));
  const btnSiguiente = document.getElementById('btn-siguiente');
  const revealHint = document.getElementById('reveal-hint');

  initSectionNav(
    async () => {
      const letraFinal = await new Promise((resolve) => runAlphabetSequence(resolve));
      try {
        await heartScene.formar(letraFinal);
      } catch (err) {
        console.error('No se pudo generar el corazon de particulas', err);
      }
      btnSiguiente.classList.remove('hidden');
      revealHint.classList.remove('hidden');
    },
    (visible) => {
      if (visible) heartScene.resume();
      else heartScene.pause();
    }
  );

  document.getElementById('btn-start').addEventListener('click', () => {
    music.tryPlay();
    document.getElementById('pregunta').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  });

  btnSiguiente.addEventListener('click', () => {
    document.getElementById('cartas').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  });
});