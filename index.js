/** ========================================================================
       SLINGSHOT PHYSICS ENGINE, X-RAY INSPECTOR & UI HELPERS
       ======================================================================== */
// ------------------------------------------------------------------------
// Utilities: Toast & Clipboard
// ------------------------------------------------------------------------
function showToast(msg) {
  const box = document.getElementById("toast-box");
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = "✓ " + msg;
  box.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

function copyText(text) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
    showToast("Copied to clipboard!");
  } catch {
    showToast("Please select and copy manually.");
  }
  document.body.removeChild(ta);
}

function toggleTheme() {
  const isDark = document.documentElement.classList.contains("dark");
  document.documentElement.classList.toggle("dark", !isDark);
  document.documentElement.classList.toggle("light", isDark);
  showToast(`Switched to ${isDark ? "Light" : "Dark"} Theme`);
}

window.addEventListener(
  "scroll",
  () => {
    document
      .getElementById("sticky-header-wrap")
      .classList.toggle("is-stuck", window.scrollY > 12);
  },
  { passive: true },
);

// ------------------------------------------------------------------------
// X-Ray Inspector Toggle & Edge-Safe Callout
// ------------------------------------------------------------------------
let xrayActive = false;
let calloutTimer = null;

function toggleXRay() {
  xrayActive = !xrayActive;
  const shell = document.getElementById("arcade-shell");
  const btn = document.getElementById("xray-btn");
  const label = document.getElementById("xray-btn-label");
  shell.classList.toggle("xray-active", xrayActive);
  btn.classList.toggle("active", xrayActive);
  label.textContent = `Show CSS Behind the Scenes: ${xrayActive ? "ON" : "OFF"}`;
  if (xrayActive) {
    showCallout(
      160,
      62,
      "CSS X-Ray Active",
      "Click any blue pin on the arena to see how that 2027 CSS feature works!",
    );
  } else {
    hideCallout();
  }
}

function inspectXRayPin(btn, title, desc) {
  const vp = document.getElementById("stage-viewport").getBoundingClientRect();
  const r = btn.getBoundingClientRect();
  showCallout(
    r.left - vp.left + r.width / 2,
    r.bottom - vp.top + 8,
    title,
    desc,
    4500,
  );
}

function showCallout(x, y, title, body, duration = 2600) {
  const vp = document.getElementById("stage-viewport");
  const box = document.getElementById("anchor-callout");
  document.getElementById("callout-title").textContent = title;
  document.getElementById("callout-body").textContent = body;

  const maxW = vp.clientWidth || 960;
  const maxH = vp.clientHeight || 440;
  let left = Math.max(12, Math.min(x - 105, maxW - 247));
  let top = y;
  if (top + 78 > maxH - 12) {
    top = Math.max(12, y - 92);
  }
  box.style.left = `${left}px`;
  box.style.top = `${top}px`;
  box.classList.add("visible");

  clearTimeout(calloutTimer);
  if (duration > 0) {
    calloutTimer = setTimeout(hideCallout, duration);
  }
}

function hideCallout() {
  document.getElementById("anchor-callout").classList.remove("visible");
}

// ------------------------------------------------------------------------
// Slingshot 2D Physics & Knock-Down Engine
// ------------------------------------------------------------------------
const canvas = document.getElementById("slingshot-canvas");
const ctx = canvas.getContext("2d");

const STAGE_PRESETS = [
  {
    name: "Classic Timber Stack",
    build: (groundY, baseX) => [
      {
        type: "block",
        x: baseX,
        y: groundY - 46,
        w: 26,
        h: 46,
        hp: 45,
        material: "wood",
      },
      {
        type: "block",
        x: baseX + 76,
        y: groundY - 46,
        w: 26,
        h: 46,
        hp: 45,
        material: "wood",
      },
      {
        type: "beam",
        x: baseX - 8,
        y: groundY - 64,
        w: 118,
        h: 18,
        hp: 40,
        material: "wood",
      },
      { type: "critter", x: baseX + 51, y: groundY - 22, r: 17, hp: 20 },
      { type: "critter", x: baseX + 51, y: groundY - 84, r: 17, hp: 20 },
      {
        type: "block",
        x: baseX + 145,
        y: groundY - 46,
        w: 28,
        h: 46,
        hp: 50,
        material: "stone",
      },
      { type: "critter", x: baseX + 159, y: groundY - 64, r: 17, hp: 20 },
    ],
  },
  {
    name: "Twin Bridge Towers",
    build: (groundY, baseX) => [
      {
        type: "block",
        x: baseX - 20,
        y: groundY - 52,
        w: 24,
        h: 52,
        hp: 45,
        material: "wood",
      },
      {
        type: "block",
        x: baseX + 36,
        y: groundY - 52,
        w: 24,
        h: 52,
        hp: 45,
        material: "wood",
      },
      { type: "critter", x: baseX + 20, y: groundY - 20, r: 16, hp: 20 },
      {
        type: "block",
        x: baseX + 110,
        y: groundY - 52,
        w: 24,
        h: 52,
        hp: 45,
        material: "wood",
      },
      {
        type: "block",
        x: baseX + 166,
        y: groundY - 52,
        w: 24,
        h: 52,
        hp: 45,
        material: "wood",
      },
      { type: "critter", x: baseX + 150, y: groundY - 20, r: 16, hp: 20 },
      {
        type: "beam",
        x: baseX + 28,
        y: groundY - 70,
        w: 146,
        h: 18,
        hp: 40,
        material: "wood",
      },
      { type: "critter", x: baseX + 101, y: groundY - 88, r: 18, hp: 20 },
    ],
  },
  {
    name: "Fortress Bunker",
    build: (groundY, baseX) => [
      {
        type: "block",
        x: baseX - 15,
        y: groundY - 56,
        w: 28,
        h: 56,
        hp: 65,
        material: "stone",
      },
      {
        type: "block",
        x: baseX + 95,
        y: groundY - 56,
        w: 28,
        h: 56,
        hp: 65,
        material: "stone",
      },
      {
        type: "beam",
        x: baseX - 20,
        y: groundY - 76,
        w: 148,
        h: 20,
        hp: 60,
        material: "stone",
      },
      { type: "critter", x: baseX + 34, y: groundY - 20, r: 16, hp: 20 },
      { type: "critter", x: baseX + 74, y: groundY - 20, r: 16, hp: 20 },
      {
        type: "block",
        x: baseX + 24,
        y: groundY - 116,
        w: 22,
        h: 40,
        hp: 40,
        material: "wood",
      },
      {
        type: "block",
        x: baseX + 64,
        y: groundY - 116,
        w: 22,
        h: 40,
        hp: 40,
        material: "wood",
      },
      { type: "critter", x: baseX + 55, y: groundY - 134, r: 17, hp: 20 },
    ],
  },
];

const POWER_SCALE = 0.19;
const BIRD_R = 17;

const sim = {
  w: 960,
  h: 440,
  groundY: 344,
  anchorX: 165,
  anchorY: 266,
  maxPull: 105,
  pullX: 0,
  pullY: 0,
  isDragging: false,
  quickPower: 84,
  quickAngleDeg: 36,
  projectile: null,
  trail: [],
  entities: [],
  particles: [],
  shotsTotal: 3,
  shotsLeft: 3,
  score: 0,
  stageIndex: 0,
  stageOver: false,
  settleTimer: 0,
};

function resizeCanvas() {
  sim.w = 960;
  sim.h = 440;
  canvas.width = sim.w;
  canvas.height = sim.h;
  sim.groundY = 344;
  sim.anchorX = 165;
  sim.anchorY = 266;
  updateBirdPromptBadge();
}

function updateBirdPromptBadge() {
  const badge = document.getElementById("bird-prompt-badge");
  const dock = document.getElementById("reserve-birds-dock");
  const vp = document.getElementById("stage-viewport");
  const scaleX = vp && vp.clientWidth ? vp.clientWidth / sim.w : 1;
  const scaleY = vp && vp.clientHeight ? vp.clientHeight / sim.h : 1;

  if (dock) {
    dock.style.left = `${Math.max(12, (sim.anchorX - 102) * scaleX)}px`;
    dock.style.bottom = `${Math.max(12, (sim.h - sim.groundY + 4) * scaleY)}px`;
  }
  if (!badge) return;
  badge.style.left = `${sim.anchorX * scaleX}px`;
  badge.style.top = `${Math.max(12, (sim.anchorY - 64) * scaleY)}px`;
  const showPrompt =
    !sim.isDragging && !sim.projectile && sim.shotsLeft > 0 && !sim.stageOver;
  badge.classList.toggle("hidden", !showPrompt);
}

function setStageState(state) {
  const shell = document.getElementById("arcade-shell");
  shell.style.setProperty("--stage-state", state);
  shell.setAttribute("data-state", state);
  updateBirdPromptBadge();
}

function updateHud() {
  document.getElementById("hud-score").textContent = sim.score;
  const critters = sim.entities.filter((e) => e.type === "critter" && !e.dead);
  const totalCritters = sim.entities.filter((e) => e.type === "critter").length;
  document.getElementById("hud-targets").textContent =
    `${critters.length} / ${totalCritters}`;

  const orbs = document.querySelectorAll("#ammo-queue .ammo-orb");
  orbs.forEach((orb, idx) => {
    orb.classList.toggle("spent", idx >= sim.shotsLeft);
  });

  const reserveCount = Math.max(0, sim.shotsLeft - (sim.projectile ? 0 : 1));
  const reserves = document.querySelectorAll(
    "#reserve-birds-dock .reserve-bird",
  );
  reserves.forEach((bird, idx) => {
    bird.classList.toggle("spent", idx >= reserveCount);
  });
  updateBirdPromptBadge();
}

function updatePowerMeter(powerPct, angleDeg) {
  document.getElementById("power-fill").style.width =
    `${Math.round(powerPct)}%`;
  document.getElementById("aim-readout").textContent =
    `${Math.round(powerPct)}% • ${Math.round(angleDeg)}°`;
}

function loadStage(idx) {
  sim.stageIndex = idx;
  document.getElementById("stage-select").value = String(idx);
  const baseX = 610;
  const raw = STAGE_PRESETS[idx].build(sim.groundY, baseX);
  sim.entities = raw.map((item) => ({
    ...item,
    vx: 0,
    vy: 0,
    dead: false,
    flash: 0,
  }));
  sim.shotsLeft = sim.shotsTotal;
  sim.projectile = null;
  sim.trail = [];
  sim.particles = [];
  sim.stageOver = false;
  sim.settleTimer = 0;
  sim.pullX = 0;
  sim.pullY = 0;
  document.getElementById("stage-banner").classList.remove("show");
  setStageState("ready");
  updateHud();
  updatePowerMeter(sim.quickPower, sim.quickAngleDeg);
  showCallout(
    sim.anchorX + 35,
    sim.anchorY - 82,
    STAGE_PRESETS[idx].name,
    "Pull the red bird back and release, or click 🔥 FIRE SHOT!",
    2500,
  );
}

function loadRandomStage() {
  const baseX = 590;
  const cols = 2 + Math.floor(Math.random() * 2);
  const items = [];
  for (let c = 0; c < cols; c++) {
    const cx = baseX + c * 92;
    const h = 46 + Math.floor(Math.random() * 18);
    items.push({
      type: "block",
      x: cx,
      y: sim.groundY - h,
      w: 26,
      h,
      hp: 45,
      material: Math.random() > 0.4 ? "wood" : "stone",
      vx: 0,
      vy: 0,
      dead: false,
      flash: 0,
    });
    items.push({
      type: "critter",
      x: cx + 46,
      y: sim.groundY - 18,
      r: 17,
      hp: 20,
      vx: 0,
      vy: 0,
      dead: false,
      flash: 0,
    });
    if (Math.random() > 0.3) {
      items.push({
        type: "beam",
        x: cx - 6,
        y: sim.groundY - h - 18,
        w: 98,
        h: 18,
        hp: 38,
        material: "wood",
        vx: 0,
        vy: 0,
        dead: false,
        flash: 0,
      });
      items.push({
        type: "critter",
        x: cx + 43,
        y: sim.groundY - h - 36,
        r: 16,
        hp: 20,
        vx: 0,
        vy: 0,
        dead: false,
        flash: 0,
      });
    }
  }
  sim.entities = items;
  sim.shotsLeft = sim.shotsTotal;
  sim.projectile = null;
  sim.trail = [];
  sim.particles = [];
  sim.stageOver = false;
  sim.settleTimer = 0;
  sim.pullX = 0;
  sim.pullY = 0;
  document.getElementById("stage-banner").classList.remove("show");
  setStageState("ready");
  updateHud();
  showToast("Generated random tower layout!");
}

function resetCurrentStage() {
  loadStage(sim.stageIndex);
}

function nextStage() {
  const next = (sim.stageIndex + 1) % STAGE_PRESETS.length;
  loadStage(next);
}

function maxPullDown() {
  return sim.groundY - BIRD_R - 4 - sim.anchorY;
}

function setPresetAim(powerPct, angleDeg) {
  if (sim.projectile || sim.shotsLeft <= 0 || sim.stageOver) return;
  sim.quickPower = powerPct;
  sim.quickAngleDeg = angleDeg;
  const rad = (angleDeg * Math.PI) / 180;
  let dist = (powerPct / 100) * sim.maxPull;
  const sinA = Math.sin(rad);
  if (sinA > 0.01) dist = Math.min(dist, maxPullDown() / sinA);
  sim.pullX = -Math.cos(rad) * dist;
  sim.pullY = sinA * dist;
  updatePowerMeter((dist / sim.maxPull) * 100, angleDeg);
  setStageState("aiming");
}

function quickLaunch() {
  if (sim.projectile || sim.shotsLeft <= 0 || sim.stageOver) return;
  if (Math.hypot(sim.pullX, sim.pullY) < 12) {
    setPresetAim(sim.quickPower, sim.quickAngleDeg);
  }
  releaseShot();
}

function getPointerPos(e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = rect.width ? sim.w / rect.width : 1;
  const scaleY = rect.height ? sim.h / rect.height : 1;
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  return {
    x: (clientX - rect.left) * scaleX,
    y: (clientY - rect.top) * scaleY,
  };
}

canvas.addEventListener("pointerdown", (e) => {
  if (sim.projectile || sim.shotsLeft <= 0 || sim.stageOver) return;
  const pos = getPointerPos(e);
  if (pos.x <= sim.anchorX + 160) {
    sim.isDragging = true;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {}
    setStageState("aiming");
    if (Math.hypot(pos.x - sim.anchorX, pos.y - sim.anchorY) < 26) {
      setPresetAim(68, 34);
    } else {
      updateDrag(pos);
    }
  } else {
    const targetDy = pos.y - sim.anchorY;
    const aimAngle = Math.max(16, Math.min(58, 34 - targetDy * 0.14));
    const aimPower = Math.max(
      66,
      Math.min(98, 68 + ((pos.x - sim.anchorX) / sim.w) * 38),
    );
    setPresetAim(aimPower, aimAngle);
    releaseShot();
  }
});

canvas.addEventListener("pointermove", (e) => {
  if (!sim.isDragging) return;
  updateDrag(getPointerPos(e));
});

function finishDrag() {
  if (!sim.isDragging) return;
  sim.isDragging = false;
  if (Math.hypot(sim.pullX, sim.pullY) > 12) {
    releaseShot();
  } else {
    sim.pullX = 0;
    sim.pullY = 0;
    setStageState("ready");
  }
}

canvas.addEventListener("pointerup", finishDrag);
canvas.addEventListener("pointercancel", finishDrag);

window.addEventListener("keydown", (e) => {
  const tag = document.activeElement?.tagName;
  if (["INPUT", "SELECT", "TEXTAREA", "BUTTON", "A"].includes(tag)) return;
  const vpRect = document
    .getElementById("stage-viewport")
    .getBoundingClientRect();
  const visible = vpRect.bottom > 0 && vpRect.top < window.innerHeight;
  if (!visible) return;
  if (e.code === "Space") {
    e.preventDefault();
    quickLaunch();
  } else if (e.code === "ArrowUp") {
    e.preventDefault();
    setPresetAim(sim.quickPower, Math.min(72, sim.quickAngleDeg + 5));
  } else if (e.code === "ArrowDown") {
    e.preventDefault();
    setPresetAim(sim.quickPower, Math.max(10, sim.quickAngleDeg - 5));
  } else if (e.code === "ArrowLeft") {
    e.preventDefault();
    setPresetAim(Math.min(100, sim.quickPower + 6), sim.quickAngleDeg);
  } else if (e.code === "ArrowRight") {
    e.preventDefault();
    setPresetAim(Math.max(25, sim.quickPower - 6), sim.quickAngleDeg);
  }
});

function updateDrag(pos) {
  let dx = pos.x - sim.anchorX;
  let dy = pos.y - sim.anchorY;
  if (dx > 18) dx = 18;
  const dist = Math.hypot(dx, dy);
  if (dist > sim.maxPull) {
    dx = (dx / dist) * sim.maxPull;
    dy = (dy / dist) * sim.maxPull;
  }
  dy = Math.min(dy, maxPullDown());
  sim.pullX = dx;
  sim.pullY = dy;

  const powerPct = (Math.hypot(dx, dy) / sim.maxPull) * 100;
  const angleDeg = Math.max(
    0,
    Math.min(85, (Math.atan2(dy, -dx) * 180) / Math.PI),
  );
  sim.quickPower = Math.max(25, powerPct);
  sim.quickAngleDeg = angleDeg;
  updatePowerMeter(powerPct, angleDeg);
}

function releaseShot() {
  sim.projectile = {
    x: sim.anchorX + sim.pullX,
    y: sim.anchorY + sim.pullY,
    vx: -sim.pullX * POWER_SCALE,
    vy: -sim.pullY * POWER_SCALE,
    r: BIRD_R,
    age: 0,
  };
  sim.trail = [];
  sim.pullX = 0;
  sim.pullY = 0;
  sim.shotsLeft--;
  setStageState("flight");
  updateHud();
}

function spawnBurst(x, y, color, count = 14) {
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const spd = 1.8 + Math.random() * 4.5;
    sim.particles.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 1.5,
      r: 3 + Math.random() * 3.5,
      color,
      life: 1,
    });
  }
}

function stepPhysics() {
  const gravity = 0.36;

  if (sim.projectile) {
    const p = sim.projectile;
    p.age++;
    p.vy += gravity;
    p.vx *= 0.996;
    p.x += p.vx;
    p.y += p.vy;

    if (p.age % 2 === 0) {
      sim.trail.push({ x: p.x, y: p.y });
      if (sim.trail.length > 34) sim.trail.shift();
    }

    if (p.y + p.r >= sim.groundY) {
      p.y = sim.groundY - p.r;
      p.vy *= -0.48;
      p.vx *= 0.78;
      if (Math.abs(p.vy) < 1.2) p.vy = 0;
    }

    sim.entities.forEach((ent) => {
      if (ent.dead) return;
      if (ent.type === "critter") {
        const dist = Math.hypot(p.x - ent.x, p.y - ent.y);
        if (dist < p.r + ent.r) {
          ent.dead = true;
          sim.score += 250;
          spawnBurst(ent.x, ent.y, "#10b981", 18);
          showCallout(ent.x, ent.y - 36, "+250 POP!", "Direct hit!", 1100);
          p.vx *= 0.72;
          p.vy *= 0.72;
          updateHud();
        }
      } else {
        const closestX = Math.max(ent.x, Math.min(p.x, ent.x + ent.w));
        const closestY = Math.max(ent.y, Math.min(p.y, ent.y + ent.h));
        const dx = p.x - closestX;
        const dy = p.y - closestY;
        const dist = Math.hypot(dx, dy);
        if (dist < p.r) {
          const impact = Math.hypot(p.vx, p.vy) * 3.4;
          ent.hp -= impact;
          ent.vx += p.vx * 0.45;
          ent.vy += p.vy * 0.25 - 1.5;
          ent.flash = 6;
          p.vx *= -0.45;
          p.vy *= 0.65;
          sim.score += 40;

          if (ent.hp <= 0) {
            ent.dead = true;
            sim.score += 120;
            spawnBurst(
              ent.x + ent.w / 2,
              ent.y + ent.h / 2,
              ent.material === "stone" ? "#94a3b8" : "#f59e0b",
              14,
            );
          }
          updateHud();
        }
      }
    });

    const speed = Math.hypot(p.vx, p.vy);
    if (
      p.x > sim.w + 40 ||
      p.x < -40 ||
      (p.y + p.r >= sim.groundY - 1 && speed < 0.7 && p.age > 35)
    ) {
      sim.projectile = null;
      if (!sim.stageOver) setStageState("ready");
    }
  }

  sim.entities.forEach((ent) => {
    if (ent.dead) return;
    if (ent.flash > 0) ent.flash--;

    if (ent.type === "critter") {
      ent.vy += gravity * 0.85;
      ent.x += ent.vx;
      ent.y += ent.vy;
      ent.vx *= 0.92;

      if (ent.y + ent.r >= sim.groundY) {
        if (ent.vy > 6.5) {
          ent.dead = true;
          sim.score += 250;
          spawnBurst(ent.x, ent.y, "#10b981", 16);
          updateHud();
        }
        ent.y = sim.groundY - ent.r;
        ent.vy = 0;
      }

      sim.entities.forEach((b) => {
        if (b.dead || b.type === "critter") return;
        if (
          ent.x >= b.x - 4 &&
          ent.x <= b.x + b.w + 4 &&
          ent.y + ent.r >= b.y &&
          ent.y < b.y
        ) {
          ent.y = b.y - ent.r;
          ent.vy = 0;
        }
      });
    } else {
      ent.vy += gravity * 0.85;
      ent.x += ent.vx;
      ent.y += ent.vy;
      ent.vx *= 0.88;

      if (ent.y + ent.h >= sim.groundY) {
        ent.y = sim.groundY - ent.h;
        ent.vy = 0;
      }

      sim.entities.forEach((other) => {
        if (other === ent || other.dead || other.type === "critter") return;
        const overlapX =
          ent.x < other.x + other.w - 4 && ent.x + ent.w > other.x + 4;
        if (
          overlapX &&
          ent.y + ent.h >= other.y &&
          ent.y < other.y &&
          ent.vy >= 0
        ) {
          ent.y = other.y - ent.h;
          ent.vy = 0;
        }
      });
    }
  });

  sim.particles.forEach((pt) => {
    pt.vy += 0.16;
    pt.x += pt.vx;
    pt.y += pt.vy;
    pt.life -= 0.028;
  });
  sim.particles = sim.particles.filter((pt) => pt.life > 0);

  const remainingCritters = sim.entities.filter(
    (e) => e.type === "critter" && !e.dead,
  ).length;
  if (!sim.stageOver) {
    if (remainingCritters === 0) {
      sim.stageOver = true;
      const bonus = sim.shotsLeft * 300;
      sim.score += bonus;
      updateHud();
      setStageState("cleared");
      const stars =
        sim.shotsLeft >= 2 ? "⭐⭐⭐" : sim.shotsLeft === 1 ? "⭐⭐" : "⭐";
      document.getElementById("banner-heading").textContent =
        `${stars} Stage Cleared! (+${bonus} unused shot bonus)`;
      document.getElementById("banner-sub").textContent =
        `Total Score: ${sim.score}. Try the next tower layout or inspect the CSS breakdown below!`;
      document.getElementById("stage-banner").classList.add("show");
    } else if (sim.shotsLeft === 0 && !sim.projectile) {
      sim.settleTimer++;
      if (sim.settleTimer > 75) {
        sim.stageOver = true;
        document.getElementById("banner-heading").textContent =
          `Out of Shots: ${remainingCritters} Target(s) Left`;
        document.getElementById("banner-sub").textContent =
          "Hit Replay Stage to adjust your launch angle and topple the remaining blocks!";
        document.getElementById("stage-banner").classList.add("show");
      }
    }
  }
}

function drawScene() {
  ctx.clearRect(0, 0, sim.w, sim.h);

  // Ground strip
  ctx.fillStyle = "#15803d";
  ctx.fillRect(0, sim.groundY, sim.w, 8);

  // Trajectory preview dots while aiming
  if (
    (sim.isDragging || Math.hypot(sim.pullX, sim.pullY) > 10) &&
    !sim.projectile
  ) {
    let tx = sim.anchorX + sim.pullX;
    let ty = sim.anchorY + sim.pullY;
    let tvx = -sim.pullX * POWER_SCALE;
    let tvy = -sim.pullY * POWER_SCALE;

    for (let step = 1; step <= 18; step++) {
      tvy += 0.36;
      tvx *= 0.996;
      tx += tvx;
      ty += tvy;
      if (ty > sim.groundY) break;
      ctx.beginPath();
      ctx.arc(tx, ty, Math.max(2, 4.8 - step * 0.16), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(251, 191, 36, ${0.85 - step * 0.04})`;
      ctx.fill();
    }
  }

  // Slingshot Back Fork
  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(sim.anchorX, sim.groundY);
  ctx.lineTo(sim.anchorX, sim.anchorY + 26);
  ctx.lineTo(sim.anchorX - 16, sim.anchorY - 10);
  ctx.stroke();

  const orbX = sim.projectile ? sim.projectile.x : sim.anchorX + sim.pullX;
  const orbY = sim.projectile ? sim.projectile.y : sim.anchorY + sim.pullY;

  // Elastic Slingshot Rubber Bands
  if (!sim.projectile && sim.shotsLeft > 0) {
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(sim.anchorX - 16, sim.anchorY - 8);
    ctx.lineTo(orbX, orbY);
    ctx.lineTo(sim.anchorX + 16, sim.anchorY - 6);
    ctx.stroke();
  }

  // Flight trail
  sim.trail.forEach((pt, idx) => {
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(56, 189, 248, ${(idx / sim.trail.length) * 0.65})`;
    ctx.fill();
  });

  // Active Arcade Bird Projectile
  if (sim.projectile || sim.shotsLeft > 0) {
    const r = BIRD_R;
    ctx.save();
    ctx.translate(orbX, orbY);

    ctx.beginPath();
    ctx.arc(0, 0, r + 5, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(251, 191, 36, 0.24)";
    ctx.fill();

    ctx.fillStyle = "#be123c";
    ctx.beginPath();
    ctx.moveTo(-r + 2, -3);
    ctx.lineTo(-r - 9, -8);
    ctx.lineTo(-r - 6, 0);
    ctx.lineTo(-r - 9, 7);
    ctx.lineTo(-r + 2, 4);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-2, -r + 2);
    ctx.lineTo(-7, -r - 8);
    ctx.lineTo(3, -r - 4);
    ctx.closePath();
    ctx.fill();

    const grad = ctx.createRadialGradient(-4, -5, 2, 0, 0, r);
    grad.addColorStop(0, "#fda4af");
    grad.addColorStop(0.45, "#f43f5e");
    grad.addColorStop(1, "#9f1239");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(5, -4, 4.2, 0, Math.PI * 2);
    ctx.arc(11, -4, 3.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(6.2, -4, 2, 0, Math.PI * 2);
    ctx.arc(12, -4, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#4c0519";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(2, -9);
    ctx.lineTo(8, -7);
    ctx.moveTo(14, -9);
    ctx.lineTo(9, -7);
    ctx.stroke();

    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.moveTo(13, 0);
    ctx.lineTo(23, 3);
    ctx.lineTo(13, 7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();
  }

  // Slingshot Front Fork
  ctx.strokeStyle = "#b45309";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(sim.anchorX, sim.anchorY + 26);
  ctx.lineTo(sim.anchorX + 16, sim.anchorY - 8);
  ctx.stroke();

  // Crates, Beams & Target Critters
  sim.entities.forEach((ent) => {
    if (ent.dead) return;
    if (ent.type === "critter") {
      ctx.fillStyle = "#10b981";
      ctx.beginPath();
      ctx.arc(ent.x, ent.y, ent.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#d1fae5";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(ent.x - 5, ent.y - 3, 3.5, 0, Math.PI * 2);
      ctx.arc(ent.x + 5, ent.y - 3, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#064e3b";
      ctx.beginPath();
      ctx.arc(ent.x - 5, ent.y - 3, 1.6, 0, Math.PI * 2);
      ctx.arc(ent.x + 5, ent.y - 3, 1.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle =
        ent.flash > 0
          ? "#ffffff"
          : ent.material === "stone"
            ? "#64748b"
            : "#d97706";
      ctx.beginPath();
      ctx.roundRect(ent.x, ent.y, ent.w, ent.h, 6);
      ctx.fill();
      ctx.strokeStyle = ent.material === "stone" ? "#cbd5e1" : "#fcd34d";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  });

  // Burst Particles
  sim.particles.forEach((pt) => {
    ctx.globalAlpha = Math.max(0, pt.life);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  });
}

function gameLoop() {
  stepPhysics();
  drawScene();
  requestAnimationFrame(gameLoop);
}

// ------------------------------------------------------------------------
// Proof of Work Checklist (localStorage Persistence)
// ------------------------------------------------------------------------
const powFeatures = [
  { id: "f1", name: "CSS Inline if()", desc: "Reactive stage border colors" },
  { id: "f2", name: "progress() & round()", desc: "Power & angle ratio math" },
  {
    id: "f3",
    name: "sibling-index() / count()",
    desc: "Staggered shot queue & reserve birds",
  },
  {
    id: "f4",
    name: "corner-shape: squircle",
    desc: "Smooth curves on cards & buttons",
  },
  {
    id: "f5",
    name: "CSS Gap Decorations",
    desc: "rule, rule-break & rule-visibility",
  },
  {
    id: "f6",
    name: "Native CSS random()",
    desc: "Drifting sky cloud variation",
  },
  { id: "f7", name: "CSS shape()", desc: "Curved horizon wave ribbon" },
  {
    id: "f8",
    name: "contrast-color() & alpha()",
    desc: "Adaptive score & target badges",
  },
  {
    id: "f9",
    name: "Anchor Positioning",
    desc: "Edge-flipping hit & X-Ray callouts",
  },
  {
    id: "f10",
    name: "appearance: base-select",
    desc: "Styled native stage picker",
  },
  {
    id: "f11",
    name: "text-decoration-inset",
    desc: "Inset link underline animations",
  },
  {
    id: "f12",
    name: "margin-trim: block",
    desc: "Clean card block margin trimming",
  },
  { id: "f13", name: "reading-flow", desc: "Visual keyboard focus order" },
  {
    id: "f14",
    name: "interpolate-size & stuck",
    desc: "Smooth details & sticky header",
  },
];

function getPowState() {
  try {
    return JSON.parse(localStorage.getItem("slingshot-2027-pow") || "{}");
  } catch {
    return {};
  }
}

function renderPowChecklist() {
  const state = getPowState();
  const grid = document.getElementById("pow-grid");
  grid.innerHTML = powFeatures
    .map((item) => {
      const checked = !!state[item.id];
      return `
          <label class="pow-item ${checked ? "checked" : ""}">
            <input type="checkbox" ${checked ? "checked" : ""} onchange="togglePow('${item.id}')" style="margin-top: 0.25rem; accent-color: #10b981;" />
            <div>
              <div class="mono" style="font-size: 0.8rem; font-weight: 700;">${item.name}</div>
              <div style="font-size: 0.72rem; color: #c7d2fe;">${item.desc}</div>
            </div>
          </label>
        `;
    })
    .join("");
  const count = Object.values(state).filter(Boolean).length;
  document.getElementById("pow-counter").textContent =
    `${count} / ${powFeatures.length}`;
}

function togglePow(id) {
  const state = getPowState();
  state[id] = !state[id];
  localStorage.setItem("slingshot-2027-pow", JSON.stringify(state));
  renderPowChecklist();
}

function resetChecklist() {
  localStorage.removeItem("slingshot-2027-pow");
  renderPowChecklist();
  showToast("Checklist reset");
}

// Scroll Spy for Article TOC
function initScrollSpy() {
  const targets = document.querySelectorAll(
    'article[id], section[id="pow-checkpoint"]',
  );
  const links = document.querySelectorAll(".toc-link");
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          links.forEach((l) =>
            l.classList.toggle("active", l.getAttribute("data-toc") === id),
          );
        }
      });
    },
    { rootMargin: "-20% 0px -65% 0px" },
  );
  targets.forEach((t) => obs.observe(t));
}

// Boot
window.addEventListener("DOMContentLoaded", () => {
  resizeCanvas();
  loadStage(0);
  renderPowChecklist();
  initScrollSpy();
  requestAnimationFrame(gameLoop);
  window.addEventListener("resize", () => {
    updateBirdPromptBadge();
  });
});
