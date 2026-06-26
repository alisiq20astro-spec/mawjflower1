/* ══════════════════════════════════════
   موجة — script.js  (10/10 version)
══════════════════════════════════════ */
(function () {
"use strict";

/* ── DOM ── */
const bgCanvas  = document.getElementById("bg");
const bgCtx     = bgCanvas.getContext("2d");
const spCanvas  = document.getElementById("sparkleCanvas");
const spCtx     = spCanvas.getContext("2d");
const svgEl     = document.getElementById("garden");
const intro     = document.getElementById("intro");
const poem      = document.getElementById("poem");
const musicBtn  = document.getElementById("musicBtn");
const music     = document.getElementById("music");

/* ══ RESIZE ══ */
function resize() {
  bgCanvas.width = spCanvas.width = innerWidth;
  bgCanvas.height = spCanvas.height = innerHeight;
}
resize();
addEventListener("resize", resize);

/* ══════════════════════════════════════
   1. AMBIENT PARTICLES (background)
══════════════════════════════════════ */
const PCOLS = [
  "rgba(232,96,154,",
  "rgba(249,168,212,",
  "rgba(255,200,220,",
  "rgba(180,50,100,",
];
class Particle {
  constructor(init) { this.reset(init); }
  reset(init) {
    this.x    = Math.random() * bgCanvas.width;
    this.y    = init ? Math.random() * bgCanvas.height : bgCanvas.height + 6;
    this.r    = Math.random() * 1.8 + 0.3;
    this.vy   = -(Math.random() * 0.38 + 0.1);
    this.vx   = (Math.random() - 0.5) * 0.22;
    this.life = 0;
    this.max  = Math.random() * 200 + 100;
    this.col  = PCOLS[Math.floor(Math.random() * PCOLS.length)];
  }
  tick() {
    this.x += this.vx + Math.sin(this.life * 0.045) * 0.2;
    this.y += this.vy;
    this.life++;
    if (this.life > this.max || this.y < -8) this.reset(false);
  }
  draw() {
    const a = Math.sin((this.life / this.max) * Math.PI) * 0.75;
    bgCtx.beginPath();
    bgCtx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    bgCtx.fillStyle = this.col + a + ")";
    bgCtx.shadowColor = this.col + "0.8)";
    bgCtx.shadowBlur  = 7;
    bgCtx.fill();
    bgCtx.shadowBlur  = 0;
  }
}
const particles = Array.from({ length: 70 }, (_, i) => new Particle(true));
(function loopBg() {
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
  particles.forEach(p => { p.tick(); p.draw(); });
  requestAnimationFrame(loopBg);
})();

/* ══════════════════════════════════════
   2. SPARKLE SYSTEM (on sparkle canvas)
══════════════════════════════════════ */
const sparkles = [];
function addSparkle(x, y) {
  for (let i = 0; i < 10; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 1.4 + 0.4;
    sparkles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.2,
      r:  Math.random() * 2.2 + 0.8,
      life: 0,
      max:  Math.random() * 35 + 20,
      col:  PCOLS[Math.floor(Math.random() * PCOLS.length)],
    });
  }
}
(function loopSp() {
  spCtx.clearRect(0, 0, spCanvas.width, spCanvas.height);
  for (let i = sparkles.length - 1; i >= 0; i--) {
    const s = sparkles[i];
    s.x  += s.vx; s.y += s.vy; s.vy += 0.06; s.life++;
    if (s.life > s.max) { sparkles.splice(i, 1); continue; }
    const a = (1 - s.life / s.max) * 0.9;
    spCtx.beginPath();
    spCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    spCtx.fillStyle = s.col + a + ")";
    spCtx.shadowColor = s.col + "0.9)"; spCtx.shadowBlur = 5;
    spCtx.fill(); spCtx.shadowBlur = 0;
  }
  requestAnimationFrame(loopSp);
})();

/* ══════════════════════════════════════
   3. FALLING PETALS
══════════════════════════════════════ */
const PETAL_COLS = ["#e8609a","#f4a0c8","#fce4f0","#c8457a","#f9d0e8","#d4608a"];
function spawnFallingPetal() {
  const p = document.createElement("div");
  p.className = "fpetal";
  const col  = PETAL_COLS[Math.floor(Math.random() * PETAL_COLS.length)];
  const dur  = Math.random() * 7 + 8;
  const del  = Math.random() * 1.5;
  const drift = (Math.random() - 0.5) * 140 + "px";
  const rot  = Math.random() * 360;
  const sc   = Math.random() * 0.5 + 0.75;
  p.style.cssText = `
    left:${Math.random()*100}%;
    background:${col};
    animation-duration:${dur}s;
    animation-delay:${del}s;
    --drift:${drift};
    transform:rotate(${rot}deg) scale(${sc});
    box-shadow:0 0 6px ${col}88;
  `;
  document.body.appendChild(p);
  p.addEventListener("animationend", () => p.remove());
}

/* ══════════════════════════════════════
   4. TWEEN + DELAY
══════════════════════════════════════ */
function tween(from, to, ms, onV, onDone) {
  const t0 = performance.now();
  (function frame(now) {
    const p = Math.min((now - t0) / ms, 1);
    const e = p < .5 ? 4*p*p*p : 1 - Math.pow(-2*p+2,3)/2;
    onV(from + (to-from)*e);
    if (p < 1) requestAnimationFrame(frame);
    else if (onDone) onDone();
  })(performance.now());
}
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ══════════════════════════════════════
   5. TULIP DEFINITIONS
   viewBox 560×360, ground y=330
══════════════════════════════════════ */
const GROUND = 330;
const TULIPS = [
  { x: 82,  h: 155, s: 0.78 },
  { x: 172, h: 200, s: 0.93 },
  { x: 278, h: 240, s: 1.10 },  // center — tallest
  { x: 382, h: 198, s: 0.91 },
  { x: 468, h: 152, s: 0.76 },
];

/* ══════════════════════════════════════
   6. BUILD TULIP SVG
══════════════════════════════════════ */
function ns(tag) { return document.createElementNS("http://www.w3.org/2000/svg", tag); }
function attr(el, o) { Object.entries(o).forEach(([k,v]) => el.setAttribute(k,v)); return el; }

function buildTulip(t) {
  const g = ns("g");

  /* ── Stem with slight curve ── */
  const cx  = t.x + (Math.random() > 0.5 ? 6 : -6);
  const cy  = GROUND - t.h * 0.55;
  const path = `M ${t.x} ${GROUND} Q ${cx} ${cy} ${t.x} ${GROUND - t.h}`;
  const stem = attr(ns("path"), {
    d: path,
    stroke: "#3d6b4a",
    "stroke-width": 2.8 * t.s,
    fill: "none",
    "stroke-linecap": "round",
  });
  // measure approximate stem length
  const stemLen = t.h * 1.05;
  stem.style.strokeDasharray  = stemLen;
  stem.style.strokeDashoffset = stemLen;

  /* ── Left leaf ── */
  const lx1 = t.x - 22 * t.s, ly1 = GROUND - t.h * 0.35;
  const leaf1 = attr(ns("ellipse"), {
    cx: lx1, cy: ly1,
    rx: 24 * t.s, ry: 9 * t.s,
    transform: `rotate(-42,${lx1},${ly1})`,
    fill: "#5a9468", opacity: "0",
  });

  /* ── Right leaf ── */
  const lx2 = t.x + 22 * t.s, ly2 = GROUND - t.h * 0.55;
  const leaf2 = attr(ns("ellipse"), {
    cx: lx2, cy: ly2,
    rx: 24 * t.s, ry: 9 * t.s,
    transform: `rotate(42,${lx2},${ly2})`,
    fill: "#4a8056", opacity: "0",
  });

  /* ── Bloom group ── */
  const bx = t.x, by = GROUND - t.h;
  const bloom = attr(ns("g"), {
    transform: `translate(${bx},${by}) scale(0.001)`,
    opacity: "0",
  });

  const s = t.s;
  // Gradient definition
  const defs   = ns("defs");
  const gradId = "g" + Math.random().toString(36).slice(2,6);
  const grad   = attr(ns("radialGradient"), { id: gradId, cx:"50%", cy:"60%", r:"60%" });
  const s1 = attr(ns("stop"), { offset:"0%",   "stop-color":"#fce7f3" });
  const s2 = attr(ns("stop"), { offset:"60%",  "stop-color":"#f4a0c8" });
  const s3 = attr(ns("stop"), { offset:"100%", "stop-color":"#c8457a" });
  grad.append(s1,s2,s3); defs.appendChild(grad); bloom.appendChild(defs);

  // Outer dark shadow petal (depth)
  const shadow = attr(ns("ellipse"), {
    rx: 14*s, ry: 30*s,
    transform: `translate(0,2) scale(1.05)`,
    fill: "#7a1040", opacity: "0.35",
  });
  bloom.appendChild(shadow);

  // 6 petals
  [
    { rot:-38, ty:-11*s, rx:12*s, ry:27*s },
    { rot:  0, ty:-13*s, rx:13*s, ry:29*s },
    { rot: 38, ty:-11*s, rx:12*s, ry:27*s },
    { rot:-20, ty:-14*s, rx:10*s, ry:25*s },
    { rot: 20, ty:-14*s, rx:10*s, ry:25*s },
    { rot:  0, ty:-16*s, rx: 9*s, ry:22*s },
  ].forEach(p => {
    const el = attr(ns("ellipse"), {
      rx: p.rx, ry: p.ry,
      transform: `rotate(${p.rot}) translate(0,${p.ty})`,
      fill: `url(#${gradId})`,
      opacity: "0.93",
    });
    bloom.appendChild(el);
  });

  // Inner light highlight
  const hi = attr(ns("ellipse"), { rx:5*s, ry:14*s, fill:"#fff", opacity:"0.18",
    transform:`translate(${-3*s},${-8*s})` });
  bloom.appendChild(hi);

  // Stamens
  [[-3*s,-22*s],[0,-25*s],[3*s,-22*s]].forEach(([cx,cy]) => {
    const line = attr(ns("line"), {
      x1:0, y1:0, x2:cx, y2:cy,
      stroke:"#f9a8d4", "stroke-width":1*s, "stroke-linecap":"round", opacity:"0.8",
    });
    const dot = attr(ns("circle"), { cx, cy, r:2.2*s, fill:"#ffe4f4" });
    bloom.append(line, dot);
  });

  // Glow circle behind bloom
  const glow = attr(ns("circle"), {
    r: 22*s, fill:"rgba(232,96,154,0.12)",
    style:"filter:blur(6px)", opacity:"0",
  });

  g.append(stem, leaf1, leaf2, glow, bloom);
  svgEl.appendChild(g);

  return { stem, stemLen, leaf1, leaf2, bloom, glow, bx, by };
}

/* ══════════════════════════════════════
   7. ANIMATE ONE TULIP
══════════════════════════════════════ */
async function animateTulip(parts) {
  const { stem, stemLen, leaf1, leaf2, bloom, glow, bx, by } = parts;

  // Draw stem upward
  await new Promise(res => tween(stemLen, 0, 750, v => {
    stem.style.strokeDashoffset = v;
  }, res));

  // Leaves
  await wait(60);
  tween(0,1,450, v => leaf1.setAttribute("opacity",v));
  await wait(130);
  tween(0,1,450, v => leaf2.setAttribute("opacity",v));
  await wait(220);

  // Glow appear
  tween(0,1,500, v => glow.setAttribute("opacity",v));

  // Bloom pop
  bloom.setAttribute("opacity","1");
  await new Promise(res => tween(0,1,850, v => {
    const sc = v < 0.78
      ? (v/0.78)*1.12
      : 1.12 - (1.12-1)*((v-0.78)/0.22);
    bloom.setAttribute("transform",`translate(${bx},${by}) scale(${sc})`);
  }, res));

  // Sparkle burst at bloom position
  const rect  = svgEl.getBoundingClientRect();
  const vb    = svgEl.viewBox.baseVal;
  const scaleX = rect.width  / vb.width;
  const scaleY = rect.height / vb.height;
  const sx = rect.left + bx * scaleX;
  const sy = rect.top  + by * scaleY;
  addSparkle(sx, sy);

  // Subtle sway after bloom
  let swayDir = 1;
  let swayCount = 0;
  function sway() {
    if (swayCount++ > 12) return;
    tween(0, 2 * swayDir, 900, v => {
      bloom.setAttribute("transform",`translate(${bx + v},${by}) scale(1)`);
      leaf1.setAttribute("transform", leaf1.getAttribute("transform").replace(/rotate\([^)]+\)/,
        `rotate(${-42 + v * 0.8},${leaf1.getAttribute("cx")},${leaf1.getAttribute("cy")})`));
    }, () => { swayDir *= -0.7; sway(); });
  }
  await wait(200);
  sway();
}

/* ══════════════════════════════════════
   8. SHOW POEM
══════════════════════════════════════ */
async function showPoem() {
  const title  = poem.querySelector(".poem-title");
  const lines  = poem.querySelectorAll(".line");
  const div    = poem.querySelector(".poem-divider");
  const footer = poem.querySelector(".poem-footer");

  title.classList.add("show");
  await wait(600);
  div?.classList.add("show");
  await wait(400);
  for (const l of lines) {
    l.classList.add("show");
    await wait(500);
  }
  await wait(500);
  footer.classList.add("show");
}

/* ══════════════════════════════════════
   9. MAIN SEQUENCE
══════════════════════════════════════ */
async function main() {
  // Intro stays for 2.8s then fades
  await wait(2800);
  intro.classList.add("fade-out");
  await wait(1200); // wait for fade

  // Build tulips
  const parts = TULIPS.map(t => buildTulip(t));

  // Animate tulips — each starts slightly before previous finishes
  for (const p of parts) {
    animateTulip(p);
    await wait(500);
  }

  // Wait for last tulip to finish blooming
  await wait(1400);

  // Start falling petals
  spawnFallingPetal();
  const petalInterval = setInterval(spawnFallingPetal, 1100);

  // Show poem
  await showPoem();
}

main();

/* ══════════════════════════════════════
   10. MUSIC
══════════════════════════════════════ */
let musicStarted = false;
musicBtn.addEventListener("click", () => {
  if (!musicStarted) {
    music.volume = 0.42;
    music.play().catch(() => {});
    musicStarted = true;
  } else if (music.paused) music.play();
  else music.pause();
  musicBtn.classList.toggle("playing", !music.paused);
});
music.addEventListener("play",  () => musicBtn.classList.add("playing"));
music.addEventListener("pause", () => musicBtn.classList.remove("playing"));

/* ══════════════════════════════════════
   11. CLICK → SPARKLE BURST
══════════════════════════════════════ */
document.addEventListener("click", e => {
  if (e.target.closest(".music-btn")) return;
  addSparkle(e.clientX, e.clientY);
});

})();
