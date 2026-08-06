/*!
 * Screen Destroyer — embeddable pixel-eater entertainment widget
 * Drop on any site: <script src="screen-destroyer.js"></script>
 * Then: ScreenDestroyer.launch()  or  ScreenDestroyer.mountButton()
 */
(function (global) {
  "use strict";

  const VERSION = "1.7.6";
  const Z = 2147483000;

  // ─── Background scenarios (10 scenic stages) ─────────────────────
  const BACKGROUNDS = [
    { id: "city", name: "Night City", icon: "🌃" },
    { id: "space", name: "Deep Space", icon: "🌌" },
    { id: "desert", name: "Desert Dunes", icon: "🏜️" },
    { id: "jungle", name: "Jungle", icon: "🌴" },
    { id: "ocean", name: "Ocean Bay", icon: "🌊" },
    { id: "volcano", name: "Volcano", icon: "🌋" },
    { id: "arctic", name: "Arctic", icon: "❄️" },
    { id: "neon", name: "Neon Grid", icon: "💜" },
    { id: "meadow", name: "Meadow", icon: "🌸" },
    { id: "mars", name: "Mars Base", icon: "🔴" },
  ];

  // ─── Tools (full arsenal) ─────────────────────────────────────────
  const TOOLS = [
    { id: "eraser",    name: "Eraser",      icon: "🧽",  hotkey: "1", hint: "Paint black freehand" },
    { id: "ants",      name: "Ants",        icon: "🐜",  hotkey: "2", hint: "Deploy 1 ant (bites + blood)" },
    { id: "bomb",      name: "Bomb",        icon: "💣",  hotkey: "3", hint: "Place a delayed explosion" },
    { id: "stamp",     name: "Stamp",       icon: "⭐",  hotkey: "4", hint: "Stamp space shapes" },
    { id: "machinegun",name: "Machine Gun", icon: "🔫",  hotkey: "5", hint: "Spray holes — tiny damage per bullet" },
    { id: "laser",     name: "Laser",       icon: "🔴",  hotkey: "6", hint: "Drag a burning beam" },
    { id: "flame",     name: "Flamethrower",icon: "🔥",  hotkey: "7", hint: "Chaotic flame gun — aim with mouse" },
    { id: "ice",       name: "Ice Thrower", icon: "❄️",  hotkey: "a", hint: "Frost spray — freezes ~10s" },
    { id: "meteor",    name: "Meteor",      icon: "☄️",  hotkey: "8", hint: "Lateral star meteor — bounce, push & burn" },
    { id: "blackhole", name: "Black Hole",  icon: "🕳️",  hotkey: "9", hint: "Spiral that swallows pixels" },
    { id: "nuke",      name: "Nuke",        icon: "☢️",  hotkey: "0", hint: "Big delayed blast" },
    { id: "plasma",    name: "Plasma",      icon: "🟣",  hotkey: "q", hint: "Expanding energy blob" },
    { id: "chainsaw",  name: "Chainsaw",    icon: "🪚",  hotkey: "w", hint: "Drag a wide cut (buzz)" },
    { id: "hammer",    name: "Hammer",      icon: "🔨",  hotkey: "e", hint: "Crack glass like a window" },
    { id: "comet",     name: "Comet",       icon: "💫",  hotkey: "r", hint: "Whoosh + impact trail" },
    { id: "swarm",     name: "Alien Swarm", icon: "👾",  hotkey: "t", hint: "Grey alien — shoots laser" },
    { id: "satellite", name: "Orbital Beam",icon: "🛰️",  hotkey: "y", hint: "Satellite laser from above" },
    { id: "worm",      name: "Pixel Worm",  icon: "🐛",  hotkey: "u", hint: "Deploy 1 worm — grows as it eats" },
    { id: "shockwave", name: "Shockwave",   icon: "💥",  hotkey: "i", hint: "Expanding ring blast" },
    { id: "optimus",   name: "T-800",       icon: "🤖",  hotkey: "o", hint: "Armed Terminator — damage reveals metal" },
    { id: "warrior",   name: "Swordman",    icon: "⚔️",  hotkey: "p", hint: "Human warrior — sword melee (on foot)" },
    { id: "humvee",    name: "Humvee",      icon: "🪖",  hotkey: "h", hint: "US military — convoy, only vs T-800/aliens" },
    { id: "ufo",       name: "Alien Disc",  icon: "🛸",  hotkey: "d", hint: "Triangular tractor beam — 3s abduct" },
    { id: "dragon",    name: "Dragon",      icon: "🐉",  hotkey: "g", hint: "Fire dragon — attacks all · fireproof" },
    { id: "anteater",  name: "Anteater",    icon: "🦡",  hotkey: "s", hint: "Oso hormiguero — eats ants & worms" },
    { id: "jesus",     name: "Jesus",       icon: "✝️",  hotkey: "j", hint: "One revive every 3s · converts demons" },
    { id: "demon",     name: "Demon",       icon: "😈",  hotkey: "m", hint: "Tank hellfire — fire immune · high HP · blind to Jesus" },
    { id: "ironman",   name: "Iron Man",    icon: "🦾",  hotkey: "k", hint: "Follows mouse · repulsors · ally of Humvees" },
  ];

  // Sample files in /Sound (relative to page or options.soundBase)
  const SFX_FILES = {
    antbite: "antbite.wav",
    bomb: "bombexplosion.wav",
    laser: "lasergun.wav",
    machinegun: "machinegun.wav",
    nuclear: "nuclear.flac",
  };

  const STAMPS = [
    { name: "Star", draw: drawStampStar },
    { name: "Planet", draw: drawStampPlanet },
    { name: "Skull", draw: drawStampSkull },
    { name: "UFO", draw: drawStampUfo },
    { name: "Rocket", draw: drawStampRocket },
    { name: "Asteroid", draw: drawStampAsteroid },
    { name: "Moon", draw: drawStampMoon },
    { name: "Crosshair", draw: drawStampCrosshair },
  ];

  // ─── State ────────────────────────────────────────────────────────
  let root = null;
  let canvas = null;
  let ctx = null;
  let fxCanvas = null;
  let fxCtx = null;
  let bgCanvas = null;
  let bgCtx = null;
  let ui = null;
  let running = false;
  let tool = "eraser";
  let stampIdx = 0;
  let brush = 28;
  let bgIndex = 0;
  let bgPanelOpen = false;
  let pointerDown = false;
  let lastX = 0;
  let lastY = 0;
  let mouseX = 0;
  let mouseY = 0;
  let aimAng = -Math.PI / 2; // flamethrower / weapon aim
  let animId = 0;
  let agents = [];
  let effects = [];
  let fires = [];
  let deaths = [];
  let graves = []; // fallen agents Jesus can revive
  let coverage = null;
  let coverW = 0;
  let coverH = 0;
  let coverCell = 8;
  let coveredCount = 0;
  let options = {};
  let audioCtx = null;
  let victoryShown = false;
  let lastFlameSpawn = 0;
  let lastIceSpawn = 0;
  let lastGunShot = 0;
  let chainsawNodes = null;
  let glassPanes = []; // persistent window damage overlays
  let flameJets = []; // directional flamethrower stream particles
  let iceJets = []; // ice thrower stream particles
  let projectiles = []; // alien lasers + T-800 rounds
  let sfxCache = {}; // HTMLAudio prototypes
  let sfxBuffers = {}; // decoded AudioBuffers (Web Audio)
  let sfxLastPlay = {};
  let sfxLoading = {};
  let flameNodes = null;
  let iceNodes = null;
  let audioUnlocked = false;
  let clockTimer = null; // top-right digital clock
  let soundMuted = false; // user mute (UI / M key); persists in localStorage

  try {
    soundMuted = localStorage.getItem("sd-muted") === "1";
  } catch (_) {}

  // ─── Public API ───────────────────────────────────────────────────
  const API = {
    version: VERSION,
    tools: TOOLS.map((t) => ({ id: t.id, name: t.name, icon: t.icon, hotkey: t.hotkey })),
    backgrounds: BACKGROUNDS.map((b) => ({ id: b.id, name: b.name, icon: b.icon })),
    /** true when audio is allowed to play */
    isMuted() {
      return !!soundMuted || options.sound === false;
    },
    setMuted(m) {
      setSoundMuted(!!m);
      return API;
    },
    toggleMute() {
      setSoundMuted(!soundMuted);
      return API.isMuted();
    },
    launch(opts) {
      options = Object.assign(
        {
          sound: true,
          soundBase: null, // e.g. "Sound/" or full CDN path
          muted: null, // force mute on launch (null = keep localStorage preference)
          startTool: "ants",
          showHints: true,
          onVictory: null,
          onExit: null,
          zIndex: Z,
          background: null, // id or index 0-9
        },
        opts || {}
      );
      if (options.muted === true) soundMuted = true;
      if (options.muted === false) soundMuted = false;
      if (running) return API;
      // resolve starting background
      if (options.background != null) {
        if (typeof options.background === "number") {
          bgIndex = Math.max(0, Math.min(BACKGROUNDS.length - 1, options.background | 0));
        } else {
          const i = BACKGROUNDS.findIndex((b) => b.id === options.background);
          if (i >= 0) bgIndex = i;
        }
      } else {
        bgIndex = Math.floor(Math.random() * BACKGROUNDS.length);
      }
      boot();
      return API;
    },
    setBackground(idOrIndex) {
      if (typeof idOrIndex === "number") {
        bgIndex = Math.max(0, Math.min(BACKGROUNDS.length - 1, idOrIndex | 0));
      } else {
        const i = BACKGROUNDS.findIndex((b) => b.id === idOrIndex);
        if (i >= 0) bgIndex = i;
      }
      paintBackground();
      refreshBgPicker();
      return API;
    },
    exit() {
      shutdown();
      return API;
    },
    isActive() {
      return running;
    },
    setTool(id) {
      if (TOOLS.some((t) => t.id === id)) {
        if (tool === "chainsaw" && id !== "chainsaw") stopChainsawHum();
        if (tool === "flame" && id !== "flame") stopFlameHum();
        if (tool === "ice" && id !== "ice") stopIceHum();
        tool = id;
        refreshToolbar();
      }
      return API;
    },
    getProgress() {
      return coverageProgress();
    },
    mountButton(opts) {
      const cfg = Object.assign(
        {
          label: "💥 Destroy Screen",
          position: "bottom-right",
          className: "",
        },
        opts || {}
      );
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sd-launcher-btn " + (cfg.className || "");
      btn.textContent = cfg.label;
      btn.setAttribute("aria-label", "Launch Screen Destroyer");
      Object.assign(btn.style, launcherStyles(cfg.position));
      btn.addEventListener("click", () => API.launch(cfg.launchOptions || {}));
      document.body.appendChild(btn);
      return btn;
    },
  };

  // ─── Boot / Shutdown ──────────────────────────────────────────────
  function boot() {
    running = true;
    victoryShown = false;
    agents = [];
    effects = [];
    fires = [];
    deaths = [];
    graves = [];
    glassPanes = [];
    flameJets = [];
    iceJets = [];
    projectiles = [];
    tool = options.startTool || "ants";
    pointerDown = false;
    stopChainsawHum();
    stopFlameHum();
    stopIceHum();
    preloadSfx();

    injectStyles();

    root = document.createElement("div");
    root.id = "screen-destroyer-root";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", "Screen Destroyer");
    root.style.cssText =
      "position:fixed;inset:0;z-index:" +
      (options.zIndex || Z) +
      ";pointer-events:auto;font-family:system-ui,Segoe UI,sans-serif;";

    bgCanvas = document.createElement("canvas");
    bgCanvas.className = "sd-bg";
    bgCanvas.setAttribute("aria-hidden", "true");
    bgCtx = bgCanvas.getContext("2d");

    canvas = document.createElement("canvas");
    canvas.className = "sd-canvas";
    ctx = canvas.getContext("2d", { willReadFrequently: false });

    fxCanvas = document.createElement("canvas");
    fxCanvas.className = "sd-fx";
    fxCtx = fxCanvas.getContext("2d");

    ui = buildUI();
    root.appendChild(bgCanvas);
    root.appendChild(canvas);
    root.appendChild(fxCanvas);
    root.appendChild(ui);
    if (ui && ui._sideRail) root.appendChild(ui._sideRail);
    root.appendChild(buildClock());
    document.body.appendChild(root);

    resize();
    paintBackground();
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey, true);

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointerleave", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("contextmenu", (e) => e.preventDefault());
    canvas.style.touchAction = "none";

    refreshToolbar();
    refreshBgPicker();
    updateProgressUI();
    startClock();
    loop(performance.now());
    beep(220, 0.05, "square", 0.03);
    beep(330, 0.08, "square", 0.04);
  }

  function shutdown() {
    if (!running) return;
    running = false;
    cancelAnimationFrame(animId);
    stopClock();
    window.removeEventListener("resize", onResize);
    window.removeEventListener("keydown", onKey, true);
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = canvas = ctx = fxCanvas = fxCtx = bgCanvas = bgCtx = ui = null;
    agents = [];
    effects = [];
    fires = [];
    deaths = [];
    graves = [];
    glassPanes = [];
    flameJets = [];
    iceJets = [];
    projectiles = [];
    stopChainsawHum();
    stopFlameHum();
    stopIceHum();
    coverage = null;
    if (typeof options.onExit === "function") {
      try {
        options.onExit();
      } catch (_) {}
    }
  }

  function onResize() {
    // Keep destruction layer; re-init only coverage map size
    const prev = canvas ? canvas.toDataURL() : null;
    const img = new Image();
    resize();
    if (prev) {
      img.onload = () => {
        if (ctx) ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        rebuildCoverageFromCanvas();
      };
      img.src = prev;
    }
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (const c of [canvas, fxCanvas, bgCanvas]) {
      if (!c) continue;
      c.width = Math.floor(w * dpr);
      c.height = Math.floor(h * dpr);
      c.style.width = w + "px";
      c.style.height = h + "px";
      c.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    initCoverage(w, h);
    paintBackground();
  }

  // ─── Scenic background painters ───────────────────────────────────
  function paintBackground() {
    if (!bgCtx || !bgCanvas) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    bgCtx.clearRect(0, 0, w, h);
    const id = (BACKGROUNDS[bgIndex] || BACKGROUNDS[0]).id;
    const drawers = {
      city: drawBgCity,
      space: drawBgSpace,
      desert: drawBgDesert,
      jungle: drawBgJungle,
      ocean: drawBgOcean,
      volcano: drawBgVolcano,
      arctic: drawBgArctic,
      neon: drawBgNeon,
      meadow: drawBgMeadow,
      mars: drawBgMars,
    };
    (drawers[id] || drawBgCity)(bgCtx, w, h);
  }

  function drawBgCity(c, w, h) {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#0a0e28");
    sky.addColorStop(0.45, "#1a1840");
    sky.addColorStop(1, "#2a1830");
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    // moon
    c.fillStyle = "rgba(255,255,220,0.9)";
    c.beginPath();
    c.arc(w * 0.82, h * 0.14, Math.min(w, h) * 0.06, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "rgba(20,20,40,0.5)";
    c.beginPath();
    c.arc(w * 0.84, h * 0.13, Math.min(w, h) * 0.05, 0, Math.PI * 2);
    c.fill();
    // stars
    c.fillStyle = "#fff";
    for (let i = 0; i < 80; i++) {
      c.globalAlpha = 0.3 + Math.random() * 0.7;
      c.fillRect((i * 97) % w, (i * 53) % (h * 0.5), 1.5, 1.5);
    }
    c.globalAlpha = 1;
    // skyline
    const ground = h * 0.72;
    for (let i = 0; i < 28; i++) {
      const bw = 30 + ((i * 17) % 50);
      const bh = 60 + ((i * 41) % 180);
      const x = (i / 28) * w - 10;
      c.fillStyle = i % 3 === 0 ? "#12182a" : "#0e1424";
      c.fillRect(x, ground - bh, bw, bh + h * 0.3);
      // windows
      for (let wy = ground - bh + 8; wy < ground - 10; wy += 12) {
        for (let wx = x + 4; wx < x + bw - 4; wx += 10) {
          if (Math.random() > 0.35) {
            c.fillStyle = Math.random() > 0.7 ? "#ffd080" : "#6af";
            c.globalAlpha = 0.5 + Math.random() * 0.5;
            c.fillRect(wx, wy, 5, 6);
          }
        }
      }
      c.globalAlpha = 1;
    }
    c.fillStyle = "#0a0c14";
    c.fillRect(0, ground, w, h - ground);
  }

  function drawBgSpace(c, w, h) {
    const sky = c.createRadialGradient(w * 0.4, h * 0.4, 0, w * 0.5, h * 0.5, Math.max(w, h));
    sky.addColorStop(0, "#1a0a40");
    sky.addColorStop(0.4, "#080418");
    sky.addColorStop(1, "#020108");
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    // nebula
    for (let i = 0; i < 5; i++) {
      const g = c.createRadialGradient(
        w * (0.2 + i * 0.15),
        h * (0.3 + (i % 3) * 0.15),
        0,
        w * (0.2 + i * 0.15),
        h * (0.3 + (i % 3) * 0.15),
        120 + i * 40
      );
      g.addColorStop(0, i % 2 ? "rgba(120,40,200,0.25)" : "rgba(40,80,200,0.2)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }
    for (let i = 0; i < 200; i++) {
      c.fillStyle = "#fff";
      c.globalAlpha = 0.2 + Math.random() * 0.8;
      const r = Math.random() > 0.95 ? 2.2 : 1;
      c.beginPath();
      c.arc((i * 137.5) % w, (i * 89.3) % h, r, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    // planet
    const px = w * 0.75;
    const py = h * 0.65;
    const pr = Math.min(w, h) * 0.14;
    const pg = c.createRadialGradient(px - pr * 0.3, py - pr * 0.3, pr * 0.1, px, py, pr);
    pg.addColorStop(0, "#6ab0ff");
    pg.addColorStop(0.5, "#3060c0");
    pg.addColorStop(1, "#102040");
    c.fillStyle = pg;
    c.beginPath();
    c.arc(px, py, pr, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "rgba(200,220,255,0.25)";
    c.lineWidth = 8;
    c.beginPath();
    c.ellipse(px, py, pr * 1.5, pr * 0.35, -0.3, 0, Math.PI * 2);
    c.stroke();
  }

  function drawBgDesert(c, w, h) {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#87b8e8");
    sky.addColorStop(0.5, "#f0c080");
    sky.addColorStop(1, "#e8a050");
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    // sun
    const sg = c.createRadialGradient(w * 0.75, h * 0.22, 0, w * 0.75, h * 0.22, 80);
    sg.addColorStop(0, "#fff8c0");
    sg.addColorStop(0.4, "#ffc040");
    sg.addColorStop(1, "rgba(255,160,40,0)");
    c.fillStyle = sg;
    c.beginPath();
    c.arc(w * 0.75, h * 0.22, 80, 0, Math.PI * 2);
    c.fill();
    // dunes
    const dunes = [
      ["#d4a060", h * 0.55],
      ["#c88840", h * 0.68],
      ["#b87030", h * 0.82],
    ];
    dunes.forEach(([col, y0], di) => {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(0, h);
      c.lineTo(0, y0);
      for (let x = 0; x <= w; x += 40) {
        const y = y0 + Math.sin(x * 0.01 + di) * 28 + Math.sin(x * 0.004 + di * 2) * 18;
        c.lineTo(x, y);
      }
      c.lineTo(w, h);
      c.fill();
    });
  }

  function drawBgJungle(c, w, h) {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#4a80a0");
    sky.addColorStop(0.4, "#3a7040");
    sky.addColorStop(1, "#1a3018");
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    // canopy blobs
    for (let i = 0; i < 40; i++) {
      const x = (i * 73) % w;
      const y = ((i * 41) % (h * 0.55));
      const r = 40 + (i % 7) * 12;
      c.fillStyle = i % 2 ? "rgba(20,80,30,0.7)" : "rgba(30,100,40,0.55)";
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
    // trunks
    for (let i = 0; i < 12; i++) {
      const x = (i + 0.5) * (w / 12);
      c.fillStyle = "#3a2818";
      c.fillRect(x - 8, h * 0.35, 16, h * 0.65);
      c.fillStyle = "rgba(20,90,30,0.85)";
      c.beginPath();
      c.arc(x, h * 0.35, 40 + (i % 4) * 10, 0, Math.PI * 2);
      c.fill();
    }
    // ground
    c.fillStyle = "#2a4018";
    c.fillRect(0, h * 0.85, w, h * 0.15);
  }

  function drawBgOcean(c, w, h) {
    const sky = c.createLinearGradient(0, 0, 0, h * 0.55);
    sky.addColorStop(0, "#68a8e8");
    sky.addColorStop(1, "#b8d8f0");
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h * 0.55);
    // sun reflection
    c.fillStyle = "rgba(255,240,180,0.5)";
    c.beginPath();
    c.arc(w * 0.7, h * 0.2, 36, 0, Math.PI * 2);
    c.fill();
    // water
    const water = c.createLinearGradient(0, h * 0.5, 0, h);
    water.addColorStop(0, "#2080c0");
    water.addColorStop(0.5, "#1060a0");
    water.addColorStop(1, "#084070");
    c.fillStyle = water;
    c.fillRect(0, h * 0.5, w, h * 0.5);
    // waves
    c.strokeStyle = "rgba(180,220,255,0.35)";
    c.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      c.beginPath();
      const y = h * 0.55 + i * 18;
      for (let x = 0; x <= w; x += 20) {
        const yy = y + Math.sin(x * 0.02 + i) * 6;
        if (x === 0) c.moveTo(x, yy);
        else c.lineTo(x, yy);
      }
      c.stroke();
    }
    // island
    c.fillStyle = "#d8c080";
    c.beginPath();
    c.ellipse(w * 0.25, h * 0.52, 70, 18, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#2a8030";
    c.beginPath();
    c.arc(w * 0.25, h * 0.48, 28, Math.PI, 0);
    c.fill();
  }

  function drawBgVolcano(c, w, h) {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#2a1020");
    sky.addColorStop(0.4, "#501820");
    sky.addColorStop(1, "#1a0808");
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    // ash particles
    c.fillStyle = "rgba(200,180,160,0.3)";
    for (let i = 0; i < 40; i++) {
      c.fillRect((i * 61) % w, (i * 47) % h, 2, 2);
    }
    // mountain
    c.fillStyle = "#2a2020";
    c.beginPath();
    c.moveTo(0, h);
    c.lineTo(w * 0.35, h * 0.35);
    c.lineTo(w * 0.5, h * 0.28);
    c.lineTo(w * 0.65, h * 0.35);
    c.lineTo(w, h);
    c.fill();
    // crater glow
    const lg = c.createRadialGradient(w * 0.5, h * 0.32, 0, w * 0.5, h * 0.32, 80);
    lg.addColorStop(0, "rgba(255,200,40,0.9)");
    lg.addColorStop(0.4, "rgba(255,80,20,0.6)");
    lg.addColorStop(1, "rgba(100,0,0,0)");
    c.fillStyle = lg;
    c.beginPath();
    c.arc(w * 0.5, h * 0.32, 80, 0, Math.PI * 2);
    c.fill();
    // lava river
    c.strokeStyle = "#ff6020";
    c.lineWidth = 10;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(w * 0.5, h * 0.35);
    c.quadraticCurveTo(w * 0.55, h * 0.55, w * 0.4, h);
    c.stroke();
    c.strokeStyle = "#ffc040";
    c.lineWidth = 4;
    c.stroke();
  }

  function drawBgArctic(c, w, h) {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#a8c8e8");
    sky.addColorStop(0.5, "#d0e4f4");
    sky.addColorStop(1, "#e8f0f8");
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    // sun pale
    c.fillStyle = "rgba(255,255,240,0.7)";
    c.beginPath();
    c.arc(w * 0.2, h * 0.2, 40, 0, Math.PI * 2);
    c.fill();
    // ice ground
    c.fillStyle = "#e0eef8";
    c.fillRect(0, h * 0.55, w, h * 0.45);
    // icebergs
    for (let i = 0; i < 6; i++) {
      const x = (i + 0.5) * (w / 6);
      const hh = 40 + (i % 3) * 30;
      c.fillStyle = i % 2 ? "#c8e0f0" : "#b0d0e8";
      c.beginPath();
      c.moveTo(x - 40, h * 0.7);
      c.lineTo(x - 10, h * 0.7 - hh);
      c.lineTo(x + 30, h * 0.7 - hh * 0.7);
      c.lineTo(x + 45, h * 0.7);
      c.fill();
    }
    // snowflakes
    c.fillStyle = "rgba(255,255,255,0.7)";
    for (let i = 0; i < 50; i++) {
      c.beginPath();
      c.arc((i * 83) % w, (i * 59) % h, 1.5, 0, Math.PI * 2);
      c.fill();
    }
  }

  function drawBgNeon(c, w, h) {
    c.fillStyle = "#080414";
    c.fillRect(0, 0, w, h);
    // grid floor
    c.strokeStyle = "rgba(255,40,180,0.45)";
    c.lineWidth = 1.5;
    const horizon = h * 0.45;
    for (let i = 0; i < 20; i++) {
      const t = i / 20;
      const y = horizon + Math.pow(t, 1.6) * (h - horizon);
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    for (let i = -20; i <= 20; i++) {
      c.beginPath();
      c.moveTo(w / 2 + i * 8, horizon);
      c.lineTo(w / 2 + i * 80, h);
      c.stroke();
    }
    // sky glow
    const ng = c.createLinearGradient(0, 0, 0, horizon);
    ng.addColorStop(0, "#1a0840");
    ng.addColorStop(1, "#080414");
    c.fillStyle = ng;
    c.fillRect(0, 0, w, horizon);
    // buildings silhouettes with neon
    for (let i = 0; i < 15; i++) {
      const x = (i / 15) * w;
      const bh = 40 + ((i * 37) % 120);
      c.fillStyle = "#0c0818";
      c.fillRect(x, horizon - bh, 40, bh);
      c.strokeStyle = i % 2 ? "#f0c" : "#0ff";
      c.lineWidth = 2;
      c.strokeRect(x + 2, horizon - bh + 2, 36, bh - 2);
    }
    // sun
    const sun = c.createRadialGradient(w * 0.5, horizon - 10, 0, w * 0.5, horizon - 10, 60);
    sun.addColorStop(0, "rgba(255,80,200,0.8)");
    sun.addColorStop(1, "rgba(80,0,120,0)");
    c.fillStyle = sun;
    c.beginPath();
    c.arc(w * 0.5, horizon - 10, 60, 0, Math.PI * 2);
    c.fill();
  }

  function drawBgMeadow(c, w, h) {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#78b8f0");
    sky.addColorStop(0.45, "#b8dcf8");
    sky.addColorStop(1, "#60a040");
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    // sun
    c.fillStyle = "#ffe060";
    c.beginPath();
    c.arc(w * 0.85, h * 0.15, 45, 0, Math.PI * 2);
    c.fill();
    // hills
    c.fillStyle = "#58a038";
    c.beginPath();
    c.moveTo(0, h);
    c.lineTo(0, h * 0.6);
    for (let x = 0; x <= w; x += 30) {
      c.lineTo(x, h * 0.55 + Math.sin(x * 0.01) * 25);
    }
    c.lineTo(w, h);
    c.fill();
    c.fillStyle = "#48b040";
    c.beginPath();
    c.moveTo(0, h);
    c.lineTo(0, h * 0.72);
    for (let x = 0; x <= w; x += 25) {
      c.lineTo(x, h * 0.68 + Math.sin(x * 0.015 + 1) * 18);
    }
    c.lineTo(w, h);
    c.fill();
    // flowers
    for (let i = 0; i < 60; i++) {
      const x = (i * 97) % w;
      const y = h * 0.7 + ((i * 53) % (h * 0.25));
      c.fillStyle = ["#f46", "#fc0", "#f8f", "#fff"][i % 4];
      c.beginPath();
      c.arc(x, y, 3, 0, Math.PI * 2);
      c.fill();
    }
  }

  function drawBgMars(c, w, h) {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#1a1020");
    sky.addColorStop(0.4, "#6a3040");
    sky.addColorStop(1, "#c06040");
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    // stars
    c.fillStyle = "#fff";
    for (let i = 0; i < 40; i++) {
      c.globalAlpha = 0.4 + Math.random() * 0.5;
      c.fillRect((i * 79) % w, (i * 37) % (h * 0.4), 1.5, 1.5);
    }
    c.globalAlpha = 1;
    // distant planet
    c.fillStyle = "rgba(200,200,255,0.5)";
    c.beginPath();
    c.arc(w * 0.15, h * 0.18, 22, 0, Math.PI * 2);
    c.fill();
    // dunes
    c.fillStyle = "#a04830";
    c.beginPath();
    c.moveTo(0, h);
    c.lineTo(0, h * 0.55);
    for (let x = 0; x <= w; x += 40) {
      c.lineTo(x, h * 0.5 + Math.sin(x * 0.008) * 40);
    }
    c.lineTo(w, h);
    c.fill();
    c.fillStyle = "#8a3828";
    c.beginPath();
    c.moveTo(0, h);
    c.lineTo(0, h * 0.7);
    for (let x = 0; x <= w; x += 35) {
      c.lineTo(x, h * 0.65 + Math.sin(x * 0.012 + 2) * 30);
    }
    c.lineTo(w, h);
    c.fill();
    // base dome
    c.fillStyle = "rgba(180,200,220,0.35)";
    c.beginPath();
    c.arc(w * 0.55, h * 0.62, 50, Math.PI, 0);
    c.fill();
    c.strokeStyle = "rgba(200,220,255,0.6)";
    c.lineWidth = 2;
    c.stroke();
    c.fillStyle = "#4a4a50";
    c.fillRect(w * 0.55 - 55, h * 0.62, 110, 14);
  }

  // ─── Coverage tracking (progress %) ───────────────────────────────
  function initCoverage(w, h) {
    coverCell = Math.max(6, Math.round(Math.min(w, h) / 120));
    coverW = Math.ceil(w / coverCell);
    coverH = Math.ceil(h / coverCell);
    coverage = new Uint8Array(coverW * coverH);
    coveredCount = 0;
  }

  function markCovered(x, y, r) {
    if (!coverage) return;
    const x0 = Math.max(0, Math.floor((x - r) / coverCell));
    const y0 = Math.max(0, Math.floor((y - r) / coverCell));
    const x1 = Math.min(coverW - 1, Math.floor((x + r) / coverCell));
    const y1 = Math.min(coverH - 1, Math.floor((y + r) / coverCell));
    for (let cy = y0; cy <= y1; cy++) {
      for (let cx = x0; cx <= x1; cx++) {
        const i = cy * coverW + cx;
        if (!coverage[i]) {
          coverage[i] = 1;
          coveredCount++;
        }
      }
    }
  }

  function markRect(x, y, w, h) {
    markCovered(x + w / 2, y + h / 2, Math.max(w, h) / 2);
  }

  function coverageProgress() {
    if (!coverage || !coverW) return 0;
    return coveredCount / (coverW * coverH);
  }

  function rebuildCoverageFromCanvas() {
    // Approximate: sample canvas alpha after resize
    if (!ctx || !coverage) return;
    coveredCount = 0;
    coverage.fill(0);
    try {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const data = ctx.getImageData(0, 0, Math.min(w, canvas.width), Math.min(h, canvas.height));
      for (let cy = 0; cy < coverH; cy++) {
        for (let cx = 0; cx < coverW; cx++) {
          const px = Math.min(w - 1, cx * coverCell + (coverCell >> 1));
          const py = Math.min(h - 1, cy * coverCell + (coverCell >> 1));
          const i = (py * data.width + px) * 4;
          if (data.data[i + 3] > 40) {
            coverage[cy * coverW + cx] = 1;
            coveredCount++;
          }
        }
      }
    } catch (_) {
      /* cross-origin canvas unlikely here */
    }
    updateProgressUI();
  }

  // ─── Drawing primitives ───────────────────────────────────────────
  function paintCircle(x, y, r, color) {
    ctx.beginPath();
    ctx.fillStyle = color || "#000";
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    markCovered(x, y, r);
  }

  function paintSoft(x, y, r, alpha) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(0,0,0," + (alpha == null ? 1 : alpha) + ")");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    markCovered(x, y, r * 0.7);
  }

  function paintLine(x0, y0, x1, y1, width, color) {
    ctx.strokeStyle = color || "#000";
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    const steps = Math.max(1, Math.hypot(x1 - x0, y1 - y0) / (width * 0.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      markCovered(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, width / 2);
    }
  }

  function paintStamp(x, y) {
    const s = STAMPS[stampIdx % STAMPS.length];
    const size = brush * 2.2;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#000";
    ctx.strokeStyle = "#000";
    s.draw(ctx, size);
    ctx.restore();
    markCovered(x, y, size * 0.6);
    stampIdx = (stampIdx + 1) % STAMPS.length;
    updateStampLabel();
  }

  // Stamp shapes
  function drawStampStar(c, size) {
    const spikes = 5;
    const outer = size / 2;
    const inner = outer * 0.4;
    c.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (i * Math.PI) / spikes - Math.PI / 2;
      c[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath();
    c.fill();
  }
  function drawStampPlanet(c, size) {
    c.beginPath();
    c.arc(0, 0, size * 0.35, 0, Math.PI * 2);
    c.fill();
    c.lineWidth = size * 0.08;
    c.beginPath();
    c.ellipse(0, 0, size * 0.5, size * 0.15, -0.4, 0, Math.PI * 2);
    c.stroke();
  }
  function drawStampSkull(c, size) {
    const s = size * 0.4;
    c.beginPath();
    c.arc(0, -s * 0.15, s, Math.PI * 0.15, Math.PI * 0.85, true);
    c.lineTo(-s * 0.55, s * 0.7);
    c.lineTo(-s * 0.25, s * 0.45);
    c.lineTo(0, s * 0.7);
    c.lineTo(s * 0.25, s * 0.45);
    c.lineTo(s * 0.55, s * 0.7);
    c.closePath();
    c.fill();
    c.globalCompositeOperation = "destination-out";
    c.beginPath();
    c.arc(-s * 0.35, -s * 0.15, s * 0.22, 0, Math.PI * 2);
    c.arc(s * 0.35, -s * 0.15, s * 0.22, 0, Math.PI * 2);
    c.fill();
    c.globalCompositeOperation = "source-over";
  }
  function drawStampUfo(c, size) {
    c.beginPath();
    c.ellipse(0, 0, size * 0.45, size * 0.16, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.ellipse(0, -size * 0.08, size * 0.22, size * 0.18, 0, Math.PI, 0);
    c.fill();
  }
  function drawStampRocket(c, size) {
    const s = size * 0.45;
    c.beginPath();
    c.moveTo(0, -s);
    c.quadraticCurveTo(s * 0.45, -s * 0.2, s * 0.35, s * 0.5);
    c.lineTo(-s * 0.35, s * 0.5);
    c.quadraticCurveTo(-s * 0.45, -s * 0.2, 0, -s);
    c.fill();
    c.beginPath();
    c.moveTo(-s * 0.35, s * 0.35);
    c.lineTo(-s * 0.65, s * 0.75);
    c.lineTo(-s * 0.15, s * 0.5);
    c.moveTo(s * 0.35, s * 0.35);
    c.lineTo(s * 0.65, s * 0.75);
    c.lineTo(s * 0.15, s * 0.5);
    c.fill();
  }
  function drawStampAsteroid(c, size) {
    c.beginPath();
    const n = 9;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = size * (0.28 + ((i * 37) % 10) * 0.02);
      c[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath();
    c.fill();
  }
  function drawStampMoon(c, size) {
    c.beginPath();
    c.arc(0, 0, size * 0.38, 0, Math.PI * 2);
    c.fill();
    c.globalCompositeOperation = "destination-out";
    c.beginPath();
    c.arc(size * 0.18, -size * 0.08, size * 0.3, 0, Math.PI * 2);
    c.fill();
    c.globalCompositeOperation = "source-over";
  }
  function drawStampCrosshair(c, size) {
    const s = size * 0.4;
    c.lineWidth = size * 0.08;
    c.beginPath();
    c.arc(0, 0, s, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.moveTo(-s * 1.2, 0);
    c.lineTo(s * 1.2, 0);
    c.moveTo(0, -s * 1.2);
    c.lineTo(0, s * 1.2);
    c.stroke();
  }

  // ─── Agents (ants, worms, swarm, optimus) ─────────────────────────
  function spawnAnt(x, y, kind) {
    const k = kind || "ant";
    let base;
    if (k === "swarm") {
      base = {
        speed: 0.55 + Math.random() * 0.25,
        eatSize: 1.6 + Math.random() * 0.8,
        hitR: 11,
        hue: 100 + Math.random() * 40,
        scale: 0.95 + Math.random() * 0.3,
        huntRange: 420,
        hp: 1,
        maxHp: 1,
        damage: 1,
      };
    } else if (k === "worm") {
      base = {
        speed: 0.22 + Math.random() * 0.14,
        eatSize: 3.2,
        hitR: 12,
        trail: 18,
        scale: 1,
        segments: 8 + Math.floor(Math.random() * 3),
        food: 0,
        maxSegments: 64,
        hp: 3,
        maxHp: 3,
      };
    } else if (k === "optimus") {
      // T-800 — endoskeleton armor (tanky vs MG / humvees)
      base = {
        speed: 1.45 + Math.random() * 0.25,
        eatSize: 0,
        hitR: 20,
        scale: 1.25,
        attackCooldown: 0,
        shootCooldown: 0,
        huntRange: 9999,
        stepPhase: 0,
        hp: 32,
        maxHp: 32,
        damage: 1,
        armor: 0.32, // takes ~32% of incoming damage
      };
    } else if (k === "warrior") {
      base = {
        speed: 1.4 + Math.random() * 0.25,
        eatSize: 0,
        hitR: 16,
        scale: 1.15,
        swingCooldown: 0,
        huntRange: 9999,
        stepPhase: 0,
        hp: 10,
        maxHp: 10,
        damage: 4,
        slashT: 0,
      };
    } else if (k === "humvee") {
      base = {
        speed: 1.85 + Math.random() * 0.25,
        eatSize: 0,
        hitR: 26,
        scale: 1.2,
        shootCooldown: 0,
        huntRange: 520,
        stepPhase: 0,
        hp: 16,
        maxHp: 16,
        damage: 1.2,
        convoyId: Date.now() + Math.random(),
        soldierCd: 0,
        wheelPhase: 0,
      };
    } else if (k === "soldier") {
      base = {
        speed: 1.1 + Math.random() * 0.2,
        eatSize: 0,
        hitR: 10,
        scale: 0.85,
        shootCooldown: 0,
        huntRange: 380,
        stepPhase: 0,
        hp: 3,
        maxHp: 3,
        damage: 0.9,
        life: 900, // despawn eventually
      };
    } else if (k === "ufo") {
      base = {
        speed: 1.9 + Math.random() * 0.3,
        eatSize: 0,
        hitR: 28,
        scale: 1.35,
        shootCooldown: 0,
        abductCd: 0,
        huntRange: 9999,
        stepPhase: 0,
        hp: 14,
        maxHp: 14,
        damage: 1.5,
        shield: 10,
        maxShield: 10,
        shieldFlash: 0,
        flyH: 18 + Math.random() * 10,
        beamT: 0,
        abductTarget: null,
        abductStartX: 0,
        abductStartY: 0,
        abductDur: 180, // 3s @ 60fps
      };
    } else if (k === "dragon") {
      base = {
        speed: 1.5 + Math.random() * 0.25,
        eatSize: 0,
        hitR: 32,
        scale: 1.6,
        breathCd: 0,
        huntRange: 9999,
        stepPhase: 0,
        hp: 28,
        maxHp: 28,
        damage: 0.35,
        wingPhase: 0,
        breathT: 0,
      };
    } else if (k === "anteater") {
      // Ally of military/T-800/dragon — eats ants & worms; warriors eat it; UFO abducts it
      base = {
        speed: 0.95 + Math.random() * 0.2,
        eatSize: 2.2,
        hitR: 18,
        scale: 1.25,
        huntRange: 360,
        stepPhase: 0,
        hp: 8,
        maxHp: 8,
        damage: 2,
        snoutT: 0,
        tongueT: 0,
      };
    } else if (k === "jesus") {
      base = {
        speed: 0.85 + Math.random() * 0.1,
        eatSize: 0,
        hitR: 16,
        scale: 1.2,
        stepPhase: 0,
        hp: 40,
        maxHp: 40,
        damage: 0,
        reviveCd: 0,
        reviveT: 0,
        aura: 0,
        halo: 0,
        raiseHand: 0,
        convertT: 0,
        // one soul at a time — 3s channel (~180 frames @60fps)
        reviveLockFrames: 180,
      };
    } else if (k === "demon") {
      // Tank of hell — massive HP, fire immune, resists bullets
      base = {
        speed: 1.35 + Math.random() * 0.2,
        eatSize: 0,
        hitR: 20,
        scale: 1.4,
        shootCooldown: 0,
        huntRange: 9999,
        stepPhase: 0,
        hp: 72,
        maxHp: 72,
        damage: 1.55,
        armor: 0.38, // takes ~38% of non-fire damage
        fireImmune: true,
        wingPhase: 0,
        clawT: 0,
      };
    } else if (k === "ironman") {
      // Red/gold flying suit — follows mouse, repulsor beams
      base = {
        speed: 3.4 + Math.random() * 0.3,
        eatSize: 0,
        hitR: 18,
        scale: 1.2,
        shootCooldown: 0,
        huntRange: 340,
        stepPhase: 0,
        hp: 34,
        maxHp: 34,
        damage: 1.15,
        armor: 0.42, // takes ~42% of incoming
        flyBob: 0,
        thrusterT: 0,
        repulsorFlash: 0,
        hostileMilitary: false, // becomes true if he fires on Humvees
        hoverOffX: (Math.random() - 0.5) * 18,
        hoverOffY: -28 - Math.random() * 12,
      };
    } else {
      base = {
        speed: 0.28 + Math.random() * 0.22,
        eatSize: 1.4 + Math.random() * 0.7,
        hitR: 9,
        scale: 0.85 + Math.random() * 0.4,
        tint: Math.random() < 0.25 ? "#3a1810" : "#1a0e08",
        hp: 1,
        maxHp: 1,
      };
    }

    const huntKinds = {
      optimus: 1,
      swarm: 1,
      warrior: 1,
      humvee: 1,
      soldier: 1,
      ufo: 1,
      dragon: 1,
      anteater: 1,
      jesus: 1,
      demon: 1,
      ironman: 1,
    };
    agents.push({
      kind: k,
      x,
      y,
      angle: Math.random() * Math.PI * 2,
      turn: (Math.random() - 0.5) * 0.04,
      age: 0,
      history: [],
      state: huntKinds[k] ? "hunt" : "walk",
      pauseTimer: 0,
      nibbleCooldown: 0,
      lastBiteAge: -99,
      bob: Math.random() * Math.PI * 2,
      legPhase: Math.random() * Math.PI * 2,
      ...base,
    });
  }

  function isAlienKind(k) {
    return k === "swarm" || k === "ufo";
  }
  function isHumanMilitary(k) {
    return k === "humvee" || k === "soldier";
  }
  /** Animals Iron Man will hunt */
  function isAnimalKind(k) {
    return k === "ant" || k === "worm" || k === "anteater";
  }
  /** Humvee/soldier enemies (string kind — legacy) */
  function isHumveeEnemy(k) {
    return k === "optimus" || isAlienKind(k) || k === "demon";
  }
  /** Humvee targeting with Iron Man hostility */
  function isHumveeEnemyAgent(self, p) {
    if (!p || p === self) return false;
    if (isHumveeEnemy(p.kind)) return true;
    // Iron Man is ally until he (or military) turned hostile
    if (p.kind === "ironman" && (p.hostileMilitary || self.hostileToIron)) return true;
    return false;
  }
  /**
   * Who Iron Man fights:
   * - animals always
   * - T-800, aliens, demons, dragons always
   * - Humvees/soldiers only after hostility (he attacked them or they him)
   * - never Jesus / other ironmen
   */
  function isIronmanEnemy(self, p) {
    if (!p || p === self) return false;
    if (p.kind === "ironman" || p.kind === "jesus") return false;
    if (isAnimalKind(p.kind)) return true;
    if (
      p.kind === "optimus" ||
      p.kind === "swarm" ||
      p.kind === "ufo" ||
      p.kind === "demon" ||
      p.kind === "dragon" ||
      p.kind === "warrior"
    ) {
      return true;
    }
    if (isHumanMilitary(p.kind)) {
      return !!(self.hostileMilitary || p.hostileToIron);
    }
    return false;
  }
  /** After Iron Man damages military — they become enemies */
  function markIronmanMilitaryHostile(iron, victim) {
    if (!iron || iron.kind !== "ironman") return;
    if (!victim || !isHumanMilitary(victim.kind)) return;
    iron.hostileMilitary = true;
    victim.hostileToIron = true;
    // whole convoy turns against him
    for (let i = 0; i < agents.length; i++) {
      const ag = agents[i];
      if (isHumanMilitary(ag.kind)) ag.hostileToIron = true;
      if (ag.kind === "ironman") ag.hostileMilitary = true;
    }
  }

  /** Deal damage; returns true if killed */
  function damageAgent(a, dmg, cause) {
    if (!a) return false;
    let d = dmg;
    // UFO energy shield absorbs hits with flash
    if (a.kind === "ufo" && (a.shield || 0) > 0 && cause !== "burn") {
      const absorb = Math.min(a.shield, d);
      a.shield -= absorb;
      d -= absorb;
      a.shieldFlash = 14;
      if (d <= 0.001) {
        a.hurtFlash = 4;
        return false;
      }
    }
    // T-800 endoskeleton armor — resists ALL damage types (was missing "blast" so humvees melted him)
    if (a.kind === "optimus" && a.armor) {
      // Iron Man duel: controlled chip damage so the fight lasts a few seconds
      if (cause === "repulsor") {
        d = Math.max(0.35, d * 0.55);
      } else {
        d = Math.max(0.04, d * a.armor);
        // extra plating vs vehicle MG / explosions
        if (cause === "blast" || cause === "robot") {
          d *= 0.55;
        }
        if (cause === "burn") {
          d *= 0.7;
        }
      }
    }
    // Iron Man armor plating
    if (a.kind === "ironman" && a.armor) {
      if (cause === "blast" || cause === "robot") {
        // T-800 fight chips plates over several seconds
        d = Math.max(0.28, d * 0.48);
      } else {
        d = Math.max(0.06, d * a.armor);
        if (cause === "burn") d *= 0.75;
        if (cause === "laser" || cause === "slash") d *= 0.9;
      }
    }
    // Demon: zero fire damage + heavy armor vs everything else
    if (a.kind === "demon") {
      if (cause === "burn" || cause === "fire") {
        a.hurtFlash = 2;
        return false; // fire does nothing
      }
      if (a.armor) {
        d = Math.max(0.08, d * a.armor);
        if (cause === "blast" || cause === "robot" || cause === "repulsor") d *= 0.75;
        if (cause === "slash") d *= 0.85;
      }
    }
    // Dragon fire resistance (~94% vs fire/burn; still hurt by lasers, bullets, ice, etc.)
    if (a.kind === "dragon" && (cause === "burn" || cause === "fire")) {
      d *= 0.06;
      if (d < 0.02) d = 0.02;
    }
    a.hp = (a.hp != null ? a.hp : 1) - d;
    a.hurtFlash = cause === "burn" ? 4 : 8;
    // knockback (light for burn DoT / almost none for armored T-800)
    if (cause !== "burn") {
      const kb =
        a.kind === "optimus" || a.kind === "ironman" || a.kind === "demon"
          ? 1.2
          : a.kind === "humvee" || a.kind === "dragon" || a.kind === "ufo"
            ? 3
            : 10;
      a.x += (Math.random() - 0.5) * kb;
      a.y += (Math.random() - 0.5) * kb;
    }
    // Humvee under fire deploys two foot soldiers
    if (a.kind === "humvee" && cause !== "burn" && (a.soldierCd || 0) <= 0) {
      spawnHumveeSoldiers(a);
      a.soldierCd = 90;
    }
    if (a.hp <= 0) {
      removeAgentRef(a, cause || "blast");
      return true;
    }
    return false;
  }

  function spawnHumveeSoldiers(humvee) {
    if (!humvee) return;
    for (let i = 0; i < 2; i++) {
      const ang = humvee.angle + Math.PI + (i === 0 ? -0.6 : 0.6);
      const sx = humvee.x + Math.cos(ang) * 28;
      const sy = humvee.y + Math.sin(ang) * 28;
      spawnAnt(sx, sy, "soldier");
    }
    beep(500, 0.04, "square", 0.04);
    beep(380, 0.05, "triangle", 0.03);
  }

  /**
   * Convoy order: oldest first (leader), then by convoyId.
   * Each humvee follows the one immediately ahead → long tail, no stacking.
   */
  function getHumveeConvoyOrder() {
    const list = [];
    for (let i = 0; i < agents.length; i++) {
      if (agents[i] && agents[i].kind === "humvee") list.push(agents[i]);
    }
    list.sort(function (a, b) {
      if (b.age !== a.age) return b.age - a.age;
      return (a.convoyId || 0) - (b.convoyId || 0);
    });
    return list;
  }

  /** Push humvees apart so they never sit on top of each other */
  function separateHumvees(self, minDist) {
    const min = minDist != null ? minDist : 58;
    for (let i = 0; i < agents.length; i++) {
      const o = agents[i];
      if (!o || o === self || o.kind !== "humvee") continue;
      const dx = self.x - o.x;
      const dy = self.y - o.y;
      const d = Math.hypot(dx, dy) || 0.01;
      if (d < min) {
        const push = ((min - d) / min) * 2.8;
        self.x += (dx / d) * push;
        self.y += (dy / d) * push;
      }
    }
  }

  /** Light progressive fire — small hit + burn status for a few seconds */
  function applyBurn(a, opts) {
    if (!a) return;
    // Demon: fully fire immune — hellfire is home
    if (a.kind === "demon" || a.fireImmune) {
      a.freezeTimer = 0;
      a.burnTimer = 0;
      return;
    }
    // Dragons are fireproof — no burn DoT, only a tiny spark of damage
    if (a.kind === "dragon") {
      const o = opts || {};
      if (o.hitDmg && o.hitDmg > 0) {
        damageAgent(a, o.hitDmg * 0.06, "burn");
      }
      a.freezeTimer = 0; // fire still melts ice on scales
      a.hurtFlash = 2;
      return;
    }
    const o = opts || {};
    let dur = o.duration != null ? o.duration : 160; // ~2.6s @60fps
    if (a.kind === "optimus") dur = Math.floor(dur * 0.65);
    a.burnTimer = Math.max(a.burnTimer || 0, dur);
    a.burnTick = a.burnTick || 0;
    // fire melts ice
    a.freezeTimer = 0;
    if (o.hitDmg && o.hitDmg > 0) {
      damageAgent(a, o.hitDmg, "burn");
    }
  }

  // ~10 seconds at 60fps
  const FREEZE_FRAMES = 600;

  /** Freeze solid — no movement / attacks for ~10 seconds */
  function applyFreeze(a, opts) {
    if (!a) return;
    const o = opts || {};
    let dur = o.duration != null ? o.duration : FREEZE_FRAMES;
    if (a.kind === "optimus") dur = Math.floor(dur * 0.7); // still long, slightly tankier
    if (a.kind === "demon") dur = Math.floor(dur * 0.55); // tanky vs ice too
    if (a.kind === "dragon" || a.kind === "ufo") dur = Math.floor(dur * 0.85);
    a.freezeTimer = Math.max(a.freezeTimer || 0, dur);
    a.freezeMax = Math.max(a.freezeMax || 0, a.freezeTimer);
    // ice extinguishes burn
    a.burnTimer = 0;
    a.hurtFlash = 4;
    // flash of ice on apply
    a.freezeFlash = 18;
  }

  function burnAgentsInRadius(x, y, r, hitDmg) {
    let n = 0;
    const dmg = hitDmg != null ? hitDmg : 0.18;
    for (let i = agents.length - 1; i >= 0; i--) {
      const a = agents[i];
      if (!a) continue;
      // dragons & demons shrug off fire cones
      if (a.kind === "dragon" || a.kind === "demon" || a.fireImmune) continue;
      if (Math.hypot(a.x - x, a.y - y) <= r + (a.hitR || 8)) {
        applyBurn(a, { hitDmg: dmg, duration: 170 });
        n++;
      }
    }
    return n;
  }

  function freezeAgentsInRadius(x, y, r) {
    let n = 0;
    for (let i = agents.length - 1; i >= 0; i--) {
      const a = agents[i];
      if (!a) continue;
      if (Math.hypot(a.x - x, a.y - y) <= r + (a.hitR || 8)) {
        applyFreeze(a, { duration: FREEZE_FRAMES });
        n++;
      }
    }
    return n;
  }

  function lerpAngle(a, b, t) {
    let d = b - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return a + d * t;
  }

  function findNearestAgent(from, pred) {
    let best = null;
    let bestD = Infinity;
    for (let i = 0; i < agents.length; i++) {
      const o = agents[i];
      if (o === from) continue;
      if (!pred(o)) continue;
      const d = Math.hypot(o.x - from.x, o.y - from.y);
      if (d < bestD) {
        bestD = d;
        best = o;
      }
    }
    return best ? { agent: best, dist: bestD } : null;
  }

  function removeAgentRef(a, cause) {
    const i = agents.indexOf(a);
    if (i < 0) return false;
    spawnDeath(a, cause || "blast");
    agents.splice(i, 1);
    return true;
  }

  function agentNibble(a) {
    paintCircle(a.x, a.y, a.eatSize, "#000");
    if (Math.random() < 0.35) {
      paintCircle(
        a.x + (Math.random() - 0.5) * 5,
        a.y + (Math.random() - 0.5) * 5,
        a.eatSize * 0.5,
        "#000"
      );
    }
    if (a.age - a.lastBiteAge > 4) {
      a.lastBiteAge = a.age;
      soundBite(a.kind);
    }
    // worm grows every time it eats (faster growth)
    if (a.kind === "worm") {
      a.food = (a.food || 0) + 1;
      a.segments = Math.min(a.maxSegments || 64, (a.segments || 8) + 2);
      a.trail = Math.min(90, (a.trail || 18) + 2);
      a.eatSize = Math.min(11, a.eatSize + 0.16);
      a.scale = Math.min(2.8, (a.scale || 1) + 0.045);
      a.hitR = Math.min(30, (a.hitR || 12) + 0.35);
      a.speed = Math.max(0.14, a.speed * 0.996);
    }
  }

  function clampAgentBounds(a, w, h) {
    if (a.x < 10) {
      a.x = 10;
      a.angle = Math.PI - a.angle + (Math.random() - 0.5) * 0.4;
    } else if (a.x > w - 10) {
      a.x = w - 10;
      a.angle = Math.PI - a.angle + (Math.random() - 0.5) * 0.4;
    }
    if (a.y < 10) {
      a.y = 10;
      a.angle = -a.angle + (Math.random() - 0.5) * 0.4;
    } else if (a.y > h - 10) {
      a.y = h - 10;
      a.angle = -a.angle + (Math.random() - 0.5) * 0.4;
    }
  }

  function updateAgents() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (let i = agents.length - 1; i >= 0; i--) {
      const a = agents[i];
      if (!a || agents.indexOf(a) !== i) continue;
      a.age++;
      a.bob += 0.08;
      a.legPhase += a.state === "walk" || a.state === "hunt" ? 0.18 : 0.04;
      // recently-revived grace (no grave if they die during this window)
      if (a.reviveGrace > 0) a.reviveGrace--;

      if (a.hurtFlash) a.hurtFlash--;

      // ── Being pulled by triangular tractor beam (UFO drives position) ──
      if (a.abductPull > 0 && a.kind !== "ufo") {
        const stillLocked = agents.some((u) => u.kind === "ufo" && u.abductTarget === a);
        if (!stillLocked) {
          a.abductPull = 0;
          a.abductLift = 0;
        } else {
          // still allow T-800 thrash/fire while locked
          if (a.kind === "optimus") {
            a.abductLift = Math.max(a.abductLift || 0, 1);
            a.shootCooldown = Math.max(0, (a.shootCooldown || 0) - 1);
            a.x += (Math.random() - 0.5) * 1.4;
            a.y += (Math.random() - 0.5) * 1.0;
            if (a.shootCooldown <= 0) {
              a.shootCooldown = 16;
              const up = findNearestAgent(a, (p) => p.kind === "ufo" && p.abductTarget === a);
              if (up) {
                const ang = Math.atan2(up.agent.y - a.y, up.agent.x - a.x);
                spawnProjectile(a.x, a.y - 8, ang, "t800", "optimus", a.damage || 1);
                soundMachineGun();
                damageAgent(up.agent, 0.3, "blast");
              }
            }
          }
          clampAgentBounds(a, w, h);
          continue;
        }
      }

      // ── Status: freeze (skip AI completely) ~10s ──
      if (a.freezeTimer > 0) {
        a.freezeTimer--;
        if (a.freezeFlash > 0) a.freezeFlash--;
        a.bob += 0.015;
        a.legPhase += 0.01;
        // solid ice — no movement / combat
        clampAgentBounds(a, w, h);
        continue;
      }
      if (a.freezeFlash > 0) a.freezeFlash--;

      // ── Status: burn DoT (slow progressive damage + panic) ──
      if (a.burnTimer > 0) {
        // dragons & demons never stay on fire
        if (a.kind === "dragon" || a.kind === "demon" || a.fireImmune) {
          a.burnTimer = 0;
        } else {
          a.burnTimer--;
          a.burnTick = (a.burnTick || 0) + 1;
          // tick every ~0.25s — little damage, lasts a few seconds
          if (a.burnTick % 16 === 0) {
            const tick = a.kind === "optimus" ? 0.12 : a.kind === "warrior" ? 0.22 : 0.2;
            if (damageAgent(a, tick, "burn")) continue;
          }
          // frantic jitter while on fire
          a.x += (Math.random() - 0.5) * 1.2;
          a.y += (Math.random() - 0.5) * 1.2;
          a.angle += (Math.random() - 0.5) * 0.08;
        }
      }

      // ── Jesus: ONE revive/convert at a time for ~3 seconds (stops revive-kill loops) ──
      if (a.kind === "jesus") {
        a.stepPhase = (a.stepPhase || 0) + 0.12;
        a.aura = (a.aura || 0) + 0.08;
        a.halo = (a.halo || 0) + 0.06;
        a.reviveCd = Math.max(0, (a.reviveCd || 0) - 1);
        const LOCK = a.reviveLockFrames || 180; // 3s @ 60fps
        // busy channeling one soul
        if (a.reviveT > 0) {
          a.reviveT--;
          a.raiseHand = 1;
          a.state = a.convertT ? "convert" : "revive";
          if (a.convertT > 0) a.convertT--;
          // stay still while blessing — no multi-target
          clampAgentBounds(a, w, h);
          continue;
        }
        a.raiseHand = 0;
        a.convertT = 0;

        // cooldown: cannot start another until full 3s window elapsed
        if (a.reviveCd > 0) {
          a.state = "walk";
          if (Math.random() < 0.01) a.turn = (Math.random() - 0.5) * 0.04;
          a.angle += a.turn || 0;
          a.x += Math.cos(a.angle) * a.speed * 0.35;
          a.y += Math.sin(a.angle) * a.speed * 0.35;
          clampAgentBounds(a, w, h);
          continue;
        }

        // Priority: convert one demon (invisible to them)
        const demon = findNearestAgent(a, (p) => p.kind === "demon" && !p.convertLock);
        if (demon) {
          const desired = Math.atan2(demon.agent.y - a.y, demon.agent.x - a.x);
          a.angle = lerpAngle(a.angle, desired, 0.16);
          a.state = "hunt";
          if (demon.dist > 46) {
            a.x += Math.cos(a.angle) * a.speed * 1.15;
            a.y += Math.sin(a.angle) * a.speed * 1.15;
          } else {
            startConvertDemonEffect(demon.agent, a);
            a.reviveT = LOCK;
            a.convertT = LOCK;
            a.reviveCd = LOCK; // next soul only after this 3s finishes
            a.raiseHand = 1;
            beep(784, 0.1, "sine", 0.06);
          }
          clampAgentBounds(a, w, h);
          continue;
        }

        const next = findNearestGrave(a.x, a.y);
        if (next) {
          const desired = Math.atan2(next.grave.y - a.y, next.grave.x - a.x);
          a.angle = lerpAngle(a.angle, desired, 0.15);
          a.state = "hunt";
          if (next.dist > 42) {
            a.x += Math.cos(a.angle) * a.speed;
            a.y += Math.sin(a.angle) * a.speed;
          } else {
            const g = graves.splice(next.index, 1)[0];
            if (g) {
              startReviveEffect(g, a, LOCK);
              a.reviveT = LOCK;
              a.reviveCd = LOCK; // only one every 3 seconds
              a.raiseHand = 1;
              beep(660, 0.08, "sine", 0.05);
            }
          }
        } else {
          a.state = "walk";
          if (Math.random() < 0.012) a.turn = (Math.random() - 0.5) * 0.05;
          a.angle += a.turn || 0;
          a.x += Math.cos(a.angle) * a.speed * 0.45;
          a.y += Math.sin(a.angle) * a.speed * 0.45;
        }
        clampAgentBounds(a, w, h);
        continue;
      }

      // ── Demon: attacks ALL except Jesus (cannot see Him) ──
      if (a.kind === "demon") {
        a.shootCooldown = Math.max(0, (a.shootCooldown || 0) - 1);
        if (a.clawT > 0) a.clawT--;
        a.wingPhase = (a.wingPhase || 0) + 0.22;
        a.stepPhase = a.wingPhase;
        // Blind to Jesus — never targets him
        const prey = findNearestAgent(
          a,
          (p) => p.kind !== "demon" && p.kind !== "jesus"
        );
        if (prey) {
          const desired = Math.atan2(prey.agent.y - a.y, prey.agent.x - a.x);
          a.angle = lerpAngle(a.angle, desired, 0.18);
          a.state = "hunt";
          const walk = prey.dist > 50 ? a.speed * 1.15 : a.speed * 0.6;
          a.x += Math.cos(a.angle) * walk;
          a.y += Math.sin(a.angle) * walk;
          // hellfire bolts
          if (a.shootCooldown <= 0 && prey.dist < 320) {
            a.shootCooldown = 16 + Math.floor(Math.random() * 10);
            const ang = a.angle + (Math.random() - 0.5) * 0.1;
            spawnProjectile(
              a.x + Math.cos(a.angle) * 16,
              a.y + Math.sin(a.angle) * 16,
              ang,
              "demon",
              "demon",
              a.damage || 1.4
            );
            beep(90, 0.05, "sawtooth", 0.05);
            soundFlameCrackle();
          }
          // claw melee
          if (prey.dist < 32) {
            a.clawT = 8;
            damageAgent(prey.agent, (a.damage || 1.4) + 0.5, "slash");
            applyBurn(prey.agent, { hitDmg: 0.15, duration: 90 });
            paintCircle(prey.agent.x, prey.agent.y, 6, "#000");
          }
        } else {
          a.state = "walk";
          if (Math.random() < 0.02) a.turn = (Math.random() - 0.5) * 0.08;
          a.angle += a.turn || 0;
          a.x += Math.cos(a.angle) * a.speed * 0.55;
          a.y += Math.sin(a.angle) * a.speed * 0.55;
        }
        clampAgentBounds(a, w, h);
        continue;
      }

      // ── T-800: weak alone — light damage, short bursts (deploy many) ──
      if (a.kind === "optimus") {
        a.shootCooldown = Math.max(0, (a.shootCooldown || 0) - 1);
        a.stepPhase = (a.stepPhase || 0) + 0.26;
        // resist UFO tractor — thrash & fire while locked, but beam holds full 3s
        if (a.abductLift || a.abductPull > 0) {
          a.abductLift = Math.max(0, (a.abductLift || 0) - 1);
          // struggle shake (position is driven by UFO beam each frame)
          a.x += (Math.random() - 0.5) * 1.2;
          a.y += (Math.random() - 0.5) * 0.8;
          if (a.shootCooldown <= 0) {
            a.shootCooldown = 14;
            const up = findNearestAgent(a, (p) => p.kind === "ufo" && p.abductTarget === a);
            if (up) {
              const ang = Math.atan2(up.agent.y - a.y, up.agent.x - a.x);
              spawnProjectile(a.x, a.y - 8, ang, "t800", "optimus", a.damage || 1);
              soundMachineGun();
              damageAgent(up.agent, 0.35, "blast");
              // do NOT cancel beam early — full 3s resist then UFO AI breaks free
            }
          }
        }
        // ally of anteater & Jesus — don't hunt them; fights Iron Man
        const prey = findNearestAgent(
          a,
          (p) => p.kind !== "optimus" && p.kind !== "anteater" && p.kind !== "jesus"
        );
        if (prey) {
          const desired = Math.atan2(prey.agent.y - a.y, prey.agent.x - a.x);
          a.angle = lerpAngle(a.angle, desired, 0.22);
          a.state = "hunt";
          const walk = prey.dist > 45 ? a.speed : a.speed * 0.55;
          a.x += Math.cos(a.angle) * walk;
          a.y += Math.sin(a.angle) * walk;
          if (a.shootCooldown <= 0 && prey.dist < 360) {
            a.burstLeft = a.burstLeft > 0 ? a.burstLeft - 1 : 2;
            if (a.burstLeft > 0) a.shootCooldown = 5;
            else {
              a.shootCooldown = 18;
              a.burstLeft = 0;
            }
            const ang = a.angle + (Math.random() - 0.5) * 0.12;
            const mx = a.x + Math.cos(a.angle) * 16;
            const my = a.y + Math.sin(a.angle) * 16;
            spawnProjectile(mx, my, ang, "t800", "optimus", a.damage || 1);
            soundMachineGun();
            paintCircle(mx, my, 2, "#000");
          }
          if (prey.dist < 26) {
            damageAgent(prey.agent, (a.damage || 1) + 0.5, "robot");
            paintCircle(prey.agent.x, prey.agent.y, 8, "#000");
          }
        } else {
          a.state = "walk";
          if (Math.random() < 0.02) a.turn = (Math.random() - 0.5) * 0.08;
          a.angle += a.turn || 0;
          a.x += Math.cos(a.angle) * a.speed * 0.55;
          a.y += Math.sin(a.angle) * a.speed * 0.55;
        }
        clampAgentBounds(a, w, h);
        continue;
      }

      // ── US Humvee: long single-file convoy (each follows the one ahead) ──
      if (a.kind === "humvee") {
        a.shootCooldown = Math.max(0, (a.shootCooldown || 0) - 1);
        a.soldierCd = Math.max(0, (a.soldierCd || 0) - 1);
        a.wheelPhase = (a.wheelPhase || 0) + 0.35;
        const enemy = findNearestAgent(a, (p) => isHumveeEnemyAgent(a, p));
        const convoy = getHumveeConvoyOrder();
        const myIdx = convoy.indexOf(a);
        const isLeader = myIdx <= 0;
        const ahead = myIdx > 0 ? convoy[myIdx - 1] : null;
        // spacing grows slightly with position so the tail stays long
        const spacing = 70 + myIdx * 4;

        if (enemy && enemy.dist < (a.huntRange || 520)) {
          const desired = Math.atan2(enemy.agent.y - a.y, enemy.agent.x - a.x);
          a.angle = lerpAngle(a.angle, desired, 0.14);
          a.state = "hunt";
          if (enemy.dist > 120) {
            a.x += Math.cos(a.angle) * a.speed;
            a.y += Math.sin(a.angle) * a.speed;
          } else if (enemy.dist < 70) {
            a.x -= Math.cos(a.angle) * a.speed * 0.35;
            a.y -= Math.sin(a.angle) * a.speed * 0.35;
          } else {
            a.x +=
              Math.cos(a.angle + Math.PI / 2) *
              a.speed *
              0.4 *
              (a.age % 50 < 25 ? 1 : -1);
            a.y +=
              Math.sin(a.angle + Math.PI / 2) *
              a.speed *
              0.4 *
              (a.age % 50 < 25 ? 1 : -1);
          }
          if (a.shootCooldown <= 0 && enemy.dist < 400) {
            a.shootCooldown = 7;
            const ang = a.angle + (Math.random() - 0.5) * 0.08;
            const mx = a.x + Math.cos(a.angle) * 22;
            const my = a.y + Math.sin(a.angle) * 22;
            spawnProjectile(mx, my, ang, "humvee", "humvee", a.damage || 1.2);
            soundMachineGun();
          }
          // even in combat keep a little space so they don't stack
          separateHumvees(a, 52);
        } else if (ahead) {
          // follow the humvee immediately in front → long single-file tail
          const tx = ahead.x - Math.cos(ahead.angle) * spacing;
          const ty = ahead.y - Math.sin(ahead.angle) * spacing;
          const toSlot = Math.hypot(tx - a.x, ty - a.y);
          const gap = Math.hypot(ahead.x - a.x, ahead.y - a.y);
          const desired = Math.atan2(ty - a.y, tx - a.x);
          a.angle = lerpAngle(a.angle, desired, 0.18);
          a.angle = lerpAngle(a.angle, ahead.angle, 0.14);
          a.state = "convoy";

          // brake if too close, speed up if falling behind
          let spd = a.speed * 0.85;
          if (gap < spacing * 0.7) spd = a.speed * 0.12;
          else if (gap < spacing * 0.9) spd = a.speed * 0.4;
          else if (gap > spacing * 1.6) spd = a.speed * 1.25;
          else if (gap > spacing * 1.2) spd = a.speed * 1.05;
          else spd = a.speed * 0.75;

          if (toSlot > 3) {
            a.x += Math.cos(a.angle) * spd;
            a.y += Math.sin(a.angle) * spd;
          }
          separateHumvees(a, spacing * 0.85);
        } else {
          // convoy leader — patrol
          a.state = "walk";
          if (Math.random() < 0.015) a.turn = (Math.random() - 0.5) * 0.05;
          a.angle += a.turn || 0;
          a.x += Math.cos(a.angle) * a.speed * 0.75;
          a.y += Math.sin(a.angle) * a.speed * 0.75;
          if (a.age % 3 === 0) paintSoft(a.x, a.y, 4, 0.15);
          separateHumvees(a, 58);
        }
        clampAgentBounds(a, w, h);
        continue;
      }

      // ── Foot soldier (deployed from humvee) ──
      if (a.kind === "soldier") {
        a.shootCooldown = Math.max(0, (a.shootCooldown || 0) - 1);
        a.stepPhase = (a.stepPhase || 0) + 0.28;
        a.life = (a.life != null ? a.life : 900) - 1;
        if (a.life <= 0) {
          removeAgentRef(a, "fade");
          continue;
        }
        const enemy = findNearestAgent(a, (p) => isHumveeEnemyAgent(a, p));
        if (enemy && enemy.dist < (a.huntRange || 380)) {
          const desired = Math.atan2(enemy.agent.y - a.y, enemy.agent.x - a.x);
          a.angle = lerpAngle(a.angle, desired, 0.2);
          a.state = "hunt";
          if (enemy.dist > 90) {
            a.x += Math.cos(a.angle) * a.speed;
            a.y += Math.sin(a.angle) * a.speed;
          }
          if (a.shootCooldown <= 0 && enemy.dist < 280) {
            a.shootCooldown = 12;
            spawnProjectile(
              a.x + Math.cos(a.angle) * 10,
              a.y + Math.sin(a.angle) * 10,
              a.angle + (Math.random() - 0.5) * 0.1,
              "humvee",
              "soldier",
              a.damage || 0.9
            );
            soundMachineGun();
          }
        } else {
          a.state = "walk";
          a.angle += (Math.random() - 0.5) * 0.05;
          a.x += Math.cos(a.angle) * a.speed * 0.5;
          a.y += Math.sin(a.angle) * a.speed * 0.5;
        }
        clampAgentBounds(a, w, h);
        continue;
      }

      // ── Iron Man: follows mouse, repulsor fire at cursor / range threats ──
      if (a.kind === "ironman") {
        a.shootCooldown = Math.max(0, (a.shootCooldown || 0) - 1);
        if (a.repulsorFlash > 0) a.repulsorFlash--;
        a.flyBob = (a.flyBob || 0) + 0.18;
        a.stepPhase = a.flyBob;
        a.thrusterT = (a.thrusterT || 0) + 1;

        // follow mouse with hover offset (flies near cursor)
        const tx = mouseX + (a.hoverOffX || 0);
        const ty = mouseY + (a.hoverOffY || -30);
        const dx = tx - a.x;
        const dy = ty - a.y;
        const distMouse = Math.hypot(dx, dy) || 1;
        const bob = Math.sin(a.flyBob) * 2.2;
        if (distMouse > 36) {
          const spd = Math.min(a.speed, distMouse * 0.14);
          a.x += (dx / distMouse) * spd;
          a.y += (dy / distMouse) * spd + bob * 0.08;
          a.state = "fly";
        } else {
          // hover drift near mouse
          a.x += Math.cos(a.flyBob * 0.7) * 0.35;
          a.y += Math.sin(a.flyBob) * 0.45 + bob * 0.05;
          a.state = "hover";
        }

        // 1) target under cursor (including military — firing turns them hostile)
        let target = null;
        let targetDist = 9999;
        const cursorR = 42;
        for (let j = 0; j < agents.length; j++) {
          const p = agents[j];
          if (p === a) continue;
          const dCur = Math.hypot(p.x - mouseX, p.y - mouseY);
          if (dCur > cursorR + (p.hitR || 8)) continue;
          // under mouse: any hostile OR military (so player can deliberately open fire)
          const valid =
            isIronmanEnemy(a, p) ||
            isHumanMilitary(p.kind) ||
            isAnimalKind(p.kind) ||
            p.kind === "optimus" ||
            p.kind === "swarm" ||
            p.kind === "ufo" ||
            p.kind === "demon" ||
            p.kind === "dragon" ||
            p.kind === "warrior";
          if (!valid || p.kind === "jesus" || p.kind === "ironman") continue;
          if (dCur < targetDist) {
            target = p;
            targetDist = Math.hypot(p.x - a.x, p.y - a.y);
          }
        }

        // 2) nearest combat threat / animal in range (not friendly military)
        if (!target) {
          const near = findNearestAgent(a, (p) => isIronmanEnemy(a, p));
          if (near && near.dist < (a.huntRange || 340)) {
            target = near.agent;
            targetDist = near.dist;
          }
        }

        // 3) anything that got very close (ambush)
        if (!target) {
          const ambush = findNearestAgent(
            a,
            (p) =>
              p.kind !== "ironman" &&
              p.kind !== "jesus" &&
              (isIronmanEnemy(a, p) || isAnimalKind(p.kind) || p.kind === "optimus")
          );
          if (ambush && ambush.dist < 70) {
            target = ambush.agent;
            targetDist = ambush.dist;
          }
        }

        if (target) {
          const aim = Math.atan2(target.y - a.y, target.x - a.x);
          a.angle = lerpAngle(a.angle, aim, 0.28);
          const shootRange = target.kind === "optimus" ? 300 : 320;
          const minRange = 28;
          if (a.shootCooldown <= 0 && targetDist < shootRange && targetDist > minRange * 0.35) {
            // T-800 duel: slightly slower cadence so the fight lasts a few seconds
            a.shootCooldown = target.kind === "optimus" ? 7 : 5;
            a.repulsorFlash = 6;
            const hx = a.x + Math.cos(a.angle) * 16;
            const hy = a.y + Math.sin(a.angle) * 16;
            const ang = a.angle + (Math.random() - 0.5) * 0.04;
            const dmg =
              target.kind === "optimus"
                ? 0.85
                : target.kind === "dragon" || target.kind === "ufo"
                  ? 1.35
                  : a.damage || 1.15;
            spawnProjectile(hx, hy, ang, "ironman", "ironman", dmg);
            // dual palm blast visual
            if (target.kind === "optimus" || targetDist < 160) {
              spawnProjectile(
                a.x + Math.cos(a.angle + 0.35) * 12,
                a.y + Math.sin(a.angle + 0.35) * 12,
                ang + 0.05,
                "ironman",
                "ironman",
                dmg * 0.55
              );
            }
            playSfx("laser", { volume: 0.28, minGap: 45, maxMs: 120 }) || playLaserSynth();
            beep(1400 + Math.random() * 400, 0.03, "sine", 0.035);
          }
          // close-range thruster punch
          if (targetDist < 30 && a.shootCooldown <= 2) {
            damageAgent(target, 0.45, "repulsor");
            markIronmanMilitaryHostile(a, target);
            paintCircle(target.x, target.y, 5, "#000");
          }
        } else {
          // aim toward mouse when idle
          a.angle = lerpAngle(a.angle, Math.atan2(mouseY - a.y, mouseX - a.x), 0.12);
        }

        clampAgentBounds(a, w, h);
        continue;
      }

      // ── Alien disc (UFO): fly, abduct, shield ──
      if (a.kind === "ufo") {
        a.shootCooldown = Math.max(0, (a.shootCooldown || 0) - 1);
        a.abductCd = Math.max(0, (a.abductCd || 0) - 1);
        a.stepPhase = (a.stepPhase || 0) + 0.12;
        if (a.shieldFlash > 0) a.shieldFlash--;
        // slow shield regen
        if ((a.shield || 0) < (a.maxShield || 10) && a.age % 40 === 0) {
          a.shield = Math.min(a.maxShield || 10, (a.shield || 0) + 0.5);
        }
        // hover bob
        a.bob += 0.1;
        const hover = Math.sin(a.bob) * 3;

        // Continue / manage abduction beam (triangular tractor, ~3 seconds)
        const ABDUCT_FRAMES = a.abductDur || 180;
        let beamTarget = a.abductTarget;
        if (beamTarget && agents.indexOf(beamTarget) < 0) {
          beamTarget = null;
          a.abductTarget = null;
          a.beamT = 0;
        }
        if (beamTarget) {
          a.beamT = (a.beamT || 0) + 1;
          const progress = Math.min(1, a.beamT / ABDUCT_FRAMES);
          // smoothstep — slow start, fast mid, ease into ship
          const ease = progress * progress * (3 - 2 * progress);
          const destX = a.x;
          const destY = a.y + 14 + hover;
          // lock start pos once
          if (a.beamT === 1) {
            a.abductStartX = beamTarget.x;
            a.abductStartY = beamTarget.y;
          }
          const sx = a.abductStartX != null ? a.abductStartX : beamTarget.x;
          const sy = a.abductStartY != null ? a.abductStartY : beamTarget.y;
          // pull victim from distance along the ray
          beamTarget.x = sx + (destX - sx) * ease;
          beamTarget.y = sy + (destY - sy) * ease;
          beamTarget.freezeTimer = 8;
          beamTarget.angle = (beamTarget.angle || 0) + 0.12 + progress * 0.2;
          beamTarget.abductPull = progress; // for draw shrink
          // UFO holds position / slight hover toward mid-point
          const midX = (sx + destX) * 0.5;
          const midY = (sy + destY) * 0.5 - 30;
          a.x += (midX - a.x) * 0.02;
          a.y += (midY - a.y) * 0.02 + hover * 0.08;
          a.state = "abduct";

          // T-800 fights the beam the whole 3s then breaks free
          if (beamTarget.kind === "optimus") {
            beamTarget.abductLift = Math.min(60, (beamTarget.abductLift || 0) + 1);
            if (a.beamT >= ABDUCT_FRAMES) {
              a.beamT = 0;
              a.abductTarget = null;
              a.abductCd = 90;
              beamTarget.abductLift = 0;
              beamTarget.abductPull = 0;
              damageAgent(a, 1.5, "blast");
              a.shieldFlash = 18;
              beep(200, 0.1, "sawtooth", 0.06);
            }
          } else if (a.beamT >= ABDUCT_FRAMES) {
            // swallowed after full 3s pull
            removeAgentRef(beamTarget, "abduct");
            a.abductTarget = null;
            a.beamT = 0;
            a.abductCd = 80;
            beep(900, 0.1, "sine", 0.06);
            beep(1200, 0.08, "sine", 0.04);
            paintCircle(a.x, a.y + 16, 12, "#000");
          }
          clampAgentBounds(a, w, h);
          continue;
        }

        // Prefer abduct from range (triangular beam reaches out)
        const abductPrey = findNearestAgent(
          a,
          (p) =>
            p.kind === "ant" ||
            p.kind === "anteater" ||
            p.kind === "warrior" ||
            p.kind === "humvee" ||
            p.kind === "soldier" ||
            p.kind === "optimus" ||
            p.kind === "worm"
        );
        const shootPrey = findNearestAgent(
          a,
          (p) =>
            p.kind === "humvee" ||
            p.kind === "warrior" ||
            p.kind === "soldier" ||
            p.kind === "optimus" ||
            p.kind === "dragon"
        );

        // lock beam from distance — no need to get close
        if (abductPrey && a.abductCd <= 0 && abductPrey.dist < 340) {
          const desired = Math.atan2(abductPrey.agent.y - a.y, abductPrey.agent.x - a.x);
          a.angle = lerpAngle(a.angle, desired, 0.1);
          a.state = "hunt";
          // stay back a bit so the long triangular ray is visible
          if (abductPrey.dist > 200) {
            a.x += Math.cos(a.angle) * a.speed * 0.7;
            a.y += Math.sin(a.angle) * a.speed * 0.55 + hover * 0.12;
          } else if (abductPrey.dist < 90) {
            a.x -= Math.cos(a.angle) * a.speed * 0.4;
            a.y -= Math.sin(a.angle) * a.speed * 0.3;
          } else {
            // fire triangular tractor from range (~3s pull)
            a.abductTarget = abductPrey.agent;
            a.beamT = 1;
            a.abductStartX = abductPrey.agent.x;
            a.abductStartY = abductPrey.agent.y;
            a.abductDur = 180; // 3 seconds @ 60fps
            abductPrey.agent.abductPull = 0;
            playSfx("laser", { volume: 0.35, minGap: 80, maxMs: 200 }) || playLaserSynth();
            beep(660, 0.06, "sine", 0.04);
          }
        } else if (shootPrey && shootPrey.dist < 480) {
          const desired = Math.atan2(shootPrey.agent.y - a.y, shootPrey.agent.x - a.x);
          a.angle = lerpAngle(a.angle, desired, 0.12);
          a.state = "hunt";
          if (shootPrey.dist > 160) {
            a.x += Math.cos(a.angle) * a.speed;
            a.y += Math.sin(a.angle) * a.speed * 0.85 + hover * 0.1;
          } else {
            a.x += Math.cos(a.angle + Math.PI / 2) * a.speed * 0.5 * (a.age % 60 < 30 ? 1 : -1);
            a.y += Math.sin(a.angle + Math.PI / 2) * a.speed * 0.35;
          }
          if (a.shootCooldown <= 0 && shootPrey.dist < 340) {
            a.shootCooldown = 22;
            spawnProjectile(
              a.x,
              a.y + 12,
              a.angle + (Math.random() - 0.5) * 0.05,
              "alien",
              "ufo",
              a.damage || 1.5
            );
            playSfx("laser", { volume: 0.55, minGap: 40, maxMs: 220 }) || playLaserSynth();
          }
        } else {
          a.state = "walk";
          if (Math.random() < 0.02) a.turn = (Math.random() - 0.5) * 0.08;
          a.angle += (a.turn || 0) + Math.sin(a.age * 0.03) * 0.02;
          a.x += Math.cos(a.angle) * a.speed * 0.75;
          a.y += Math.sin(a.angle) * a.speed * 0.55 + hover * 0.2;
        }
        clampAgentBounds(a, w, h);
        continue;
      }

      // ── Dragon: enemy of all, fire breath ──
      if (a.kind === "dragon") {
        a.breathCd = Math.max(0, (a.breathCd || 0) - 1);
        if (a.breathT > 0) a.breathT--;
        a.wingPhase = (a.wingPhase || 0) + 0.2;
        a.stepPhase = a.wingPhase;
        // ally of anteater & Jesus
        const prey = findNearestAgent(
          a,
          (p) => p.kind !== "dragon" && p.kind !== "anteater" && p.kind !== "jesus"
        );
        if (prey) {
          const desired = Math.atan2(prey.agent.y - a.y, prey.agent.x - a.x);
          a.angle = lerpAngle(a.angle, desired, 0.12);
          a.state = "hunt";
          const walk = prey.dist > 90 ? a.speed : a.speed * 0.5;
          a.x += Math.cos(a.angle) * walk;
          a.y += Math.sin(a.angle) * walk * 0.9;
          if (a.breathCd <= 0 && prey.dist < 220) {
            a.breathCd = 28;
            a.breathT = 16;
            // fire cone
            const mx = a.x + Math.cos(a.angle) * 30;
            const my = a.y + Math.sin(a.angle) * 30;
            spawnFlameJet(mx, my, a.angle, 1.2);
            spawnFire(mx + Math.cos(a.angle) * 40, my + Math.sin(a.angle) * 40, {
              intensity: 0.9,
              life: 40,
              radius: 20,
              soft: true,
              ang: a.angle,
            });
            burnAgentsInRadius(mx, my, 36, 0.22);
            for (let b = 1; b <= 4; b++) {
              burnAgentsInRadius(
                a.x + Math.cos(a.angle) * (30 + b * 28),
                a.y + Math.sin(a.angle) * (30 + b * 28),
                22,
                0.15
              );
            }
            soundFlameCrackle();
            beep(90, 0.08, "sawtooth", 0.05);
          }
          if (prey.dist < 40) {
            applyBurn(prey.agent, { hitDmg: 0.3, duration: 120 });
            damageAgent(prey.agent, 0.4, "burn");
          }
        } else {
          a.state = "walk";
          if (Math.random() < 0.02) a.turn = (Math.random() - 0.5) * 0.05;
          a.angle += a.turn || 0;
          a.x += Math.cos(a.angle) * a.speed * 0.6;
          a.y += Math.sin(a.angle) * a.speed * 0.5;
        }
        clampAgentBounds(a, w, h);
        continue;
      }

      // ── Sword warrior: melee — on foot, struggles vs flying UFO ──
      if (a.kind === "warrior") {
        a.swingCooldown = Math.max(0, (a.swingCooldown || 0) - 1);
        if (a.slashT > 0) a.slashT--;
        a.stepPhase = (a.stepPhase || 0) + 0.24;
        // allies with humvee — eat anteaters; fight demons; can't reach flying disc well
        const prey = findNearestAgent(
          a,
          (p) =>
            p.kind === "swarm" ||
            p.kind === "worm" ||
            p.kind === "ant" ||
            p.kind === "optimus" ||
            p.kind === "dragon" ||
            p.kind === "anteater" ||
            p.kind === "demon" ||
            p.kind === "ironman" ||
            (p.kind === "ufo" && Math.hypot(p.x - a.x, p.y - a.y) < 50)
        );
        if (prey) {
          const desired = Math.atan2(prey.agent.y - a.y, prey.agent.x - a.x);
          a.angle = lerpAngle(a.angle, desired, 0.18);
          a.state = "hunt";
          a.x += Math.cos(a.angle) * a.speed;
          a.y += Math.sin(a.angle) * a.speed;
          // UFO is flying — warrior rarely connects (only if very close)
          const canHitUfo = prey.agent.kind !== "ufo" || prey.dist < 38;
          if (canHitUfo && prey.dist < 42 && a.swingCooldown <= 0) {
            a.swingCooldown = 12;
            a.slashT = 12;
            soundSword();
            const slashR = 48;
            for (let j = agents.length - 1; j >= 0; j--) {
              const t = agents[j];
              if (t === a) continue;
              if (
                t.kind !== "swarm" &&
                t.kind !== "worm" &&
                t.kind !== "ant" &&
                t.kind !== "optimus" &&
                t.kind !== "dragon" &&
                t.kind !== "anteater" &&
                t.kind !== "demon" &&
                t.kind !== "ironman" &&
                t.kind !== "ufo"
              ) {
                continue;
              }
              const d = Math.hypot(t.x - a.x, t.y - a.y);
              if (d > slashR) continue;
              if (t.kind === "ufo" && d > 40) continue;
              let angTo = Math.atan2(t.y - a.y, t.x - a.x);
              let da = angTo - a.angle;
              while (da > Math.PI) da -= Math.PI * 2;
              while (da < -Math.PI) da += Math.PI * 2;
              if (Math.abs(da) < 1.25) {
                const dmg =
                  (a.damage || 4) +
                  (t.kind === "swarm" ? 2 : 0) +
                  (t.kind === "anteater" ? 1 : 0) +
                  (t.kind === "demon" ? 1.5 : 0);
                damageAgent(t, dmg, "slash");
                paintLine(a.x, a.y, t.x, t.y, 2.5, "#000");
              }
            }
            const sa = a.angle - 0.9;
            const ea = a.angle + 0.9;
            for (let s = 0; s < 6; s++) {
              const t = s / 5;
              const ang = sa + (ea - sa) * t;
              paintCircle(
                a.x + Math.cos(ang) * 28,
                a.y + Math.sin(ang) * 28,
                2,
                "#000"
              );
            }
          }
        } else {
          a.state = "walk";
          if (Math.random() < 0.02) a.turn = (Math.random() - 0.5) * 0.1;
          a.angle += a.turn || 0;
          a.x += Math.cos(a.angle) * a.speed * 0.5;
          a.y += Math.sin(a.angle) * a.speed * 0.5;
        }
        clampAgentBounds(a, w, h);
        continue;
      }

      // ── Alien grey: hunts with laser gun ──
      if (a.kind === "swarm") {
        a.shootCooldown = Math.max(0, (a.shootCooldown || 0) - 1);
        const prey = findNearestAgent(
          a,
          (p) =>
            p.kind === "ant" ||
            p.kind === "worm" ||
            p.kind === "optimus" ||
            p.kind === "warrior" ||
            p.kind === "humvee" ||
            p.kind === "soldier" ||
            p.kind === "dragon"
        );
        if (prey && prey.dist < (a.huntRange || 480)) {
          const desired = Math.atan2(prey.agent.y - a.y, prey.agent.x - a.x);
          a.angle = lerpAngle(a.angle, desired, 0.12);
          a.state = "hunt";
          if (prey.dist > 140) {
            a.x += Math.cos(a.angle) * a.speed;
            a.y += Math.sin(a.angle) * a.speed;
          } else if (prey.dist < 70) {
            a.x -= Math.cos(a.angle) * a.speed * 0.5;
            a.y -= Math.sin(a.angle) * a.speed * 0.5;
          } else {
            a.x += Math.cos(a.angle + Math.PI / 2) * a.speed * 0.35 * (a.age % 40 < 20 ? 1 : -1);
            a.y += Math.sin(a.angle + Math.PI / 2) * a.speed * 0.35 * (a.age % 40 < 20 ? 1 : -1);
          }
          // much slower / weaker vs T-800 tank
          const vsTank = prey.agent.kind === "optimus";
          if (a.shootCooldown <= 0 && prey.dist < (vsTank ? 240 : 300)) {
            a.shootCooldown = vsTank
              ? 48 + Math.floor(Math.random() * 24)
              : 26 + Math.floor(Math.random() * 16);
            const ang = a.angle + (Math.random() - 0.5) * (vsTank ? 0.18 : 0.06);
            const mx = a.x + Math.cos(a.angle) * 14;
            const my = a.y + Math.sin(a.angle) * 14;
            spawnProjectile(mx, my, ang, "alien", "swarm", vsTank ? 0.5 : 1);
            playSfx("laser", { volume: 0.5, minGap: 50, maxMs: 220 }) || playLaserSynth();
          }
        } else {
          a.state = "walk";
          if (Math.random() < 0.015) a.turn = (Math.random() - 0.5) * 0.06;
          a.angle += (a.turn || 0) + Math.sin(a.age * 0.04) * 0.01;
          a.x += Math.cos(a.angle) * a.speed * 0.7;
          a.y += Math.sin(a.angle) * a.speed * 0.7;
          a.nibbleCooldown = (a.nibbleCooldown || 0) - 1;
          if (a.nibbleCooldown <= 0) {
            a.nibbleCooldown = 8 + Math.floor(Math.random() * 10);
            agentNibble(a);
          }
        }
        clampAgentBounds(a, w, h);
        continue;
      }

      // ── Anteater (oso hormiguero): eats ants & worms; ally of rest ──
      if (a.kind === "anteater") {
        a.stepPhase = (a.stepPhase || 0) + 0.2;
        if (a.tongueT > 0) a.tongueT--;
        if (a.snoutT > 0) a.snoutT--;
        const prey = findNearestAgent(
          a,
          (p) => p.kind === "ant" || p.kind === "worm"
        );
        if (prey && prey.dist < (a.huntRange || 360)) {
          const desired = Math.atan2(prey.agent.y - a.y, prey.agent.x - a.x);
          a.angle = lerpAngle(a.angle, desired, 0.16);
          a.state = "hunt";
          a.x += Math.cos(a.angle) * a.speed * 1.1;
          a.y += Math.sin(a.angle) * a.speed * 1.1;
          // tongue / snout eat
          if (prey.dist < 36) {
            a.tongueT = 10;
            a.snoutT = 8;
            paintLine(a.x, a.y, prey.agent.x, prey.agent.y, 2, "#000");
            // gulp — kill ants in one, damage worms
            if (prey.agent.kind === "ant") {
              removeAgentRef(prey.agent, "eat");
              agentNibble(a);
              soundBite("ant");
              beep(180, 0.05, "triangle", 0.04);
            } else if (prey.dist < 28) {
              if (damageAgent(prey.agent, a.damage || 2, "eat")) {
                agentNibble(a);
                beep(140, 0.06, "sine", 0.04);
              }
              soundBite("worm");
            }
          }
        } else {
          a.state = "walk";
          if (Math.random() < 0.018) a.turn = (Math.random() - 0.5) * 0.07;
          a.angle += a.turn || 0;
          a.x += Math.cos(a.angle) * a.speed * 0.65;
          a.y += Math.sin(a.angle) * a.speed * 0.65;
          // light forage nibble
          if (a.age % 20 === 0) {
            paintSoft(a.x, a.y, 3, 0.12);
          }
        }
        clampAgentBounds(a, w, h);
        continue;
      }

      // ── Ant / worm wander AI ──
      if (a.state === "pause") {
        a.pauseTimer--;
        if (a.pauseTimer <= 0) {
          a.state = Math.random() < 0.45 ? "turn" : "walk";
          if (a.state === "turn") {
            a.turn = (Math.random() - 0.5) * 0.12;
            a.pauseTimer = 18 + Math.floor(Math.random() * 28);
          }
        }
      } else if (a.state === "turn") {
        a.angle += a.turn;
        a.pauseTimer--;
        if (a.pauseTimer <= 0) {
          a.state = "walk";
          a.turn = (Math.random() - 0.5) * 0.03;
        }
        a.x += Math.cos(a.angle) * a.speed * 0.25;
        a.y += Math.sin(a.angle) * a.speed * 0.25;
      } else {
        if (Math.random() < 0.012) {
          a.state = "pause";
          a.pauseTimer = 25 + Math.floor(Math.random() * 55);
        } else if (Math.random() < 0.018) {
          a.turn = (Math.random() - 0.5) * 0.06;
        } else if (Math.random() < 0.008) {
          a.angle += (Math.random() - 0.5) * 0.9;
        }
        a.angle += a.turn + Math.sin(a.age * 0.03 + a.bob) * 0.012;
        a.x += Math.cos(a.angle) * a.speed;
        a.y += Math.sin(a.angle) * a.speed;
      }

      clampAgentBounds(a, w, h);

      // nibble + bite sounds
      if (a.state === "walk" || a.state === "turn") {
        a.nibbleCooldown--;
        if (a.kind === "worm") {
          a.history.push({ x: a.x, y: a.y, ang: a.angle });
          if (a.history.length > a.trail) a.history.shift();
          if (a.age % 4 === 0) {
            agentNibble(a);
          }
        } else if (a.nibbleCooldown <= 0) {
          a.nibbleCooldown = 6 + Math.floor(Math.random() * 10);
          agentNibble(a);
        }
      }
    }
  }

  function killAgentsInRadius(x, y, r, cause) {
    let killed = 0;
    for (let i = agents.length - 1; i >= 0; i--) {
      const a = agents[i];
      const d = Math.hypot(a.x - x, a.y - y);
      if (d <= r + (a.hitR || 8)) {
        spawnDeath(a, cause || "blast");
        agents.splice(i, 1);
        killed++;
      }
    }
    return killed;
  }

  function killAgentsAlongLine(x0, y0, x1, y1, halfW, cause) {
    let killed = 0;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len2 = dx * dx + dy * dy || 1;
    for (let i = agents.length - 1; i >= 0; i--) {
      const a = agents[i];
      let t = ((a.x - x0) * dx + (a.y - y0) * dy) / len2;
      t = Math.max(0, Math.min(1, t));
      const px = x0 + t * dx;
      const py = y0 + t * dy;
      if (Math.hypot(a.x - px, a.y - py) <= halfW + (a.hitR || 8)) {
        spawnDeath(a, cause || "cut");
        agents.splice(i, 1);
        killed++;
      }
    }
    return killed;
  }

  function paintBloodSplat(x, y, kind) {
    // permanent gore on destruction canvas
    if (kind === "ant") {
      for (let i = 0; i < 10; i++) {
        const ang = Math.random() * Math.PI * 2;
        const d = Math.random() * 14;
        const r = 1.5 + Math.random() * 4.5;
        ctx.fillStyle =
          Math.random() < 0.35
            ? "rgba(120,0,10,0.9)"
            : "rgba(160,10,20,0.85)";
        ctx.beginPath();
        ctx.ellipse(
          x + Math.cos(ang) * d,
          y + Math.sin(ang) * d,
          r,
          r * (0.5 + Math.random() * 0.6),
          ang,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      // drip streaks
      ctx.strokeStyle = "rgba(100,0,8,0.75)";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) {
        const ox = (Math.random() - 0.5) * 10;
        ctx.beginPath();
        ctx.moveTo(x + ox, y);
        ctx.quadraticCurveTo(
          x + ox + (Math.random() - 0.5) * 6,
          y + 6 + Math.random() * 8,
          x + ox + (Math.random() - 0.5) * 4,
          y + 12 + Math.random() * 14
        );
        ctx.stroke();
      }
      // dark center
      ctx.fillStyle = "rgba(60,0,5,0.9)";
      ctx.beginPath();
      ctx.arc(x, y, 3.5, 0, Math.PI * 2);
      ctx.fill();
      markCovered(x, y, 12);
    } else if (kind === "swarm") {
      // grey alien ichor
      for (let i = 0; i < 8; i++) {
        const ang = Math.random() * Math.PI * 2;
        const d = Math.random() * 12;
        ctx.fillStyle = "rgba(140,160,170,0.75)";
        ctx.beginPath();
        ctx.arc(x + Math.cos(ang) * d, y + Math.sin(ang) * d, 2 + Math.random() * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      markCovered(x, y, 10);
    } else if (kind === "worm") {
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = "rgba(50,120,40,0.7)";
        ctx.beginPath();
        ctx.arc(
          x + (Math.random() - 0.5) * 16,
          y + (Math.random() - 0.5) * 16,
          2 + Math.random() * 5,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      markCovered(x, y, 12);
    }
  }

  function recordGrave(a) {
    if (!a || !a.kind) return;
    // recently revived souls don't leave a grave if they die again immediately
    // (breaks Jesus revive ↔ kill loops)
    if ((a.reviveGrace || 0) > 0) return;
    if (a.kind === "jesus") return; // Jesus doesn't leave a grave for self-loops
    graves.push({
      kind: a.kind,
      x: a.x,
      y: a.y,
      angle: a.angle || 0,
      scale: a.scale || 1,
      t: 0,
    });
    if (graves.length > 40) graves.shift(); // smaller pool — less chain revive spam
  }

  function findNearestGrave(fromX, fromY) {
    let best = null;
    let bestD = Infinity;
    let bestI = -1;
    for (let i = 0; i < graves.length; i++) {
      const g = graves[i];
      const d = Math.hypot(g.x - fromX, g.y - fromY);
      if (d < bestD) {
        bestD = d;
        best = g;
        bestI = i;
      }
    }
    return best ? { grave: best, dist: bestD, index: bestI } : null;
  }

  function soundHoly() {
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const t = ac.currentTime;
      [523, 659, 784, 1046].forEach(function (freq, i) {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = "sine";
        o.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, t + i * 0.07);
        g.gain.linearRampToValueAtTime(0.07, t + i * 0.07 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.07 + 0.35);
        o.connect(g);
        g.connect(ac.destination);
        o.start(t + i * 0.07);
        o.stop(t + i * 0.07 + 0.4);
      });
    } catch (_) {}
  }

  /** Jesus converts a demon into a swordman with a holy purge animation (~3s) */
  function startConvertDemonEffect(demon, jesus) {
    if (!demon || demon.kind !== "demon") return;
    const dx = demon.x;
    const dy = demon.y;
    const LOCK = 180;
    const particles = [];
    for (let i = 0; i < 36; i++) {
      const ang = (i / 36) * Math.PI * 2;
      particles.push({
        x: dx,
        y: dy,
        vx: Math.cos(ang) * (1.5 + Math.random() * 3),
        vy: Math.sin(ang) * (1.5 + Math.random() * 3) - 1,
        life: 50 + Math.random() * 40,
        maxLife: 60,
        r: 1.5 + Math.random() * 3,
        gold: Math.random() > 0.4,
      });
    }
    // freeze demon in place during full 3s convert
    demon.freezeTimer = LOCK + 10;
    demon.convertLock = true;
    const spawnAt = 100;
    const conv = {
      t: 0,
      maxT: LOCK,
      particles: particles,
      demonRef: demon,
      update: function (e) {
        e.t++;
        if (jesus && agents.indexOf(jesus) >= 0) {
          e.jx = jesus.x;
          e.jy = jesus.y;
        }
        // keep demon stunned
        if (e.demonRef && agents.indexOf(e.demonRef) >= 0) {
          e.demonRef.x = dx;
          e.demonRef.y = dy;
          e.demonRef.freezeTimer = 4;
          e.demonRef.shootCooldown = 99;
        }
        for (let i = e.particles.length - 1; i >= 0; i--) {
          const p = e.particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy -= 0.05;
          p.life--;
          if (p.life <= 0) e.particles.splice(i, 1);
        }
        // purge: remove demon, spawn swordman (mid-late in 3s channel)
        if (e.t === spawnAt) {
          const idx = agents.indexOf(e.demonRef);
          if (idx >= 0) {
            // no grave for redeemed soul
            agents.splice(idx, 1);
          }
          spawnAnt(dx, dy, "warrior");
          const warr = agents[agents.length - 1];
          if (warr) {
            warr.hurtFlash = 16;
            warr.slashT = 12;
            warr.reviveGrace = 180; // 3s — no grave if killed right away
          }
          soundHoly();
          beep(880, 0.12, "sine", 0.06);
          paintSoft(dx, dy, 22, 0.2);
        }
        if (e.t >= e.maxT) e.done = true;
      },
      draw: function (f) {
        const e = conv;
        const pulse = 0.5 + 0.5 * Math.sin(e.t * 0.3);
        const sjx = e.jx != null ? e.jx : jesus.x;
        const sjy = e.jy != null ? e.jy : jesus.y;
        f.save();
        // beam Jesus → demon
        f.strokeStyle = "rgba(255,240,160," + (0.5 + 0.4 * pulse) + ")";
        f.lineWidth = 3 + pulse * 4;
        f.shadowColor = "#ffe060";
        f.shadowBlur = 20;
        f.beginPath();
        f.moveTo(sjx, sjy - 12);
        f.lineTo(dx, dy - 8);
        f.stroke();

        // cage of light around demon
        const cageA =
          e.t < spawnAt ? e.t / spawnAt : Math.max(0, 1 - (e.t - spawnAt) / (e.maxT - spawnAt + 1));
        f.strokeStyle = "rgba(255,220,100," + 0.7 * cageA + ")";
        f.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 + e.t * 0.08;
          f.beginPath();
          f.arc(dx, dy, 18 + pulse * 6, ang, ang + 0.7);
          f.stroke();
        }

        // red→gold color shift orb
        const t = Math.min(1, e.t / spawnAt);
        const r = Math.floor(180 * (1 - t) + 255 * t);
        const g = Math.floor(30 * (1 - t) + 220 * t);
        const b = Math.floor(30 * (1 - t) + 80 * t);
        f.fillStyle = "rgba(" + r + "," + g + "," + b + "," + 0.45 * cageA + ")";
        f.beginPath();
        f.arc(dx, dy - 4, 14 + pulse * 5, 0, Math.PI * 2);
        f.fill();

        // cross stamp
        f.strokeStyle = "rgba(255,255,220," + 0.85 * cageA + ")";
        f.lineWidth = 3;
        f.beginPath();
        f.moveTo(dx, dy - 28);
        f.lineTo(dx, dy + 10);
        f.moveTo(dx - 14, dy - 10);
        f.lineTo(dx + 14, dy - 10);
        f.stroke();

        // 3s progress ring
        f.strokeStyle = "rgba(255,230,120,0.75)";
        f.lineWidth = 3;
        f.beginPath();
        f.arc(dx, dy, 32, -Math.PI / 2, -Math.PI / 2 + (e.t / e.maxT) * Math.PI * 2);
        f.stroke();

        // horn-break particles
        for (let i = 0; i < e.particles.length; i++) {
          const p = e.particles[i];
          const al = Math.max(0, p.life / p.maxLife);
          f.fillStyle = p.gold
            ? "rgba(255,230,120," + al + ")"
            : "rgba(255,60,40," + al * (1 - t) + ")";
          f.beginPath();
          f.arc(p.x, p.y, p.r * al, 0, Math.PI * 2);
          f.fill();
        }

        // flash at conversion
        if (e.t >= spawnAt - 4 && e.t <= spawnAt + 8) {
          const fl = 1 - Math.abs(e.t - spawnAt) / 8;
          f.fillStyle = "rgba(255,255,230," + 0.55 * fl + ")";
          f.beginPath();
          f.arc(dx, dy - 6, 40 + fl * 55, 0, Math.PI * 2);
          f.fill();
        }
        f.shadowBlur = 0;
        f.restore();
      },
    };
    conv.jx = jesus.x;
    conv.jy = jesus.y;
    effects.push(conv);
  }

  function startReviveEffect(grave, jesus, lockFrames) {
    const LOCK = lockFrames || 180;
    const spawnAt = Math.floor(LOCK * 0.55);
    const particles = [];
    for (let i = 0; i < 28; i++) {
      const ang = (i / 28) * Math.PI * 2;
      particles.push({
        x: grave.x,
        y: grave.y,
        vx: Math.cos(ang) * (1 + Math.random() * 2.5),
        vy: Math.sin(ang) * (1 + Math.random() * 2.5) - 1.5,
        life: 50 + Math.random() * 40,
        maxLife: 60,
        r: 1.5 + Math.random() * 3,
      });
    }
    const kind = grave.kind;
    const gx = grave.x;
    const gy = grave.y;
    const jx = jesus.x;
    const jy = jesus.y;
    const gAng = grave.angle || 0;
    const rev = {
      t: 0,
      maxT: LOCK,
      particles: particles,
      update: function (e) {
        e.t++;
        // track Jesus hand position live if still present
        if (jesus && agents.indexOf(jesus) >= 0) {
          e.jx = jesus.x;
          e.jy = jesus.y;
        }
        for (let i = e.particles.length - 1; i >= 0; i--) {
          const p = e.particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy -= 0.06;
          p.life--;
          if (p.life <= 0) e.particles.splice(i, 1);
        }
        // spawn mid-channel (~1.6s into 3s blessing)
        if (e.t === spawnAt) {
          spawnAnt(gx, gy, kind);
          const born = agents[agents.length - 1];
          if (born) {
            born.hurtFlash = 14;
            born.angle = gAng;
            born.freezeTimer = 0;
            born.burnTimer = 0;
            // no grave if they die again within 3s — stops revive-kill loops
            born.reviveGrace = 180;
          }
          soundHoly();
          paintSoft(gx, gy, 18, 0.15);
        }
        if (e.t >= e.maxT) e.done = true;
      },
      draw: function (f) {
        const e = rev;
        const pulse = 0.5 + 0.5 * Math.sin(e.t * 0.25);
        const sjx = e.jx != null ? e.jx : jx;
        const sjy = e.jy != null ? e.jy : jy;
        const angTo = Math.atan2(gy - sjy, gx - sjx);
        const handX = sjx + Math.cos(angTo) * 18;
        const handY = sjy + Math.sin(angTo) * 18 - 10;
        f.save();
        const progress = e.t / e.maxT;
        f.strokeStyle =
          "rgba(255,230,120," + (0.45 + 0.4 * pulse) * Math.max(0.25, 1 - progress * 0.5) + ")";
        f.lineWidth = 2.5 + pulse * 3;
        f.shadowColor = "#ffd700";
        f.shadowBlur = 18;
        f.beginPath();
        f.moveTo(handX, handY);
        f.lineTo(gx, gy - 10 - e.t * 0.18);
        f.stroke();

        // golden pillar of light over full 3s
        const pillarH = 24 + Math.min(120, e.t * 1.1);
        const pillarA =
          e.t < spawnAt
            ? e.t / spawnAt
            : Math.max(0.15, 1 - (e.t - spawnAt) / (e.maxT - spawnAt + 1));
        const pg = f.createLinearGradient(gx, gy - pillarH, gx, gy + 10);
        pg.addColorStop(0, "rgba(255,255,220,0)");
        pg.addColorStop(0.35, "rgba(255,240,160," + 0.65 * pillarA + ")");
        pg.addColorStop(1, "rgba(255,180,40," + 0.3 * pillarA + ")");
        f.fillStyle = pg;
        f.beginPath();
        f.moveTo(gx - 10 - pulse * 5, gy + 8);
        f.lineTo(gx - 16 - pulse * 7, gy - pillarH);
        f.lineTo(gx + 16 + pulse * 7, gy - pillarH);
        f.lineTo(gx + 10 + pulse * 5, gy + 8);
        f.closePath();
        f.fill();

        // glowing cross
        f.strokeStyle = "rgba(255,255,220," + 0.75 * pillarA * pulse + ")";
        f.lineWidth = 2.5;
        f.lineCap = "round";
        f.beginPath();
        f.moveTo(gx, gy - pillarH * 0.15);
        f.lineTo(gx, gy - pillarH * 0.9);
        f.moveTo(gx - 14, gy - pillarH * 0.48);
        f.lineTo(gx + 14, gy - pillarH * 0.48);
        f.stroke();

        // 3s progress ring — only one soul at a time
        f.strokeStyle = "rgba(255,230,120,0.8)";
        f.lineWidth = 3;
        f.beginPath();
        f.arc(gx, gy, 30, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
        f.stroke();

        // rising silhouette until spawn
        if (e.t < spawnAt) {
          const rise = e.t * 0.55;
          f.globalAlpha = 0.4 * pillarA;
          f.fillStyle = "#ffe680";
          f.beginPath();
          f.ellipse(gx, gy - 5 - rise, 7, 11, 0, 0, Math.PI * 2);
          f.fill();
          f.beginPath();
          f.arc(gx, gy - 18 - rise, 5, 0, Math.PI * 2);
          f.fill();
          f.globalAlpha = 1;
        }

        // expanding ground rings
        f.strokeStyle = "rgba(255,220,100," + 0.55 * pillarA + ")";
        f.lineWidth = 2;
        f.beginPath();
        f.arc(gx, gy, 12 + e.t * 0.35, 0, Math.PI * 2);
        f.stroke();
        f.strokeStyle = "rgba(255,255,200," + 0.25 * pillarA + ")";
        f.beginPath();
        f.arc(gx, gy, 22 + e.t * 0.45, 0, Math.PI * 2);
        f.stroke();

        for (let i = 0; i < e.particles.length; i++) {
          const p = e.particles[i];
          const al = Math.max(0, p.life / p.maxLife);
          f.fillStyle = "rgba(255,240,160," + al + ")";
          f.beginPath();
          f.arc(p.x, p.y, p.r * al, 0, Math.PI * 2);
          f.fill();
        }

        if (e.t >= spawnAt - 4 && e.t <= spawnAt + 10) {
          const fl = 1 - Math.abs(e.t - spawnAt) / 10;
          f.fillStyle = "rgba(255,255,230," + 0.5 * fl + ")";
          f.beginPath();
          f.arc(gx, gy - 14, 35 + fl * 50, 0, Math.PI * 2);
          f.fill();
        }
        f.shadowBlur = 0;
        f.restore();
      },
    };
    rev.jx = jx;
    rev.jy = jy;
    effects.push(rev);
  }

  function spawnDeath(a, cause) {
    // always record for resurrection (except pure fade soldiers optional)
    if (cause !== "fade") {
      recordGrave(a);
    }
    if (cause === "abduct" || cause === "fade" || cause === "eat") {
      // no gore for beam lift / soldier despawn / anteater gulp
      if (cause === "eat") {
        paintSoft(a.x, a.y, 6, 0.25);
      }
      return;
    }
    const bits = [];
    const n =
      a.kind === "worm"
        ? 12
        : a.kind === "optimus" || a.kind === "dragon" || a.kind === "ironman"
          ? 14
          : a.kind === "humvee" || a.kind === "ufo"
            ? 12
            : a.kind === "warrior"
              ? 10
              : 7;
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const sp = 0.8 + Math.random() * 2.5;
      bits.push({
        x: a.x,
        y: a.y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 0.5,
        r: 1.5 + Math.random() * 2.5,
        life: 18 + Math.floor(Math.random() * 14),
      });
    }
    deaths.push({
      x: a.x,
      y: a.y,
      kind: a.kind,
      cause: cause || "blast",
      t: 0,
      maxT: 28,
      bits,
      angle: a.angle,
      scale: a.scale || 1,
    });

    // permanent blood / goo marks
    if (a.kind === "ant" || a.kind === "warrior") {
      paintBloodSplat(a.x, a.y, "ant");
    } else if (a.kind === "swarm" || a.kind === "worm") {
      paintBloodSplat(a.x, a.y, a.kind);
    }

    if (cause === "fire" || cause === "burn") {
      paintCircle(a.x, a.y, 3, "#000");
    }
  }

  function updateDeaths() {
    for (let i = deaths.length - 1; i >= 0; i--) {
      const d = deaths[i];
      d.t++;
      for (const b of d.bits) {
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.12;
        b.life--;
      }
      d.bits = d.bits.filter((b) => b.life > 0);
      if (d.t > d.maxT && d.bits.length === 0) deaths.splice(i, 1);
    }
  }

  function drawDeaths(f) {
    for (const d of deaths) {
      const fade = 1 - d.t / d.maxT;
      // splat ring
      if (d.t < 12) {
        f.strokeStyle =
          d.cause === "fire" || d.cause === "burn"
            ? "rgba(255,120,40," + 0.5 * fade + ")"
            : "rgba(180,40,40," + 0.45 * fade + ")";
        f.lineWidth = 2;
        f.beginPath();
        f.arc(d.x, d.y, 4 + d.t * 1.4, 0, Math.PI * 2);
        f.stroke();
      }
      for (const b of d.bits) {
        const bf = Math.max(0, b.life / 20);
        if (d.kind === "swarm" || d.kind === "ufo")
          f.fillStyle = "rgba(160,170,180," + bf + ")";
        else if (d.kind === "worm") f.fillStyle = "rgba(60,140,70," + bf + ")";
        else if (d.kind === "ant" || d.kind === "warrior" || d.kind === "soldier")
          f.fillStyle = "rgba(180,10,20," + bf + ")";
        else if (d.kind === "optimus") f.fillStyle = "rgba(180,40,40," + bf + ")";
        else if (d.kind === "ironman") f.fillStyle = "rgba(220,160,40," + bf + ")";
        else if (d.kind === "humvee") f.fillStyle = "rgba(80,100,50," + bf + ")";
        else if (d.kind === "dragon") f.fillStyle = "rgba(40,140,50," + bf + ")";
        else if (d.kind === "anteater") f.fillStyle = "rgba(120,80,40," + bf + ")";
        else if (d.kind === "demon") f.fillStyle = "rgba(200,20,30," + bf + ")";
        else f.fillStyle = "rgba(40,20,12," + bf + ")";
        f.beginPath();
        f.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        f.fill();
      }
    }
  }

  function drawDetailedAnt(f, a) {
    const s = (a.scale || 1) * 1.15;
    const leg = Math.sin(a.legPhase) * 0.45;
    const leg2 = Math.sin(a.legPhase + 1.2) * 0.45;
    f.save();
    f.translate(a.x, a.y);
    f.rotate(a.angle);
    f.scale(s, s);
    // shadow
    f.fillStyle = "rgba(0,0,0,0.25)";
    f.beginPath();
    f.ellipse(0, 3, 7, 2.2, 0, 0, Math.PI * 2);
    f.fill();
    // legs
    f.strokeStyle = "#1a1008";
    f.lineWidth = 1.1;
    f.lineCap = "round";
    const legs = [
      [-2, -3, -7, -6 + leg * 4],
      [-2, 0, -8, leg2 * 3],
      [-2, 3, -7, 6 - leg * 4],
      [1, -3, 6, -6 - leg2 * 4],
      [1, 0, 7, -leg * 3],
      [1, 3, 6, 6 + leg2 * 4],
    ];
    for (const L of legs) {
      f.beginPath();
      f.moveTo(L[0], L[1] * 0.35);
      f.lineTo(L[2], L[3]);
      f.stroke();
    }
    // abdomen
    f.fillStyle = a.tint || "#1a0e08";
    f.beginPath();
    f.ellipse(-5.5, 0, 4.2, 3.1, 0, 0, Math.PI * 2);
    f.fill();
    f.fillStyle = "rgba(255,255,255,0.08)";
    f.beginPath();
    f.ellipse(-5.5, -1, 2.5, 1.2, 0, 0, Math.PI * 2);
    f.fill();
    // thorax
    f.fillStyle = "#241408";
    f.beginPath();
    f.ellipse(-0.5, 0, 2.8, 2.3, 0, 0, Math.PI * 2);
    f.fill();
    // head
    f.fillStyle = "#1c1008";
    f.beginPath();
    f.ellipse(3.8, 0, 2.6, 2.2, 0, 0, Math.PI * 2);
    f.fill();
    // eyes
    f.fillStyle = "#111";
    f.beginPath();
    f.arc(5.2, -0.9, 0.7, 0, Math.PI * 2);
    f.arc(5.2, 0.9, 0.7, 0, Math.PI * 2);
    f.fill();
    f.fillStyle = "#f44";
    f.beginPath();
    f.arc(5.35, -0.9, 0.28, 0, Math.PI * 2);
    f.arc(5.35, 0.9, 0.28, 0, Math.PI * 2);
    f.fill();
    // antennae
    f.strokeStyle = "#2a1810";
    f.lineWidth = 0.9;
    f.beginPath();
    f.moveTo(5, -1.2);
    f.quadraticCurveTo(8, -4 + Math.sin(a.age * 0.1) * 0.8, 10, -3.5);
    f.moveTo(5, 1.2);
    f.quadraticCurveTo(8, 4 - Math.sin(a.age * 0.1) * 0.8, 10, 3.5);
    f.stroke();
    f.restore();
  }

  function drawDetailedAlien(f, a) {
    // Classic "grey" — big head, huge black eyes, thin body
    const s = (a.scale || 1) * 1.15;
    const bob = Math.sin(a.bob) * 0.9;
    const leg = Math.sin(a.legPhase) * 1.8;
    const hunt = a.state === "hunt";
    f.save();
    f.translate(a.x, a.y + bob);
    // face aim direction so laser gun points at targets
    f.rotate(a.angle);
    f.scale(s, s);

    // soft ethereal glow
    f.fillStyle = hunt ? "rgba(180,220,255,0.14)" : "rgba(160,170,180,0.1)";
    f.beginPath();
    f.arc(0, -4, 16, 0, Math.PI * 2);
    f.fill();

    // thin legs
    f.strokeStyle = "#7a828c";
    f.lineWidth = 1.8;
    f.lineCap = "round";
    f.beginPath();
    f.moveTo(-3.5, 8);
    f.lineTo(-5, 14 + leg);
    f.moveTo(3.5, 8);
    f.lineTo(5, 14 - leg);
    f.stroke();
    // feet
    f.strokeStyle = "#5a626c";
    f.beginPath();
    f.moveTo(-5, 14 + leg);
    f.lineTo(-7, 15 + leg);
    f.moveTo(5, 14 - leg);
    f.lineTo(7, 15 - leg);
    f.stroke();

    // thin torso
    const bodyG = f.createLinearGradient(0, 2, 0, 12);
    bodyG.addColorStop(0, "#c5cad0");
    bodyG.addColorStop(1, "#8b939c");
    f.fillStyle = bodyG;
    f.beginPath();
    f.ellipse(0, 7, 4.2, 6.5, 0, 0, Math.PI * 2);
    f.fill();
    // chest highlight
    f.fillStyle = "rgba(255,255,255,0.2)";
    f.beginPath();
    f.ellipse(-0.5, 5, 2, 3, 0, 0, Math.PI * 2);
    f.fill();

    // long thin arms
    f.strokeStyle = "#9aa3ad";
    f.lineWidth = 1.6;
    f.beginPath();
    f.moveTo(-4, 4);
    f.quadraticCurveTo(-10, 6 + leg * 0.3, -11, 11);
    f.moveTo(4, 4);
    f.quadraticCurveTo(10, 6 - leg * 0.3, 11, 8);
    f.stroke();
    // laser pistol (forward hand)
    f.fillStyle = "#3a4450";
    f.fillRect(10, 6, 10, 3.2);
    f.fillStyle = "#1a2030";
    f.fillRect(19, 6.6, 5, 2);
    f.fillStyle = hunt ? "#6f6" : "#2a4";
    f.shadowColor = "#0f0";
    f.shadowBlur = hunt ? 6 : 0;
    f.fillRect(23, 7, 2.5, 1.2);
    f.shadowBlur = 0;
    // fingers on gun
    f.strokeStyle = "#8a939c";
    f.lineWidth = 1;
    f.beginPath();
    f.moveTo(-11, 11);
    f.lineTo(-13, 13);
    f.moveTo(-11, 11);
    f.lineTo(-12, 14);
    f.stroke();

    // huge bulbous head (signature grey)
    const headG = f.createRadialGradient(-3, -10, 2, 0, -6, 14);
    headG.addColorStop(0, "#e8ecf0");
    headG.addColorStop(0.55, "#b8c0c8");
    headG.addColorStop(1, "#7a848e");
    f.fillStyle = headG;
    f.beginPath();
    f.ellipse(0, -7, 11, 13, 0, 0, Math.PI * 2);
    f.fill();
    // cranial ridge soft shadow
    f.fillStyle = "rgba(0,0,0,0.08)";
    f.beginPath();
    f.ellipse(0, -12, 7, 4, 0, 0, Math.PI * 2);
    f.fill();

    // huge almond black eyes
    f.fillStyle = "#0a0c10";
    f.beginPath();
    f.ellipse(-4.2, -6.5, 4.2, 5.5, -0.35, 0, Math.PI * 2);
    f.ellipse(4.2, -6.5, 4.2, 5.5, 0.35, 0, Math.PI * 2);
    f.fill();
    // glossy reflection
    f.fillStyle = hunt ? "rgba(120,200,255,0.55)" : "rgba(255,255,255,0.35)";
    f.beginPath();
    f.ellipse(-5.2, -8.2, 1.3, 1.8, -0.3, 0, Math.PI * 2);
    f.ellipse(3.2, -8.2, 1.3, 1.8, 0.3, 0, Math.PI * 2);
    f.fill();
    f.fillStyle = "rgba(255,255,255,0.5)";
    f.beginPath();
    f.arc(-4.6, -7.2, 0.55, 0, Math.PI * 2);
    f.arc(3.8, -7.2, 0.55, 0, Math.PI * 2);
    f.fill();

    // tiny slit nostrils
    f.fillStyle = "rgba(60,70,80,0.5)";
    f.beginPath();
    f.ellipse(-0.7, -1.5, 0.5, 0.9, 0, 0, Math.PI * 2);
    f.ellipse(0.7, -1.5, 0.5, 0.9, 0, 0, Math.PI * 2);
    f.fill();

    // tiny mouth slit
    f.strokeStyle = "rgba(40,45,50,0.55)";
    f.lineWidth = 1;
    f.beginPath();
    f.moveTo(-1.8, 0.8);
    f.quadraticCurveTo(0, 1.6, 1.8, 0.8);
    f.stroke();

    // thin neck
    f.fillStyle = "#a8b0b8";
    f.beginPath();
    f.ellipse(0, 2.5, 2.2, 2, 0, 0, Math.PI * 2);
    f.fill();

    f.restore();
  }

  function drawDetailedWorm(f, a) {
    const hist = a.history.length ? a.history : [{ x: a.x, y: a.y, ang: a.angle }];
    // body segments along history
    const n = Math.min(a.segments || 12, hist.length);
    for (let i = n - 1; i >= 0; i--) {
      const p = hist[Math.max(0, hist.length - 1 - i)];
      const t = 1 - i / Math.max(1, n);
      const r = 2.2 + t * 4.2;
      const green = Math.floor(50 + t * 90);
      f.fillStyle = "rgb(" + Math.floor(30 + t * 20) + "," + green + "," + Math.floor(40 + t * 20) + ")";
      f.beginPath();
      f.arc(p.x, p.y, r, 0, Math.PI * 2);
      f.fill();
      // segment ring
      if (i % 2 === 0) {
        f.strokeStyle = "rgba(0,0,0,0.2)";
        f.lineWidth = 1;
        f.stroke();
      }
    }
    // head
    f.save();
    f.translate(a.x, a.y);
    f.rotate(a.angle);
    f.fillStyle = "#4a8a3a";
    f.beginPath();
    f.ellipse(2, 0, 6, 5, 0, 0, Math.PI * 2);
    f.fill();
    // eyes
    f.fillStyle = "#fff";
    f.beginPath();
    f.arc(4, -2.2, 2, 0, Math.PI * 2);
    f.arc(4, 2.2, 2, 0, Math.PI * 2);
    f.fill();
    f.fillStyle = "#111";
    f.beginPath();
    f.arc(4.5, -2.2, 0.9, 0, Math.PI * 2);
    f.arc(4.5, 2.2, 0.9, 0, Math.PI * 2);
    f.fill();
    // smile
    f.strokeStyle = "#2a4a20";
    f.lineWidth = 1.2;
    f.beginPath();
    f.arc(5, 0, 2.5, -0.4, 0.4);
    f.stroke();
    f.restore();
  }

  /**
   * T-800 microhero-style (inspired by classic armed Terminator look).
   * Starts fully human + leather jacket + shotgun.
   * Damage (metal = 1 - hp/maxHp) progressively rips flesh → chrome endoskeleton.
   * Does NOT use third-party sprite assets; redrawn for the game.
   */
  function drawDetailedOptimus(f, a) {
    const s = (a.scale || 1) * 1.25;
    const step = Math.sin(a.stepPhase || a.legPhase) * 3;
    const maxHp = a.maxHp || 10;
    const metal = Math.max(0, Math.min(1, 1 - (a.hp != null ? a.hp : maxHp) / maxHp));
    // damage stages for cleaner layering
    const m1 = Math.min(1, metal * 2.2); // early: face/chest tears
    const m2 = Math.max(0, Math.min(1, (metal - 0.35) / 0.45)); // mid: arm/jacket
    const m3 = Math.max(0, Math.min(1, (metal - 0.65) / 0.35)); // late: full chrome

    f.save();
    f.translate(a.x, a.y);
    f.rotate(a.angle);
    f.scale(s, s);

    // shadow
    f.fillStyle = "rgba(0,0,0,0.35)";
    f.beginPath();
    f.ellipse(0, 13, 11, 3.2, 0, 0, Math.PI * 2);
    f.fill();

    // ── Legs: jeans → chrome bones ──
    const fleshLeg = "#2a2a38";
    const metalLeg = "#9aa2aa";
    f.fillStyle = metal > 0.55 ? metalLeg : fleshLeg;
    f.fillRect(-6.5, 3, 5, 11 + step);
    f.fillRect(1.5, 3, 5, 11 - step);
    // boots / metal feet
    f.fillStyle = metal > 0.7 ? "#6a7078" : "#111";
    f.fillRect(-7, 13 + step, 5.5, 3);
    f.fillRect(1.2, 13 - step, 5.5, 3);
    // progressive metal on legs
    if (m2 > 0) {
      f.globalAlpha = m2;
      f.fillStyle = metalLeg;
      f.fillRect(-6.5, 5, 5, 6);
      f.fillRect(1.5, 6, 5, 5);
      // piston joint
      f.fillStyle = "#c8d0d8";
      f.fillRect(-5, 8 + step * 0.3, 2, 3);
      f.fillRect(3, 8 - step * 0.3, 2, 3);
      f.globalAlpha = 1;
    }

    // ── Torso: black leather jacket → chrome ribs ──
    // base metal endoskeleton always under
    f.fillStyle = "#7a828c";
    f.beginPath();
    f.moveTo(-9, -9);
    f.lineTo(9, -9);
    f.lineTo(8, 7);
    f.lineTo(-8, 7);
    cClose(f);
    // jacket flesh layer fades with damage
    if (m3 < 0.95) {
      f.globalAlpha = 1 - m3 * 0.85;
      const jacket = f.createLinearGradient(-10, -12, 10, 8);
      jacket.addColorStop(0, "#2c2c2c");
      jacket.addColorStop(0.45, "#121212");
      jacket.addColorStop(1, "#050505");
      f.fillStyle = jacket;
      f.beginPath();
      f.moveTo(-11, -10);
      f.lineTo(11, -10);
      f.lineTo(10, 8);
      f.lineTo(-10, 8);
      cClose(f);
      // zipper
      f.strokeStyle = "#555";
      f.lineWidth = 1;
      f.beginPath();
      f.moveTo(0, -9);
      f.lineTo(0, 7);
      f.stroke();
      // collar
      f.fillStyle = "#1a1a1a";
      f.fillRect(-10, -11, 8, 3);
      f.fillRect(2, -11, 8, 3);
      f.globalAlpha = 1;
    }
    // chrome ribs / chest plate revealed
    if (m1 > 0.15) {
      f.globalAlpha = Math.min(1, m1);
      f.strokeStyle = "#c8d0d8";
      f.lineWidth = 1.3;
      for (let i = 0; i < 5; i++) {
        f.beginPath();
        f.moveTo(-7, -7 + i * 2.8);
        f.quadraticCurveTo(0, -6 + i * 2.8, 7, -7 + i * 2.8);
        f.stroke();
      }
      // spine
      f.fillStyle = "#a8b0b8";
      f.fillRect(-1.2, -9, 2.4, 14);
      // glowing power cell
      f.fillStyle = metal > 0.4 ? "rgba(255,40,40,0.75)" : "rgba(255,40,40,0)";
      f.beginPath();
      f.arc(0, 0, 2.2, 0, Math.PI * 2);
      f.fill();
      f.globalAlpha = 1;
    }
    // torn fabric flaps when mid-damage
    if (m2 > 0.2 && m3 < 0.9) {
      f.globalAlpha = 0.7 * (1 - m3);
      f.fillStyle = "#1a1a1a";
      f.beginPath();
      f.moveTo(-11, -4);
      f.lineTo(-14, 2);
      f.lineTo(-8, 4);
      f.fill();
      f.beginPath();
      f.moveTo(10, -2);
      f.lineTo(14, 5);
      f.lineTo(7, 3);
      f.fill();
      f.globalAlpha = 1;
    }

    // ── Always armed: pump shotgun (microhero style) ──
    // rear arm
    f.fillStyle = m2 > 0.5 ? "#8a9098" : "#c4a080";
    f.fillRect(-13, -3, 7, 3.5);
    // gun arm (holding shotgun)
    f.fillStyle = m2 > 0.4 ? "#9aa2aa" : "#d0a888";
    f.fillRect(6, -5, 8, 4);
    // chrome forearm as metal rises
    if (m2 > 0.3) {
      f.globalAlpha = m2;
      f.fillStyle = "#b0b8c0";
      f.fillRect(10, -5.5, 7, 4.5);
      f.fillStyle = "#606870";
      f.fillRect(12, -4, 2, 2);
      f.globalAlpha = 1;
    }
    // shotgun body
    f.fillStyle = "#1a1a1a";
    f.fillRect(14, -6, 16, 4.5);
    f.fillStyle = "#333";
    f.fillRect(18, -7.5, 5, 2); // pump
    f.fillStyle = "#0a0a0a";
    f.fillRect(29, -5.2, 7, 2.8); // barrel
    f.fillStyle = "#4a3020";
    f.fillRect(12, -4, 4, 5); // stock grip
    // muzzle flash
    if (a.state === "hunt" && a.shootCooldown > 0 && a.shootCooldown < 5) {
      f.fillStyle = "rgba(255,220,80,0.95)";
      f.shadowColor = "#f80";
      f.shadowBlur = 8;
      f.beginPath();
      f.moveTo(36, -3.8);
      f.lineTo(42 + Math.random() * 3, -6);
      f.lineTo(40, -3.8);
      f.lineTo(42 + Math.random() * 3, -1.5);
      f.closePath();
      f.fill();
      f.shadowBlur = 0;
    }

    // ── Head: human face → chrome skull progressive ──
    // metal skull base
    const skull = f.createRadialGradient(-1, -15, 1, 0, -14, 9);
    skull.addColorStop(0, "#e0e4e8");
    skull.addColorStop(0.55, "#9aa2aa");
    skull.addColorStop(1, "#4a5058");
    f.fillStyle = skull;
    f.beginPath();
    f.ellipse(0, -15, 7.2, 8.2, 0, 0, Math.PI * 2);
    f.fill();
    // jaw metal
    f.fillStyle = "#8a9098";
    f.fillRect(-4.5, -9.5, 9, 3.8);
    f.fillStyle = "#d8dce0";
    for (let i = 0; i < 5; i++) f.fillRect(-3.8 + i * 1.6, -9, 1.1, 2.2);

    // flesh face overlay (fades / rips with damage)
    if (m3 < 0.98) {
      f.globalAlpha = Math.max(0, 1 - m3 * 1.05);
      // skin
      f.fillStyle = "#d4a888";
      f.beginPath();
      f.ellipse(0, -15, 7, 8, 0, 0, Math.PI * 2);
      f.fill();
      // hair (short dark)
      f.fillStyle = "#1a1410";
      f.beginPath();
      f.ellipse(0, -19, 6.5, 4, 0, Math.PI, 0);
      f.fill();
      f.fillRect(-6.5, -19, 13, 3);
      // human eyes
      f.fillStyle = "#fff";
      f.beginPath();
      f.ellipse(-2.6, -16, 1.8, 2, 0, 0, Math.PI * 2);
      f.ellipse(2.6, -16, 1.8, 2, 0, 0, Math.PI * 2);
      f.fill();
      f.fillStyle = "#3a2818";
      f.beginPath();
      f.arc(-2.4, -16, 0.9, 0, Math.PI * 2);
      f.arc(2.4, -16, 0.9, 0, Math.PI * 2);
      f.fill();
      // stern brow
      f.strokeStyle = "#8a6048";
      f.lineWidth = 1.2;
      f.beginPath();
      f.moveTo(-5, -18);
      f.lineTo(-1, -17.5);
      f.moveTo(1, -17.5);
      f.lineTo(5, -18);
      f.stroke();
      // mouth
      f.strokeStyle = "#8a5040";
      f.beginPath();
      f.moveTo(-2.5, -11);
      f.lineTo(2.5, -11);
      f.stroke();
      f.globalAlpha = 1;

      // progressive flesh tears — paint chrome endoskeleton patches over skin
      if (m1 > 0.15) {
        f.globalAlpha = Math.min(1, m1 * 1.15);
        // left cheek chrome
        f.fillStyle = "#b8c0c8";
        f.beginPath();
        f.ellipse(-4, -14, 2.6 * m1, 3.2 * m1, -0.3, 0, Math.PI * 2);
        f.fill();
        f.strokeStyle = "#606870";
        f.lineWidth = 0.8;
        f.stroke();
        // metal plate lines
        f.beginPath();
        f.moveTo(-5.5, -14);
        f.lineTo(-2.5, -14);
        f.stroke();
        if (m2 > 0.15) {
          f.globalAlpha = m2;
          // forehead plate
          f.fillStyle = "#c8d0d8";
          f.beginPath();
          f.ellipse(1, -18.5, 3.2 * m2, 2.4 * m2, 0.15, 0, Math.PI * 2);
          f.fill();
          f.strokeStyle = "#505860";
          f.stroke();
          // jaw chrome
          f.fillStyle = "#a8b0b8";
          f.beginPath();
          f.ellipse(3.2, -11, 2.8 * m2, 2.2 * m2, 0.1, 0, Math.PI * 2);
          f.fill();
          // teeth show through jaw tear
          f.fillStyle = "#e8e8e8";
          for (let i = 0; i < 3; i++) f.fillRect(1.5 + i * 1.4, -11.5, 1, 1.8);
        }
        // burnt flesh edge around tears
        f.globalAlpha = Math.min(0.7, m1);
        f.strokeStyle = "#6a3020";
        f.lineWidth = 1.2;
        f.beginPath();
        f.ellipse(-4, -14, 2.8 * m1, 3.4 * m1, -0.3, 0, Math.PI * 2);
        f.stroke();
        f.globalAlpha = 1;
      }
    }

    // red optical eye — only after damage starts revealing metal
    if (metal > 0.12) {
      const eyeGlow = Math.min(1, (metal - 0.1) * 1.4);
      f.fillStyle = a.state === "hunt" ? "#ff1010" : "#cc0000";
      f.shadowColor = "#ff0000";
      f.shadowBlur = (a.state === "hunt" ? 12 : 5) * eyeGlow;
      f.globalAlpha = eyeGlow;
      f.beginPath();
      f.arc(2.6, -16, 1.2 + metal * 0.35, 0, Math.PI * 2);
      f.fill();
      if (metal > 0.4) {
        f.beginPath();
        f.arc(-2.6, -16, 1.05 + metal * 0.25, 0, Math.PI * 2);
        f.fill();
      }
      f.shadowBlur = 0;
      f.globalAlpha = 1;
      f.fillStyle = "rgba(255,200,200,0.85)";
      f.beginPath();
      f.arc(2.9, -16.4, 0.35, 0, Math.PI * 2);
      f.fill();
    }

    // metal damage sparks when hurt
    if (a.hurtFlash > 0 && metal > 0.2) {
      f.fillStyle = "rgba(255,200,80,0.7)";
      for (let i = 0; i < 3; i++) {
        f.fillRect(-6 + Math.random() * 12, -18 + Math.random() * 20, 1.5, 1.5);
      }
    }

    // HP + metal state bar
    if (a.maxHp) {
      f.fillStyle = "rgba(0,0,0,0.55)";
      f.fillRect(-11, -28, 22, 3.5);
      f.fillStyle = "#f33";
      f.fillRect(-11, -28, 22 * Math.max(0, a.hp / a.maxHp), 3.5);
      // metal reveal meter (chrome)
      if (metal > 0.05) {
        f.fillStyle = "rgba(0,0,0,0.45)";
        f.fillRect(-11, -24.5, 22, 2);
        f.fillStyle = "#9ab";
        f.fillRect(-11, -24.5, 22 * metal, 2);
      }
    }
    if (a.hurtFlash > 0) {
      f.fillStyle = "rgba(255,80,80,0.22)";
      f.beginPath();
      f.arc(0, 0, 18, 0, Math.PI * 2);
      f.fill();
    }
    f.restore();
  }

  function cClose(f) {
    f.closePath();
    f.fill();
  }

  /**
   * Iron Man-style flying red/gold armor (original redraw, not a licensed asset).
   * Follows mouse; repulsors glow when firing.
   */
  function drawDetailedIronman(f, a) {
    const s = (a.scale || 1) * 1.15;
    const bob = Math.sin(a.flyBob || 0) * 1.8;
    const flash = a.repulsorFlash || 0;
    const thr = 0.55 + 0.45 * Math.sin((a.thrusterT || 0) * 0.35);
    f.save();
    f.translate(a.x, a.y + bob);
    f.rotate(a.angle);
    f.scale(s, s);

    // shadow
    f.fillStyle = "rgba(0,0,0,0.3)";
    f.beginPath();
    f.ellipse(0, 14, 10, 3, 0, 0, Math.PI * 2);
    f.fill();

    // boot thrusters (rear when flying)
    f.fillStyle = "rgba(80,180,255," + (0.35 + 0.45 * thr) + ")";
    f.beginPath();
    f.moveTo(-6, 10);
    f.lineTo(-3, 10 + 6 * thr);
    f.lineTo(0, 10);
    f.closePath();
    f.fill();
    f.beginPath();
    f.moveTo(2, 10);
    f.lineTo(5, 10 + 6 * thr);
    f.lineTo(8, 10);
    f.closePath();
    f.fill();
    f.fillStyle = "rgba(255,220,100," + (0.5 * thr) + ")";
    f.beginPath();
    f.arc(-4.5, 11 + 3 * thr, 1.6, 0, Math.PI * 2);
    f.arc(5, 11 + 3 * thr, 1.6, 0, Math.PI * 2);
    f.fill();

    // legs
    const red = "#b01018";
    const gold = "#d4a017";
    f.fillStyle = red;
    f.fillRect(-7, 2, 5.5, 9);
    f.fillRect(1.5, 2, 5.5, 9);
    f.fillStyle = gold;
    f.fillRect(-7, 8, 5.5, 2.2);
    f.fillRect(1.5, 8, 5.5, 2.2);

    // torso armor
    const body = f.createLinearGradient(-10, -12, 10, 8);
    body.addColorStop(0, "#e02028");
    body.addColorStop(0.45, "#9a0c12");
    body.addColorStop(1, "#5a080c");
    f.fillStyle = body;
    f.beginPath();
    f.moveTo(-9, -10);
    f.lineTo(9, -10);
    f.lineTo(8, 5);
    f.lineTo(-8, 5);
    f.closePath();
    f.fill();
    // gold chest plate rim
    f.strokeStyle = gold;
    f.lineWidth = 1.4;
    f.strokeRect(-7, -8, 14, 10);
    // arc reactor
    f.fillStyle = "rgba(120,220,255,0.95)";
    f.beginPath();
    f.arc(0, -2, 3.4, 0, Math.PI * 2);
    f.fill();
    f.fillStyle = "rgba(220,255,255,0.95)";
    f.beginPath();
    f.arc(0, -2, 1.6, 0, Math.PI * 2);
    f.fill();
    f.strokeStyle = "rgba(80,180,255,0.8)";
    f.lineWidth = 1;
    f.beginPath();
    f.arc(0, -2, 4.2, 0, Math.PI * 2);
    f.stroke();

    // shoulders / arms
    f.fillStyle = red;
    f.beginPath();
    f.ellipse(-10, -8, 4, 3.5, 0, 0, Math.PI * 2);
    f.ellipse(10, -8, 4, 3.5, 0, 0, Math.PI * 2);
    f.fill();
    f.fillStyle = gold;
    f.fillRect(-12, -6, 4, 8);
    f.fillRect(8, -6, 4, 8);
    // gauntlets / repulsors
    f.fillStyle = red;
    f.beginPath();
    f.ellipse(-11, 4, 3.2, 2.6, 0, 0, Math.PI * 2);
    f.ellipse(11, 4, 3.2, 2.6, 0, 0, Math.PI * 2);
    f.fill();
    const ra = flash > 0 ? 0.95 : 0.55;
    f.fillStyle = "rgba(160,230,255," + ra + ")";
    f.beginPath();
    f.arc(-11, 4, flash > 0 ? 3.2 : 1.8, 0, Math.PI * 2);
    f.arc(11, 4, flash > 0 ? 3.2 : 1.8, 0, Math.PI * 2);
    f.fill();
    if (flash > 0) {
      f.fillStyle = "rgba(255,255,220," + 0.85 + ")";
      f.beginPath();
      f.arc(-11, 4, 1.4, 0, Math.PI * 2);
      f.arc(11, 4, 1.4, 0, Math.PI * 2);
      f.fill();
    }

    // helmet
    f.fillStyle = red;
    f.beginPath();
    f.ellipse(0, -15, 7.2, 7.5, 0, 0, Math.PI * 2);
    f.fill();
    // faceplate gold
    f.fillStyle = gold;
    f.beginPath();
    f.moveTo(-4.5, -17);
    f.lineTo(4.5, -17);
    f.lineTo(5, -11);
    f.lineTo(-5, -11);
    f.closePath();
    f.fill();
    // eye slits
    f.fillStyle = flash > 0 ? "rgba(180,240,255,1)" : "rgba(120,210,255,0.95)";
    f.fillRect(-3.6, -15.2, 2.8, 1.4);
    f.fillRect(0.8, -15.2, 2.8, 1.4);
    // mouth slit
    f.fillStyle = "#3a2008";
    f.fillRect(-2.2, -12.5, 4.4, 0.9);

    // hostile military indicator (small red mark)
    if (a.hostileMilitary) {
      f.fillStyle = "rgba(255,80,40,0.9)";
      f.beginPath();
      f.arc(8, -20, 2, 0, Math.PI * 2);
      f.fill();
    }

    // HP bar
    if (a.maxHp) {
      f.fillStyle = "rgba(0,0,0,0.55)";
      f.fillRect(-11, -26, 22, 3.2);
      f.fillStyle = "#3cf";
      f.fillRect(-11, -26, 22 * Math.max(0, a.hp / a.maxHp), 3.2);
    }
    if (a.hurtFlash > 0) {
      f.fillStyle = "rgba(255,200,80,0.25)";
      f.beginPath();
      f.arc(0, 0, 16, 0, Math.PI * 2);
      f.fill();
    }
    f.restore();
  }

  function drawDetailedWarrior(f, a) {
    const s = (a.scale || 1) * 1.15;
    const step = Math.sin(a.stepPhase || a.legPhase) * 2.8;
    const slash = a.slashT || 0;
    f.save();
    f.translate(a.x, a.y);
    f.rotate(a.angle);
    f.scale(s, s);

    f.fillStyle = "rgba(0,0,0,0.3)";
    f.beginPath();
    f.ellipse(0, 11, 10, 3, 0, 0, Math.PI * 2);
    f.fill();

    // legs
    f.fillStyle = "#3a4a6a";
    f.fillRect(-5, 3, 3.5, 10 + step);
    f.fillRect(1.5, 3, 3.5, 10 - step);
    f.fillStyle = "#222";
    f.fillRect(-5, 11 + step, 3.5, 2);
    f.fillRect(1.5, 11 - step, 3.5, 2);

    // tunic / chainmail
    const body = f.createLinearGradient(-8, -10, 8, 8);
    body.addColorStop(0, "#6a7a9a");
    body.addColorStop(0.5, "#4a5a7a");
    body.addColorStop(1, "#2a3a55");
    f.fillStyle = body;
    f.beginPath();
    f.moveTo(-8, -8);
    f.lineTo(8, -8);
    f.lineTo(7, 7);
    f.lineTo(-7, 7);
    f.closePath();
    f.fill();
    // belt
    f.fillStyle = "#8a5a20";
    f.fillRect(-7, 1, 14, 2.5);
    f.fillStyle = "#d4af37";
    f.fillRect(-1.5, 0.5, 3, 3.5);

    // head
    f.fillStyle = "#e0b898";
    f.beginPath();
    f.arc(0, -13, 5.5, 0, Math.PI * 2);
    f.fill();
    // hair
    f.fillStyle = "#3a2818";
    f.beginPath();
    f.ellipse(0, -16, 5.2, 3.5, 0, Math.PI, 0);
    f.fill();
    // eyes
    f.fillStyle = "#222";
    f.beginPath();
    f.arc(-2, -13, 0.8, 0, Math.PI * 2);
    f.arc(2, -13, 0.8, 0, Math.PI * 2);
    f.fill();

    // shield arm (rear)
    f.fillStyle = "#c0c8d0";
    f.beginPath();
    f.ellipse(-10, 0, 5, 6.5, 0.2, 0, Math.PI * 2);
    f.fill();
    f.strokeStyle = "#8a9098";
    f.lineWidth = 1;
    f.stroke();
    f.fillStyle = "#c41212";
    f.beginPath();
    f.moveTo(-10, -4);
    f.lineTo(-8, 0);
    f.lineTo(-10, 4);
    f.lineTo(-12, 0);
    f.closePath();
    f.fill();

    // sword arm
    const swing = slash > 0 ? (1 - slash / 10) * 1.4 - 0.4 : 0.15;
    f.save();
    f.translate(6, -2);
    f.rotate(swing);
    // arm
    f.fillStyle = "#e0b898";
    f.fillRect(0, -1.5, 8, 3);
    // hilt
    f.fillStyle = "#5a3a18";
    f.fillRect(7, -2.5, 3, 5);
    f.fillStyle = "#d4af37";
    f.fillRect(6, -4, 5, 1.5);
    f.fillRect(6, 2.5, 5, 1.5);
    // blade
    const bladeG = f.createLinearGradient(10, 0, 32, 0);
    bladeG.addColorStop(0, "#e8eef5");
    bladeG.addColorStop(0.5, "#a8b4c4");
    bladeG.addColorStop(1, "#f0f4f8");
    f.fillStyle = bladeG;
    f.beginPath();
    f.moveTo(10, -1.8);
    f.lineTo(30, -0.6);
    f.lineTo(32, 0);
    f.lineTo(30, 0.6);
    f.lineTo(10, 1.8);
    f.closePath();
    f.fill();
    // slash arc glow
    if (slash > 0) {
      f.strokeStyle = "rgba(255,255,200," + (slash / 10) * 0.7 + ")";
      f.lineWidth = 2;
      f.beginPath();
      f.arc(0, 0, 28, -0.8, 0.8);
      f.stroke();
    }
    f.restore();

    if (a.maxHp && a.hp < a.maxHp) {
      f.fillStyle = "rgba(0,0,0,0.5)";
      f.fillRect(-9, -24, 18, 3);
      f.fillStyle = "#4af";
      f.fillRect(-9, -24, 18 * Math.max(0, a.hp / a.maxHp), 3);
    }
    if (a.hurtFlash > 0) {
      f.fillStyle = "rgba(255,255,255,0.3)";
      f.beginPath();
      f.arc(0, 0, 14, 0, Math.PI * 2);
      f.fill();
    }
    f.restore();
  }

  // ─── Projectiles (alien / T-800 / humvee / ironman) ────────────────
  function spawnProjectile(x, y, angle, kind, ownerKind, damage) {
    const speed =
      kind === "alien"
        ? 6.8
        : kind === "humvee"
          ? 12.5
          : kind === "demon"
            ? 8.5
            : kind === "ironman"
              ? 14.5
              : 13;
    projectiles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: kind === "alien" ? 48 : kind === "demon" ? 44 : kind === "ironman" ? 46 : 52,
      kind,
      ownerKind: ownerKind || kind,
      r: kind === "alien" ? 3.2 : kind === "humvee" ? 2.8 : kind === "demon" ? 4 : kind === "ironman" ? 3.4 : 3.5,
      damage:
        damage != null
          ? damage
          : kind === "t800"
            ? 1
            : kind === "humvee"
              ? 1.2
              : kind === "demon"
                ? 1.4
                : kind === "ironman"
                  ? 1.15
                  : 1,
    });
    if (projectiles.length > 300) projectiles.splice(0, projectiles.length - 300);
  }

  function projectileCanHit(p, a) {
    if (!a) return false;
    // friendly fire rules
    if (p.kind === "alien" && (a.kind === "swarm" || a.kind === "ufo")) return false;
    if (p.kind === "demon" && (a.kind === "demon" || a.kind === "jesus")) return false;
    if (p.kind === "t800" && (a.kind === "optimus" || a.kind === "anteater" || a.kind === "jesus"))
      return false;
    if (p.kind === "ironman") {
      if (a.kind === "ironman" || a.kind === "jesus") return false;
      // military only if hostility already or this hit will open fire (allow hit)
      if (isHumanMilitary(a.kind)) return true;
      return (
        isAnimalKind(a.kind) ||
        a.kind === "optimus" ||
        a.kind === "swarm" ||
        a.kind === "ufo" ||
        a.kind === "demon" ||
        a.kind === "dragon" ||
        a.kind === "warrior"
      );
    }
    if (p.kind === "humvee") {
      // military: T-800 + aliens + demons + hostile Iron Man
      if (
        a.kind === "optimus" ||
        a.kind === "swarm" ||
        a.kind === "ufo" ||
        a.kind === "dragon" ||
        a.kind === "demon"
      ) {
        return true;
      }
      if (a.kind === "ironman" && (a.hostileMilitary || p.ownerKind === "humvee")) {
        // only if Iron Man already hostile OR unit marked (checked on owner agent hard)
        return !!a.hostileMilitary;
      }
      return false;
    }
    if (p.kind === "t800")
      return (
        a.kind !== "optimus" &&
        a.kind !== "anteater" &&
        a.kind !== "jesus"
      );
    if (p.kind === "alien") return a.kind !== "swarm" && a.kind !== "ufo";
    if (p.kind === "demon") return a.kind !== "demon" && a.kind !== "jesus";
    return true;
  }

  function updateProjectiles() {
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      if (p.life % 2 === 0) {
        paintCircle(p.x, p.y, p.kind === "alien" ? 1.8 : 1.1, "#000");
      }

      let hit = false;
      for (let j = agents.length - 1; j >= 0; j--) {
        const a = agents[j];
        if (!projectileCanHit(p, a)) continue;
        const hitPad = p.kind === "t800" || p.kind === "humvee" ? 3 : 0;
        if (Math.hypot(a.x - p.x, a.y - p.y) <= (a.hitR || 8) + p.r + hitPad) {
          const cause =
            p.kind === "alien"
              ? "laser"
              : p.kind === "demon"
                ? "burn"
                : p.kind === "ironman"
                  ? "repulsor"
                  : "blast";
          // Iron Man opening fire on military → they become enemies
          if (p.kind === "ironman" && isHumanMilitary(a.kind)) {
            let shooter = null;
            for (let si = 0; si < agents.length; si++) {
              if (agents[si].kind === "ironman") {
                shooter = agents[si];
                break;
              }
            }
            markIronmanMilitaryHostile(shooter || { kind: "ironman", hostileMilitary: true }, a);
          }
          damageAgent(a, p.damage || 1, cause);
          if (p.kind === "demon") applyBurn(a, { hitDmg: 0.1, duration: 80 });
          paintCircle(
            p.x,
            p.y,
            p.kind === "alien" ? 5 : p.kind === "demon" ? 6 : p.kind === "ironman" ? 5 : 4,
            "#000"
          );
          hit = true;
          break;
        }
      }
      if (hit || p.life <= 0 || p.x < -20 || p.y < -20 || p.x > window.innerWidth + 20 || p.y > window.innerHeight + 20) {
        projectiles.splice(i, 1);
      }
    }
  }

  function drawProjectiles(f) {
    for (const p of projectiles) {
      f.save();
      if (p.kind === "alien") {
        f.strokeStyle = "rgba(80,255,120,0.95)";
        f.shadowColor = "#0f0";
        f.shadowBlur = 8;
        f.lineWidth = 2.5;
        f.lineCap = "round";
        f.beginPath();
        f.moveTo(p.x - p.vx * 0.9, p.y - p.vy * 0.9);
        f.lineTo(p.x + p.vx * 0.25, p.y + p.vy * 0.25);
        f.stroke();
        f.fillStyle = "#cfc";
        f.beginPath();
        f.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
        f.fill();
      } else if (p.kind === "humvee") {
        f.strokeStyle = "rgba(255,220,80,0.95)";
        f.shadowColor = "#fc0";
        f.shadowBlur = 5;
        f.lineWidth = 2;
        f.lineCap = "round";
        f.beginPath();
        f.moveTo(p.x - p.vx * 0.65, p.y - p.vy * 0.65);
        f.lineTo(p.x + p.vx * 0.2, p.y + p.vy * 0.2);
        f.stroke();
        f.fillStyle = "#fff8c0";
        f.beginPath();
        f.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
        f.fill();
      } else if (p.kind === "demon") {
        f.fillStyle = "rgba(255,40,20,0.9)";
        f.shadowColor = "#f40";
        f.shadowBlur = 10;
        f.beginPath();
        f.arc(p.x, p.y, 4, 0, Math.PI * 2);
        f.fill();
        f.fillStyle = "rgba(255,200,40,0.95)";
        f.beginPath();
        f.arc(p.x, p.y, 2, 0, Math.PI * 2);
        f.fill();
        f.shadowBlur = 0;
      } else if (p.kind === "ironman") {
        // gold/cyan repulsor bolt
        f.strokeStyle = "rgba(120,220,255,0.95)";
        f.shadowColor = "#6cf";
        f.shadowBlur = 10;
        f.lineWidth = 2.4;
        f.lineCap = "round";
        f.beginPath();
        f.moveTo(p.x - p.vx * 0.85, p.y - p.vy * 0.85);
        f.lineTo(p.x + p.vx * 0.2, p.y + p.vy * 0.2);
        f.stroke();
        f.fillStyle = "rgba(255,230,120,0.95)";
        f.beginPath();
        f.arc(p.x, p.y, 2.4, 0, Math.PI * 2);
        f.fill();
        f.fillStyle = "rgba(200,255,255,0.9)";
        f.beginPath();
        f.arc(p.x, p.y, 1.1, 0, Math.PI * 2);
        f.fill();
        f.shadowBlur = 0;
      } else {
        f.strokeStyle = "rgba(255,60,40,0.95)";
        f.shadowColor = "#f40";
        f.shadowBlur = 6;
        f.lineWidth = 2;
        f.lineCap = "round";
        f.beginPath();
        f.moveTo(p.x - p.vx * 0.7, p.y - p.vy * 0.7);
        f.lineTo(p.x + p.vx * 0.2, p.y + p.vy * 0.2);
        f.stroke();
        f.fillStyle = "#ffa";
        f.beginPath();
        f.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
        f.fill();
      }
      f.restore();
    }
  }

  function drawGlassPanes(f) {
    for (const g of glassPanes) {
      const tint = g.tint || { r: 200, g: 230, b: 255 };
      const frostA = g.frostAlpha != null ? g.frostAlpha * 0.55 : 0.22;
      f.save();
      f.translate(g.x, g.y);
      const sh = 0.85 + Math.sin(performance.now() * 0.003 + g.phase) * 0.08;
      f.globalAlpha = sh;
      const rg = f.createRadialGradient(0, 0, 0, 0, 0, g.r);
      rg.addColorStop(0, "rgba(" + tint.r + "," + tint.g + "," + tint.b + "," + frostA + ")");
      rg.addColorStop(0.55, "rgba(" + tint.r + "," + tint.g + "," + tint.b + "," + frostA * 0.6 + ")");
      rg.addColorStop(1, "rgba(" + tint.r + "," + tint.g + "," + tint.b + ",0)");
      f.fillStyle = rg;
      f.beginPath();
      f.arc(0, 0, g.r, 0, Math.PI * 2);
      f.fill();
      f.lineCap = "round";
      f.lineJoin = "round";
      for (const c of g.cracks) {
        f.strokeStyle = "rgba(255,255,255,0.85)";
        f.lineWidth = 2.2;
        f.shadowColor = "rgba(" + tint.r + "," + tint.g + "," + tint.b + ",0.9)";
        f.shadowBlur = 4;
        f.beginPath();
        if (c.grid) {
          f.moveTo(c.ox || 0, c.oy || 0);
          f.lineTo(c.ex, c.ey);
        } else {
          f.moveTo(c.ox || 0, c.oy || 0);
          if (c.jag) {
            for (const j of c.jag) f.lineTo(j.x, j.y);
          }
          f.lineTo(c.ex, c.ey);
        }
        f.stroke();
        f.shadowBlur = 0;
        f.strokeStyle = "rgba(25,40,70,0.55)";
        f.lineWidth = 1;
        f.beginPath();
        f.moveTo((c.ox || 0) + 0.8, (c.oy || 0) + 0.8);
        f.lineTo(c.ex + 0.8, c.ey + 0.8);
        f.stroke();
        const mid = 0.42;
        const mx = (c.ox || 0) + (c.ex - (c.ox || 0)) * mid;
        const my = (c.oy || 0) + (c.ey - (c.oy || 0)) * mid;
        for (const b of c.branches || []) {
          f.strokeStyle = "rgba(255,255,255,0.7)";
          f.lineWidth = 1.4;
          f.beginPath();
          f.moveTo(mx, my);
          f.lineTo(b.x, b.y);
          f.stroke();
        }
      }
      f.strokeStyle = "rgba(255,255,255,0.4)";
      f.lineWidth = 1.1;
      const rings = g.ringCount || 3;
      for (let k = 1; k <= rings; k++) {
        f.beginPath();
        f.arc(0, 0, (g.r * k) / (rings + 0.5), g.arcOff, g.arcOff + Math.PI * 1.55);
        f.stroke();
      }
      f.fillStyle = "rgba(0,0,0,0.55)";
      f.beginPath();
      f.arc(0, 0, g.r * (g.chipSize || 0.1), 0, Math.PI * 2);
      f.fill();
      f.strokeStyle = "rgba(255,255,255,0.9)";
      f.lineWidth = 1;
      f.stroke();
      f.restore();
    }
  }

  function drawAgentStatus(f, a) {
    // Burn: orange glow + embers while on fire
    if (a.burnTimer > 0) {
      const t = Math.min(1, a.burnTimer / 40);
      const pulse = 0.55 + 0.45 * Math.sin(a.age * 0.35);
      f.save();
      f.globalCompositeOperation = "lighter";
      const g = f.createRadialGradient(a.x, a.y, 2, a.x, a.y, 16 + (a.hitR || 8));
      g.addColorStop(0, "rgba(255,220,80," + 0.55 * t * pulse + ")");
      g.addColorStop(0.45, "rgba(255,90,20," + 0.4 * t + ")");
      g.addColorStop(1, "rgba(255,40,0,0)");
      f.fillStyle = g;
      f.beginPath();
      f.arc(a.x, a.y, 16 + (a.hitR || 8), 0, Math.PI * 2);
      f.fill();
      // rising embers
      for (let i = 0; i < 3; i++) {
        const ox = Math.sin(a.age * 0.2 + i * 2.1) * 8;
        const oy = -((a.age * 1.5 + i * 9) % 22);
        f.fillStyle = "rgba(255," + (140 + i * 30) + ",40," + 0.7 * t + ")";
        f.beginPath();
        f.arc(a.x + ox, a.y + oy - 4, 1.5 + Math.random(), 0, Math.PI * 2);
        f.fill();
      }
      f.restore();
    }
    // Freeze: solid ice block + frost for ~10s
    if (a.freezeTimer > 0) {
      const maxF = a.freezeMax || FREEZE_FRAMES;
      // stay fully iced until last ~1s, then crack/fade
      const fade = a.freezeTimer > 60 ? 1 : a.freezeTimer / 60;
      const flash = (a.freezeFlash || 0) / 18;
      const r = (a.hitR || 10) + 8;
      f.save();
      f.translate(a.x, a.y);

      // outer frost glow
      const glow = f.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.6);
      glow.addColorStop(0, "rgba(200,240,255," + (0.45 + flash * 0.35) * fade + ")");
      glow.addColorStop(0.55, "rgba(120,200,255," + 0.25 * fade + ")");
      glow.addColorStop(1, "rgba(80,160,255,0)");
      f.fillStyle = glow;
      f.beginPath();
      f.arc(0, 0, r * 1.6, 0, Math.PI * 2);
      f.fill();

      // ice cube shell (rounded block)
      f.fillStyle = "rgba(180,230,255," + 0.38 * fade + ")";
      f.strokeStyle = "rgba(240,252,255," + 0.9 * fade + ")";
      f.lineWidth = 2.5;
      f.beginPath();
      f.roundRect
        ? f.roundRect(-r * 0.85, -r * 0.95, r * 1.7, r * 1.9, 6)
        : f.rect(-r * 0.85, -r * 0.95, r * 1.7, r * 1.9);
      f.fill();
      f.stroke();

      // glass cracks
      f.strokeStyle = "rgba(255,255,255," + 0.55 * fade + ")";
      f.lineWidth = 1.2;
      f.beginPath();
      f.moveTo(-r * 0.3, -r * 0.7);
      f.lineTo(r * 0.1, -r * 0.1);
      f.lineTo(-r * 0.2, r * 0.5);
      f.moveTo(r * 0.4, -r * 0.5);
      f.lineTo(r * 0.15, 0.1);
      f.lineTo(r * 0.5, r * 0.4);
      f.stroke();

      // crystal spikes around
      f.strokeStyle = "rgba(200,240,255," + 0.85 * fade + ")";
      f.fillStyle = "rgba(220,245,255," + 0.5 * fade + ")";
      f.lineWidth = 1.5;
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + 0.2;
        const len = r + 4 + (i % 3) * 3;
        f.beginPath();
        f.moveTo(Math.cos(ang) * r * 0.7, Math.sin(ang) * r * 0.7);
        f.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
        f.lineTo(Math.cos(ang + 0.15) * r * 0.75, Math.sin(ang + 0.15) * r * 0.75);
        f.closePath();
        f.fill();
        f.stroke();
      }

      // snowflakes drifting
      f.fillStyle = "rgba(255,255,255," + 0.85 * fade + ")";
      for (let i = 0; i < 6; i++) {
        const ang = a.age * 0.04 + i * 1.1;
        const rr = r * (0.35 + (i % 3) * 0.2);
        const sx = Math.cos(ang) * rr;
        const sy = Math.sin(ang * 1.3) * rr * 0.7 - 2;
        f.fillRect(sx - 1, sy - 1, 2, 2);
        f.fillRect(sx - 2.5, sy, 5, 1);
        f.fillRect(sx, sy - 2.5, 1, 5);
      }

      // freeze timer bar (blue ice)
      const pct = Math.max(0, a.freezeTimer / maxF);
      f.fillStyle = "rgba(0,0,0,0.45)";
      f.fillRect(-r, r + 4, r * 2, 3);
      f.fillStyle = "rgba(120,210,255,0.95)";
      f.fillRect(-r, r + 4, r * 2 * pct, 3);

      // initial flash burst
      if (flash > 0) {
        f.strokeStyle = "rgba(255,255,255," + flash + ")";
        f.lineWidth = 3;
        f.beginPath();
        f.arc(0, 0, r + 10 + (1 - flash) * 20, 0, Math.PI * 2);
        f.stroke();
      }
      f.restore();
    }
  }

  /**
   * M1151-style HMMWV (inspired by US Army equipment diagram / Commons M1151).
   * Side-profile armored cab, turret MG, tan desert paint. Original redraw.
   * Ref: https://commons.wikimedia.org/wiki/File:M1151.png (CC BY-SA 4.0)
   */
  function drawDetailedHumvee(f, a) {
    const s = (a.scale || 1) * 1.25;
    const wp = a.wheelPhase || 0;
    f.save();
    f.translate(a.x, a.y);
    f.rotate(a.angle);
    f.scale(s, s);

    // shadow
    f.fillStyle = "rgba(0,0,0,0.35)";
    f.beginPath();
    f.ellipse(0, 12, 26, 5, 0, 0, Math.PI * 2);
    f.fill();

    // palette — desert tan like M1151 diagram
    const TAN = "#c4a66a";
    const TAN_D = "#9a7e48";
    const TAN_L = "#d8bc80";
    const LINE = "#2a2418";
    const GLASS = "rgba(200,220,230,0.75)";

    // ── Wheels (behind body, large HMMWV style) ──
    function drawWheel(cx, cy, rot) {
      f.save();
      f.translate(cx, cy);
      f.rotate(rot);
      // tire
      f.fillStyle = "#1a1a1a";
      f.beginPath();
      f.arc(0, 0, 7.5, 0, Math.PI * 2);
      f.fill();
      f.strokeStyle = "#333";
      f.lineWidth = 1;
      f.stroke();
      // rim
      f.fillStyle = "#6a6a60";
      f.beginPath();
      f.arc(0, 0, 4.5, 0, Math.PI * 2);
      f.fill();
      f.fillStyle = "#3a3a35";
      f.beginPath();
      f.arc(0, 0, 1.8, 0, Math.PI * 2);
      f.fill();
      // spokes
      f.strokeStyle = "#8a8a80";
      f.lineWidth = 1.2;
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        f.beginPath();
        f.moveTo(Math.cos(ang) * 1.8, Math.sin(ang) * 1.8);
        f.lineTo(Math.cos(ang) * 4.2, Math.sin(ang) * 4.2);
        f.stroke();
      }
      // hub
      f.fillStyle = "#aaa";
      f.beginPath();
      f.arc(0, 0, 1.2, 0, Math.PI * 2);
      f.fill();
      f.restore();
    }
    drawWheel(-14, 8, wp);
    drawWheel(13, 8, wp + 0.4);

    // ── Lower chassis / rocker ──
    f.fillStyle = TAN_D;
    f.fillRect(-24, 2, 48, 6);
    f.strokeStyle = LINE;
    f.lineWidth = 1;
    f.strokeRect(-24, 2, 48, 6);

    // ── Main armored body (boxy cab) ──
    f.fillStyle = TAN;
    f.beginPath();
    // rear
    f.moveTo(-24, 3);
    f.lineTo(-24, -10);
    f.lineTo(-20, -14);
    // roof
    f.lineTo(10, -14);
    // windshield slant
    f.lineTo(18, -6);
    // hood
    f.lineTo(24, -4);
    f.lineTo(26, 3);
    f.closePath();
    f.fill();
    f.strokeStyle = LINE;
    f.lineWidth = 1.3;
    f.stroke();

    // hood panel
    f.fillStyle = TAN_L;
    f.beginPath();
    f.moveTo(16, -5);
    f.lineTo(24, -3.5);
    f.lineTo(25, 2);
    f.lineTo(16, 2);
    f.closePath();
    f.fill();
    f.stroke();
    // hood vents / grille lines
    f.strokeStyle = LINE;
    f.lineWidth = 0.9;
    for (let i = 0; i < 4; i++) {
      f.beginPath();
      f.moveTo(18 + i * 1.6, -3);
      f.lineTo(18 + i * 1.6, 1);
      f.stroke();
    }

    // fender arches
    f.fillStyle = TAN_D;
    f.beginPath();
    f.arc(-14, 6, 8, Math.PI, 0);
    f.fill();
    f.beginPath();
    f.arc(13, 6, 8, Math.PI, 0);
    f.fill();

    // ── Doors ──
    f.strokeStyle = LINE;
    f.lineWidth = 1.1;
    // rear door
    f.strokeRect(-20, -10, 12, 12);
    // front door
    f.strokeRect(-7, -10, 14, 12);
    // door handles
    f.fillStyle = LINE;
    f.fillRect(-11, -2, 3, 1.5);
    f.fillRect(2, -2, 3, 1.5);

    // ── Windows ──
    f.fillStyle = GLASS;
    // rear side window
    f.fillRect(-18, -12, 8, 6);
    f.strokeStyle = LINE;
    f.strokeRect(-18, -12, 8, 6);
    // front side window
    f.fillRect(-5, -12, 9, 6);
    f.strokeRect(-5, -12, 9, 6);
    // windshield (angled)
    f.beginPath();
    f.moveTo(8, -12);
    f.lineTo(16, -5.5);
    f.lineTo(16, 0);
    f.lineTo(8, 0);
    f.closePath();
    f.fill();
    f.stroke();

    // headlight
    f.fillStyle = "#e8f0ff";
    f.beginPath();
    f.ellipse(24, -1, 2.5, 2, 0, 0, Math.PI * 2);
    f.fill();
    f.strokeStyle = LINE;
    f.stroke();
    // side mirror
    f.fillStyle = TAN_D;
    f.fillRect(10, -8, 2, 4);
    f.fillStyle = "#88a";
    f.fillRect(11, -9, 3, 2);

    // bumper
    f.fillStyle = "#4a4a40";
    f.fillRect(24, 1, 4, 3);
    f.fillRect(-26, 1, 3, 3);

    // ── Roof / turret ring (M1151 Enhanced Armament Carrier) ──
    f.fillStyle = TAN_D;
    f.fillRect(-12, -18, 22, 5);
    f.strokeStyle = LINE;
    f.strokeRect(-12, -18, 22, 5);
    // armored cupola
    f.fillStyle = TAN;
    f.beginPath();
    f.moveTo(-6, -18);
    f.lineTo(-4, -24);
    f.lineTo(10, -24);
    f.lineTo(12, -18);
    f.closePath();
    f.fill();
    f.stroke();
    // cupola window slit
    f.fillStyle = GLASS;
    f.fillRect(-1, -22, 6, 2.5);
    f.strokeRect(-1, -22, 6, 2.5);

    // ── Roof MG (M2-style) ──
    f.fillStyle = "#2a2a2a";
    // mount
    f.fillRect(2, -26, 4, 3);
    // receiver
    f.fillRect(0, -28, 14, 3.5);
    // barrel
    f.fillStyle = "#1a1a1a";
    f.fillRect(12, -27.5, 12, 2.2);
    // muzzle
    f.fillStyle = "#444";
    f.fillRect(23, -28, 3, 3);
    // ammo box
    f.fillStyle = "#3a3a30";
    f.fillRect(-2, -27, 4, 3);
    // gunner shield
    f.fillStyle = TAN_L;
    f.beginPath();
    f.moveTo(-2, -24);
    f.lineTo(-4, -30);
    f.lineTo(2, -30);
    f.lineTo(4, -24);
    f.closePath();
    f.fill();
    f.strokeStyle = LINE;
    f.stroke();

    // antenna
    f.strokeStyle = "#222";
    f.lineWidth = 1;
    f.beginPath();
    f.moveTo(-10, -18);
    f.lineTo(-12, -32);
    f.stroke();
    f.fillStyle = "#c33";
    f.beginPath();
    f.arc(-12, -32, 1.5, 0, Math.PI * 2);
    f.fill();

    // subtle panel rivets
    f.fillStyle = "rgba(40,30,15,0.35)";
    for (let i = 0; i < 5; i++) {
      f.beginPath();
      f.arc(-22 + i * 9, 0, 0.8, 0, Math.PI * 2);
      f.fill();
    }

    // HP bar
    if (a.maxHp && a.hp < a.maxHp) {
      f.fillStyle = "rgba(0,0,0,0.55)";
      f.fillRect(-14, -36, 28, 3);
      f.fillStyle = "#6c6";
      f.fillRect(-14, -36, 28 * Math.max(0, a.hp / a.maxHp), 3);
    }
    // muzzle flash when hunting/shooting
    if (a.state === "hunt" && a.shootCooldown > 0 && a.shootCooldown < 5) {
      f.fillStyle = "rgba(255,200,60,0.9)";
      f.shadowColor = "#f80";
      f.shadowBlur = 10;
      f.beginPath();
      f.arc(26, -26.5, 4 + Math.random() * 2, 0, Math.PI * 2);
      f.fill();
      f.shadowBlur = 0;
    }
    f.restore();
  }

  function drawDetailedSoldier(f, a) {
    const s = (a.scale || 1) * 1.05;
    const step = Math.sin(a.stepPhase || 0) * 2;
    f.save();
    f.translate(a.x, a.y);
    f.rotate(a.angle);
    f.scale(s, s);
    f.fillStyle = "rgba(0,0,0,0.25)";
    f.beginPath();
    f.ellipse(0, 9, 7, 2.5, 0, 0, Math.PI * 2);
    f.fill();
    // legs
    f.fillStyle = "#3a4a2a";
    f.fillRect(-3.5, 2, 2.5, 7 + step);
    f.fillRect(1, 2, 2.5, 7 - step);
    // body camo
    f.fillStyle = "#4a5c32";
    f.fillRect(-5, -8, 10, 12);
    // helmet
    f.fillStyle = "#3a4a28";
    f.beginPath();
    f.arc(0, -11, 4.5, 0, Math.PI * 2);
    f.fill();
    f.fillStyle = "#2a2a2a";
    f.fillRect(3, -10, 10, 2.5);
    f.restore();
  }

  function drawDetailedDemon(f, a) {
    const s = (a.scale || 1) * 1.2;
    const wing = Math.sin(a.wingPhase || 0) * 0.5;
    const claw = a.clawT || 0;
    f.save();
    f.translate(a.x, a.y);
    f.rotate(a.angle);
    f.scale(s, s);
    // shadow
    f.fillStyle = "rgba(80,0,0,0.35)";
    f.beginPath();
    f.ellipse(0, 12, 14, 4, 0, 0, Math.PI * 2);
    f.fill();
    // bat wings
    f.fillStyle = "rgba(80,10,20,0.9)";
    f.beginPath();
    f.moveTo(-2, -4);
    f.quadraticCurveTo(-22, -22 - wing * 14, -30, 2 + wing * 6);
    f.quadraticCurveTo(-16, -2, -2, 2);
    f.fill();
    f.beginPath();
    f.moveTo(2, -4);
    f.quadraticCurveTo(18, -24 - wing * 12, 28, 0 + wing * 5);
    f.quadraticCurveTo(12, -2, 2, 2);
    f.fill();
    // legs
    f.fillStyle = "#4a1018";
    f.fillRect(-6, 4, 4, 9);
    f.fillRect(2, 4, 4, 9);
    // hooves
    f.fillStyle = "#1a0808";
    f.fillRect(-6.5, 12, 5, 2.5);
    f.fillRect(1.5, 12, 5, 2.5);
    // body
    const body = f.createLinearGradient(-10, -12, 10, 10);
    body.addColorStop(0, "#8a1020");
    body.addColorStop(0.5, "#5a0810");
    body.addColorStop(1, "#2a0408");
    f.fillStyle = body;
    f.beginPath();
    f.ellipse(0, -1, 11, 10, 0, 0, Math.PI * 2);
    f.fill();
    // claws / arms
    f.fillStyle = "#6a1018";
    f.fillRect(-14, -4, 8, 4);
    f.fillRect(6, -5, 10 + claw * 0.4, 4);
    f.fillStyle = "#ff4020";
    f.beginPath();
    f.moveTo(16 + claw * 0.4, -5);
    f.lineTo(22 + claw * 0.6, -7);
    f.lineTo(16 + claw * 0.4, -2);
    f.fill();
    // head
    f.fillStyle = "#7a1420";
    f.beginPath();
    f.ellipse(0, -15, 7.5, 7, 0, 0, Math.PI * 2);
    f.fill();
    // horns
    f.fillStyle = "#2a0808";
    f.beginPath();
    f.moveTo(-5, -20);
    f.lineTo(-9, -30);
    f.lineTo(-3, -21);
    f.fill();
    f.beginPath();
    f.moveTo(5, -20);
    f.lineTo(9, -30);
    f.lineTo(3, -21);
    f.fill();
    // glowing eyes
    f.fillStyle = "#ff2010";
    f.shadowColor = "#ff4000";
    f.shadowBlur = 8;
    f.beginPath();
    f.arc(-2.8, -16, 1.6, 0, Math.PI * 2);
    f.arc(2.8, -16, 1.6, 0, Math.PI * 2);
    f.fill();
    f.shadowBlur = 0;
    // snarl
    f.fillStyle = "#1a0808";
    f.beginPath();
    f.ellipse(0, -11, 3, 2, 0, 0, Math.PI * 2);
    f.fill();
    f.fillStyle = "#fff";
    f.fillRect(-2.5, -12, 1.2, 2);
    f.fillRect(1.2, -12, 1.2, 2);
    // tail
    f.strokeStyle = "#5a0810";
    f.lineWidth = 3;
    f.lineCap = "round";
    f.beginPath();
    f.moveTo(-10, 4);
    f.quadraticCurveTo(-22, 10, -26, 4);
    f.stroke();
    f.fillStyle = "#ff3010";
    f.beginPath();
    f.moveTo(-26, 4);
    f.lineTo(-30, 0);
    f.lineTo(-28, 8);
    f.fill();
    if (a.maxHp && a.hp < a.maxHp) {
      f.fillStyle = "rgba(0,0,0,0.5)";
      f.fillRect(-10, -34, 20, 3);
      f.fillStyle = "#f33";
      f.fillRect(-10, -34, 20 * Math.max(0, a.hp / a.maxHp), 3);
    }
    f.restore();
  }

  function drawDetailedJesus(f, a) {
    const s = (a.scale || 1) * 1.2;
    const step = Math.sin(a.stepPhase || 0) * 2;
    const raise = a.raiseHand || (a.reviveT > 0) ? 1 : 0;
    const pulse = 0.55 + 0.45 * Math.sin(a.aura || 0);
    f.save();
    f.translate(a.x, a.y);
    // soft holy aura (world space under body)
    f.globalAlpha = 0.35 * pulse;
    const ag = f.createRadialGradient(0, 0, 2, 0, 0, 28);
    ag.addColorStop(0, "rgba(255,240,160,0.9)");
    ag.addColorStop(1, "rgba(255,200,40,0)");
    f.fillStyle = ag;
    f.beginPath();
    f.arc(0, 0, 28, 0, Math.PI * 2);
    f.fill();
    f.globalAlpha = 1;
    f.rotate(a.angle);
    f.scale(s, s);

    // shadow
    f.fillStyle = "rgba(0,0,0,0.25)";
    f.beginPath();
    f.ellipse(0, 12, 10, 3, 0, 0, Math.PI * 2);
    f.fill();

    // legs / sandals
    f.fillStyle = "#e8e0d0";
    f.fillRect(-5, 3, 3.5, 9 + step);
    f.fillRect(1.5, 3, 3.5, 9 - step);
    f.fillStyle = "#6a4a28";
    f.fillRect(-5.5, 11 + step, 4, 2);
    f.fillRect(1, 11 - step, 4, 2);

    // white robe
    const robe = f.createLinearGradient(-10, -12, 10, 10);
    robe.addColorStop(0, "#ffffff");
    robe.addColorStop(0.5, "#f0f0f8");
    robe.addColorStop(1, "#d8dce8");
    f.fillStyle = robe;
    f.beginPath();
    f.moveTo(-9, -10);
    f.lineTo(9, -10);
    f.lineTo(11, 8);
    f.lineTo(-11, 8);
    f.closePath();
    f.fill();
    // blue sash
    f.fillStyle = "#3a5a9a";
    f.fillRect(-9, -2, 18, 3);

    // arms
    f.fillStyle = "#e8c8a8";
    // rear arm
    f.fillRect(-12, -6, 6, 3);
    // blessing arm raised when reviving
    if (raise) {
      f.fillRect(5, -18, 3.5, 14);
      f.beginPath();
      f.arc(7, -20, 3, 0, Math.PI * 2);
      f.fill();
      // golden glow on hand
      f.fillStyle = "rgba(255,230,100,0.85)";
      f.shadowColor = "#ffd700";
      f.shadowBlur = 12;
      f.beginPath();
      f.arc(7, -20, 5, 0, Math.PI * 2);
      f.fill();
      f.shadowBlur = 0;
    } else {
      f.fillStyle = "#e8c8a8";
      f.fillRect(6, -5, 8, 3.5);
    }

    // head
    f.fillStyle = "#e8c8a8";
    f.beginPath();
    f.arc(0, -15, 6.5, 0, Math.PI * 2);
    f.fill();
    // hair / beard
    f.fillStyle = "#5a4028";
    f.beginPath();
    f.ellipse(0, -18, 6.5, 4, 0, Math.PI, 0);
    f.fill();
    f.fillStyle = "#6a4a30";
    f.beginPath();
    f.ellipse(0, -11, 4, 3, 0, 0, Math.PI);
    f.fill();
    // calm eyes
    f.fillStyle = "#2a2018";
    f.beginPath();
    f.arc(-2.2, -15.5, 0.9, 0, Math.PI * 2);
    f.arc(2.2, -15.5, 0.9, 0, Math.PI * 2);
    f.fill();
    // gentle smile
    f.strokeStyle = "#a07050";
    f.lineWidth = 1;
    f.beginPath();
    f.arc(0, -13, 2.2, 0.15, Math.PI - 0.15);
    f.stroke();

    // golden halo
    f.strokeStyle = "rgba(255,220,80," + (0.7 + 0.3 * pulse) + ")";
    f.lineWidth = 2.2;
    f.shadowColor = "#ffd700";
    f.shadowBlur = 8 + pulse * 6;
    f.beginPath();
    f.ellipse(0, -24, 8, 2.8, 0, 0, Math.PI * 2);
    f.stroke();
    f.shadowBlur = 0;

    // small cross on chest
    f.strokeStyle = "#d4af37";
    f.lineWidth = 1.5;
    f.beginPath();
    f.moveTo(0, -6);
    f.lineTo(0, 0);
    f.moveTo(-2.5, -3.5);
    f.lineTo(2.5, -3.5);
    f.stroke();

    if (graves.length > 0) {
      f.fillStyle = "rgba(255,255,200,0.9)";
      f.font = "bold 7px sans-serif";
      f.textAlign = "center";
      f.fillText(String(graves.length), 0, -30);
    }
    f.restore();
  }

  function drawGraves(f) {
    for (let i = 0; i < graves.length; i++) {
      const g = graves[i];
      g.t = (g.t || 0) + 1;
      const pulse = 0.4 + 0.3 * Math.sin(g.t * 0.08 + i);
      f.save();
      f.translate(g.x, g.y);
      // faint soul glow
      f.fillStyle = "rgba(180,200,255," + 0.15 * pulse + ")";
      f.beginPath();
      f.arc(0, -6, 10, 0, Math.PI * 2);
      f.fill();
      // tiny tombstone
      f.fillStyle = "rgba(90,95,105,0.55)";
      f.fillRect(-4, -10, 8, 12);
      f.beginPath();
      f.arc(0, -10, 4, Math.PI, 0);
      f.fill();
      f.strokeStyle = "rgba(200,210,230,0.4)";
      f.lineWidth = 1;
      f.beginPath();
      f.moveTo(0, -14);
      f.lineTo(0, -6);
      f.moveTo(-2.5, -10);
      f.lineTo(2.5, -10);
      f.stroke();
      f.restore();
    }
  }

  function drawDetailedUfo(f, a) {
    const s = (a.scale || 1) * 1.15;
    const bob = Math.sin(a.bob || 0) * 3;
    f.save();
    f.translate(a.x, a.y + bob);

    // ── Triangular tractor beam (world-relative to UFO) ──
    if (a.beamT > 0 && a.abductTarget && agents.indexOf(a.abductTarget) >= 0) {
      const t = a.abductTarget;
      const dur = a.abductDur || 180;
      const progress = Math.min(1, a.beamT / dur);
      const pulse = 0.55 + 0.45 * Math.sin(a.beamT * 0.25);
      // target in UFO-local space
      const bx = t.x - a.x;
      const by = t.y - (a.y + bob);
      const dist = Math.hypot(bx, by) || 1;
      // classic UFO triangle: apex under saucer, wide base at victim
      const tipHalf = 6 + progress * 4;
      const baseHalf = 22 + 36 * (1 - progress * 0.55);

      // outer glow triangle
      f.save();
      f.globalAlpha = 0.35 + 0.25 * pulse;
      f.fillStyle = "rgba(80,255,180,0.35)";
      f.shadowColor = "#0f8";
      f.shadowBlur = 22;
      f.beginPath();
      f.moveTo(-tipHalf - 4, 12);
      f.lineTo(tipHalf + 4, 12);
      f.lineTo(bx + baseHalf + 8, by);
      f.lineTo(bx - baseHalf - 8, by);
      f.closePath();
      f.fill();
      f.shadowBlur = 0;
      f.globalAlpha = 1;

      // main triangular ray
      const g = f.createLinearGradient(0, 10, bx, by);
      g.addColorStop(0, "rgba(180,255,220," + (0.75 * pulse) + ")");
      g.addColorStop(0.35, "rgba(80,255,160," + (0.45 * pulse) + ")");
      g.addColorStop(1, "rgba(40,255,140," + (0.2 + 0.25 * (1 - progress)) + ")");
      f.fillStyle = g;
      f.beginPath();
      f.moveTo(-tipHalf, 11);
      f.lineTo(tipHalf, 11);
      f.lineTo(bx + baseHalf, by);
      f.lineTo(bx - baseHalf, by);
      f.closePath();
      f.fill();

      // bright edge lines of the triangle
      f.strokeStyle = "rgba(200,255,230," + (0.7 + 0.3 * pulse) + ")";
      f.lineWidth = 1.8;
      f.beginPath();
      f.moveTo(-tipHalf, 11);
      f.lineTo(bx - baseHalf, by);
      f.moveTo(tipHalf, 11);
      f.lineTo(bx + baseHalf, by);
      f.stroke();

      // apex point under saucer (true triangle tip look)
      f.fillStyle = "rgba(220,255,240," + (0.85 * pulse) + ")";
      f.beginPath();
      f.moveTo(0, 6);
      f.lineTo(-tipHalf, 14);
      f.lineTo(tipHalf, 14);
      f.closePath();
      f.fill();

      // animated energy stripes (flow toward ship) + particles up the ray
      const steps = 12;
      for (let i = 1; i < steps; i++) {
        const u = i / steps;
        // flow from base → tip over time
        const wave = (1 - progress + a.beamT * 0.035 + u) % 1;
        const px = bx * u;
        const py = 11 + (by - 11) * u;
        const half = tipHalf + (baseHalf - tipHalf) * u;
        f.strokeStyle = "rgba(255,255,255," + (0.12 + 0.4 * Math.sin(wave * Math.PI * 2)) + ")";
        f.lineWidth = 1.2;
        f.beginPath();
        f.moveTo(px - half * 0.72, py);
        f.lineTo(px + half * 0.72, py);
        f.stroke();
      }
      // rising spark motes along the triangle
      for (let i = 0; i < 8; i++) {
        const u = ((a.beamT * 0.012 + i * 0.13) % 1);
        // travel base → ship (invert so they go up the ray)
        const t = 1 - u;
        const px = bx * t + Math.sin(a.beamT * 0.2 + i) * 3 * (1 - t);
        const py = 11 + (by - 11) * t;
        const r = 1.2 + (1 - t) * 2.2;
        f.fillStyle = "rgba(200,255,230," + (0.35 + 0.55 * u) + ")";
        f.beginPath();
        f.arc(px, py, r, 0, Math.PI * 2);
        f.fill();
      }

      // capture ring at victim (wide base of triangle)
      f.strokeStyle = "rgba(120,255,200," + (0.5 + 0.4 * pulse) + ")";
      f.lineWidth = 2;
      f.beginPath();
      f.arc(bx, by, 12 + Math.sin(a.beamT * 0.2) * 4, 0, Math.PI * 2);
      f.stroke();
      f.strokeStyle = "rgba(200,255,230," + 0.35 * pulse + ")";
      f.beginPath();
      f.arc(bx, by, 20 + progress * 8, 0, Math.PI * 2);
      f.stroke();

      // 3-second progress timer ring at victim
      f.strokeStyle = "rgba(100,255,180,0.75)";
      f.lineWidth = 3;
      f.beginPath();
      f.arc(bx, by, 28, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
      f.stroke();

      f.restore();
    }

    f.rotate(a.angle * 0.15);
    f.scale(s, s);
    // shadow
    f.fillStyle = "rgba(0,0,0,0.25)";
    f.beginPath();
    f.ellipse(0, 22, 22, 5, 0, 0, Math.PI * 2);
    f.fill();
    // disc
    const body = f.createLinearGradient(0, -10, 0, 12);
    body.addColorStop(0, "#c8d4e0");
    body.addColorStop(0.5, "#6a7a90");
    body.addColorStop(1, "#3a4a5a");
    f.fillStyle = body;
    f.beginPath();
    f.ellipse(0, 0, 28, 10, 0, 0, Math.PI * 2);
    f.fill();
    // dome
    f.fillStyle = "rgba(140,255,200,0.55)";
    f.beginPath();
    f.ellipse(0, -4, 12, 8, 0, Math.PI, 0);
    f.fill();
    // lights
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + (a.age || 0) * 0.05;
      f.fillStyle = i % 2 === 0 ? "#0f8" : "#8f0";
      f.beginPath();
      f.arc(Math.cos(ang) * 18, Math.sin(ang) * 5, 2.2, 0, Math.PI * 2);
      f.fill();
    }
    // energy shield bubble when flash or shield damaged
    const sh = a.shield != null ? a.shield : 0;
    const maxSh = a.maxShield || 10;
    if ((a.shieldFlash || 0) > 0 || sh < maxSh) {
      const flash = (a.shieldFlash || 0) / 14;
      const alpha = Math.max(0.15, flash * 0.75) * (0.4 + 0.6 * (sh / maxSh));
      f.strokeStyle = "rgba(100,220,255," + alpha + ")";
      f.lineWidth = 2 + flash * 3;
      f.shadowColor = "#4cf";
      f.shadowBlur = 8 + flash * 16;
      f.beginPath();
      f.ellipse(0, 0, 32 + flash * 4, 16 + flash * 3, 0, 0, Math.PI * 2);
      f.stroke();
      f.shadowBlur = 0;
      // hex shimmer on hit
      if (flash > 0.2) {
        f.strokeStyle = "rgba(200,255,255," + flash * 0.6 + ")";
        f.lineWidth = 1;
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2;
          f.beginPath();
          f.arc(Math.cos(ang) * 26, Math.sin(ang) * 12, 4, 0, Math.PI * 2);
          f.stroke();
        }
      }
    }
    // shield + hp bars
    if (maxSh > 0) {
      f.fillStyle = "rgba(0,0,0,0.45)";
      f.fillRect(-14, -22, 28, 3);
      f.fillStyle = "#4df";
      f.fillRect(-14, -22, 28 * Math.max(0, sh / maxSh), 3);
    }
    if (a.maxHp && a.hp < a.maxHp) {
      f.fillStyle = "rgba(0,0,0,0.45)";
      f.fillRect(-14, -26, 28, 3);
      f.fillStyle = "#8f8";
      f.fillRect(-14, -26, 28 * Math.max(0, a.hp / a.maxHp), 3);
    }
    f.restore();
  }

  function drawDetailedAnteater(f, a) {
    const s = (a.scale || 1) * 1.15;
    const step = Math.sin(a.stepPhase || 0) * 2;
    const tongue = a.tongueT || 0;
    f.save();
    f.translate(a.x, a.y);
    f.rotate(a.angle);
    f.scale(s, s);
    // shadow
    f.fillStyle = "rgba(0,0,0,0.28)";
    f.beginPath();
    f.ellipse(0, 10, 16, 4, 0, 0, Math.PI * 2);
    f.fill();
    // legs
    f.fillStyle = "#5a4030";
    f.fillRect(-8, 2, 4, 7 + step);
    f.fillRect(4, 2, 4, 7 - step);
    f.fillRect(-4, 3, 3.5, 6 - step * 0.5);
    f.fillRect(8, 3, 3.5, 6 + step * 0.5);
    // body
    const fur = f.createLinearGradient(-12, -8, 12, 8);
    fur.addColorStop(0, "#8a6a48");
    fur.addColorStop(0.45, "#6a4a30");
    fur.addColorStop(1, "#4a3220");
    f.fillStyle = fur;
    f.beginPath();
    f.ellipse(0, -1, 14, 9, 0, 0, Math.PI * 2);
    f.fill();
    // dark stripe
    f.fillStyle = "#3a2818";
    f.beginPath();
    f.ellipse(2, -2, 10, 4, 0.1, 0, Math.PI * 2);
    f.fill();
    // long snout
    f.fillStyle = "#7a5a40";
    f.beginPath();
    f.ellipse(16, 0, 10 + (a.snoutT || 0) * 0.15, 3.2, 0, 0, Math.PI * 2);
    f.fill();
    f.fillStyle = "#2a1a10";
    f.beginPath();
    f.arc(24 + (a.snoutT || 0) * 0.2, 0, 2, 0, Math.PI * 2);
    f.fill();
    // sticky tongue when eating
    if (tongue > 0) {
      f.strokeStyle = "rgba(255,120,140,0.9)";
      f.lineWidth = 2;
      f.lineCap = "round";
      f.beginPath();
      f.moveTo(24, 0);
      f.lineTo(24 + tongue * 2.2, Math.sin(a.age * 0.5) * 2);
      f.stroke();
    }
    // ear
    f.fillStyle = "#5a3a28";
    f.beginPath();
    f.arc(-6, -8, 3.5, 0, Math.PI * 2);
    f.fill();
    // eye
    f.fillStyle = "#111";
    f.beginPath();
    f.arc(6, -4, 1.6, 0, Math.PI * 2);
    f.fill();
    f.fillStyle = "#fff";
    f.beginPath();
    f.arc(6.4, -4.3, 0.5, 0, Math.PI * 2);
    f.fill();
    // bushy tail
    f.fillStyle = "#6a4a32";
    f.beginPath();
    f.ellipse(-16, 2, 8, 5, -0.4, 0, Math.PI * 2);
    f.fill();
    if (a.maxHp && a.hp < a.maxHp) {
      f.fillStyle = "rgba(0,0,0,0.5)";
      f.fillRect(-10, -18, 20, 3);
      f.fillStyle = "#c84";
      f.fillRect(-10, -18, 20 * Math.max(0, a.hp / a.maxHp), 3);
    }
    f.restore();
  }

  /**
   * 8-bit / pixel-art dragon (inspired by classic retro game dragons —
   * blocky side-view sprite with membrane wings, snout, belly, fire breath).
   * Original redraw for the game; not stock assets.
   */
  function drawDetailedDragon(f, a) {
    const s = (a.scale || 1) * 1.35;
    const wingFlap = Math.sin(a.wingPhase || 0);
    const wingUp = wingFlap > 0 ? 1 : 0;
    const breath = a.breathT || 0;
    f.save();
    f.translate(a.x, a.y);
    f.rotate(a.angle);
    f.scale(s, s);
    f.imageSmoothingEnabled = false;

    // pixel helper
    function px(x, y, w, h, col) {
      f.fillStyle = col;
      f.fillRect(x, y, w, h);
    }

    // shadow (blocky)
    f.globalAlpha = 0.3;
    px(-14, 12, 36, 4, "#000");
    f.globalAlpha = 1;

    // palette: classic green/red 8-bit dragon
    const D = "#0d4a1a"; // dark green
    const M = "#1f8a30"; // mid green
    const L = "#3cb84a"; // light green
    const H = "#6ae060"; // highlight
    const B = "#c8e070"; // belly
    const BD = "#a0c040"; // belly dark
    const W = "#2a1838"; // wing membrane dark purple
    const WL = "#5a3068"; // wing light
    const E = "#ff3030"; // eye
    const HN = "#1a1010"; // horn/claw

    // ── Wings (pixel membrane, flap frame) ──
    // back wing first
    if (wingUp) {
      // raised
      px(-6, -18, 4, 8, W);
      px(-10, -22, 6, 6, W);
      px(-14, -24, 6, 4, WL);
      px(-16, -20, 4, 6, W);
      px(-12, -14, 4, 4, WL);
      // bone spars
      px(-4, -10, 3, 8, D);
      px(-8, -16, 3, 6, D);
    } else {
      // lowered
      px(-4, -4, 4, 10, W);
      px(-10, 0, 8, 6, W);
      px(-16, 2, 8, 4, WL);
      px(-18, 4, 6, 4, W);
      px(-12, 6, 6, 3, WL);
      px(-4, -2, 3, 8, D);
      px(-8, 0, 3, 6, D);
    }
    // front wing (larger, over body)
    if (wingUp) {
      px(2, -20, 5, 10, W);
      px(4, -26, 8, 8, W);
      px(8, -28, 8, 5, WL);
      px(12, -24, 6, 8, W);
      px(6, -16, 6, 5, WL);
      px(2, -12, 4, 8, D);
      px(6, -18, 3, 6, D);
      px(10, -22, 3, 5, D);
    } else {
      px(2, -6, 5, 12, W);
      px(4, 2, 10, 8, W);
      px(10, 6, 10, 5, WL);
      px(14, 8, 8, 4, W);
      px(6, 8, 8, 3, WL);
      px(2, -4, 4, 10, D);
      px(6, 0, 3, 8, D);
      px(10, 4, 3, 6, D);
    }

    // ── Tail (segmented pixels) ──
    px(-18, 0, 6, 5, M);
    px(-22, 2, 6, 4, D);
    px(-26, 0, 5, 4, M);
    px(-30, -2, 5, 4, D);
    px(-34, -4, 5, 4, M);
    // tail tip / spade
    px(-38, -6, 4, 3, L);
    px(-40, -8, 3, 3, HN);
    px(-40, -4, 3, 2, HN);

    // ── Legs ──
    px(-8, 6, 5, 6, D);
    px(-7, 11, 4, 3, HN);
    px(4, 6, 5, 6, M);
    px(5, 11, 4, 3, HN);
    // claws
    px(-8, 13, 2, 2, HN);
    px(-5, 13, 2, 2, HN);
    px(4, 13, 2, 2, HN);
    px(7, 13, 2, 2, HN);

    // ── Body (chunky oval of rects) ──
    px(-12, -6, 22, 12, M);
    px(-10, -8, 18, 3, L);
    px(-14, -4, 4, 8, D);
    px(8, -4, 4, 8, L);
    // belly scales (pixel rows)
    px(-8, 0, 16, 3, B);
    px(-6, 3, 12, 3, BD);
    px(-4, 6, 8, 2, B);
    // scale pattern dots
    px(-6, -4, 2, 2, D);
    px(0, -5, 2, 2, D);
    px(4, -3, 2, 2, D);
    px(-2, -2, 2, 2, H);

    // ── Neck ──
    px(8, -6, 8, 6, M);
    px(10, -8, 6, 3, L);
    px(12, -4, 6, 4, M);

    // ── Head (classic pixel snout) ──
    px(14, -10, 10, 10, M);
    px(16, -12, 8, 3, L);
    px(18, -8, 10, 6, M);
    // snout
    px(24, -6, 8, 5, L);
    px(28, -5, 4, 3, H);
    // nostrils
    px(30, -5, 2, 2, D);
    // jaw
    px(18, -2, 10, 3, D);
    px(22, 0, 8, 2, D);
    // teeth
    px(24, -2, 2, 2, "#fff8e0");
    px(28, -2, 2, 2, "#fff8e0");
    // horns (blocky)
    px(16, -16, 3, 5, HN);
    px(14, -18, 3, 3, HN);
    px(20, -15, 3, 4, HN);
    px(22, -17, 2, 3, HN);
    // ear fin
    px(14, -12, 3, 3, WL);
    // eye (angry red pixel)
    px(20, -9, 3, 3, "#111");
    px(21, -9, 2, 2, E);
    // brow ridge
    px(18, -11, 5, 2, D);

    // ── 8-bit fire breath when attacking ──
    if (breath > 0) {
      const fl = breath / 16;
      // outer orange
      px(32, -6, 6 + fl * 4, 4, "#ff6020");
      px(36, -8, 8 + fl * 6, 3, "#ff4010");
      px(38, -4, 10 + fl * 8, 3, "#ff8020");
      // mid yellow
      px(34, -5, 8 + fl * 5, 2, "#ffc040");
      px(40, -6, 6 + fl * 4, 2, "#ffe060");
      // core white-hot
      px(36, -5, 4 + fl * 2, 2, "#fff8c0");
      // rising embers
      px(42 + (a.age % 5), -10, 2, 2, "#ff6020");
      px(46 + ((a.age * 3) % 7), -3, 2, 2, "#ffc040");
      px(44, 0, 3, 2, "#ff4010");
    }

    // HP bar
    if (a.maxHp && a.hp < a.maxHp) {
      px(-12, -32, 24, 3, "rgba(0,0,0,0.55)");
      px(-12, -32, 24 * Math.max(0, a.hp / a.maxHp), 3, "#f84");
    }
    f.restore();
  }

  function drawAgentsFx() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    fxCtx.clearRect(0, 0, w, h);

    drawFlameJets(fxCtx);
    drawIceJets(fxCtx);
    drawFires(fxCtx);
    drawGlassPanes(fxCtx);
    drawProjectiles(fxCtx);
    drawGraves(fxCtx);

    for (const a of agents) {
      // shrink + green tint while triangular tractor pulls them in (3s)
      const pull = a.abductPull || 0;
      if (pull > 0 && a.kind !== "ufo") {
        fxCtx.save();
        const sc = 1 - pull * 0.72;
        fxCtx.translate(a.x, a.y);
        fxCtx.scale(sc, sc);
        fxCtx.translate(-a.x, -a.y);
        fxCtx.globalAlpha = 1 - pull * 0.35;
        // soft green wash under victim
        fxCtx.fillStyle = "rgba(80,255,160," + (0.12 + pull * 0.28) + ")";
        fxCtx.beginPath();
        fxCtx.arc(a.x, a.y, 18 + pull * 10, 0, Math.PI * 2);
        fxCtx.fill();
      }
      if (a.kind === "swarm") drawDetailedAlien(fxCtx, a);
      else if (a.kind === "worm") drawDetailedWorm(fxCtx, a);
      else if (a.kind === "optimus") drawDetailedOptimus(fxCtx, a);
      else if (a.kind === "warrior") drawDetailedWarrior(fxCtx, a);
      else if (a.kind === "humvee") drawDetailedHumvee(fxCtx, a);
      else if (a.kind === "soldier") drawDetailedSoldier(fxCtx, a);
      else if (a.kind === "ufo") drawDetailedUfo(fxCtx, a);
      else if (a.kind === "dragon") drawDetailedDragon(fxCtx, a);
      else if (a.kind === "anteater") drawDetailedAnteater(fxCtx, a);
      else if (a.kind === "jesus") drawDetailedJesus(fxCtx, a);
      else if (a.kind === "demon") drawDetailedDemon(fxCtx, a);
      else if (a.kind === "ironman") drawDetailedIronman(fxCtx, a);
      else drawDetailedAnt(fxCtx, a);
      drawAgentStatus(fxCtx, a);
      if (pull > 0 && a.kind !== "ufo") {
        fxCtx.restore();
      }
    }

    drawDeaths(fxCtx);

    for (const e of effects) {
      if (e.draw) e.draw(fxCtx);
    }

    // weapon cursors on top
    drawFlamethrowerWeapon(fxCtx);
  }

  // ─── Fire system (animated flames + burn damage) ──────────────────
  function spawnFire(x, y, opts) {
    // cap lingering ground fires so spray doesn't explode particle count
    if (fires.length >= FIRE_MAX) {
      fires.splice(0, fires.length - FIRE_MAX + 1);
    }
    const o = opts || {};
    const intensity = o.intensity == null ? 1 : o.intensity;
    const life = o.life == null ? 100 + Math.floor(Math.random() * 80) : o.life;
    const particles = [];
    // fewer ground particles — additive draw still looks full
    const count = 5 + Math.floor(intensity * 5);
    for (let i = 0; i < count; i++) {
      particles.push(makeFlameParticle(x, y, intensity, o.ang));
    }
    fires.push({
      x,
      y,
      intensity,
      age: 0,
      life,
      radius: (o.radius || 22) * intensity,
      particles,
      spread: o.spread !== false,
      baseAng: o.ang,
      soft: !!o.soft, // progressive burn instead of instant kill
    });
  }

  // ── Flamethrower perf: fewer/larger particles, additive draw, cheap fills ──
  const FLAME_JET_MAX = 140;
  const FIRE_MAX = 36;
  let flamePaintBudget = 0; // shared paint soft budget per frame

  function makeFlameParticle(x, y, intensity, ang) {
    const life = 12 + Math.random() * 20;
    let vx, vy;
    if (ang != null && isFinite(ang)) {
      const sp = 0.4 + Math.random() * 1.2 * intensity;
      const spread = (Math.random() - 0.5) * 0.7;
      vx = Math.cos(ang + spread) * sp * 0.35;
      vy = Math.sin(ang + spread) * sp * 0.35 - 0.5 - Math.random() * 1.4 * intensity;
    } else {
      vx = (Math.random() - 0.5) * 0.7;
      vy = -0.8 - Math.random() * 2.2 * intensity;
    }
    return {
      x: x + (Math.random() - 0.5) * 12 * intensity,
      y: y + (Math.random() - 0.5) * 6,
      vx,
      vy,
      life,
      maxLife: life,
      r: 5 + Math.random() * 10 * intensity,
      heat: 0.5 + Math.random() * 0.5,
      wobble: Math.random() * Math.PI * 2,
      tall: 1.2 + Math.random() * 1.6,
    };
  }

  function spawnFlameJet(x, y, ang, strength) {
    // chaotic napalm — fewer, larger blobs (looks dense via additive blend)
    const room = FLAME_JET_MAX - flameJets.length;
    if (room <= 0) return;
    const n = Math.min(room, 8 + Math.floor(strength * 7));
    for (let i = 0; i < n; i++) {
      const spread = (Math.random() - 0.5) * 1.05;
      const speed = 6 + Math.random() * 11 * strength;
      const life = 16 + Math.random() * 22;
      const roll = Math.random();
      const kind = roll < 0.14 ? "smoke" : roll < 0.38 ? "ember" : "blob";
      flameJets.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 8,
        vx: Math.cos(ang + spread) * speed + (Math.random() - 0.5) * 2,
        vy: Math.sin(ang + spread) * speed + (Math.random() - 0.5) * 2,
        life,
        maxLife: life,
        r: kind === "ember" ? 2.5 + Math.random() * 4.5 : 8 + Math.random() * 18,
        heat: Math.random(),
        spin: Math.random() * Math.PI * 2,
        spinV: (Math.random() - 0.5) * 0.35,
        kind: kind,
        wobble: Math.random() * Math.PI * 2,
      });
    }
    // a few wild licks near the nozzle
    const n2 = Math.min(FLAME_JET_MAX - flameJets.length, 3 + Math.floor(strength * 2));
    for (let i = 0; i < n2; i++) {
      const spread = (Math.random() - 0.5) * 1.25;
      const speed = 3.5 + Math.random() * 7;
      const life = 10 + Math.random() * 14;
      flameJets.push({
        x: x + Math.cos(ang) * (6 + Math.random() * 16),
        y: y + Math.sin(ang) * (6 + Math.random() * 16),
        vx: Math.cos(ang + spread) * speed,
        vy: Math.sin(ang + spread) * speed - Math.random() * 1.2,
        life,
        maxLife: life,
        r: 6 + Math.random() * 14,
        heat: Math.random(),
        spin: Math.random() * Math.PI * 2,
        spinV: 0.18,
        kind: "blob",
        wobble: Math.random() * 10,
      });
    }
    if (flameJets.length > FLAME_JET_MAX) {
      flameJets.splice(0, flameJets.length - FLAME_JET_MAX);
    }
  }

  function updateFlameJets() {
    flamePaintBudget = 10; // max soft-paint ops from jets this frame
    for (let i = flameJets.length - 1; i >= 0; i--) {
      const p = flameJets[i];
      p.wobble = (p.wobble || 0) + 0.25;
      // chaotic turbulence (sin-based — no extra Math.random every frame)
      p.vx += Math.sin(p.wobble * 1.7 + p.heat * 9) * 0.5;
      p.vy += Math.cos(p.wobble * 1.3) * 0.4;
      p.x += p.vx;
      p.y += p.vy;
      const drag = p.kind === "smoke" ? 0.94 : 0.965;
      p.vx *= drag;
      p.vy *= drag;
      p.vy -= p.kind === "smoke" ? 0.12 : 0.08;
      // cheap jitter only every other frame
      if ((p.life & 1) === 0) {
        p.vx += (Math.random() - 0.5) * (p.kind === "ember" ? 0.5 : 0.28);
      }
      p.life--;
      p.spin += p.spinV || 0.15;
      // rarer, budgeted page burn (biggest cost after draw)
      if (p.kind !== "smoke" && p.life % 5 === 0 && flamePaintBudget > 0) {
        flamePaintBudget--;
        paintSoft(p.x, p.y, p.r * 0.35, 0.2 + (p.life / p.maxLife) * 0.35);
      }
      if (p.kind === "blob" && p.life % 6 === 0) {
        burnAgentsInRadius(p.x, p.y, p.r * 0.55 + 8, 0.09);
      }
      if (p.life <= 0) {
        // swap-remove (avoids O(n) splice shift)
        flameJets[i] = flameJets[flameJets.length - 1];
        flameJets.pop();
      }
    }
  }

  function drawFlameJets(f) {
    if (!flameJets.length) return;
    // Additive blend = free glow without expensive shadowBlur / multi-stop gradients
    f.save();
    f.globalCompositeOperation = "lighter";
    for (let i = 0; i < flameJets.length; i++) {
      const p = flameJets[i];
      const t = p.life / p.maxLife;
      if (t <= 0.04) continue;
      const r = p.r * (0.4 + t * 1.0);
      const ang = Math.atan2(p.vy, p.vx) + Math.sin(p.wobble || 0) * 0.28;

      if (p.kind === "smoke") {
        // smoke is dark — draw outside additive pass later
        continue;
      }

      f.save();
      f.translate(p.x, p.y);
      f.rotate(ang);

      if (p.kind === "ember") {
        // tiny hot spark — solid fill only
        const a = 0.85 * t;
        f.fillStyle = "rgba(255," + ((140 + p.heat * 90) | 0) + ",30," + a + ")";
        f.beginPath();
        f.arc(0, 0, Math.max(1.2, r * 0.45 * t), 0, Math.PI * 2);
        f.fill();
      } else {
        // flame tongue: 1–2 cheap solid ellipses (additive stacks into soft glow)
        const aCore = 0.55 * t;
        const aMid = 0.38 * t;
        const aOuter = 0.22 * t;
        // outer orange body
        f.fillStyle = "rgba(255,90,10," + aOuter + ")";
        f.beginPath();
        f.ellipse(0, 0, r * 1.55, r * (0.5 + Math.sin(p.wobble || 0) * 0.12), 0, 0, Math.PI * 2);
        f.fill();
        // mid yellow-orange
        f.fillStyle = "rgba(255,170,30," + aMid + ")";
        f.beginPath();
        f.ellipse(-r * 0.08, 0, r * 1.05, r * 0.38, 0, 0, Math.PI * 2);
        f.fill();
        // hot white core (only while bright — keeps quality near nozzle)
        if (t > 0.42) {
          f.fillStyle = "rgba(255,255,220," + aCore + ")";
          f.beginPath();
          f.ellipse(-r * 0.15, 0, r * 0.45, r * 0.18, 0, 0, Math.PI * 2);
          f.fill();
        }
        // occasional secondary lick (every 3rd particle) for chaos without 2× cost
        if ((i % 3) === 0 && t > 0.35) {
          f.fillStyle = "rgba(255,120,20," + 0.28 * t + ")";
          f.beginPath();
          f.ellipse(r * 0.2, Math.sin(p.wobble) * r * 0.18, r * 0.65, r * 0.3, 0.35, 0, Math.PI * 2);
          f.fill();
        }
      }
      f.restore();
    }
    f.restore();

    // smoke in normal blend (dark ash must not additively brighten)
    f.save();
    f.globalCompositeOperation = "source-over";
    for (let i = 0; i < flameJets.length; i++) {
      const p = flameJets[i];
      if (p.kind !== "smoke") continue;
      const t = p.life / p.maxLife;
      if (t <= 0.05) continue;
      const r = p.r * (0.5 + t * 0.9);
      f.fillStyle = "rgba(55,48,42," + 0.28 * t + ")";
      f.beginPath();
      f.arc(p.x, p.y, r * 1.15, 0, Math.PI * 2);
      f.fill();
    }
    f.restore();
  }

  /** Classic handheld flamethrower at cursor (grip at mouse, nozzle shoots fire) */
  function getFlamethrowerNozzle(mx, my, ang) {
    return {
      x: mx + Math.cos(ang) * 34,
      y: my + Math.sin(ang) * 34,
    };
  }

  function drawFlamethrowerWeapon(f) {
    if (tool !== "flame" || !running) return;
    const ang = aimAng;
    const mx = mouseX;
    const my = mouseY;
    const firing = pointerDown;
    const recoil = firing ? (Math.random() - 0.5) * 2.5 : 0;
    f.save();
    f.translate(mx + Math.cos(ang + Math.PI / 2) * recoil, my + Math.sin(ang + Math.PI / 2) * recoil);
    f.rotate(ang);

    // shadow
    f.fillStyle = "rgba(0,0,0,0.35)";
    f.beginPath();
    f.ellipse(8, 10, 22, 5, 0, 0, Math.PI * 2);
    f.fill();

    // fuel tank (back)
    const tank = f.createLinearGradient(-28, -14, -10, 10);
    tank.addColorStop(0, "#5a5a5a");
    tank.addColorStop(0.5, "#2a2a2a");
    tank.addColorStop(1, "#111");
    f.fillStyle = tank;
    f.beginPath();
    f.ellipse(-18, 2, 12, 14, 0, 0, Math.PI * 2);
    f.fill();
    f.strokeStyle = "#888";
    f.lineWidth = 1.5;
    f.stroke();
    // tank straps
    f.strokeStyle = "#c44";
    f.lineWidth = 2;
    f.beginPath();
    f.arc(-18, 2, 12, -0.8, 0.8);
    f.stroke();
    // tank valve
    f.fillStyle = "#aaa";
    f.fillRect(-22, -14, 8, 4);

    // hose
    f.strokeStyle = "#1a1a1a";
    f.lineWidth = 4;
    f.lineCap = "round";
    f.beginPath();
    f.moveTo(-8, 0);
    f.quadraticCurveTo(-2, 8, 6, 2);
    f.stroke();
    f.strokeStyle = "#444";
    f.lineWidth = 2;
    f.stroke();

    // grip
    f.fillStyle = "#3a2818";
    f.fillRect(4, 4, 8, 14);
    f.fillStyle = "#2a1a10";
    f.fillRect(5, 6, 6, 3);
    f.fillRect(5, 11, 6, 3);

    // receiver / body
    const body = f.createLinearGradient(0, -8, 28, 6);
    body.addColorStop(0, "#6a6a6a");
    body.addColorStop(0.5, "#3a3a3a");
    body.addColorStop(1, "#1a1a1a");
    f.fillStyle = body;
    f.fillRect(2, -7, 26, 12);
    f.fillStyle = "#555";
    f.fillRect(4, -9, 14, 3);
    // heat shield vents
    f.fillStyle = "#222";
    for (let i = 0; i < 5; i++) f.fillRect(8 + i * 3.5, -5, 2, 7);

    // nozzle barrel
    f.fillStyle = "#2a2a2a";
    f.fillRect(26, -5, 14, 8);
    f.fillStyle = "#111";
    f.fillRect(38, -4, 6, 6);
    // nozzle tip (fire comes from here)
    f.fillStyle = firing ? "#f80" : "#444";
    f.beginPath();
    f.arc(44, 0, 4, 0, Math.PI * 2);
    f.fill();
    if (firing) {
      // nozzle pilot — solid fills (no shadowBlur)
      f.fillStyle = "rgba(255,140,20,0.7)";
      f.beginPath();
      f.arc(46, 0, 7, 0, Math.PI * 2);
      f.fill();
      f.fillStyle = "rgba(255,220,80,0.9)";
      f.beginPath();
      f.arc(46, 0, 4 + Math.random() * 2, 0, Math.PI * 2);
      f.fill();
      f.fillStyle = "rgba(255,255,210,0.95)";
      f.beginPath();
      f.ellipse(50 + Math.random() * 3, (Math.random() - 0.5) * 2, 7, 2.5, 0, 0, Math.PI * 2);
      f.fill();
    }

    // trigger
    f.fillStyle = "#c0c0c0";
    f.beginPath();
    f.arc(10, 6, 2.5, 0, Math.PI * 2);
    f.fill();

    f.restore();
  }

  function spawnFireCone(x, y, ang, strength) {
    // one strong jet (was two) — density comes from larger blobs + additive draw
    spawnFlameJet(x, y, ang, strength);
    // occasional secondary lick for chaos without double cost every tick
    if (Math.random() < 0.45) {
      spawnFlameJet(
        x + Math.cos(ang) * 10,
        y + Math.sin(ang) * 10,
        ang + (Math.random() - 0.5) * 0.18,
        strength * 0.55
      );
    }
    // ground fires along cone — soft burn (1–2, not 3–6)
    const n = 1 + (Math.random() < strength * 0.55 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const spread = (Math.random() - 0.5) * 0.9;
      const d = 22 + Math.random() * brush * 2.0;
      const px = x + Math.cos(ang + spread) * d;
      const py = y + Math.sin(ang + spread) * d;
      spawnFire(px, py, {
        intensity: 0.75 + Math.random() * 0.55,
        life: 36 + Math.floor(Math.random() * 48),
        radius: 15 + Math.random() * 10,
        spread: Math.random() < 0.28,
        ang: ang,
        soft: true,
      });
    }
    // progressive burn along cone — 3 samples instead of 6
    burnAgentsInRadius(x, y, 28 + brush * 0.5, 0.18);
    for (let i = 1; i <= 3; i++) {
      const d = i * (brush * 0.65);
      burnAgentsInRadius(
        x + Math.cos(ang) * d,
        y + Math.sin(ang) * d,
        20,
        0.13
      );
    }
  }

  function updateFires() {
    for (let i = fires.length - 1; i >= 0; i--) {
      const fire = fires[i];
      fire.age++;
      const fade = 1 - fire.age / fire.life;
      const liveIntensity = fire.intensity * Math.max(0.15, fade);

      // paint less often (was every 2 frames) — still scorches the page
      if (fire.age % 4 === 0 && flamePaintBudget > 0) {
        flamePaintBudget--;
        paintSoft(
          fire.x + (Math.random() - 0.5) * fire.radius * 0.55,
          fire.y + (Math.random() - 0.5) * fire.radius * 0.35,
          5 + liveIntensity * 7,
          0.28 + liveIntensity * 0.32
        );
      }
      if (fire.age % 7 === 0) {
        paintCircle(
          fire.x + (Math.random() - 0.5) * 10,
          fire.y + (Math.random() - 0.5) * 6,
          2 + Math.random() * 4,
          "#000"
        );
      }

      if (fire.age % 5 === 0) {
        const rr = fire.radius * 0.85 * fade + 8;
        if (fire.soft) {
          burnAgentsInRadius(fire.x, fire.y, rr, 0.09);
        } else {
          killAgentsInRadius(fire.x, fire.y, rr, "fire");
        }
      }

      for (let p = fire.particles.length - 1; p >= 0; p--) {
        const pt = fire.particles[p];
        pt.wobble += 0.2;
        pt.x += pt.vx + Math.sin(pt.wobble) * 0.4;
        pt.y += pt.vy;
        pt.vy -= 0.05;
        pt.life--;
        if (pt.life <= 0) {
          fire.particles[p] = fire.particles[fire.particles.length - 1];
          fire.particles.pop();
        }
      }
      // keep a small lively plume (was up to ~26)
      const pMax = 6 + Math.floor(liveIntensity * 4);
      if (fire.age < fire.life - 12 && fire.particles.length < pMax) {
        fire.particles.push(makeFlameParticle(fire.x, fire.y, liveIntensity, fire.baseAng));
      }

      if (fire.spread && fade > 0.45 && Math.random() < 0.005 * liveIntensity) {
        spawnFire(
          fire.x + (Math.random() - 0.5) * fire.radius * 1.5,
          fire.y + (Math.random() - 0.5) * fire.radius,
          { intensity: liveIntensity * 0.7, life: 45 + Math.random() * 35, spread: false }
        );
      }

      if (fire.age >= fire.life) {
        fires[i] = fires[fires.length - 1];
        fires.pop();
      }
    }
  }

  function drawFires(f) {
    if (!fires.length) return;
    f.save();
    f.globalCompositeOperation = "lighter";
    for (const fire of fires) {
      const fade = 1 - fire.age / fire.life;
      if (fade <= 0.04) continue;
      // soft ground glow — 2 solid circles instead of radial gradient
      const rr = fire.radius * fade;
      f.fillStyle = "rgba(255,100,20," + 0.2 * fade + ")";
      f.beginPath();
      f.arc(fire.x, fire.y, rr, 0, Math.PI * 2);
      f.fill();
      f.fillStyle = "rgba(255,190,60," + 0.28 * fade + ")";
      f.beginPath();
      f.arc(fire.x, fire.y, rr * 0.45, 0, Math.PI * 2);
      f.fill();

      for (const pt of fire.particles) {
        const t = pt.life / pt.maxLife;
        if (t <= 0.05) continue;
        const r = pt.r * (0.5 + t * 0.85);
        const tall = (pt.tall || 1.4) * r;
        // cheap vertical teardrop via stacked ellipses (no bezier + no gradient)
        f.fillStyle = "rgba(255,90,15," + 0.35 * t + ")";
        f.beginPath();
        f.ellipse(pt.x, pt.y - tall * 0.15, r * 0.7, tall * 0.55, 0, 0, Math.PI * 2);
        f.fill();
        if (t > 0.35) {
          f.fillStyle = "rgba(255,200,50," + 0.45 * t + ")";
          f.beginPath();
          f.ellipse(pt.x, pt.y - tall * 0.35, r * 0.4, tall * 0.35, 0, 0, Math.PI * 2);
          f.fill();
        }
        if (t > 0.6) {
          f.fillStyle = "rgba(255,255,220," + 0.5 * t + ")";
          f.beginPath();
          f.ellipse(pt.x, pt.y - tall * 0.5, r * 0.2, tall * 0.18, 0, 0, Math.PI * 2);
          f.fill();
        }
      }

      // sparse sparks
      if ((fire.age & 3) === 0 && Math.random() < 0.35 * fade) {
        f.fillStyle = "rgba(255,240,140," + 0.75 * fade + ")";
        f.fillRect(
          fire.x + (Math.random() - 0.5) * fire.radius,
          fire.y - Math.random() * 24,
          1.5,
          2
        );
      }
    }
    f.restore();
  }

  // ─── Timed effects ────────────────────────────────────────────────
  function addEffect(e) {
    effects.push(e);
  }

  function updateEffects() {
    for (let i = effects.length - 1; i >= 0; i--) {
      const e = effects[i];
      e.t++;
      if (e.update) e.update(e);
      if (e.done) effects.splice(i, 1);
    }
  }

  function placeBomb(x, y) {
    const fuse = 45;
    const eff = {
      t: 0,
      x,
      y,
      update(e) {
        if (e.t === fuse) {
          explode(e.x, e.y, 70 + Math.random() * 40, 1, { fire: true, fireCount: 3, cause: "blast" });
          // synth always, sample layered when ready
          beep(70, 0.18, "sawtooth", 0.1);
          beep(40, 0.25, "triangle", 0.08);
          playSfx("bomb", { volume: 0.8, minGap: 30 });
          e.done = true;
        }
      },
      draw(f) {
        const pulse = 1 + Math.sin(eff.t * 0.4) * 0.15;
        f.save();
        f.translate(x, y);
        f.scale(pulse, pulse);
        f.font = "28px serif";
        f.textAlign = "center";
        f.textBaseline = "middle";
        f.fillText("💣", 0, 0);
        f.fillStyle = "#fa0";
        f.beginPath();
        f.arc(10, -14, 2 + (eff.t % 4), 0, Math.PI * 2);
        f.fill();
        f.restore();
      },
    };
    addEffect(eff);
    beep(600, 0.04, "square", 0.03);
  }

  function explode(x, y, radius, force, opts) {
    const o = opts || {};
    const rings = 8;
    for (let i = 1; i <= rings; i++) {
      const r = (radius * i) / rings;
      ctx.beginPath();
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 6 + force * 4;
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    paintCircle(x, y, radius * 0.55, "#000");
    for (let i = 0; i < 24 * force; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = Math.random() * radius;
      paintCircle(x + Math.cos(a) * d, y + Math.sin(a) * d, 2 + Math.random() * 8, "#000");
    }
    markCovered(x, y, radius);
    killAgentsInRadius(x, y, radius * 1.05, o.cause || "blast");
    if (o.fire) {
      const n = o.fireCount || 4 + Math.floor(force * 3);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const d = Math.random() * radius * 0.75;
        spawnFire(x + Math.cos(a) * d, y + Math.sin(a) * d, {
          intensity: 0.8 + Math.random() * 0.7 * force,
          life: 90 + Math.floor(Math.random() * 100),
          radius: 18 + Math.random() * 16,
        });
      }
      // center blaze
      spawnFire(x, y, {
        intensity: 1.2 * force,
        life: 120 + Math.floor(Math.random() * 60),
        radius: 28,
      });
    }
  }

  function placeNuke(x, y) {
    const eff = {
      t: 0,
      update(e) {
        if (e.t < 60) return;
        if (e.t === 60) {
          beep(35, 0.5, "sawtooth", 0.14);
          beep(55, 0.35, "triangle", 0.1);
          playSfx("nuclear", { volume: 0.85, minGap: 200 });
        }
        const p = (e.t - 60) / 40;
        if (p <= 1) {
          paintSoft(x, y, 40 + p * 220, 0.35);
          explode(x, y, 30 + p * 160, 1.5, {
            fire: p > 0.3,
            fireCount: 2,
            cause: "blast",
          });
        }
        if (e.t > 110) e.done = true;
      },
      draw(f) {
        if (eff.t < 60) {
          f.save();
          f.font = "36px serif";
          f.textAlign = "center";
          f.fillText(eff.t % 20 < 10 ? "☢️" : "⚠️", x, y);
          f.fillStyle = "rgba(255,200,0,0.5)";
          f.font = "bold 14px system-ui";
          f.fillText(String(Math.ceil((60 - eff.t) / 20)), x, y + 28);
          f.restore();
        } else {
          const p = Math.min(1, (eff.t - 60) / 40);
          f.fillStyle = "rgba(255,180,50," + 0.35 * (1 - p) + ")";
          f.beginPath();
          f.arc(x, y, 40 + p * 220, 0, Math.PI * 2);
          f.fill();
        }
      },
    };
    addEffect(eff);
  }

  /**
   * Lateral shooting-star meteor: flies in from the side, bounces,
   * shoves agents, and leaves them burning.
   */
  function placeMeteor(tx, ty) {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const fromLeft = Math.random() > 0.5;
    // very lateral entry — far off-screen side, only a bit above target
    let mx = fromLeft ? -140 - Math.random() * 120 : W + 140 + Math.random() * 120;
    let my = Math.max(30, ty - 30 - Math.random() * 90);
    const dx0 = tx - mx;
    const dy0 = ty - my;
    const dist0 = Math.hypot(dx0, dy0) || 1;
    const speed0 = 16 + Math.random() * 5;
    // strong horizontal bias
    let vx = (dx0 / dist0) * speed0 * 1.45;
    let vy = (dy0 / dist0) * speed0 * 0.55;
    let spin = Math.random() * Math.PI * 2;
    let bounces = 0;
    const maxBounces = 3;
    let flying = true;
    let settleT = 0;
    const trail = [];
    const sparks = [];
    const debris = [];
    const groundY = Math.min(H - 20, ty + 8);
    const starR = 13 + Math.random() * 4;

    soundCometWhoosh();

    function meteorPushBurn(cx, cy, force) {
      const R = 70 + force * 40;
      // shove + burn agents
      for (let i = 0; i < agents.length; i++) {
        const a = agents[i];
        if (!a) continue;
        const d = Math.hypot(a.x - cx, a.y - cy);
        if (d < R + (a.hitR || 8)) {
          const ang = Math.atan2(a.y - cy, a.x - cx) || Math.random() * Math.PI * 2;
          const push = (1 - d / R) * (18 + force * 22);
          a.x += Math.cos(ang) * push;
          a.y += Math.sin(ang) * push;
          a.hurtFlash = 10;
          applyBurn(a, { hitDmg: 0.35 * force, duration: 140 + force * 40 });
          damageAgent(a, 1.2 * force, "blast");
        }
      }
      // scorch + fire
      paintCircle(cx, cy, 22 + force * 14, "#000");
      paintSoft(cx, cy, 40 + force * 20, 0.55);
      markCovered(cx, cy, R * 0.7);
      const nFire = 4 + Math.floor(force * 5);
      for (let i = 0; i < nFire; i++) {
        const a = Math.random() * Math.PI * 2;
        const d = Math.random() * R * 0.7;
        spawnFire(cx + Math.cos(a) * d, cy + Math.sin(a) * d, {
          intensity: 0.9 + Math.random() * 0.7 * force,
          life: 90 + Math.floor(Math.random() * 100),
          radius: 16 + Math.random() * 18,
          spread: Math.random() < 0.45,
          soft: true,
        });
      }
      spawnFlameJet(cx, cy, -Math.PI / 2 + (Math.random() - 0.5) * 0.8, 0.9 * force);
      // shock debris
      for (let i = 0; i < 10; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 3 + Math.random() * 7 * force;
        debris.push({
          x: cx,
          y: cy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 3,
          r: 2 + Math.random() * 4,
          life: 25 + Math.random() * 20,
          rot: Math.random() * Math.PI,
        });
      }
    }

    function drawStar(f, r, points) {
      // classic multi-point shooting star
      f.beginPath();
      for (let i = 0; i < points * 2; i++) {
        const rr = i % 2 === 0 ? r : r * 0.4;
        const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
        const px = Math.cos(a) * rr;
        const py = Math.sin(a) * rr;
        if (i === 0) f.moveTo(px, py);
        else f.lineTo(px, py);
      }
      f.closePath();
      f.fill();
    }

    const eff = {
      t: 0,
      update(e) {
        e.t++;
        if (flying) {
          mx += vx;
          my += vy;
          vy += 0.42; // gravity
          spin += 0.18 + Math.hypot(vx, vy) * 0.008;
          e.x = mx;
          e.y = my;

          trail.push({
            x: mx,
            y: my,
            life: 22,
            r: 8 + Math.random() * 12,
            vx: -vx * 0.15,
            vy: -vy * 0.15,
          });
          if (trail.length > 36) trail.shift();
          for (let i = trail.length - 1; i >= 0; i--) {
            trail[i].life--;
            trail[i].x += trail[i].vx || 0;
            trail[i].y += trail[i].vy || 0;
            if (trail[i].life <= 0) trail.splice(i, 1);
          }
          // sparkle trail
          if (e.t % 2 === 0) {
            sparks.push({
              x: mx + (Math.random() - 0.5) * 16,
              y: my + (Math.random() - 0.5) * 16,
              vx: -vx * 0.2 + (Math.random() - 0.5) * 2,
              vy: -vy * 0.2 + (Math.random() - 0.5) * 2,
              life: 12 + Math.random() * 10,
              r: 1.5 + Math.random() * 2.5,
            });
          }
          for (let i = sparks.length - 1; i >= 0; i--) {
            sparks[i].x += sparks[i].vx;
            sparks[i].y += sparks[i].vy;
            sparks[i].life--;
            if (sparks[i].life <= 0) sparks.splice(i, 1);
          }

          paintSoft(mx, my, 12, 0.45);
          // light burn while flying past
          if (e.t % 3 === 0) burnAgentsInRadius(mx, my, 28, 0.15);

          // bounce on ground
          if (my >= groundY && vy > 0) {
            my = groundY;
            const force = Math.min(1.4, 0.55 + Math.hypot(vx, vy) / 22);
            soundCometImpact();
            meteorPushBurn(mx, my, force);
            // bounce
            bounces++;
            vy = -Math.abs(vy) * (0.62 - bounces * 0.08);
            vx *= 0.78;
            // slight random kick sideways
            vx += (Math.random() - 0.5) * 3;
            spawnFlameJet(mx, my, Math.atan2(vy, vx), 1.1);
            if (bounces >= maxBounces || Math.abs(vy) < 2.8) {
              flying = false;
              settleT = 0;
              explode(mx, my, 48, 1.1, { fire: true, fireCount: 7, cause: "blast" });
              paintCircle(mx, my, 30, "#000");
              markCovered(mx, my, 50);
            }
          }
          // soft bounce off screen sides while still energetic
          if ((mx < 10 && vx < 0) || (mx > W - 10 && vx > 0)) {
            vx *= -0.55;
            mx = Math.max(10, Math.min(W - 10, mx));
          }
          if (e.t > 220) {
            flying = false;
            settleT = 40;
          }
        } else {
          settleT++;
          for (const d of debris) {
            d.x += d.vx;
            d.y += d.vy;
            d.vy += 0.28;
            d.life--;
            d.rot += 0.22;
          }
          if (settleT < 14 && settleT % 2 === 0) {
            spawnFlameJet(mx, my, -Math.PI / 2 + (Math.random() - 0.5), 0.7);
          }
          if (settleT > 50) e.done = true;
        }
      },
      draw(f) {
        // fire / plasma trail
        for (let i = 0; i < trail.length; i++) {
          const t = trail[i];
          if (t.life <= 0) continue;
          const a = t.life / 22;
          const g = f.createRadialGradient(t.x, t.y, 0, t.x, t.y, t.r * a * 1.6);
          g.addColorStop(0, "rgba(255,255,220," + 0.7 * a + ")");
          g.addColorStop(0.25, "rgba(255,200,60," + 0.55 * a + ")");
          g.addColorStop(0.55, "rgba(255,80,20," + 0.35 * a + ")");
          g.addColorStop(1, "rgba(40,20,10,0)");
          f.fillStyle = g;
          f.beginPath();
          f.arc(t.x, t.y, t.r * a * 1.6, 0, Math.PI * 2);
          f.fill();
        }
        // sparkles
        for (const s of sparks) {
          if (s.life <= 0) continue;
          const a = s.life / 16;
          f.fillStyle = "rgba(255,255,200," + a + ")";
          f.beginPath();
          f.arc(s.x, s.y, s.r * a, 0, Math.PI * 2);
          f.fill();
        }

        if (flying) {
          f.save();
          f.translate(mx, my);
          const moveAng = Math.atan2(vy, vx);
          // elongated fire tail opposite velocity
          f.rotate(moveAng);
          for (let i = 6; i >= 0; i--) {
            const g = f.createRadialGradient(-10 - i * 9, 0, 0, -10 - i * 9, 0, 12 + i * 4);
            g.addColorStop(0, "rgba(255,255,200," + (0.55 - i * 0.06) + ")");
            g.addColorStop(0.4, "rgba(255,140,30," + (0.4 - i * 0.05) + ")");
            g.addColorStop(1, "rgba(255,40,0,0)");
            f.fillStyle = g;
            f.beginPath();
            f.ellipse(-12 - i * 10, 0, 16 + i * 5, 5 + i * 1.8, 0, 0, Math.PI * 2);
            f.fill();
          }
          f.rotate(-moveAng);
          f.rotate(spin);
          // outer glow
          const corona = f.createRadialGradient(0, 0, 0, 0, 0, starR * 2.2);
          corona.addColorStop(0, "rgba(255,255,240,0.95)");
          corona.addColorStop(0.35, "rgba(255,220,80,0.7)");
          corona.addColorStop(0.7, "rgba(255,100,20,0.35)");
          corona.addColorStop(1, "rgba(255,40,0,0)");
          f.fillStyle = corona;
          f.beginPath();
          f.arc(0, 0, starR * 2.2, 0, Math.PI * 2);
          f.fill();
          // star body
          f.fillStyle = "#fffef0";
          f.shadowColor = "#ffaa20";
          f.shadowBlur = 18;
          drawStar(f, starR, 5);
          f.fillStyle = "#ffe060";
          drawStar(f, starR * 0.72, 5);
          f.shadowBlur = 0;
          f.fillStyle = "#fff";
          f.beginPath();
          f.arc(0, 0, starR * 0.35, 0, Math.PI * 2);
          f.fill();
          // rocky flecks
          f.fillStyle = "rgba(90,70,50,0.55)";
          f.beginPath();
          f.arc(-3, 2, 3, 0, Math.PI * 2);
          f.arc(4, -2, 2.2, 0, Math.PI * 2);
          f.fill();
          f.restore();
        } else {
          // bounce / impact rings
          const p = Math.min(1, settleT / 22);
          f.strokeStyle = "rgba(255,210,80," + 0.65 * (1 - p) + ")";
          f.lineWidth = 3 + (1 - p) * 5;
          f.beginPath();
          f.arc(mx, my, 16 + settleT * 6, 0, Math.PI * 2);
          f.stroke();
          f.strokeStyle = "rgba(255,100,40," + 0.4 * (1 - p) + ")";
          f.beginPath();
          f.arc(mx, my, 8 + settleT * 9, 0, Math.PI * 2);
          f.stroke();
          if (settleT < 20) {
            const mg = f.createRadialGradient(mx, my, 0, mx, my, 50 + settleT * 4);
            mg.addColorStop(0, "rgba(255,240,180," + 0.4 * (1 - settleT / 20) + ")");
            mg.addColorStop(0.45, "rgba(255,120,30," + 0.22 * (1 - settleT / 20) + ")");
            mg.addColorStop(1, "rgba(0,0,0,0)");
            f.fillStyle = mg;
            f.beginPath();
            f.arc(mx, my, 50 + settleT * 4, 0, Math.PI * 2);
            f.fill();
          }
          // embedded glowing star remnant
          if (settleT < 35) {
            f.save();
            f.translate(mx, my);
            f.rotate(spin);
            f.globalAlpha = Math.max(0, 1 - settleT / 35);
            f.fillStyle = "#ffe080";
            drawStar(f, starR * 0.7, 5);
            f.restore();
          }
          for (const d of debris) {
            if (d.life <= 0) continue;
            f.save();
            f.translate(d.x, d.y);
            f.rotate(d.rot);
            f.fillStyle = "rgba(100,70,40," + Math.min(1, d.life / 18) + ")";
            f.fillRect(-d.r, -d.r * 0.6, d.r * 2, d.r * 1.2);
            f.fillStyle = "rgba(255,120,40," + Math.min(0.6, d.life / 25) + ")";
            f.fillRect(-d.r * 0.4, -d.r * 0.3, d.r, d.r * 0.5);
            f.restore();
          }
        }
      },
    };
    addEffect(eff);
  }

  function placeBlackHole(x, y) {
    const eff = {
      t: 0,
      update(e) {
        const maxT = 90;
        const p = e.t / maxT;
        const r = 10 + p * 90;
        for (let arm = 0; arm < 3; arm++) {
          for (let s = 0; s < 20; s++) {
            const ang = p * 8 + arm * ((Math.PI * 2) / 3) + s * 0.25;
            const rr = r * (s / 20);
            paintCircle(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr, 3 + s * 0.2, "#000");
          }
        }
        paintCircle(x, y, r * 0.35, "#000");
        killAgentsInRadius(x, y, r * 0.9, "blast");
        if (e.t > maxT) {
          paintCircle(x, y, 70, "#000");
          killAgentsInRadius(x, y, 80, "blast");
          e.done = true;
        }
      },
      draw(f) {
        const p = eff.t / 90;
        f.strokeStyle = "rgba(120,80,255," + 0.6 * (1 - p) + ")";
        f.lineWidth = 2;
        f.beginPath();
        f.arc(x, y, 10 + p * 90, 0, Math.PI * 2);
        f.stroke();
      },
    };
    addEffect(eff);
    beep(120, 0.2, "sine", 0.05);
  }

  function placePlasma(x, y) {
    const eff = {
      t: 0,
      update(e) {
        const r = 8 + e.t * 2.2;
        paintSoft(x, y, r, 0.45);
        if (Math.random() < 0.5) {
          paintCircle(
            x + (Math.random() - 0.5) * r,
            y + (Math.random() - 0.5) * r,
            4 + Math.random() * 10,
            "#000"
          );
        }
        killAgentsInRadius(x, y, r, "blast");
        if (e.t > 50) {
          paintCircle(x, y, r * 0.7, "#000");
          e.done = true;
        }
      },
      draw(f) {
        const r = 8 + eff.t * 2.2;
        const g = f.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, "rgba(200,100,255,0.5)");
        g.addColorStop(1, "rgba(80,0,120,0)");
        f.fillStyle = g;
        f.beginPath();
        f.arc(x, y, r, 0, Math.PI * 2);
        f.fill();
      },
    };
    addEffect(eff);
  }

  function placeShockwave(x, y) {
    const eff = {
      t: 0,
      update(e) {
        const r = e.t * 8;
        ctx.beginPath();
        ctx.strokeStyle = "#000";
        ctx.lineWidth = 14;
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
        markCovered(x, y, r + 10);
        // kill only along the expanding ring
        for (let i = agents.length - 1; i >= 0; i--) {
          const a = agents[i];
          const d = Math.hypot(a.x - x, a.y - y);
          if (d > r - 18 && d < r + 18) {
            spawnDeath(a, "blast");
            agents.splice(i, 1);
          }
        }
        if (e.t > 55) e.done = true;
      },
      draw(f) {
        const r = eff.t * 8;
        f.strokeStyle = "rgba(255,255,255,0.35)";
        f.lineWidth = 3;
        f.beginPath();
        f.arc(x, y, r, 0, Math.PI * 2);
        f.stroke();
      },
    };
    addEffect(eff);
    beep(200, 0.1, "square", 0.04);
  }

  function placeSatellite(x, y) {
    const eff = {
      t: 0,
      update(e) {
        const p = Math.min(1, e.t / 20);
        const by = y * p;
        paintLine(x, 0, x, by, 6 + p * 10, "#000");
        killAgentsAlongLine(x, 0, x, by, 12, "cut");
        if (e.t > 20 && e.t < 45) {
          explode(x, y, 20 + (e.t - 20), 0.6, { cause: "blast" });
          paintCircle(x, y, 25, "#000");
        }
        if (e.t > 50) e.done = true;
      },
      draw(f) {
        f.strokeStyle = "rgba(100,200,255,0.7)";
        f.lineWidth = 3;
        f.beginPath();
        f.moveTo(x, 0);
        f.lineTo(x, Math.min(y, (eff.t / 20) * y));
        f.stroke();
        f.font = "20px serif";
        f.textAlign = "center";
        f.fillText("🛰️", x, 18);
      },
    };
    addEffect(eff);
    beep(880, 0.06, "sine", 0.03);
  }

  function placeComet(x, y) {
    const angle = -Math.PI / 3 + (Math.random() - 0.5) * 0.4;
    const dist = 220;
    const x0 = x - Math.cos(angle) * dist;
    const y0 = y - Math.sin(angle) * dist;
    soundCometWhoosh();
    const eff = {
      t: 0,
      update(e) {
        const p = Math.min(1, e.t / 24);
        const cx = x0 + (x - x0) * p;
        const cy = y0 + (y - y0) * p;
        paintLine(
          cx - Math.cos(angle) * 40,
          cy - Math.sin(angle) * 40,
          cx,
          cy,
          10,
          "#000"
        );
        paintCircle(cx, cy, 8, "#000");
        killAgentsAlongLine(
          cx - Math.cos(angle) * 40,
          cy - Math.sin(angle) * 40,
          cx,
          cy,
          14,
          "cut"
        );
        if (p >= 1) {
          soundCometImpact();
          explode(x, y, 40, 0.8, { fire: true, fireCount: 3, cause: "blast" });
          e.done = true;
        }
      },
      draw(f) {
        const p = Math.min(1, eff.t / 24);
        const cx = x0 + (x - x0) * p;
        const cy = y0 + (y - y0) * p;
        f.strokeStyle = "rgba(150,200,255,0.6)";
        f.lineWidth = 4;
        f.beginPath();
        f.moveTo(cx - Math.cos(angle) * 50, cy - Math.sin(angle) * 50);
        f.lineTo(cx, cy);
        f.stroke();
        f.fillStyle = "#fff";
        f.beginPath();
        f.arc(cx, cy, 5, 0, Math.PI * 2);
        f.fill();
      },
    };
    addEffect(eff);
  }

  function buildRandomCracks(r) {
    // style: 0 spider, 1 asymmetric cluster, 2 long bolts, 3 dense mesh, 4 pane grid
    const style = Math.floor(Math.random() * 5);
    const cracks = [];
    const originOff = style === 1
      ? { x: (Math.random() - 0.5) * r * 0.45, y: (Math.random() - 0.5) * r * 0.45 }
      : { x: 0, y: 0 };

    if (style === 4) {
      // window pane grid + random fractures
      const cols = 2 + Math.floor(Math.random() * 2);
      const rows = 2 + Math.floor(Math.random() * 2);
      for (let c = 1; c < cols; c++) {
        const px = -r * 0.7 + (c / cols) * r * 1.4;
        cracks.push({
          ex: px,
          ey: r * 0.75,
          ox: px,
          oy: -r * 0.75,
          branches: [],
          grid: true,
        });
      }
      for (let row = 1; row < rows; row++) {
        const py = -r * 0.7 + (row / rows) * r * 1.4;
        cracks.push({
          ex: r * 0.75,
          ey: py,
          ox: -r * 0.75,
          oy: py,
          branches: [],
          grid: true,
        });
      }
    }

    const primary =
      style === 3
        ? 12 + Math.floor(Math.random() * 8)
        : style === 2
          ? 5 + Math.floor(Math.random() * 4)
          : 7 + Math.floor(Math.random() * 7);

    for (let i = 0; i < primary; i++) {
      let a;
      if (style === 1) {
        // cluster in a cone
        const base = Math.random() * Math.PI * 2;
        a = base + (Math.random() - 0.5) * 1.4;
      } else if (style === 2) {
        a = (i / primary) * Math.PI * 2 + (Math.random() - 0.5) * 0.15;
      } else {
        a = (i / primary) * Math.PI * 2 + (Math.random() - 0.5) * 0.55;
      }
      const lenMul = style === 2 ? 0.7 + Math.random() * 0.55 : 0.4 + Math.random() * 0.65;
      const len = r * lenMul;
      const branches = [];
      const mid = 0.25 + Math.random() * 0.5;
      const bx = originOff.x + Math.cos(a) * len * mid;
      const by = originOff.y + Math.sin(a) * len * mid;
      const branchN =
        style === 3
          ? 2 + Math.floor(Math.random() * 4)
          : style === 2
            ? Math.floor(Math.random() * 2)
            : 1 + Math.floor(Math.random() * 3);
      for (let b = 0; b < branchN; b++) {
        const ba = a + (Math.random() - 0.5) * (style === 3 ? 1.8 : 1.3);
        const bl = len * (0.12 + Math.random() * 0.45);
        branches.push({ x: bx + Math.cos(ba) * bl, y: by + Math.sin(ba) * bl });
        // second-level fork sometimes
        if (Math.random() < 0.35) {
          const ba2 = ba + (Math.random() - 0.5) * 1.2;
          const bl2 = bl * (0.4 + Math.random() * 0.5);
          branches.push({
            x: bx + Math.cos(ba) * bl * 0.6 + Math.cos(ba2) * bl2,
            y: by + Math.sin(ba) * bl * 0.6 + Math.sin(ba2) * bl2,
          });
        }
      }
      // jagged mid points for organic cracks
      const jag = [];
      const jn = 1 + Math.floor(Math.random() * 3);
      for (let j = 1; j <= jn; j++) {
        const t = j / (jn + 1);
        const jx = originOff.x + Math.cos(a) * len * t + (Math.random() - 0.5) * r * 0.08;
        const jy = originOff.y + Math.sin(a) * len * t + (Math.random() - 0.5) * r * 0.08;
        jag.push({ x: jx, y: jy });
      }
      cracks.push({
        a,
        len,
        ox: originOff.x,
        oy: originOff.y,
        ex: originOff.x + Math.cos(a) * len,
        ey: originOff.y + Math.sin(a) * len,
        branches,
        jag,
        grid: false,
      });
    }
    return { cracks, style, originOff };
  }

  function smashHammer(x, y) {
    // Random window-damage variation each hit (logic stays: frost + cracks persist)
    const r = brush * (1.3 + Math.random() * 0.9) + 18 + Math.random() * 22;
    const built = buildRandomCracks(r);
    const cracks = built.cracks;
    const tintRoll = Math.random();
    const tint =
      tintRoll < 0.33
        ? { r: 200, g: 230, b: 255 } // cold blue
        : tintRoll < 0.66
          ? { r: 220, g: 235, b: 245 } // neutral
          : { r: 210, g: 245, b: 240 }; // green-glass
    const frostAlpha = 0.28 + Math.random() * 0.28;
    const ringCount = 1 + Math.floor(Math.random() * 4);
    const chipSize = 0.05 + Math.random() * 0.12;

    glassPanes.push({
      x,
      y,
      r,
      cracks: cracks.map((c) => ({
        ex: c.ex,
        ey: c.ey,
        ox: c.ox || 0,
        oy: c.oy || 0,
        branches: (c.branches || []).slice(),
        jag: (c.jag || []).slice(),
        grid: !!c.grid,
      })),
      phase: Math.random() * Math.PI * 2,
      arcOff: Math.random() * Math.PI,
      ringCount,
      tint,
      frostAlpha,
      style: built.style,
      chipSize,
    });
    if (glassPanes.length > 40) glassPanes.shift();

    paintPermanentGlass(x, y, cracks, r, { tint, frostAlpha, ringCount, chipSize });

    const shardN = 8 + Math.floor(Math.random() * 18);
    const shards = [];
    for (let i = 0; i < shardN; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = r * (0.05 + Math.random() * 0.5);
      const size = 4 + Math.random() * 14;
      const pts = [];
      const sides = 3 + Math.floor(Math.random() * 3);
      for (let s = 0; s < sides; s++) {
        const sa = (s / sides) * Math.PI * 2 + Math.random();
        pts.push({
          x: Math.cos(sa) * size * (0.35 + Math.random() * 0.7),
          y: Math.sin(sa) * size * (0.35 + Math.random() * 0.7),
        });
      }
      const sp = 1.5 + Math.random() * 6;
      shards.push({
        x: Math.cos(a) * dist,
        y: Math.sin(a) * dist,
        pts,
        vx: Math.cos(a) * sp + (Math.random() - 0.5),
        vy: Math.sin(a) * sp - 1 - Math.random() * 2.5,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.5,
        alpha: 0.75 + Math.random() * 0.25,
      });
    }

    killAgentsInRadius(x, y, r * 0.85, "smash");
    soundGlassBreak();

    const flashColor =
      Math.random() < 0.5
        ? "255,255,255"
        : tint.r + "," + tint.g + "," + tint.b;

    const eff = {
      t: 0,
      update(e) {
        for (const s of shards) {
          s.x += s.vx;
          s.y += s.vy;
          s.vy += 0.28;
          s.rot += s.vr;
          s.alpha *= 0.96;
        }
        if (e.t === 8) {
          paintCircle(x, y, r * chipSize, "#000");
          markCovered(x, y, r * 0.45);
        }
        if (e.t > 40) e.done = true;
      },
      draw(f) {
        f.save();
        f.translate(x, y);
        if (eff.t < 10) {
          const fl = 1 - eff.t / 10;
          f.fillStyle = "rgba(" + flashColor + "," + 0.45 * fl + ")";
          f.beginPath();
          f.arc(0, 0, r * 0.35 * (0.6 + fl), 0, Math.PI * 2);
          f.fill();
        }
        if (eff.t < 14) {
          const grow = Math.min(1, eff.t / 10);
          f.strokeStyle = "rgba(255,255,255,0.95)";
          f.lineWidth = 2.2;
          f.lineCap = "round";
          f.shadowColor = "rgba(" + flashColor + ",1)";
          f.shadowBlur = 6;
          for (const c of cracks) {
            f.beginPath();
            if (c.grid) {
              f.moveTo(c.ox * grow, c.oy * grow);
              f.lineTo(c.ex * grow, c.ey * grow);
            } else {
              f.moveTo((c.ox || 0) * grow, (c.oy || 0) * grow);
              if (c.jag && c.jag.length) {
                for (const j of c.jag) f.lineTo(j.x * grow, j.y * grow);
              }
              f.lineTo(c.ex * grow, c.ey * grow);
            }
            f.stroke();
          }
          f.shadowBlur = 0;
        }
        for (const s of shards) {
          if (s.alpha < 0.05) continue;
          f.save();
          f.translate(s.x, s.y);
          f.rotate(s.rot);
          f.globalAlpha = s.alpha;
          f.fillStyle = "rgba(" + tint.r + "," + tint.g + "," + tint.b + ",0.65)";
          f.strokeStyle = "rgba(255,255,255,0.95)";
          f.lineWidth = 1.2;
          f.beginPath();
          f.moveTo(s.pts[0].x, s.pts[0].y);
          for (let i = 1; i < s.pts.length; i++) f.lineTo(s.pts[i].x, s.pts[i].y);
          f.closePath();
          f.fill();
          f.stroke();
          f.restore();
        }
        if (eff.t < 12) {
          f.globalAlpha = 1 - eff.t / 12;
          f.font = "26px serif";
          f.textAlign = "center";
          f.textBaseline = "middle";
          f.fillText("🔨", 0, -r * 0.2 - eff.t * 0.8);
        }
        f.restore();
      },
    };
    addEffect(eff);
  }

  function paintPermanentGlass(x, y, cracks, r, opts) {
    const o = opts || {};
    const tint = o.tint || { r: 200, g: 230, b: 255 };
    const frostAlpha = o.frostAlpha != null ? o.frostAlpha : 0.4;
    const ringCount = o.ringCount != null ? o.ringCount : 3;
    const chipSize = o.chipSize != null ? o.chipSize : 0.09;

    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(" + tint.r + "," + tint.g + "," + tint.b + "," + frostAlpha + ")");
    g.addColorStop(0.5, "rgba(" + tint.r + "," + tint.g + "," + tint.b + "," + frostAlpha * 0.65 + ")");
    g.addColorStop(1, "rgba(" + tint.r + "," + tint.g + "," + tint.b + ",0.05)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const c of cracks) {
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = 1.6 + Math.random() * 1.2;
      ctx.beginPath();
      if (c.grid) {
        ctx.moveTo(x + c.ox, y + c.oy);
        ctx.lineTo(x + c.ex, y + c.ey);
      } else {
        ctx.moveTo(x + (c.ox || 0), y + (c.oy || 0));
        if (c.jag) {
          for (const j of c.jag) ctx.lineTo(x + j.x, y + j.y);
        }
        ctx.lineTo(x + c.ex, y + c.ey);
      }
      ctx.stroke();
      ctx.strokeStyle = "rgba(20,35,60,0.5)";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      if (c.grid) {
        ctx.moveTo(x + c.ox + 1, y + c.oy + 1);
        ctx.lineTo(x + c.ex + 1, y + c.ey + 1);
      } else {
        ctx.moveTo(x + (c.ox || 0) + 1, y + (c.oy || 0) + 1);
        ctx.lineTo(x + c.ex + 1, y + c.ey + 1);
      }
      ctx.stroke();
      const mid = 0.42;
      const mx = x + (c.ox || 0) + (c.ex - (c.ox || 0)) * mid;
      const my = y + (c.oy || 0) + (c.ey - (c.oy || 0)) * mid;
      for (const b of c.branches || []) {
        ctx.strokeStyle = "rgba(255,255,255,0.75)";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(x + b.x, y + b.y);
        ctx.stroke();
      }
    }
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.lineWidth = 1.1;
    for (let k = 1; k <= ringCount; k++) {
      ctx.beginPath();
      ctx.arc(
        x,
        y,
        (r * k) / (ringCount + 0.5),
        Math.random() * 0.5,
        Math.PI * (1.2 + Math.random() * 0.6)
      );
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.beginPath();
    ctx.arc(x, y, r * chipSize, 0, Math.PI * 2);
    ctx.fill();
    markCovered(x, y, r * 0.5);
  }

  // ─── Input ────────────────────────────────────────────────────────
  function pos(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function onPointerDown(e) {
    if (e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    pointerDown = true;
    // unlock Web Audio on every gesture (browsers mute until resume)
    ensureAudio();
    const p = pos(e);
    mouseX = p.x;
    mouseY = p.y;
    lastX = p.x;
    lastY = p.y;
    if (tool === "chainsaw") startChainsawHum();
    if (tool === "flame") startFlameHum();
    if (tool === "ice") startIceHum();
    applyToolClick(p.x, p.y, true);
  }

  function onPointerMove(e) {
    const p = pos(e);
    const dx = p.x - mouseX;
    const dy = p.y - mouseY;
    if (dx * dx + dy * dy > 2.5) {
      aimAng = Math.atan2(dy, dx);
    }
    if (pointerDown) applyToolDrag(lastX, lastY, p.x, p.y);
    lastX = mouseX;
    lastY = mouseY;
    mouseX = p.x;
    mouseY = p.y;
  }

  function onPointerUp(e) {
    pointerDown = false;
    stopChainsawHum();
    stopFlameHum();
    stopIceHum();
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch (_) {}
  }

  function applyToolClick(x, y, isDown) {
    switch (tool) {
      case "eraser":
        paintCircle(x, y, brush / 2, "#000");
        killAgentsInRadius(x, y, brush / 2 + 6, "smash");
        break;
      case "ants":
        // one at a time
        spawnAnt(x, y, "ant");
        soundBite("ant");
        break;
      case "bomb":
        placeBomb(x, y);
        break;
      case "stamp":
        paintStamp(x, y);
        killAgentsInRadius(x, y, brush * 1.2, "smash");
        beep(500, 0.04, "sine", 0.03);
        break;
      case "machinegun":
        sprayGun(x, y);
        break;
      case "laser":
        paintCircle(x, y, 4, "#000");
        killAgentsInRadius(x, y, 12, "cut");
        if (!playSfx("laser", { volume: 0.5, minGap: 50, maxMs: 220 })) playLaserSynth();
        break;
      case "flame":
        startFlameHum();
        flameBurst(x, y, lastX, lastY);
        break;
      case "ice":
        startIceHum();
        iceBurst(x, y, lastX, lastY);
        break;
      case "meteor":
        placeMeteor(x, y);
        break;
      case "blackhole":
        placeBlackHole(x, y);
        break;
      case "nuke":
        placeNuke(x, y);
        break;
      case "plasma":
        placePlasma(x, y);
        break;
      case "chainsaw":
        paintCircle(x, y, brush * 0.45, "#000");
        killAgentsInRadius(x, y, brush * 0.6, "cut");
        startChainsawHum();
        break;
      case "hammer":
        smashHammer(x, y);
        break;
      case "comet":
        placeComet(x, y);
        break;
      case "swarm":
        spawnAnt(x, y, "swarm");
        soundBite("swarm");
        break;
      case "satellite":
        placeSatellite(x, y);
        break;
      case "worm":
        spawnAnt(x, y, "worm");
        soundBite("worm");
        break;
      case "shockwave":
        placeShockwave(x, y);
        break;
      case "optimus":
        spawnAnt(x, y, "optimus");
        soundMachineGun();
        soundRobotDeploy();
        break;
      case "warrior":
        spawnAnt(x, y, "warrior");
        soundSword();
        break;
      case "humvee":
        spawnAnt(x, y, "humvee");
        soundMachineGun();
        beep(120, 0.06, "square", 0.04);
        break;
      case "ufo":
        spawnAnt(x, y, "ufo");
        playSfx("laser", { volume: 0.4, minGap: 30, maxMs: 200 }) || playLaserSynth();
        beep(880, 0.08, "sine", 0.05);
        break;
      case "dragon":
        spawnAnt(x, y, "dragon");
        soundFlameCrackle();
        beep(70, 0.12, "sawtooth", 0.06);
        break;
      case "anteater":
        spawnAnt(x, y, "anteater");
        soundBite("ant");
        beep(200, 0.06, "triangle", 0.04);
        break;
      case "jesus":
        spawnAnt(x, y, "jesus");
        soundHoly();
        break;
      case "demon":
        spawnAnt(x, y, "demon");
        soundFlameCrackle();
        beep(70, 0.1, "sawtooth", 0.06);
        break;
      case "ironman":
        spawnAnt(x, y, "ironman");
        playSfx("laser", { volume: 0.35, minGap: 40, maxMs: 150 }) || playLaserSynth();
        beep(980, 0.06, "sine", 0.05);
        beep(1400, 0.05, "triangle", 0.04);
        break;
    }
  }

  function applyToolDrag(x0, y0, x1, y1) {
    switch (tool) {
      case "eraser":
        paintLine(x0, y0, x1, y1, brush, "#000");
        killAgentsAlongLine(x0, y0, x1, y1, brush / 2 + 4, "smash");
        break;
      case "machinegun":
        sprayGun(x1, y1);
        break;
      case "laser":
        paintLine(x0, y0, x1, y1, 5, "#000");
        paintSoft(x1, y1, 10, 0.5);
        killAgentsAlongLine(x0, y0, x1, y1, 10, "cut");
        if (!playSfx("laser", { volume: 0.4, minGap: 55, maxMs: 200 })) playLaserSynth();
        if (Math.random() < 0.12) {
          spawnFire(x1, y1, { intensity: 0.5, life: 30 + Math.random() * 25, radius: 12, spread: false });
        }
        break;
      case "flame":
        startFlameHum();
        flameBurst(x1, y1, x0, y0);
        break;
      case "ice":
        startIceHum();
        iceBurst(x1, y1, x0, y0);
        break;
      case "chainsaw":
        paintLine(x0, y0, x1, y1, brush * 0.9, "#000");
        killAgentsAlongLine(x0, y0, x1, y1, brush * 0.55, "cut");
        for (let i = 0; i < 3; i++) {
          const t = Math.random();
          const px = x0 + (x1 - x0) * t;
          const py = y0 + (y1 - y0) * t;
          const nx = -(y1 - y0);
          const ny = x1 - x0;
          const len = Math.hypot(nx, ny) || 1;
          paintCircle(px + (nx / len) * brush * 0.4, py + (ny / len) * brush * 0.4, 3, "#000");
        }
        break;
      case "stamp":
        break;
      default:
        break;
    }
  }

  /** Tiny per-bullet damage (was one-shot kill) */
  function gunDamageInRadius(x, y, r, dmg) {
    for (let i = agents.length - 1; i >= 0; i--) {
      const a = agents[i];
      if (!a) continue;
      if (Math.hypot(a.x - x, a.y - y) <= r + (a.hitR || 8)) {
        // very little damage per pellet
        damageAgent(a, dmg, "cut");
      }
    }
  }

  function sprayGun(x, y) {
    for (let i = 0; i < 3; i++) {
      const jx = x + (Math.random() - 0.5) * 28;
      const jy = y + (Math.random() - 0.5) * 28;
      paintCircle(jx, jy, 2 + Math.random() * 3, "#000");
      // ~0.06–0.1 per pellet — ants (1 HP) need several hits
      gunDamageInRadius(jx, jy, 9, 0.07);
    }
    gunDamageInRadius(x, y, 14, 0.05);
    const now = performance.now();
    if (now - lastGunShot > 55) {
      lastGunShot = now;
      soundMachineGun();
    }
  }

  function flameBurst(x, y, fromX, fromY) {
    // aim from drag; keep last aim if mouse barely moved
    let ang = Math.atan2(y - fromY, x - fromX);
    if (!isFinite(ang) || Math.hypot(x - fromX, y - fromY) < 2) {
      ang = aimAng;
    } else {
      aimAng = ang;
    }
    // fire launches from flamethrower nozzle (not from grip/mouse center)
    const noz = getFlamethrowerNozzle(x, y, ang);
    const nx = noz.x;
    const ny = noz.y;

    // light scorched trail (2 paints max — was 8 every frame)
    paintSoft(nx + Math.cos(ang) * 10, ny + Math.sin(ang) * 10, 6 + Math.random() * 5, 0.3);
    if (Math.random() < 0.5) {
      const spread = (Math.random() - 0.5) * 0.9;
      const d = 16 + Math.random() * brush * 1.5;
      paintSoft(
        nx + Math.cos(ang + spread) * d,
        ny + Math.sin(ang + spread) * d,
        4 + Math.random() * 7,
        0.24
      );
    }
    const now = performance.now();
    // 48ms throttle — stream still reads continuous via lingering particles
    if (now - lastFlameSpawn > 48) {
      lastFlameSpawn = now;
      spawnFireCone(nx, ny, ang, 1.15);
      startFlameHum();
      soundFlameCrackle();
    } else {
      burnAgentsInRadius(nx, ny, 28 + brush * 0.5, 0.13);
      // only top-up jet if under budget (avoids thrashing at FLAME_JET_MAX)
      if (flameJets.length < FLAME_JET_MAX * 0.85) {
        spawnFlameJet(nx, ny, ang, 0.5);
      }
    }
  }

  // ─── Ice thrower (frost spray + 10s freeze) ───────────────────────
  function spawnIceJet(x, y, ang, strength) {
    // dense frost mist + crystal shards
    const mistN = 14 + Math.floor(strength * 12);
    for (let i = 0; i < mistN; i++) {
      const spread = (Math.random() - 0.5) * 0.75;
      const speed = 4 + Math.random() * 9 * strength;
      const life = 18 + Math.random() * 28;
      const kind = Math.random() < 0.35 ? "shard" : Math.random() < 0.5 ? "flake" : "mist";
      iceJets.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 8,
        vx: Math.cos(ang + spread) * speed,
        vy: Math.sin(ang + spread) * speed,
        life,
        maxLife: life,
        r: kind === "mist" ? 6 + Math.random() * 14 : kind === "flake" ? 2 + Math.random() * 3 : 3 + Math.random() * 5,
        cold: Math.random(),
        spin: Math.random() * Math.PI * 2,
        spinV: (Math.random() - 0.5) * 0.35,
        kind: kind,
        ang0: ang + spread,
      });
    }
    // hex frost sparks near muzzle
    for (let i = 0; i < 6; i++) {
      const spread = (Math.random() - 0.5) * 0.9;
      iceJets.push({
        x: x + Math.cos(ang) * 6,
        y: y + Math.sin(ang) * 6,
        vx: Math.cos(ang + spread) * (2 + Math.random() * 4),
        vy: Math.sin(ang + spread) * (2 + Math.random() * 4) - 0.5,
        life: 12 + Math.random() * 10,
        maxLife: 18,
        r: 1.5 + Math.random() * 2,
        cold: 1,
        spin: Math.random() * Math.PI * 2,
        spinV: 0.2,
        kind: "spark",
        ang0: ang,
      });
    }
    if (iceJets.length > 320) iceJets.splice(0, iceJets.length - 320);
  }

  function updateIceJets() {
    for (let i = iceJets.length - 1; i >= 0; i--) {
      const p = iceJets[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.965;
      p.vy *= 0.965;
      // frost drifts up slightly then settles
      p.vy += p.kind === "flake" ? -0.02 : 0.03;
      p.vx += (Math.random() - 0.5) * 0.2;
      p.life--;
      p.spin = (p.spin || 0) + (p.spinV || 0.1);
      // light screen char + freeze along spray path
      if (p.life % 4 === 0) {
        paintSoft(p.x, p.y, p.r * 0.22, 0.08 + (p.life / p.maxLife) * 0.12);
      }
      if (p.life % 5 === 0 && p.kind !== "spark") {
        freezeAgentsInRadius(p.x, p.y, p.r * 0.9 + 6);
      }
      if (p.life <= 0) iceJets.splice(i, 1);
    }
  }

  function drawIceJets(f) {
    for (const p of iceJets) {
      const t = Math.max(0, p.life / p.maxLife);
      f.save();
      f.translate(p.x, p.y);
      f.rotate(p.spin || 0);

      if (p.kind === "mist") {
        const r = p.r * (0.5 + t * 0.9);
        const g = f.createRadialGradient(0, 0, 0, 0, 0, r);
        g.addColorStop(0, "rgba(255,255,255," + 0.75 * t + ")");
        g.addColorStop(0.35, "rgba(190,235,255," + 0.55 * t + ")");
        g.addColorStop(0.7, "rgba(120,200,255," + 0.25 * t + ")");
        g.addColorStop(1, "rgba(80,160,220,0)");
        f.fillStyle = g;
        f.beginPath();
        f.arc(0, 0, r, 0, Math.PI * 2);
        f.fill();
      } else if (p.kind === "flake") {
        // snowflake +
        f.strokeStyle = "rgba(255,255,255," + 0.9 * t + ")";
        f.lineWidth = 1.2;
        f.beginPath();
        f.moveTo(-p.r, 0);
        f.lineTo(p.r, 0);
        f.moveTo(0, -p.r);
        f.lineTo(0, p.r);
        f.moveTo(-p.r * 0.7, -p.r * 0.7);
        f.lineTo(p.r * 0.7, p.r * 0.7);
        f.moveTo(-p.r * 0.7, p.r * 0.7);
        f.lineTo(p.r * 0.7, -p.r * 0.7);
        f.stroke();
        f.fillStyle = "rgba(200,240,255," + 0.8 * t + ")";
        f.beginPath();
        f.arc(0, 0, 1.2, 0, Math.PI * 2);
        f.fill();
      } else if (p.kind === "shard") {
        // crystal diamond
        const r = p.r * (0.4 + t);
        f.fillStyle = "rgba(210,245,255," + 0.85 * t + ")";
        f.strokeStyle = "rgba(255,255,255," + 0.95 * t + ")";
        f.lineWidth = 1;
        f.beginPath();
        f.moveTo(0, -r);
        f.lineTo(r * 0.55, 0);
        f.lineTo(0, r);
        f.lineTo(-r * 0.55, 0);
        f.closePath();
        f.fill();
        f.stroke();
        f.fillStyle = "rgba(255,255,255," + 0.7 * t + ")";
        f.beginPath();
        f.moveTo(0, -r * 0.5);
        f.lineTo(r * 0.2, 0);
        f.lineTo(0, r * 0.15);
        f.closePath();
        f.fill();
      } else {
        // spark
        f.fillStyle = "rgba(230,250,255," + 0.95 * t + ")";
        f.shadowColor = "#8cf";
        f.shadowBlur = 6;
        f.beginPath();
        f.arc(0, 0, p.r * t, 0, Math.PI * 2);
        f.fill();
        f.shadowBlur = 0;
      }
      f.restore();
    }
  }

  function spawnIceCone(x, y, ang, strength) {
    spawnIceJet(x, y, ang, strength);
    // frost cloud burst at muzzle
    spawnIceJet(x + Math.cos(ang) * 10, y + Math.sin(ang) * 10, ang, strength * 0.6);
    freezeAgentsInRadius(x, y, 34 + brush * 0.55);
    for (let i = 1; i <= 6; i++) {
      const d = i * (brush * 0.55);
      freezeAgentsInRadius(
        x + Math.cos(ang) * d,
        y + Math.sin(ang) * d,
        22 + i * 1.5
      );
    }
    // icy destruction trail (black char)
    for (let i = 0; i < 5; i++) {
      const spread = (Math.random() - 0.5) * 0.7;
      const d = 12 + Math.random() * brush * 1.8;
      paintSoft(
        x + Math.cos(ang + spread) * d,
        y + Math.sin(ang + spread) * d,
        5 + Math.random() * 9,
        0.22
      );
    }
  }

  function iceBurst(x, y, fromX, fromY) {
    let ang = Math.atan2(y - fromY, x - fromX);
    if (!isFinite(ang) || (x === fromX && y === fromY)) ang = -Math.PI / 2;
    // continuous frost paint
    for (let i = 0; i < 5; i++) {
      const spread = (Math.random() - 0.5) * 0.9;
      const d = 8 + Math.random() * brush * 1.7;
      paintSoft(
        x + Math.cos(ang + spread) * d,
        y + Math.sin(ang + spread) * d,
        4 + Math.random() * 8,
        0.22
      );
    }
    const now = performance.now();
    if (now - lastIceSpawn > 40) {
      lastIceSpawn = now;
      spawnIceCone(x, y, ang, 1.15);
      startIceHum();
      soundIceCrackle();
    } else {
      freezeAgentsInRadius(x, y, 30 + brush * 0.45);
      spawnIceJet(x, y, ang, 0.7);
    }
  }

  function onKey(e) {
    if (!running) return;
    if (e.key === "Escape") {
      e.preventDefault();
      shutdown();
      return;
    }
    const k = e.key.toLowerCase();
    for (const t of TOOLS) {
      if (t.hotkey === k) {
        e.preventDefault();
        if (tool === "chainsaw" && t.id !== "chainsaw") stopChainsawHum();
        if (tool === "flame" && t.id !== "flame") stopFlameHum();
        if (tool === "ice" && t.id !== "ice") stopIceHum();
        tool = t.id;
        refreshToolbar();
        return;
      }
    }
    if (k === "[") {
      brush = Math.max(8, brush - 4);
      updateBrushUI();
    }
    if (k === "]") {
      brush = Math.min(80, brush + 4);
      updateBrushUI();
    }
    // M = mute / unmute all sound
    if (k === "m" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      setSoundMuted(!soundMuted);
      return;
    }
    // B = open scene picker / cycle background with Shift+B
    if (k === "b" && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      if (e.shiftKey) {
        bgIndex = (bgIndex + 1) % BACKGROUNDS.length;
        paintBackground();
        refreshBgPicker();
      } else if (ui) {
        bgPanelOpen = !bgPanelOpen;
        const p = ui.querySelector("#sd-bg-panel");
        if (p) p.hidden = !bgPanelOpen;
        const btn = ui.querySelector("#sd-bg-toggle");
        if (btn) btn.classList.toggle("active", bgPanelOpen);
      }
    }
  }

  // ─── Main loop ────────────────────────────────────────────────────
  function loop() {
    if (!running) return;
    // continuous flamethrower spray while holding (even if mouse still)
    if (pointerDown && tool === "flame") {
      flameBurst(mouseX, mouseY, mouseX - Math.cos(aimAng), mouseY - Math.sin(aimAng));
    }
    updateAgents();
    updateProjectiles();
    updateFlameJets();
    updateIceJets();
    updateFires();
    updateDeaths();
    updateEffects();
    drawAgentsFx();
    updateProgressUI();

    const p = coverageProgress();
    if (p >= 0.97 && !victoryShown) {
      victoryShown = true;
      showVictory();
    }

    animId = requestAnimationFrame(loop);
  }

  // ─── UI ───────────────────────────────────────────────────────────
  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function formatDigitalClock(d) {
    // 24h digital: HH:MM:SS — always readable while destroying
    return pad2(d.getHours()) + ":" + pad2(d.getMinutes()) + ":" + pad2(d.getSeconds());
  }

  function buildClock() {
    const el = document.createElement("div");
    el.className = "sd-clock";
    el.id = "sd-clock";
    el.setAttribute("aria-live", "off");
    el.setAttribute("aria-label", "Current time");
    el.title = "Local time";
    el.textContent = formatDigitalClock(new Date());
    // don't steal clicks from the canvas
    el.addEventListener("pointerdown", (ev) => ev.stopPropagation());
    return el;
  }

  function updateClock() {
    const el = root && root.querySelector("#sd-clock");
    if (el) el.textContent = formatDigitalClock(new Date());
  }

  function startClock() {
    stopClock();
    updateClock();
    clockTimer = setInterval(updateClock, 1000);
  }

  function stopClock() {
    if (clockTimer) {
      clearInterval(clockTimer);
      clockTimer = null;
    }
  }

  const TOOLS_PER_ROW = 10;

  function selectTool(id) {
    if (tool === "chainsaw" && id !== "chainsaw") stopChainsawHum();
    if (tool === "flame" && id !== "flame") stopFlameHum();
    if (tool === "ice" && id !== "ice") stopIceHum();
    tool = id;
    refreshToolbar();
  }

  function makeToolButton(t, compact) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "sd-tool" + (compact ? " sd-tool-compact" : "");
    b.dataset.tool = t.id;
    b.title = t.name + " (" + t.hotkey + ") — " + t.hint;
    b.innerHTML =
      '<span class="sd-tool-icon">' +
      t.icon +
      '</span><span class="sd-tool-name">' +
      t.name +
      "</span>";
    b.addEventListener("click", (ev) => {
      ev.stopPropagation();
      selectTool(t.id);
    });
    return b;
  }

  /** Desktop: rows of max 10, centered */
  function fillToolbarRows(tb) {
    if (!tb) return;
    tb.innerHTML = "";
    for (let i = 0; i < TOOLS.length; i += TOOLS_PER_ROW) {
      const row = document.createElement("div");
      row.className = "sd-tool-row";
      const slice = TOOLS.slice(i, i + TOOLS_PER_ROW);
      for (let j = 0; j < slice.length; j++) {
        row.appendChild(makeToolButton(slice[j], false));
      }
      tb.appendChild(row);
    }
  }

  /** Mobile: full vertical scroll list (right rail) */
  function fillSideRail(list) {
    if (!list) return;
    list.innerHTML = "";
    for (let i = 0; i < TOOLS.length; i++) {
      list.appendChild(makeToolButton(TOOLS[i], true));
    }
  }

  function buildSideRail() {
    const rail = document.createElement("aside");
    rail.className = "sd-side-rail";
    rail.id = "sd-side-rail";
    rail.setAttribute("aria-label", "Arsenal menu");
    rail.innerHTML =
      '<div class="sd-side-rail-head">MENU</div>' +
      '<div class="sd-side-rail-list" id="sd-side-rail-list"></div>';
    rail.addEventListener("pointerdown", (ev) => ev.stopPropagation());
    return rail;
  }

  function buildUI() {
    const panel = document.createElement("div");
    panel.className = "sd-ui";
    panel.innerHTML = `
      <div class="sd-top">
        <div class="sd-brand">SCREEN DESTROYER <span class="sd-ver">v${VERSION}</span></div>
        <div class="sd-progress-wrap">
          <div class="sd-progress-label">BLACKENED <span id="sd-pct">0%</span></div>
          <div class="sd-progress-bar"><div id="sd-bar" class="sd-progress-fill"></div></div>
        </div>
        <div class="sd-actions">
          <button type="button" class="sd-btn" id="sd-mute" title="Mute / unmute (M)">🔊 Sound</button>
          <button type="button" class="sd-btn" id="sd-bg-toggle" title="Background scenes">🖼️ Scene</button>
          <button type="button" class="sd-btn" id="sd-reset" title="Reset">↺ Reset</button>
          <button type="button" class="sd-btn sd-btn-exit" id="sd-exit" title="Exit (Esc)">✕ Exit</button>
        </div>
      </div>
      <div class="sd-bg-panel" id="sd-bg-panel" hidden>
        <div class="sd-bg-title">SCENARIO — pick a background</div>
        <div class="sd-bg-grid" id="sd-bg-grid"></div>
      </div>
      <div class="sd-toolbar" id="sd-toolbar"></div>
      <div class="sd-hint" id="sd-hint"></div>
      <div class="sd-brush" id="sd-brush">Brush [ ] : ${brush}px</div>
    `;

    const sideRail = buildSideRail();
    panel._sideRail = sideRail;

    // defer bindings until in DOM
    queueMicrotask(() => {
      fillToolbarRows(panel.querySelector("#sd-toolbar"));
      fillSideRail(sideRail.querySelector("#sd-side-rail-list"));
      // background picker thumbnails
      const grid = panel.querySelector("#sd-bg-grid");
      BACKGROUNDS.forEach((bg, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "sd-bg-card";
        b.dataset.bg = String(i);
        b.title = bg.name;
        const thumb = document.createElement("canvas");
        thumb.width = 120;
        thumb.height = 68;
        thumb.className = "sd-bg-thumb";
        const tctx = thumb.getContext("2d");
        // paint mini scene
        const prev = bgIndex;
        bgIndex = i;
        // temporarily use small canvas via drawer scale
        drawBgThumb(tctx, 120, 68, bg.id);
        bgIndex = prev;
        b.appendChild(thumb);
        const lab = document.createElement("span");
        lab.className = "sd-bg-label";
        lab.textContent = bg.icon + " " + bg.name;
        b.appendChild(lab);
        b.addEventListener("click", (ev) => {
          ev.stopPropagation();
          bgIndex = i;
          paintBackground();
          refreshBgPicker();
          beep(440 + i * 40, 0.04, "sine", 0.03);
        });
        grid.appendChild(b);
      });
      panel.querySelector("#sd-bg-toggle").addEventListener("click", (ev) => {
        ev.stopPropagation();
        bgPanelOpen = !bgPanelOpen;
        const p = panel.querySelector("#sd-bg-panel");
        if (p) p.hidden = !bgPanelOpen;
        panel.querySelector("#sd-bg-toggle").classList.toggle("active", bgPanelOpen);
      });
      panel.querySelector("#sd-mute").addEventListener("click", (ev) => {
        ev.stopPropagation();
        setSoundMuted(!soundMuted);
      });
      panel.querySelector("#sd-exit").addEventListener("click", (ev) => {
        ev.stopPropagation();
        shutdown();
      });
      panel.querySelector("#sd-reset").addEventListener("click", (ev) => {
        ev.stopPropagation();
        resetDestruction();
      });
      // prevent UI clicks from painting
      panel.addEventListener("pointerdown", (ev) => ev.stopPropagation());
      refreshToolbar();
      refreshBgPicker();
      updateBrushUI();
      refreshMuteUI();
    });

    return panel;
  }

  function drawBgThumb(c, w, h, id) {
    const drawers = {
      city: drawBgCity,
      space: drawBgSpace,
      desert: drawBgDesert,
      jungle: drawBgJungle,
      ocean: drawBgOcean,
      volcano: drawBgVolcano,
      arctic: drawBgArctic,
      neon: drawBgNeon,
      meadow: drawBgMeadow,
      mars: drawBgMars,
    };
    (drawers[id] || drawBgCity)(c, w, h);
  }

  function refreshBgPicker() {
    if (!ui) return;
    ui.querySelectorAll(".sd-bg-card").forEach((el) => {
      el.classList.toggle("active", Number(el.dataset.bg) === bgIndex);
    });
    const btn = ui.querySelector("#sd-bg-toggle");
    if (btn) {
      const bg = BACKGROUNDS[bgIndex];
      btn.textContent = (bg ? bg.icon + " " : "🖼️ ") + "Scene";
    }
  }

  function refreshToolbar() {
    if (!ui) return;
    ui.querySelectorAll(".sd-tool").forEach((el) => {
      el.classList.toggle("active", el.dataset.tool === tool);
    });
    const t = TOOLS.find((x) => x.id === tool);
    const hint = ui.querySelector("#sd-hint");
    if (hint && t) {
      hint.textContent = options.showHints
        ? t.icon + " " + t.name + " — " + t.hint + (tool === "stamp" ? " · " + STAMPS[stampIdx].name : "")
        : "";
    }
    // flamethrower uses custom drawn gun cursor
    if (canvas) {
      canvas.style.cursor =
        tool === "flame" ? "none" : tool === "ice" ? "crosshair" : "crosshair";
    }
  }

  function updateStampLabel() {
    refreshToolbar();
  }

  function updateBrushUI() {
    if (!ui) return;
    const el = ui.querySelector("#sd-brush");
    if (el) el.textContent = "Brush [ / ] : " + brush + "px · Esc to exit · Hotkeys on tools";
  }

  function updateProgressUI() {
    if (!ui) return;
    const p = coverageProgress();
    const pct = Math.min(100, Math.floor(p * 100));
    const label = ui.querySelector("#sd-pct");
    const bar = ui.querySelector("#sd-bar");
    if (label) label.textContent = pct + "%";
    if (bar) bar.style.width = pct + "%";
  }

  function resetDestruction() {
    if (!ctx) return;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    if (fxCtx) fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    agents = [];
    effects = [];
    fires = [];
    deaths = [];
    graves = [];
    glassPanes = [];
    flameJets = [];
    iceJets = [];
    projectiles = [];
    stopChainsawHum();
    stopFlameHum();
    stopIceHum();
    if (coverage) {
      coverage.fill(0);
      coveredCount = 0;
    }
    victoryShown = false;
    const v = root && root.querySelector(".sd-victory");
    if (v) v.remove();
    updateProgressUI();
    beep(440, 0.05, "sine", 0.03);
  }

  function showVictory() {
    beep(523, 0.1, "sine", 0.05);
    setTimeout(() => beep(659, 0.1, "sine", 0.05), 100);
    setTimeout(() => beep(784, 0.2, "sine", 0.06), 200);
    const div = document.createElement("div");
    div.className = "sd-victory";
    div.innerHTML = `
      <div class="sd-victory-card">
        <div class="sd-victory-title">🌑 SCREEN ELIMINATED</div>
        <p>Every pixel has been eaten, bombed, stamped, or obliterated.</p>
        <div class="sd-victory-actions">
          <button type="button" class="sd-btn" id="sd-again">Destroy Again</button>
          <button type="button" class="sd-btn sd-btn-exit" id="sd-victory-exit">Exit</button>
        </div>
      </div>
    `;
    root.appendChild(div);
    div.querySelector("#sd-again").addEventListener("click", () => {
      div.remove();
      resetDestruction();
    });
    div.querySelector("#sd-victory-exit").addEventListener("click", shutdown);
    if (typeof options.onVictory === "function") {
      try {
        options.onVictory();
      } catch (_) {}
    }
  }

  // ─── Audio (Sound/ samples via Web Audio + synth fallback) ────────
  function ensureAudio() {
    // honor mute + options.sound=false (all synths/samples go through here)
    if (!soundOn()) return null;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") {
        audioCtx.resume().then(function () {
          audioUnlocked = true;
        }).catch(function () {});
      } else {
        audioUnlocked = true;
      }
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  /** Audio allowed: options.sound on and user not muted */
  function soundOn() {
    return options.sound !== false && !soundMuted;
  }

  function setSoundMuted(m) {
    soundMuted = !!m;
    try {
      localStorage.setItem("sd-muted", soundMuted ? "1" : "0");
    } catch (_) {}
    if (soundMuted) {
      stopChainsawHum();
      stopFlameHum();
      stopIceHum();
    }
    refreshMuteUI();
  }

  function refreshMuteUI() {
    if (!ui) return;
    const btn = ui.querySelector("#sd-mute");
    if (!btn) return;
    const off = !soundOn();
    btn.classList.toggle("active", off);
    btn.classList.toggle("sd-btn-muted", off);
    btn.textContent = off ? "🔇 Muted" : "🔊 Sound";
    btn.title = off ? "Unmute sound (M)" : "Mute sound (M)";
    btn.setAttribute("aria-pressed", off ? "true" : "false");
  }

  function detectSoundBase() {
    if (options.soundBase) {
      const b = options.soundBase;
      return b.endsWith("/") ? b : b + "/";
    }
    try {
      const scripts = document.getElementsByTagName("script");
      for (let i = scripts.length - 1; i >= 0; i--) {
        const src = scripts[i].src || "";
        if (/screen-destroyer(\.min)?\.js/i.test(src)) {
          const u = new URL(src, window.location.href);
          u.pathname = u.pathname.replace(/[^/]+$/, "");
          if (/\/dist\/?$/i.test(u.pathname)) {
            u.pathname = u.pathname.replace(/\/dist\/?$/i, "/Sound/");
          } else {
            u.pathname = u.pathname.replace(/\/?$/, "/") + "Sound/";
          }
          return u.href;
        }
      }
    } catch (_) {}
    try {
      return new URL("Sound/", window.location.href).href;
    } catch (_) {
      return "Sound/";
    }
  }

  function loadSfxBuffer(key) {
    if (sfxBuffers[key] || sfxLoading[key] || !SFX_FILES[key]) return;
    sfxLoading[key] = true;
    const url = detectSoundBase() + SFX_FILES[key];
    const ac = ensureAudio();
    // HTMLAudio fallback preload
    try {
      const a = new Audio(url);
      a.preload = "auto";
      a.crossOrigin = "anonymous";
      sfxCache[key] = a;
      a.load();
    } catch (_) {}
    if (!ac || !window.fetch) {
      sfxLoading[key] = false;
      return;
    }
    fetch(url, { mode: "cors" })
      .then(function (r) {
        if (!r.ok) throw new Error("sfx " + key);
        return r.arrayBuffer();
      })
      .then(function (buf) {
        return ac.decodeAudioData(buf.slice(0));
      })
      .then(function (decoded) {
        sfxBuffers[key] = decoded;
        sfxLoading[key] = false;
      })
      .catch(function () {
        sfxLoading[key] = false;
      });
  }

  function preloadSfx() {
    if (!soundOn()) return;
    ensureAudio();
    Object.keys(SFX_FILES).forEach(loadSfxBuffer);
  }

  function playBuffer(buf, o) {
    const ac = ensureAudio();
    if (!ac || !buf) return false;
    try {
      const src = ac.createBufferSource();
      src.buffer = buf;
      if (o.rate) src.playbackRate.value = o.rate;
      const g = ac.createGain();
      const vol = o.volume != null ? o.volume : 0.55;
      g.gain.value = vol;
      src.connect(g);
      g.connect(ac.destination);
      const offset = o.offset || 0;
      const dur = o.duration || Math.min(buf.duration - offset, o.maxSec || buf.duration);
      src.start(0, offset, Math.max(0.05, dur));
      return true;
    } catch (_) {
      return false;
    }
  }

  /**
   * Play sample. Returns true ONLY if a decoded buffer was scheduled.
   * HTMLAudio is best-effort and returns false so synth fallbacks always fire
   * until Web Audio buffers finish loading (critical for ants / gun / laser).
   */
  function playSfx(key, opts) {
    if (!soundOn()) return false;
    if (!SFX_FILES[key]) return false;
    const o = opts || {};
    const minGap = o.minGap != null ? o.minGap : 40;
    const now = performance.now();
    if (sfxLastPlay[key] != null && now - sfxLastPlay[key] < minGap) {
      return true; // throttled — already played for real recently
    }

    ensureAudio();
    if (!sfxBuffers[key] && !sfxLoading[key]) loadSfxBuffer(key);

    // Prefer decoded Web Audio buffer (reliable)
    if (sfxBuffers[key]) {
      const maxSec =
        o.maxMs != null
          ? o.maxMs / 1000
          : key === "antbite"
            ? 0.28
            : key === "machinegun"
              ? 0.18
              : key === "laser"
                ? 0.22
                : key === "bomb"
                  ? 1.2
                  : key === "nuclear"
                    ? 2.5
                    : 1;
      const ok = playBuffer(sfxBuffers[key], {
        volume: o.volume != null ? o.volume : 0.65,
        rate: o.rate,
        maxSec: maxSec,
        offset: o.offset != null ? o.offset : key === "antbite" ? 0.01 : 0,
      });
      if (ok) sfxLastPlay[key] = now;
      return ok;
    }

    // HTMLAudio fallback — fire-and-forget, do NOT block synth fallbacks
    try {
      const base = detectSoundBase();
      const url = base + SFX_FILES[key];
      const clip = new Audio(url);
      clip.volume = Math.min(1, o.volume != null ? o.volume : 0.65);
      if (o.rate) {
        try {
          clip.playbackRate = o.rate;
        } catch (_) {}
      }
      const p = clip.play();
      if (p && p.then) {
        p.then(function () {
          sfxLastPlay[key] = performance.now();
        }).catch(function () {});
      }
      const maxMs =
        o.maxMs != null
          ? o.maxMs
          : key === "antbite"
            ? 280
            : key === "machinegun"
              ? 180
              : key === "laser"
                ? 200
                : 0;
      if (maxMs > 0) {
        setTimeout(function () {
          try {
            clip.pause();
            clip.src = "";
          } catch (_) {}
        }, maxMs);
      }
    } catch (_) {}
    return false;
  }

  function beep(freq, dur, type, gain) {
    if (!soundOn()) return;
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = type || "square";
      o.frequency.value = freq;
      g.gain.value = gain || 0.04;
      o.connect(g);
      g.connect(ac.destination);
      o.start();
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
      o.stop(ac.currentTime + dur + 0.02);
    } catch (_) {}
  }

  function makeNoiseBuffer(ac, seconds) {
    const len = Math.floor(ac.sampleRate * seconds);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  function playAntBiteSynth() {
    if (!soundOn()) return;
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const t = ac.currentTime;
      const pitch = 0.85 + Math.random() * 0.4;
      // loud crunch noise (always audible even without samples)
      const n = ac.createBufferSource();
      n.buffer = makeNoiseBuffer(ac, 0.08);
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1000 * pitch;
      bp.Q.value = 2.2;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.32, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      n.connect(bp);
      bp.connect(g);
      g.connect(ac.destination);
      n.start(t);
      n.stop(t + 0.08);
      // mandible click + body thud
      beep(1600 * pitch, 0.03, "square", 0.08);
      beep(110 * pitch, 0.05, "triangle", 0.07);
      beep(70 * pitch, 0.04, "sine", 0.05);
    } catch (_) {}
  }

  function playLaserSynth() {
    if (!soundOn()) return;
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const t = ac.currentTime;
      const o = ac.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(1600, t);
      o.frequency.exponentialRampToValueAtTime(220, t + 0.14);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      o.connect(g);
      g.connect(ac.destination);
      o.start(t);
      o.stop(t + 0.16);
      // bright zap
      beep(2200, 0.02, "square", 0.05);
    } catch (_) {}
  }

  function soundSword() {
    if (!soundOn()) return;
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const t = ac.currentTime;
      // whoosh noise
      const n = ac.createBufferSource();
      n.buffer = makeNoiseBuffer(ac, 0.12);
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(800, t);
      bp.frequency.exponentialRampToValueAtTime(2400, t + 0.08);
      bp.Q.value = 1.2;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      n.connect(bp);
      bp.connect(g);
      g.connect(ac.destination);
      n.start(t);
      n.stop(t + 0.13);
      // metal clang
      beep(2200 + Math.random() * 400, 0.04, "triangle", 0.06);
      beep(900, 0.06, "sine", 0.04);
    } catch (_) {}
  }

  function startFlameHum() {
    if (!soundOn()) return;
    if (flameNodes) return;
    const ac = ensureAudio();
    if (!ac) return;
    try {
      // whooshing noise (main flame)
      const noise = ac.createBufferSource();
      noise.buffer = makeNoiseBuffer(ac, 1.5);
      noise.loop = true;
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 420;
      bp.Q.value = 0.45;
      const lp = ac.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 1400;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.28, ac.currentTime + 0.06);
      // low roar
      const o = ac.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = 48;
      const og = ac.createGain();
      og.gain.setValueAtTime(0.0001, ac.currentTime);
      og.gain.exponentialRampToValueAtTime(0.07, ac.currentTime + 0.06);
      // mid hiss
      const o2 = ac.createOscillator();
      o2.type = "triangle";
      o2.frequency.value = 110;
      const o2g = ac.createGain();
      o2g.gain.value = 0.025;
      noise.connect(bp);
      bp.connect(lp);
      lp.connect(g);
      g.connect(ac.destination);
      o.connect(og);
      og.connect(ac.destination);
      o2.connect(o2g);
      o2g.connect(ac.destination);
      noise.start();
      o.start();
      o2.start();
      flameNodes = { noise: noise, o: o, o2: o2, g: g, og: og, o2g: o2g };
    } catch (_) {
      flameNodes = null;
    }
  }

  function stopFlameHum() {
    if (!flameNodes) return;
    try {
      const ac = audioCtx;
      const n = flameNodes;
      const t = ac ? ac.currentTime : 0;
      if (ac && n.g) {
        n.g.gain.cancelScheduledValues(t);
        n.g.gain.setValueAtTime(Math.max(0.0001, n.g.gain.value || 0.01), t);
        n.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      }
      if (ac && n.og) {
        n.og.gain.cancelScheduledValues(t);
        n.og.gain.setValueAtTime(Math.max(0.0001, n.og.gain.value || 0.01), t);
        n.og.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      }
      const stopAt = t + 0.15;
      if (n.noise) n.noise.stop(stopAt);
      if (n.o) n.o.stop(stopAt);
      if (n.o2) n.o2.stop(stopAt);
    } catch (_) {}
    flameNodes = null;
  }

  /** Short crackle pops while flamethrower sprays */
  function soundFlameCrackle() {
    if (!soundOn()) return;
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const t = ac.currentTime;
      const n = ac.createBufferSource();
      n.buffer = makeNoiseBuffer(ac, 0.05);
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 900 + Math.random() * 1600;
      bp.Q.value = 1.4;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.18 + Math.random() * 0.1, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      n.connect(bp);
      bp.connect(g);
      g.connect(ac.destination);
      n.start(t);
      n.stop(t + 0.055);
      beep(180 + Math.random() * 80, 0.03, "sawtooth", 0.04);
    } catch (_) {}
  }

  function startIceHum() {
    if (!soundOn()) return;
    if (iceNodes) return;
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const noise = ac.createBufferSource();
      noise.buffer = makeNoiseBuffer(ac, 1.2);
      noise.loop = true;
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 2400;
      bp.Q.value = 0.8;
      const hp = ac.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 1200;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.14, ac.currentTime + 0.06);
      // icy shimmer tones
      const o = ac.createOscillator();
      o.type = "sine";
      o.frequency.value = 880;
      const og = ac.createGain();
      og.gain.setValueAtTime(0.0001, ac.currentTime);
      og.gain.exponentialRampToValueAtTime(0.035, ac.currentTime + 0.06);
      const o2 = ac.createOscillator();
      o2.type = "triangle";
      o2.frequency.value = 1320;
      const o2g = ac.createGain();
      o2g.gain.value = 0.02;
      noise.connect(bp);
      bp.connect(hp);
      hp.connect(g);
      g.connect(ac.destination);
      o.connect(og);
      og.connect(ac.destination);
      o2.connect(o2g);
      o2g.connect(ac.destination);
      noise.start();
      o.start();
      o2.start();
      iceNodes = { noise: noise, o: o, o2: o2, g: g, og: og, o2g: o2g };
    } catch (_) {
      iceNodes = null;
    }
  }

  function stopIceHum() {
    if (!iceNodes) return;
    try {
      const ac = audioCtx;
      const n = iceNodes;
      const t = ac ? ac.currentTime : 0;
      if (ac && n.g) {
        n.g.gain.cancelScheduledValues(t);
        n.g.gain.setValueAtTime(Math.max(0.0001, n.g.gain.value || 0.01), t);
        n.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      }
      if (ac && n.og) {
        n.og.gain.cancelScheduledValues(t);
        n.og.gain.setValueAtTime(Math.max(0.0001, n.og.gain.value || 0.01), t);
        n.og.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      }
      const stopAt = t + 0.15;
      if (n.noise) n.noise.stop(stopAt);
      if (n.o) n.o.stop(stopAt);
      if (n.o2) n.o2.stop(stopAt);
    } catch (_) {}
    iceNodes = null;
  }

  function soundIceCrackle() {
    if (!soundOn()) return;
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const t = ac.currentTime;
      const n = ac.createBufferSource();
      n.buffer = makeNoiseBuffer(ac, 0.06);
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 2800 + Math.random() * 2200;
      bp.Q.value = 2;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.16 + Math.random() * 0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
      n.connect(bp);
      bp.connect(g);
      g.connect(ac.destination);
      n.start(t);
      n.stop(t + 0.065);
      beep(1600 + Math.random() * 800, 0.04, "sine", 0.05);
      beep(2400 + Math.random() * 400, 0.025, "triangle", 0.03);
    } catch (_) {}
  }

  /** Bite sounds — ants ALWAYS synth (sample layered if ready) */
  function soundBite(kind) {
    if (kind === "ant" || !kind) {
      playAntBiteSynth();
      // layer sample if buffer ready; never silence the synth path
      playSfx("antbite", {
        volume: 0.85,
        minGap: 55,
        maxMs: 300,
        rate: 0.9 + Math.random() * 0.25,
      });
      return;
    }
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const t = ac.currentTime;
      if (kind === "swarm") {
        const src = ac.createBufferSource();
        src.buffer = makeNoiseBuffer(ac, 0.07);
        const f = ac.createBiquadFilter();
        f.type = "lowpass";
        f.frequency.value = 500 + Math.random() * 200;
        const g = ac.createGain();
        g.gain.setValueAtTime(0.16, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
        src.connect(f);
        f.connect(g);
        g.connect(ac.destination);
        src.start(t);
        src.stop(t + 0.09);
        beep(140 + Math.random() * 40, 0.05, "sine", 0.05);
      } else if (kind === "worm") {
        const src = ac.createBufferSource();
        src.buffer = makeNoiseBuffer(ac, 0.06);
        const f = ac.createBiquadFilter();
        f.type = "lowpass";
        f.frequency.value = 400;
        const g = ac.createGain();
        g.gain.setValueAtTime(0.18, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
        src.connect(f);
        f.connect(g);
        g.connect(ac.destination);
        src.start(t);
        src.stop(t + 0.08);
        beep(120, 0.03, "sine", 0.05);
      }
    } catch (_) {}
  }

  /** Machine gun — synth always, sample layered when ready */
  function soundMachineGun() {
    if (!soundOn()) return;
    const used = playSfx("machinegun", { volume: 0.6, minGap: 40, maxMs: 180 });
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const t = ac.currentTime;
      const pitch = 0.9 + Math.random() * 0.22;
      const crack = ac.createBufferSource();
      crack.buffer = makeNoiseBuffer(ac, 0.045);
      const hp = ac.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 2000 * pitch;
      const cg = ac.createGain();
      // always punchy; slightly quieter if sample also played
      cg.gain.setValueAtTime(used ? 0.12 : 0.28, t);
      cg.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      crack.connect(hp);
      hp.connect(cg);
      cg.connect(ac.destination);
      crack.start(t);
      crack.stop(t + 0.05);
      beep(65 * pitch, 0.045, "triangle", used ? 0.05 : 0.1);
      beep(40 * pitch, 0.03, "sine", used ? 0.03 : 0.06);
    } catch (_) {}
  }

  function startChainsawHum() {
    if (chainsawNodes || !soundOn()) return;
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const o1 = ac.createOscillator();
      const o2 = ac.createOscillator();
      o1.type = "sawtooth";
      o2.type = "sawtooth";
      o1.frequency.value = 55;
      o2.frequency.value = 58.5;
      const lfo = ac.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 28;
      const lfoGain = ac.createGain();
      lfoGain.gain.value = 8;
      lfo.connect(lfoGain);
      lfoGain.connect(o1.frequency);
      lfoGain.connect(o2.frequency);
      const filter = ac.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 400;
      filter.Q.value = 1.2;
      const g = ac.createGain();
      g.gain.value = 0.0001;
      g.gain.exponentialRampToValueAtTime(0.07, ac.currentTime + 0.08);
      o1.connect(filter);
      o2.connect(filter);
      filter.connect(g);
      g.connect(ac.destination);
      // grit noise
      const noise = ac.createBufferSource();
      noise.buffer = makeNoiseBuffer(ac, 1);
      noise.loop = true;
      const ng = ac.createGain();
      ng.gain.value = 0.03;
      const nf = ac.createBiquadFilter();
      nf.type = "highpass";
      nf.frequency.value = 800;
      noise.connect(nf);
      nf.connect(ng);
      ng.connect(ac.destination);
      o1.start();
      o2.start();
      lfo.start();
      noise.start();
      chainsawNodes = { o1, o2, lfo, g, noise, ng };
    } catch (_) {
      chainsawNodes = null;
    }
  }

  function stopChainsawHum() {
    if (!chainsawNodes) return;
    try {
      const ac = audioCtx;
      const n = chainsawNodes;
      if (ac && n.g) {
        n.g.gain.cancelScheduledValues(ac.currentTime);
        n.g.gain.setValueAtTime(n.g.gain.value, ac.currentTime);
        n.g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.08);
      }
      const stopAt = (ac ? ac.currentTime : 0) + 0.1;
      if (n.o1) n.o1.stop(stopAt);
      if (n.o2) n.o2.stop(stopAt);
      if (n.lfo) n.lfo.stop(stopAt);
      if (n.noise) n.noise.stop(stopAt);
    } catch (_) {}
    chainsawNodes = null;
  }

  /** Multi-layer glass shatter */
  function soundGlassBreak() {
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const t = ac.currentTime;
      // impact thud
      const o = ac.createOscillator();
      o.type = "triangle";
      o.frequency.setValueAtTime(140, t);
      o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.15, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      o.connect(g);
      g.connect(ac.destination);
      o.start(t);
      o.stop(t + 0.16);
      // glass noise crash
      const src = ac.createBufferSource();
      src.buffer = makeNoiseBuffer(ac, 0.35);
      const hp = ac.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 1800;
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 4200;
      bp.Q.value = 0.6;
      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.22, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      src.connect(hp);
      hp.connect(bp);
      bp.connect(ng);
      ng.connect(ac.destination);
      src.start(t);
      src.stop(t + 0.35);
      // tinkling shards
      for (let i = 0; i < 5; i++) {
        const delay = 0.02 + i * 0.035 + Math.random() * 0.02;
        const ping = ac.createOscillator();
        ping.type = "sine";
        ping.frequency.value = 2200 + Math.random() * 2800;
        const pg = ac.createGain();
        pg.gain.setValueAtTime(0.0001, t + delay);
        pg.gain.linearRampToValueAtTime(0.05, t + delay + 0.005);
        pg.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.12);
        ping.connect(pg);
        pg.connect(ac.destination);
        ping.start(t + delay);
        ping.stop(t + delay + 0.14);
      }
    } catch (_) {}
  }

  function soundCometWhoosh() {
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const t = ac.currentTime;
      const src = ac.createBufferSource();
      src.buffer = makeNoiseBuffer(ac, 0.45);
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(900, t);
      bp.frequency.exponentialRampToValueAtTime(200, t + 0.4);
      bp.Q.value = 1;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      src.connect(bp);
      bp.connect(g);
      g.connect(ac.destination);
      src.start(t);
      src.stop(t + 0.45);
      // descending tone
      const o = ac.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(420, t);
      o.frequency.exponentialRampToValueAtTime(80, t + 0.35);
      const og = ac.createGain();
      og.gain.setValueAtTime(0.05, t);
      og.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      o.connect(og);
      og.connect(ac.destination);
      o.start(t);
      o.stop(t + 0.36);
    } catch (_) {}
  }

  function soundCometImpact() {
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const t = ac.currentTime;
      const o = ac.createOscillator();
      o.type = "triangle";
      o.frequency.setValueAtTime(90, t);
      o.frequency.exponentialRampToValueAtTime(28, t + 0.25);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.2, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      o.connect(g);
      g.connect(ac.destination);
      o.start(t);
      o.stop(t + 0.32);
      const src = ac.createBufferSource();
      src.buffer = makeNoiseBuffer(ac, 0.2);
      const lp = ac.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 600;
      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.18, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      src.connect(lp);
      lp.connect(ng);
      ng.connect(ac.destination);
      src.start(t);
      src.stop(t + 0.22);
    } catch (_) {}
  }

  function soundRobotDeploy() {
    const ac = ensureAudio();
    if (!ac) return;
    try {
      beep(80, 0.08, "square", 0.05);
      setTimeout(() => beep(120, 0.06, "square", 0.04), 70);
      setTimeout(() => beep(200, 0.1, "sawtooth", 0.035), 140);
    } catch (_) {}
  }

  function soundRobotPunch() {
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const t = ac.currentTime;
      const o = ac.createOscillator();
      o.type = "square";
      o.frequency.setValueAtTime(100, t);
      o.frequency.exponentialRampToValueAtTime(35, t + 0.1);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      o.connect(g);
      g.connect(ac.destination);
      o.start(t);
      o.stop(t + 0.13);
      const src = ac.createBufferSource();
      src.buffer = makeNoiseBuffer(ac, 0.08);
      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.1, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      src.connect(ng);
      ng.connect(ac.destination);
      src.start(t);
      src.stop(t + 0.09);
    } catch (_) {}
  }

  // ─── Styles ───────────────────────────────────────────────────────
  function injectStyles() {
    if (document.getElementById("sd-styles")) return;
    const s = document.createElement("style");
    s.id = "sd-styles";
    s.textContent = `
      #screen-destroyer-root { --sd-bg: rgba(8,10,18,0.92); --sd-accent: #6cf; --sd-danger: #f56; background: #000; }
      #screen-destroyer-root .sd-bg,
      #screen-destroyer-root .sd-canvas,
      #screen-destroyer-root .sd-fx {
        position: absolute; inset: 0; width: 100%; height: 100%;
        display: block; touch-action: none;
      }
      #screen-destroyer-root .sd-bg { z-index: 0; pointer-events: none; }
      #screen-destroyer-root .sd-canvas { z-index: 1; }
      #screen-destroyer-root .sd-fx { pointer-events: none; z-index: 2; }
      #screen-destroyer-root .sd-ui {
        position: absolute; left: 0; right: 0; bottom: 0;
        pointer-events: none; color: #e8eef8;
        background: linear-gradient(transparent, rgba(0,0,0,0.75) 30%);
        padding: 12px 12px 10px; z-index: 3;
      }
      #screen-destroyer-root .sd-clock {
        position: absolute; top: 14px; right: 16px; z-index: 6;
        pointer-events: none; user-select: none;
        font-family: "Segoe UI Mono", "Cascadia Mono", "SF Mono", ui-monospace, Consolas, monospace;
        font-size: clamp(22px, 3.2vw, 34px);
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        letter-spacing: 0.12em;
        color: #ffffff;
        text-shadow:
          0 0 1px rgba(0,0,0,0.9),
          0 1px 3px rgba(0,0,0,0.85),
          0 0 14px rgba(255,255,255,0.35);
        background: rgba(0,0,0,0.42);
        border: 1px solid rgba(255,255,255,0.22);
        border-radius: 10px;
        padding: 8px 14px 7px;
        line-height: 1;
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
      }
      #screen-destroyer-root .sd-btn.active {
        border-color: var(--sd-accent); background: rgba(40,80,140,0.85);
      }
      #screen-destroyer-root .sd-bg-panel {
        pointer-events: auto; margin-bottom: 8px;
        background: rgba(8,12,22,0.92); border: 1px solid rgba(100,180,255,0.25);
        border-radius: 12px; padding: 10px 10px 8px;
        max-height: 200px; overflow-y: auto;
      }
      #screen-destroyer-root .sd-bg-panel[hidden] { display: none !important; }
      #screen-destroyer-root .sd-bg-title {
        font-size: 10px; font-weight: 800; letter-spacing: 0.1em;
        color: var(--sd-accent); margin-bottom: 8px;
      }
      #screen-destroyer-root .sd-bg-grid {
        display: grid; grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 6px;
      }
      @media (max-width: 700px) {
        #screen-destroyer-root .sd-bg-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      }
      #screen-destroyer-root .sd-bg-card {
        cursor: pointer; border: 2px solid rgba(255,255,255,0.12);
        background: rgba(0,0,0,0.35); border-radius: 8px; padding: 3px;
        display: flex; flex-direction: column; gap: 3px; color: #e8eef8;
        transition: 0.12s ease; min-width: 0;
      }
      #screen-destroyer-root .sd-bg-card:hover { border-color: rgba(100,200,255,0.55); }
      #screen-destroyer-root .sd-bg-card.active {
        border-color: #6cf; box-shadow: 0 0 0 1px rgba(100,200,255,0.4), 0 0 12px rgba(80,160,255,0.35);
      }
      #screen-destroyer-root .sd-bg-thumb {
        width: 100%; height: auto; border-radius: 5px; display: block;
        aspect-ratio: 120 / 68; object-fit: cover;
      }
      #screen-destroyer-root .sd-bg-label {
        font-size: 9px; font-weight: 600; text-align: center; opacity: 0.9;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      #screen-destroyer-root .sd-top {
        display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px;
        pointer-events: auto; margin-bottom: 8px;
      }
      #screen-destroyer-root .sd-brand {
        font-weight: 800; letter-spacing: 0.06em; font-size: 13px;
        text-shadow: 0 0 12px rgba(100,200,255,0.5);
      }
      #screen-destroyer-root .sd-ver { opacity: 0.5; font-weight: 500; font-size: 11px; }
      #screen-destroyer-root .sd-progress-wrap { flex: 1; min-width: 140px; max-width: 320px; }
      #screen-destroyer-root .sd-progress-label {
        font-size: 11px; font-weight: 700; letter-spacing: 0.08em; margin-bottom: 4px;
        color: var(--sd-accent);
      }
      #screen-destroyer-root .sd-progress-bar {
        height: 8px; border-radius: 99px; background: rgba(255,255,255,0.12);
        overflow: hidden; border: 1px solid rgba(255,255,255,0.15);
      }
      #screen-destroyer-root .sd-progress-fill {
        height: 100%; width: 0%; border-radius: 99px;
        background: linear-gradient(90deg, #3af, #6f6, #ff5);
        transition: width 0.15s linear; box-shadow: 0 0 10px rgba(100,255,200,0.5);
      }
      #screen-destroyer-root .sd-actions { display: flex; gap: 6px; margin-left: auto; }
      #screen-destroyer-root .sd-btn {
        pointer-events: auto; cursor: pointer; border: 1px solid rgba(255,255,255,0.2);
        background: rgba(255,255,255,0.08); color: #fff; border-radius: 8px;
        padding: 6px 12px; font-size: 12px; font-weight: 600;
      }
      #screen-destroyer-root .sd-btn:hover { background: rgba(255,255,255,0.16); }
      #screen-destroyer-root .sd-btn-exit { border-color: rgba(255,80,100,0.5); color: #fbc; }
      #screen-destroyer-root .sd-btn-muted {
        border-color: rgba(255,180,80,0.55); color: #fdc;
        background: rgba(80,40,10,0.55);
      }
      #screen-destroyer-root .sd-btn-muted.active {
        border-color: rgba(255,160,60,0.7); background: rgba(90,45,12,0.7);
      }
      /* Desktop: centered rows of max 10 tools */
      #screen-destroyer-root .sd-toolbar {
        display: flex; flex-direction: column; align-items: center; gap: 4px;
        pointer-events: auto; padding: 4px 0 6px; width: 100%;
      }
      #screen-destroyer-root .sd-tool-row {
        display: flex; flex-wrap: nowrap; justify-content: center; gap: 4px;
        max-width: 100%;
      }
      #screen-destroyer-root .sd-tool {
        flex: 0 0 auto; cursor: pointer; border: 1px solid rgba(255,255,255,0.12);
        background: rgba(12,16,28,0.85); color: #ddd; border-radius: 10px;
        padding: 6px 8px; min-width: 58px; max-width: 72px; display: flex; flex-direction: column;
        align-items: center; gap: 2px; transition: 0.12s ease;
      }
      #screen-destroyer-root .sd-tool:hover { border-color: rgba(100,200,255,0.5); background: rgba(30,40,70,0.95); }
      #screen-destroyer-root .sd-tool.active {
        border-color: var(--sd-accent); background: rgba(40,80,140,0.85);
        box-shadow: 0 0 0 1px rgba(100,200,255,0.4), 0 0 16px rgba(80,160,255,0.25);
      }
      #screen-destroyer-root .sd-tool-icon { font-size: 18px; line-height: 1.2; }
      #screen-destroyer-root .sd-tool-name {
        font-size: 9px; font-weight: 600; letter-spacing: 0.02em; opacity: 0.9;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 64px;
      }
      /* Mobile right rail — hidden on desktop */
      #screen-destroyer-root .sd-side-rail {
        display: none;
      }
      @media (max-width: 720px) {
        #screen-destroyer-root .sd-toolbar { display: none !important; }
        #screen-destroyer-root .sd-hint { display: none; }
        #screen-destroyer-root .sd-brush { display: none; }
        #screen-destroyer-root .sd-ui {
          padding-right: 78px;
        }
        #screen-destroyer-root .sd-side-rail {
          display: flex; flex-direction: column;
          position: absolute; right: 0; top: 0; bottom: 0;
          width: 74px; z-index: 6;
          pointer-events: auto;
          background: linear-gradient(180deg, rgba(6,10,20,0.92), rgba(8,12,22,0.96));
          border-left: 1px solid rgba(100,180,255,0.22);
          box-shadow: -8px 0 28px rgba(0,0,0,0.45);
        }
        #screen-destroyer-root .sd-side-rail-head {
          flex: 0 0 auto;
          font-size: 9px; font-weight: 800; letter-spacing: 0.14em;
          color: var(--sd-accent); text-align: center;
          padding: 10px 4px 6px;
          border-bottom: 1px solid rgba(255,255,255,0.08);
        }
        #screen-destroyer-root .sd-side-rail-list {
          flex: 1 1 auto; overflow-y: auto; overflow-x: hidden;
          display: flex; flex-direction: column; gap: 4px;
          padding: 6px 5px 14px;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: thin;
        }
        #screen-destroyer-root .sd-side-rail .sd-tool {
          width: 100%; min-width: 0; max-width: none;
          padding: 7px 3px; border-radius: 9px;
        }
        #screen-destroyer-root .sd-side-rail .sd-tool-icon { font-size: 16px; }
        #screen-destroyer-root .sd-side-rail .sd-tool-name {
          font-size: 8px; max-width: 100%;
        }
        /* keep clock clear of rail */
        #screen-destroyer-root .sd-clock {
          right: 82px; top: 10px;
          font-size: clamp(16px, 4.5vw, 22px);
          padding: 6px 10px;
        }
      }
      #screen-destroyer-root .sd-hint {
        font-size: 12px; opacity: 0.85; pointer-events: none; min-height: 16px; margin-top: 2px;
      }
      #screen-destroyer-root .sd-brush {
        font-size: 10px; opacity: 0.55; margin-top: 2px; pointer-events: none;
      }
      #screen-destroyer-root .sd-victory {
        position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
        background: rgba(0,0,0,0.55); z-index: 5; pointer-events: auto;
        animation: sd-fade 0.35s ease;
      }
      #screen-destroyer-root .sd-victory-card {
        background: linear-gradient(160deg, #12182a, #0a0e18);
        border: 1px solid rgba(100,200,255,0.35); border-radius: 16px;
        padding: 28px 32px; text-align: center; max-width: 360px;
        box-shadow: 0 20px 60px rgba(0,0,0,0.6), 0 0 40px rgba(80,160,255,0.15);
      }
      #screen-destroyer-root .sd-victory-title {
        font-size: 22px; font-weight: 800; margin-bottom: 10px;
        letter-spacing: 0.04em; color: #9df;
      }
      #screen-destroyer-root .sd-victory-card p { opacity: 0.8; font-size: 14px; margin: 0 0 18px; }
      #screen-destroyer-root .sd-victory-actions { display: flex; gap: 10px; justify-content: center; }
      @keyframes sd-fade { from { opacity: 0; } to { opacity: 1; } }
      .sd-launcher-btn {
        position: fixed; z-index: ${Z - 1}; cursor: pointer;
        border: 1px solid rgba(255,255,255,0.25); border-radius: 999px;
        background: linear-gradient(135deg, #1a2744, #0d1528); color: #e8f0ff;
        font: 600 13px/1 system-ui,sans-serif; padding: 12px 18px;
        box-shadow: 0 8px 28px rgba(0,0,0,0.35), 0 0 0 1px rgba(100,180,255,0.15);
        transition: transform 0.15s ease, box-shadow 0.15s ease;
      }
      .sd-launcher-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 12px 32px rgba(0,0,0,0.45), 0 0 20px rgba(80,160,255,0.25);
      }
    `;
    document.head.appendChild(s);
  }

  function launcherStyles(position) {
    const base = { position: "fixed", zIndex: String(Z - 1) };
    switch (position) {
      case "bottom-left":
        return Object.assign(base, { left: "16px", bottom: "16px" });
      case "top-right":
        return Object.assign(base, { right: "16px", top: "16px" });
      case "top-left":
        return Object.assign(base, { left: "16px", top: "16px" });
      default:
        return Object.assign(base, { right: "16px", bottom: "16px" });
    }
  }

  // export
  global.ScreenDestroyer = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
