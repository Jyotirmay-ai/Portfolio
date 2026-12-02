const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
};

const appendSegs = (parent, segs) => {
  for (const seg of segs) {
    if (typeof seg === 'string') {
      parent.appendChild(document.createTextNode(seg));
    } else if (seg.br) {
      parent.appendChild(document.createElement('br'));
    } else if (seg.href) {
      const a = el('a', seg.cls, seg.text);
      a.href = seg.href;
      parent.appendChild(a);
    } else {
      parent.appendChild(el(seg.tag || 'span', seg.cls, seg.text));
    }
  }
  return parent;
};

const isReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const getCssVar = (name, fallback) => getComputedStyle(document.body).getPropertyValue(name).trim() || fallback;
const store = {
  get: (s, k, fb = null) => { try { return s.getItem(k) ?? fb; } catch { return fb; } },
  set: (s, k, v) => { try { s.setItem(k, v); } catch {} }
};

function bindDismiss(container, isOpen, onClose, ignoreEl = null) {
  document.addEventListener('click', (e) => {
    if (isOpen() && !container.contains(e.target) && !ignoreEl?.contains(e.target)) onClose();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) onClose();
  });
}

// Shared Modal Focus Trap
let activeTrap = null;
const FOCUSABLE_SEL = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const getFocusable = (root) => Array.from(root.querySelectorAll(FOCUSABLE_SEL))
  .filter((node) => !node.closest('[hidden]') && node.offsetParent !== null);

function releaseFocus() {
  if (!activeTrap) return;
  document.removeEventListener('keydown', activeTrap.onKeyDown);
  const { opener } = activeTrap;
  activeTrap = null;
  if (opener && document.contains(opener)) opener.focus();
}

function trapFocus(modalEl) {
  releaseFocus();
  const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const onKeyDown = (e) => {
    if (e.key !== 'Tab') return;
    const items = getFocusable(modalEl);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || !modalEl.contains(document.activeElement))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };
  document.addEventListener('keydown', onKeyDown);
  activeTrap = { opener, onKeyDown };
  requestAnimationFrame(() => {
    const first = getFocusable(modalEl)[0] || modalEl.querySelector('button, [href]');
    first?.focus();
  });
}

// Theme Controller
const THEMES = ['cyber', 'matrix', 'synth', 'ultra'];
const THEME_KEY = 'jb_portfolio_theme';
let refresh3DTheme = null;
let refreshMatrixTheme = null;
let toggleMatrixOverlay = null;

function applyTheme(name, persist = true) {
  if (!THEMES.includes(name)) return false;
  document.body.classList.remove('theme-matrix', 'theme-synth', 'theme-ultra');
  if (name !== 'cyber') document.body.classList.add(`theme-${name}`);
  if (persist) store.set(localStorage, THEME_KEY, name);
  document.querySelectorAll('.theme-picker [data-theme]').forEach((btn) => {
    btn.setAttribute('aria-pressed', btn.dataset.theme === name ? 'true' : 'false');
  });
  refresh3DTheme?.();
  refreshMatrixTheme?.();
  return true;
}

function initThemePicker() {
  const saved = store.get(localStorage, THEME_KEY, 'cyber');
  applyTheme(THEMES.includes(saved) ? saved : 'cyber', false);
  document.querySelectorAll('.theme-picker [data-theme]').forEach((btn) => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.theme));
  });
}

// Hamburger Menu Toggle
function initHamburgerMenu() {
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.getElementById('nav-menu');
  if (!hamburger || !navMenu) return;

  const closeMenu = () => {
    navMenu.classList.remove('open');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-open');
    document.body.style.overflow = '';
  };

  hamburger.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    document.body.classList.toggle('nav-open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  document.querySelectorAll('.nav-links a').forEach((link) => link.addEventListener('click', closeMenu));
  bindDismiss(navMenu, () => navMenu.classList.contains('open'), closeMenu, hamburger);

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href').slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    closeMenu();
    target.scrollIntoView({ behavior: isReducedMotion() ? 'auto' : 'smooth' });
    if (window.location.hash) history.replaceState(null, '', window.location.pathname);
  });

  document.querySelector('.brand-logo')?.addEventListener('click', (e) => {
    closeMenu();
    if (!window.location.pathname.includes('certificates')) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: isReducedMotion() ? 'auto' : 'smooth' });
      if (window.location.hash) history.pushState(null, '', window.location.pathname);
    }
  });
}

// Cyberpunk Preloader Engine
function initPreloader() {
  const preloader = document.getElementById('cyber-preloader');
  const barFill = document.getElementById('preloader-fill');
  const percentText = document.getElementById('preloader-percent');
  const logsContainer = document.getElementById('preloader-logs');
  const enterBtn = document.getElementById('enter-btn');
  if (!preloader || !barFill || !percentText) return;

  if (window.location.pathname.includes('certificates') || Boolean(window.location.hash)) {
    preloader.style.display = 'none';
    preloader.classList.add('fade-out');
    document.dispatchEvent(new CustomEvent('preloader:dismissed'));
    return;
  }

  const bootLogs = [
    ['> establishing ', { cls: 'text-neon-cyan', text: 'TLS 1.3' }, ' encrypted channel...'],
    ['> validating ', { cls: 'text-neon-cyan', text: 'CSP & anti-xss' }, ' defenses ', { cls: 'text-neon-green', text: '[PASS]' }],
    ['> zero-trust firewall: origin verified ', { cls: 'text-neon-green', text: '[OK]' }],
    ['> initializing 3D neural matrix...'],
    ['> mounting core interfaces...'],
    ['> security shield armed. ', { cls: 'text-neon-green', text: 'ready.' }]
  ];

  let progress = 0;
  let logIndex = 0;
  let dismissed = false;
  let interval = null;
  let autoTimer = null;

  const onKey = (e) => {
    if (e.key === 'Enter' || e.key === 'Escape') dismiss();
  };

  function dismiss() {
    if (dismissed) return;
    dismissed = true;
    clearInterval(interval);
    clearTimeout(autoTimer);
    preloader.classList.add('fade-out');
    preloader.removeEventListener('click', dismiss);
    enterBtn?.removeEventListener('click', dismiss);
    window.removeEventListener('keydown', onKey);
    const avatarWrap = document.querySelector('.hero-avatar-wrapper');
    if (avatarWrap) { avatarWrap.style.animation = 'none'; void avatarWrap.offsetWidth; avatarWrap.style.animation = ''; }
    document.dispatchEvent(new CustomEvent('preloader:dismissed'));
  }

  preloader.addEventListener('click', dismiss);
  enterBtn?.addEventListener('click', dismiss);
  window.addEventListener('keydown', onKey);

  interval = setInterval(() => {
    progress = Math.min(100, progress + Math.floor(Math.random() * 8) + 4);
    barFill.style.width = `${progress}%`;
    percentText.textContent = `${progress}%`;

    const targetIdx = Math.floor((progress / 100) * bootLogs.length);
    if (logsContainer && targetIdx > logIndex && logIndex < bootLogs.length) {
      logsContainer.appendChild(appendSegs(el('div', 'log-line'), bootLogs[logIndex]));
      logsContainer.scrollTop = logsContainer.scrollHeight;
      logIndex++;
    }

    if (progress >= 100) {
      clearInterval(interval);
      const badgeText = preloader.querySelector('.sec-badge-text');
      const pulseDot = preloader.querySelector('.sec-pulse-dot');
      if (badgeText) badgeText.textContent = 'SESSION ENCRYPTED // ACCESS GRANTED';
      if (pulseDot) {
        pulseDot.style.background = '#00ff88';
        pulseDot.style.boxShadow = '0 0 10px #00ff88';
      }
      enterBtn?.classList.add('active');
      autoTimer = setTimeout(dismiss, 1000);
    }
  }, 75);
}

// 3D Three.js Neural Constellation (Dynamic Import + Visibility/Preloader Pause)
async function init3D() {
  const container = document.getElementById('webgl-container');
  if (!container) return;

  let THREE;
  try {
    THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
  } catch {
    return;
  }

  const isMobile = window.innerWidth < 768;
  const NODE_COUNT = isMobile ? 55 : 135;
  const MAX_DISTANCE = 150;
  const MAX_DISTANCE_SQ = MAX_DISTANCE * MAX_DISTANCE;
  const MAX_LINES = isMobile ? 160 : 380;

  let windowHalfX = window.innerWidth / 2;
  let windowHalfY = window.innerHeight / 2;
  let targetCamX = 0;
  let targetCamY = 0;
  let rafId = null;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x030611, 0.001);

  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 1, 2000);
  camera.position.z = 720;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  container.appendChild(renderer.domElement);

  const createPointTexture = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.2, 'rgba(0, 240, 255, 0.9)');
    grad.addColorStop(0.5, 'rgba(0, 240, 255, 0.25)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  };

  const nodePositions = new Float32Array(NODE_COUNT * 3);
  const nodeColors = new Float32Array(NODE_COUNT * 3);
  const nodeSlots = new Uint8Array(NODE_COUNT);
  const nodeVelocities = [];

  for (let i = 0; i < NODE_COUNT; i++) {
    const i3 = i * 3;
    nodePositions[i3] = (Math.random() - 0.5) * 1400;
    nodePositions[i3 + 1] = (Math.random() - 0.5) * 950;
    nodePositions[i3 + 2] = (Math.random() - 0.5) * 550 - 60;
    nodeVelocities.push({
      x: (Math.random() - 0.5) * 0.32,
      y: (Math.random() - 0.5) * 0.32,
      z: (Math.random() - 0.5) * 0.2
    });
    const r = Math.random();
    nodeSlots[i] = r > 0.85 ? 2 : r > 0.65 ? 1 : 0;
  }

  const nodesGeometry = new THREE.BufferGeometry();
  nodesGeometry.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3));
  nodesGeometry.setAttribute('color', new THREE.BufferAttribute(nodeColors, 3));

  const neuralPoints = new THREE.Points(nodesGeometry, new THREE.PointsMaterial({
    size: 7.5,
    map: createPointTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
  scene.add(neuralPoints);

  const linesGeometry = new THREE.BufferGeometry();
  linesGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX_LINES * 6), 3));
  linesGeometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(MAX_LINES * 6), 3));

  const neuralLines = new THREE.LineSegments(linesGeometry, new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
  scene.add(neuralLines);

  const dustCount = isMobile ? 160 : 300;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount * 3; i += 3) {
    dustPositions[i] = (Math.random() - 0.5) * 2200;
    dustPositions[i + 1] = (Math.random() - 0.5) * 1800;
    dustPositions[i + 2] = -400 - Math.random() * 1200;
  }
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMaterial = new THREE.PointsMaterial({
    size: 2.2,
    color: 0x00f0ff,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const ambientDustMesh = new THREE.Points(dustGeometry, dustMaterial);
  scene.add(ambientDustMesh);

  function applyPalette() {
    const palette = [
      new THREE.Color(getCssVar('--neon-cyan', '#00f0ff')),
      new THREE.Color(getCssVar('--neon-violet', '#8a2be2')),
      new THREE.Color(getCssVar('--neon-green', '#00ff88'))
    ];
    for (let i = 0; i < NODE_COUNT; i++) {
      const c = palette[nodeSlots[i]];
      const i3 = i * 3;
      nodeColors[i3] = c.r;
      nodeColors[i3 + 1] = c.g;
      nodeColors[i3 + 2] = c.b;
    }
    nodesGeometry.attributes.color.needsUpdate = true;
    dustMaterial.color.copy(palette[0]);
  }

  function updateConnections() {
    const pos = nodesGeometry.attributes.position.array;
    const lPos = linesGeometry.attributes.position.array;
    const lCol = linesGeometry.attributes.color.array;
    let lineIdx = 0;

    for (let i = 0; i < NODE_COUNT && lineIdx < MAX_LINES; i++) {
      const i3 = i * 3;
      const x1 = pos[i3], y1 = pos[i3 + 1], z1 = pos[i3 + 2];
      const r1 = nodeColors[i3], g1 = nodeColors[i3 + 1], b1 = nodeColors[i3 + 2];

      for (let j = i + 1; j < NODE_COUNT && lineIdx < MAX_LINES; j++) {
        const j3 = j * 3;
        const dx = x1 - pos[j3], dy = y1 - pos[j3 + 1], dz = z1 - pos[j3 + 2];
        const distSq = dx * dx + dy * dy + dz * dz;
        if (distSq < MAX_DISTANCE_SQ) {
          const alpha = (1.0 - Math.sqrt(distSq) / MAX_DISTANCE) * 0.72;
          const k = lineIdx * 6;
          lPos[k] = x1; lPos[k + 1] = y1; lPos[k + 2] = z1;
          lCol[k] = r1 * alpha; lCol[k + 1] = g1 * alpha; lCol[k + 2] = b1 * alpha;
          lPos[k + 3] = pos[j3]; lPos[k + 4] = pos[j3 + 1]; lPos[k + 5] = pos[j3 + 2];
          lCol[k + 3] = nodeColors[j3] * alpha; lCol[k + 4] = nodeColors[j3 + 1] * alpha; lCol[k + 5] = nodeColors[j3 + 2] * alpha;
          lineIdx++;
        }
      }
    }
    linesGeometry.setDrawRange(0, lineIdx * 2);
    linesGeometry.attributes.position.needsUpdate = true;
    linesGeometry.attributes.color.needsUpdate = true;
  }

  function stepFrame() {
    camera.position.x += (targetCamX - camera.position.x) * 0.016;
    camera.position.y += (-targetCamY - camera.position.y) * 0.016;
    camera.lookAt(0, 0, 0);
    ambientDustMesh.rotation.y += 0.00012;

    const pos = nodesGeometry.attributes.position.array;
    for (let i = 0; i < NODE_COUNT; i++) {
      const i3 = i * 3;
      const v = nodeVelocities[i];
      pos[i3] += v.x;
      pos[i3 + 1] += v.y;
      pos[i3 + 2] += v.z;
      if (pos[i3] < -720 || pos[i3] > 720) v.x *= -1;
      if (pos[i3 + 1] < -480 || pos[i3 + 1] > 480) v.y *= -1;
      if (pos[i3 + 2] < -420 || pos[i3 + 2] > 220) v.z *= -1;
    }
    nodesGeometry.attributes.position.needsUpdate = true;
    updateConnections();
    renderer.render(scene, camera);
  }

  function animate() {
    if (document.hidden) {
      rafId = null;
      return;
    }
    stepFrame();
    rafId = requestAnimationFrame(animate);
  }

  refresh3DTheme = () => {
    applyPalette();
    updateConnections();
  };

  document.addEventListener('mousemove', (e) => {
    targetCamX = (e.clientX - windowHalfX) * 0.1;
    targetCamY = (e.clientY - windowHalfY) * 0.1;
  });

  window.addEventListener('resize', () => {
    windowHalfX = window.innerWidth / 2;
    windowHalfY = window.innerHeight / 2;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !rafId) rafId = requestAnimationFrame(animate);
  });

  applyPalette();
  rafId = requestAnimationFrame(animate);
}

// Career Goal & Roadmap Modal
function initSimulators() {
  const modal = document.getElementById('sim-modal');
  const titleEl = document.getElementById('sim-modal-title');
  const output = document.getElementById('sim-modal-output');

  const closeSimModal = () => {
    if (modal?.classList.contains('active')) {
      modal.classList.remove('active');
      releaseFocus();
    }
  };

  function openCareerGoalModal() {
    if (!modal || !output) return;
    if (titleEl) titleEl.textContent = 'CAREER VISION: TARGETING AI ENGINEER & DATA SCIENTIST ROLES';

    const frag = document.createDocumentFragment();
    frag.appendChild(el('div', 'sim-heading', 'JYOTIRMAY BISWAS — CAREER GOAL & SKILL ROADMAP'));
    frag.appendChild(appendSegs(el('div', 'sim-body'), [
      { tag: 'strong', text: 'Ultimate Objective:' },
      ' To work as an AI Engineer or Data Scientist, contributing to real-world machine learning models, vector search indexers, and data intelligence pipelines.',
      { br: true }, { br: true },
      { tag: 'strong', text: 'Active Learning & Hands-on Foundation:' }, { br: true },
      '• ', { tag: 'strong', text: 'AI/ML & Vector Search:' }, ' SentenceTransformers (SBERT), FAISS Vector Indexing, Retrieval-Augmented Generation (RAG), Groq LLM API.', { br: true },
      '• ', { tag: 'strong', text: 'Data Science:' }, ' Data cleaning, statistical filtering, Pandas, NumPy, and feature processing.', { br: true },
      '• ', { tag: 'strong', text: 'Systems & Tools:' }, ' Python core & async programming, Linux, Docker, Git, Cursor, and Claude Code.',
      { br: true }, { br: true },
      { tag: 'strong', text: 'Philosophy:' },
      ' Highly motivated Computer Science undergraduate eager to learn, adapt, and grow within a fast-paced AI or data team.'
    ]));
    frag.appendChild(el('div', 'sim-status', '[STATUS]: OPEN TO ENTRY-LEVEL & INTERNSHIP ROLES'));

    output.replaceChildren(frag);
    modal.classList.add('active');
    trapFocus(modal);
  }

  document.getElementById('sim-modal-close')?.addEventListener('click', closeSimModal);
  document.getElementById('career-goal-btn')?.addEventListener('click', openCareerGoalModal);

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeSimModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('active')) closeSimModal();
    });
  }
}

// Document Preview Modal Engine (Certificates & Resume + Mobile PDF Fallback)
function initDocPreview() {
  const modal = document.getElementById('doc-preview-modal');
  const iframe = document.getElementById('doc-modal-iframe');
  if (!modal || !iframe) return;

  const titleEl = document.getElementById('doc-modal-title');
  const issuerEl = document.getElementById('doc-modal-issuer');
  const newTabEl = document.getElementById('doc-modal-newtab');
  const downloadEl = document.getElementById('doc-modal-download');
  const loader = document.getElementById('doc-modal-loader');
  const fallback = document.getElementById('doc-modal-fallback');
  const fbTitle = document.getElementById('doc-fallback-title');
  const fbIssuer = document.getElementById('doc-fallback-issuer');
  const fbNewTab = document.getElementById('doc-fallback-newtab');
  const fbDownload = document.getElementById('doc-fallback-download');
  const fbTryEmbed = document.getElementById('doc-fallback-try-embed');

  let loadTimer = null;
  let currentUrl = '';

  const isSafeDocUrl = (url) => {
    if (!url) return false;
    try {
      const parsed = new URL(url, window.location.href);
      const safeProto = ['http:', 'https:', 'file:'].includes(parsed.protocol);
      return safeProto && parsed.origin === window.location.origin && parsed.pathname.toLowerCase().endsWith('.pdf');
    } catch {
      return false;
    }
  };

  const showFallback = () => {
    clearTimeout(loadTimer);
    if (loader) loader.style.display = 'none';
    iframe.hidden = true;
    iframe.style.display = 'none';
    if (fallback) fallback.hidden = false;
  };

  const loadEmbed = (url) => {
    clearTimeout(loadTimer);
    if (fallback) fallback.hidden = true;
    iframe.hidden = false;
    iframe.style.display = '';
    if (loader) loader.style.display = 'flex';
    loadTimer = setTimeout(showFallback, 4500);
    iframe.onload = () => {
      clearTimeout(loadTimer);
      if (loader) loader.style.display = 'none';
    };
    iframe.onerror = showFallback;
    iframe.src = `${url}#toolbar=1&navpanes=0`;
  };

  function openDocPreview(url, title = 'Document Preview', issuer = '') {
    if (!isSafeDocUrl(url)) return;
    currentUrl = url;
    const resolvedIssuer = issuer || 'Verified Credential Archive';

    if (titleEl) titleEl.textContent = title;
    if (issuerEl) issuerEl.textContent = resolvedIssuer;
    if (newTabEl) newTabEl.href = url;
    if (downloadEl) downloadEl.href = url;
    if (fbTitle) fbTitle.textContent = title;
    if (fbIssuer) fbIssuer.textContent = resolvedIssuer;
    if (fbNewTab) fbNewTab.href = url;
    if (fbDownload) fbDownload.href = url;

    const isCoarseMobile = window.matchMedia('(pointer: coarse)').matches && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isCoarseMobile) showFallback();
    else loadEmbed(url);

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    trapFocus(modal);
  }

  function closeDocPreview() {
    clearTimeout(loadTimer);
    if (!modal.classList.contains('active')) return;
    modal.classList.remove('active');
    document.body.style.overflow = '';
    releaseFocus();
    setTimeout(() => { iframe.src = 'about:blank'; }, 250);
  }

  fbTryEmbed?.addEventListener('click', () => {
    if (currentUrl) loadEmbed(currentUrl);
  });

  modal.querySelectorAll('.btn-doc-close').forEach((btn) => btn.addEventListener('click', closeDocPreview));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeDocPreview();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) closeDocPreview();
  });

  document.addEventListener('click', (e) => {
    const viewBtn = e.target.closest('.btn-cert-view');
    if (viewBtn) {
      const url = viewBtn.getAttribute('href');
      if (isSafeDocUrl(url)) {
        e.preventDefault();
        const card = viewBtn.closest('.certificate-card');
        openDocPreview(
          url,
          card?.querySelector('.certificate-title')?.textContent?.trim() || 'Verified Certificate',
          card?.querySelector('.certificate-issuer')?.textContent?.trim() || ''
        );
      }
      return;
    }

    const trigger = e.target.closest('.js-open-doc-preview');
    if (trigger) {
      const url = trigger.dataset.docUrl || trigger.getAttribute('href');
      if (isSafeDocUrl(url)) {
        e.preventDefault();
        openDocPreview(url, trigger.dataset.docTitle || 'Document Preview', trigger.dataset.docIssuer || '');
      }
    }
  });
}

// Matrix Rain Animation Engine (On-Demand + Visibility/Motion Gated)
function initMatrixRain() {
  const canvas = document.getElementById('matrix-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const chars = '0123456789ABCDEFHIJKLMNOPQRSTUVWXYZ@#$%&*+=-';
  const fontSize = 14;
  let columns = 0;
  let drops = [];
  let rafId = null;
  let lastDraw = 0;
  let resizeTimer = null;

  const getRainColor = () => document.body.className.includes('theme-')
    ? getCssVar('--neon-cyan', '#00ff88')
    : getCssVar('--neon-green', '#00ff88');
  let rainColor = getRainColor();

  const resizeCanvas = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    columns = Math.max(1, Math.floor(canvas.width / fontSize));
    drops = Array(columns).fill(1);
  };

  const drawFrame = (ts) => {
    if (!canvas.classList.contains('active') || document.hidden || isReducedMotion()) {
      rafId = null;
      return;
    }
    if (ts - lastDraw >= 40) {
      lastDraw = ts;
      ctx.fillStyle = 'rgba(5, 7, 15, 0.08)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = rainColor;
      ctx.font = `${fontSize}px 'Fira Code', monospace`;

      for (let i = 0; i < drops.length; i++) {
        ctx.fillText(chars.charAt(Math.floor(Math.random() * chars.length)), i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
    }
    rafId = requestAnimationFrame(drawFrame);
  };

  const syncMatrix = () => {
    if (canvas.classList.contains('active') && !document.hidden && !isReducedMotion()) {
      if (!rafId) rafId = requestAnimationFrame(drawFrame);
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  resizeCanvas();
  refreshMatrixTheme = () => { rainColor = getRainColor(); };

  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resizeCanvas, 150);
  });
  document.addEventListener('visibilitychange', syncMatrix);

  toggleMatrixOverlay = () => {
    if (isReducedMotion()) {
      canvas.classList.remove('active');
      syncMatrix();
      return false;
    }
    canvas.classList.toggle('active');
    syncMatrix();
    return canvas.classList.contains('active');
  };
}

// Accessible Resume Tabs Handler
function initResumeTabs() {
  const tablist = document.querySelector('.resume-tabs');
  const tabs = Array.from(document.querySelectorAll('.tab-btn'));
  const contents = Array.from(document.querySelectorAll('.tab-content'));
  if (!tabs.length || !contents.length) return;

  const activateTab = (tab, moveFocus = false) => {
    tabs.forEach((t) => {
      const active = t === tab;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
      t.setAttribute('tabindex', active ? '0' : '-1');
    });
    contents.forEach((panel) => {
      const active = panel.id === tab.dataset.tab;
      panel.classList.toggle('active', active);
      panel.hidden = !active;
    });
    if (moveFocus) tab.focus();
  };

  activateTab(tabs.find((t) => t.classList.contains('active')) || tabs[0]);

  tabs.forEach((tab) => tab.addEventListener('click', () => activateTab(tab)));

  tablist?.addEventListener('keydown', (e) => {
    const idx = tabs.indexOf(document.activeElement);
    if (idx === -1) return;
    let next = -1;
    if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next !== -1) {
      e.preventDefault();
      activateTab(tabs[next], true);
    }
  });
}

// Terminal Handler (Safe DOM)
function initTerminal() {
  const input = document.getElementById('terminal-input');
  const body = document.getElementById('terminal-body');
  if (!input || !body) return;

  const commandHistory = [];
  let historyIndex = -1;
  const MAX_HISTORY = 50;

  const certLines = [
    { cls: 'text-neon-cyan', text: '[VERIFIED CERTIFICATIONS ARCHIVE - 21 RECORDS]' }, { br: true },
    '- ', { cls: 'text-neon-green', text: 'AI & Data Science:' }, ' Kharagpur Data Science Hackathon (IIT Kharagpur), Ultimate Data Science Course, IBM Datathon 2026', { br: true },
    '- ', { cls: 'text-neon-pink', text: 'Space & Science:' }, ' ISRO Technical Program 2026, REFET 2026, NASA Space Apps', { br: true },
    '- ', { cls: 'text-neon-cyan', text: 'Hackathons & Tech:' }, ' Smart India Hackathon (SIH 2026), Adobe GenSolve, IIT-KGP Fugacity, HackShastra (R1 & R2), Srijan, Product Space, 4th Regional Conclave', { br: true },
    '- ', { cls: 'text-accent-purple', text: 'Industry Simulations:' }, ' Deloitte Cyber Security, Deloitte Technology, Tata Cybersecurity Analyst, EA Sports', { br: true },
    '- ', { cls: 'text-accent-amber', text: 'Academics:' }, ' B.Tech CSE (3rd/4th Sems), Diploma in CST, Secondary Board Record', { br: true },
    'Explore all records: ', { href: 'certificates', cls: 'text-neon-green', text: '/certificates' }
  ];

  const commands = {
    help: [
      'Available Commands:', { br: true },
      '  - ', { cls: 'text-neon-cyan', text: 'bio' }, ': Profile & career objective', { br: true },
      '  - ', { cls: 'text-neon-cyan', text: 'skills' }, ': Technical skills & AI/ML stack matrix', { br: true },
      '  - ', { cls: 'text-neon-cyan', text: 'projects' }, ': Detailed real-world engineering & data projects', { br: true },
      '  - ', { cls: 'text-neon-cyan', text: 'certs' }, ': 21 verified credentials (ISRO, IIT-KGP, Deloitte, Tata, IBM, etc.)', { br: true },
      '  - ', { cls: 'text-neon-cyan', text: 'goal' }, ': Career vision for AI Engineer & Data Scientist roles', { br: true },
      '  - ', { cls: 'text-neon-cyan', text: 'theme <name>' }, ': Switch HUD theme (cyber | matrix | synth | ultra)', { br: true },
      '  - ', { cls: 'text-neon-cyan', text: 'matrix' }, ': Toggle digital Matrix rain animation', { br: true },
      '  - ', { cls: 'text-neon-cyan', text: 'contact' }, ': Email, phone, location & links', { br: true },
      '  - ', { cls: 'text-neon-cyan', text: 'clear' }, ': Clear terminal console', { br: true },
      '  - ', { cls: 'text-neon-cyan', text: 'history' }, ': Show command history'
    ],
    bio: [
      { cls: 'text-neon-cyan', text: '[JYOTIRMAY BISWAS]' }, { br: true },
      'Computer Science undergraduate passionate about Artificial Intelligence, Data Science, and building intelligent software with Python. Enthusiastic about machine learning models, smart data pipelines, and real-world problem solving. Always eager to learn, build, and collaborate!'
    ],
    certs: certLines,
    certificates: certLines,
    skills: [
      { cls: 'text-neon-cyan', text: '[TECHNICAL SKILLS MATRIX]' }, { br: true },
      '- Programming Languages: Python, Java (Basics)', { br: true },
      '- AI/ML & Vector Search: SentenceTransformers (SBERT), FAISS Vector Index, Groq LLM API (Llama-3.1), RAG Architectures, TF-IDF', { br: true },
      '- Data Science & Analytics: Pandas, NumPy, Data Cleaning & Quality, Statistical Pre-filtering, Feature Processing, Model Evaluation', { br: true },
      '- Tools & OS Environment: Linux, Docker, Git / GitHub, VS Code, Claude Code'
    ],
    projects: [
      { cls: 'text-neon-cyan', text: '[FEATURED PROJECTS]' }, { br: true },
      '1. ', { cls: 'text-neon-pink', text: 'AI Candidate Ranking System' }, ' (Python, SBERT, FAISS, Groq LLM)', { br: true },
      '   - 2-stage RAR pipeline filtering 100k candidates using vector embeddings & Llama-3.1 LLM explainable scoring.', { br: true },
      '2. ', { cls: 'text-neon-pink', text: 'Ghost Protocol Chat' }, ' (Python, Flask, Socket.IO, Tor, Ngrok, AES-256)', { br: true },
      '   - Zero-trust encrypted ephemeral messaging app over Tor network with RAM-only storage.'
    ],
    goal: [
      { cls: 'text-neon-green', text: '[CAREER GOAL & VISION]' }, { br: true },
      'Actively aspiring to become an AI Engineer or Data Scientist. Focused on building practical experience with vector search, semantic embeddings, data analytics, and modern AI tools. Open to entry-level and internship roles!'
    ],
    contact: [
      { cls: 'text-neon-cyan', text: '[CONTACT INFORMATION]' }, { br: true },
      '- Email: jyotirmaybiswas.workspace@gmail.com', { br: true },
      '- Phone: +91 8017760704', { br: true },
      '- Location: Kolkata, India'
    ],
    history: [
      { cls: 'text-neon-cyan', text: '[COMMAND HISTORY]' }, { br: true },
      'Use ', { cls: 'text-neon-green', text: '↑/↓ arrows' }, ' to navigate previous commands.', { br: true },
      'Type ', { cls: 'text-neon-cyan', text: 'clear' }, ' to clear terminal.'
    ]
  };

  const allCommandNames = [...Object.keys(commands), 'clear', 'matrix', 'theme'];

  const appendLine = (segs, styleColor) => {
    const line = appendSegs(el('div', 'terminal-line'), segs);
    if (styleColor) line.style.color = styleColor;
    body.appendChild(line);
  };

  const navigateHistory = (dir) => {
    if (!commandHistory.length) return;
    historyIndex = Math.max(0, Math.min(commandHistory.length, historyIndex + dir));
    input.value = historyIndex < commandHistory.length ? commandHistory[historyIndex] : '';
    input.setSelectionRange(input.value.length, input.value.length);
  };

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const raw = input.value.trim();
      const val = raw.toLowerCase();
      const [cmd, arg] = val.split(/\s+/);

      appendLine([{ cls: 'terminal-prompt', text: 'jyotirmay@portfolio-hud:~$' }, ` ${raw}`]);
      if (val && val !== commandHistory[commandHistory.length - 1]) {
        commandHistory.push(val);
        if (commandHistory.length > MAX_HISTORY) commandHistory.shift();
      }
      historyIndex = commandHistory.length;

      if (cmd === 'clear') {
        body.replaceChildren();
      } else if (cmd === 'matrix') {
        const active = toggleMatrixOverlay?.();
        appendLine(
          isReducedMotion()
            ? [{ cls: 'text-neon-cyan', text: '[REDUCED MOTION]' }, ' Matrix rain skipped under prefers-reduced-motion.']
            : [{ cls: 'text-neon-green', text: `[MATRIX RAIN ${active ? 'ENABLED' : 'DISABLED'}]` }, ' Digital rain overlay updated.']
        );
      } else if (cmd === 'theme') {
        if (!arg) {
          appendLine([{ cls: 'text-neon-cyan', text: '[HUD THEMES]' }, ` Available: ${THEMES.join(', ')}. Usage: theme <name>`]);
        } else if (applyTheme(arg)) {
          appendLine([{ cls: 'text-neon-green', text: '[THEME UPDATED]' }, ` Active HUD palette set to '${arg}'.`]);
        } else {
          appendLine([`Unknown theme '${arg}'. Valid options: ${THEMES.join(', ')}.`], '#ff5f56');
        }
      } else if (commands[val]) {
        appendLine(commands[val]);
      } else if (val !== '') {
        appendLine([`Command not recognized: '${val}'. Type `, { cls: 'text-neon-cyan', text: 'help' }, ' for available commands.'], '#ff5f56');
      }

      input.value = '';
      body.scrollTop = body.scrollHeight;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      navigateHistory(-1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      navigateHistory(1);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const val = input.value.trim().toLowerCase();
      const matches = allCommandNames.filter((name) => name.startsWith(val));
      if (matches.length === 1) {
        input.value = matches[0];
      } else if (matches.length > 1) {
        body.appendChild(el('div', 'terminal-line', matches.join('  ')));
        body.scrollTop = body.scrollHeight;
      }
    }
  });
}

// Certificate Filter, Search, Sort & Mobile Scroll Cue
function initCertificateFilters() {
  const grid = document.querySelector('.certificates-grid');
  const filterBtns = Array.from(document.querySelectorAll('.cert-filter-btn'));
  const cards = Array.from(document.querySelectorAll('.certificate-card'));
  if (!grid || !filterBtns.length || !cards.length) return;

  const searchInput = document.getElementById('cert-search-input');
  const searchClear = document.getElementById('cert-search-clear');
  const sortSelect = document.getElementById('cert-sort');
  const statusEl = document.getElementById('cert-results-status');
  const emptyEl = document.getElementById('cert-empty-state');
  const resetBtn = document.getElementById('cert-reset-filters');
  const scrollWrap = document.querySelector('.cert-filter-scroll-wrap');
  const filterContainer = document.querySelector('.cert-filter-container');

  let activeFilter = 'all';
  let searchQuery = '';
  let sortMode = 'default';

  const getTitle = (c) => c.querySelector('.certificate-title')?.textContent?.trim() || '';
  const getOrder = (c) => Number(c.dataset.order) || 0;
  const getYear = (c) => Number(c.dataset.year) || 0;
  const getSearchBlob = (c) => [
    '.certificate-title',
    '.certificate-issuer',
    '.certificate-date',
    '.certificate-description',
    '.cert-category-tag'
  ].map((s) => c.querySelector(s)?.textContent || '').join(' ').toLowerCase();

  const sortComparators = {
    default: (a, b) => getOrder(a) - getOrder(b),
    'year-desc': (a, b) => (getYear(b) - getYear(a)) || (getOrder(a) - getOrder(b)),
    'year-asc': (a, b) => (getYear(a) - getYear(b)) || (getOrder(a) - getOrder(b)),
    'title-asc': (a, b) => getTitle(a).localeCompare(getTitle(b)),
    category: (a, b) => (a.dataset.category || '').localeCompare(b.dataset.category || '') || (getOrder(a) - getOrder(b))
  };

  function render() {
    const sorted = [...cards].sort(sortComparators[sortMode] || sortComparators.default);
    const frag = document.createDocumentFragment();
    let visible = 0;

    sorted.forEach((card) => {
      const catMatch = activeFilter === 'all' || card.dataset.category === activeFilter;
      const textMatch = !searchQuery || getSearchBlob(card).includes(searchQuery);
      const show = catMatch && textMatch;
      card.hidden = !show;
      card.style.display = show ? 'flex' : 'none';
      if (show) {
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
        visible++;
      }
      frag.appendChild(card);
    });

    grid.appendChild(frag);
    if (statusEl) statusEl.textContent = `Showing ${visible} of ${cards.length} verified records`;
    if (emptyEl) emptyEl.hidden = visible > 0;
    if (searchClear) searchClear.hidden = !searchQuery;
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter || 'all';
      btn.scrollIntoView({ inline: 'center', block: 'nearest', behavior: isReducedMotion() ? 'auto' : 'smooth' });
      render();
    });
  });

  searchInput?.addEventListener('input', () => {
    searchQuery = searchInput.value.trim().toLowerCase();
    render();
  });

  searchClear?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    searchQuery = '';
    render();
    searchInput?.focus();
  });

  sortSelect?.addEventListener('change', () => {
    sortMode = sortSelect.value || 'default';
    render();
  });

  resetBtn?.addEventListener('click', () => {
    activeFilter = 'all';
    searchQuery = '';
    sortMode = 'default';
    if (searchInput) searchInput.value = '';
    if (sortSelect) sortSelect.value = 'default';
    filterBtns.forEach((b) => b.classList.toggle('active', b.dataset.filter === 'all'));
    render();
  });

  if (scrollWrap && filterContainer) {
    const updateScrollCue = () => {
      const left = filterContainer.scrollLeft > 4;
      const right = filterContainer.scrollLeft + filterContainer.clientWidth < filterContainer.scrollWidth - 4;
      scrollWrap.classList.toggle('has-scroll-left', left);
      scrollWrap.classList.toggle('has-scroll-right', right);
    };
    filterContainer.addEventListener('scroll', updateScrollCue, { passive: true });
    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(updateScrollCue).observe(filterContainer);
    } else {
      window.addEventListener('resize', updateScrollCue);
    }
    updateScrollCue();
  }

  render();
}

// Recruiter Floating Widget Toggle
function initRecruiterWidget() {
  const widget = document.getElementById('recruiter-widget');
  const btn = document.getElementById('recruiter-widget-btn');
  if (!widget || !btn) return;

  const setOpen = (open) => {
    widget.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  };

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!widget.classList.contains('open'));
  });
  bindDismiss(widget, () => widget.classList.contains('open'), () => setOpen(false));
  widget.querySelectorAll('.recruiter-widget-link').forEach((link) => link.addEventListener('click', () => setOpen(false)));
}

// Avatar Interactive Tilt (Fine-Pointer & Reduced-Motion Gated, Zero Idle rAF)
function initAvatarInteractiveTilt() {
  const card = document.querySelector('.cyber-avatar-card');
  const wrapper = document.querySelector('.hero-avatar-wrapper');
  if (!card || !wrapper) return;

  let isHovered = false;
  let rafId = null;
  let leaveTimer = null;
  let targetRotX = 0;
  let targetRotY = 0;
  let currentRotX = 0;
  let currentRotY = 0;

  const stopTilt = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const renderTilt = () => {
    if (!isHovered || document.hidden) {
      rafId = null;
      return;
    }
    currentRotX += (targetRotX - currentRotX) * 0.07;
    currentRotY += (targetRotY - currentRotY) * 0.07;
    card.style.transform = `perspective(1000px) rotateX(${currentRotX.toFixed(2)}deg) rotateY(${currentRotY.toFixed(2)}deg) translateY(-8px) scale3d(1.02, 1.02, 1.02)`;
    rafId = requestAnimationFrame(renderTilt);
  };

  wrapper.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'touch') return;
    clearTimeout(leaveTimer);
    leaveTimer = null;
    isHovered = true;
    card.classList.add('is-tilting');
    card.style.transition = 'box-shadow 0.6s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
    if (!rafId && !document.hidden) rafId = requestAnimationFrame(renderTilt);
  });

  wrapper.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    targetRotX = ((rect.height / 2 - y) / (rect.height / 2)) * 6.5;
    targetRotY = ((x - rect.width / 2) / (rect.width / 2)) * 6.5;
    card.style.setProperty('--glare-x', `${Math.round((x / rect.width) * 100)}%`);
    card.style.setProperty('--glare-y', `${Math.round((y / rect.height) * 100)}%`);
  });

  wrapper.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'touch') return;
    isHovered = false;
    targetRotX = targetRotY = currentRotX = currentRotY = 0;
    stopTilt();
    card.style.transition = 'transform 0.85s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.85s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.85s cubic-bezier(0.16, 1, 0.3, 1)';
    card.style.transform = '';
    leaveTimer = setTimeout(() => {
      if (!isHovered) {
        card.classList.remove('is-tilting');
        card.style.transition = '';
      }
    }, 850);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopTilt();
    else if (isHovered && !rafId) rafId = requestAnimationFrame(renderTilt);
  });
}

// Unique IP Visitor Counter & Touch-Safe Tooltip
async function initVisitorCounter() {
  const counterElements = document.querySelectorAll('.visitor-count');
  const wrapper = document.getElementById('visitor-counter-wrapper');
  const badge = document.getElementById('visitor-counter-badge');

  if (wrapper && badge) {
    const setTooltip = (open) => {
      wrapper.classList.toggle('tooltip-open', open);
      badge.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    badge.addEventListener('click', (e) => {
      e.stopPropagation();
      setTooltip(!wrapper.classList.contains('tooltip-open'));
    });
    bindDismiss(wrapper, () => wrapper.classList.contains('tooltip-open'), () => setTooltip(false));
  }

  if (!counterElements.length) return;

  const COUNTER_KEY = 'jyotirmaybiswas_portfolio_visitors_v1';
  const API_BASE = 'https://countapi.mileshilliard.com/api/v1';
  const K_VISITED = 'jb_portfolio_has_visited';
  const K_SESSION = 'jb_portfolio_session_seen';
  const K_IP = 'jb_portfolio_ip_hash';
  const K_LAST = 'jb_portfolio_last_count';

  const renderCount = (val) => {
    if (!val || isNaN(val)) return;
    const num = parseInt(val, 10);
    const formatted = num.toLocaleString();
    counterElements.forEach((node) => { node.textContent = formatted; });
    store.set(localStorage, K_LAST, num.toString());
  };

  const cachedCount = store.get(localStorage, K_LAST);
  if (cachedCount) renderCount(cachedCount);

  const hashIP = async (ip) => {
    try {
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip.trim()));
      return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 24);
    } catch {
      return btoa(ip).slice(0, 24);
    }
  };

  const fetchWithTimeout = async (url, options = {}, timeoutMs = 3500) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  };

  try {
    let isReturning = store.get(localStorage, K_VISITED) === 'true' || store.get(sessionStorage, K_SESSION) === 'true';
    const storedIpHash = store.get(localStorage, K_IP);
    let currentIpHash = null;

    try {
      const ipRes = await fetchWithTimeout('https://api.ipify.org?format=json', { cache: 'no-store' }, 2800);
      if (ipRes.ok) {
        const ipData = await ipRes.json();
        if (ipData?.ip) {
          currentIpHash = await hashIP(ipData.ip);
          if (storedIpHash && currentIpHash === storedIpHash) isReturning = true;
        }
      }
    } catch {}

    if (!isReturning) {
      store.set(sessionStorage, K_SESSION, 'true');
      store.set(localStorage, K_VISITED, 'true');
      if (currentIpHash) store.set(localStorage, K_IP, currentIpHash);
    }

    const endpoint = isReturning ? 'get' : 'hit';
    let res = await fetchWithTimeout(`${API_BASE}/${endpoint}/${COUNTER_KEY}`);
    if (!res.ok && !isReturning) res = await fetchWithTimeout(`${API_BASE}/get/${COUNTER_KEY}`);
    if (res.ok) renderCount((await res.json()).value);
  } catch {
    if (!cachedCount) renderCount(1);
  }
}

// Cyber Last Updated HUD Badge
function initRecentUpdatesWidget() {
  const headerTime = document.getElementById('header-update-time');
  if (!headerTime) return;

  const formatUpdateTime = (isoStr) => {
    try {
      const d = new Date(isoStr);
      if (isNaN(d.getTime())) return 'OCT 29, 2026';
      const diffMins = Math.floor((Date.now() - d.getTime()) / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);
      if (diffMins < 60) return `${diffMins || 1}M AGO`;
      if (diffHours < 24) return `${diffHours}H AGO`;
      if (diffDays <= 7) return `${diffDays}D AGO`;
      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).toUpperCase();
    } catch {
      return 'OCT 29, 2026';
    }
  };

  fetch('https://api.github.com/repos/Jyotirmay-ai/Portfolio/commits?per_page=1')
    .then((res) => (res.ok ? res.json() : null))
    .then((commits) => {
      const latestDate = Array.isArray(commits) && (commits[0]?.commit?.author?.date || commits[0]?.commit?.committer?.date);
      if (latestDate) headerTime.textContent = formatUpdateTime(latestDate);
    })
    .catch(() => {});
}

// Navbar Scroll-Spy Highlight
function initScrollSpy() {
  const sections = ['about', 'skills', 'projects', 'resume', 'certificates', 'terminal', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  if (sections.length < 2) return;

  const links = new Map();
  document.querySelectorAll('.nav-links a').forEach((a) => {
    const href = a.getAttribute('href') || '';
    const key = href === 'certificates' ? 'certificates' : href.replace(/^#/, '');
    if (key) links.set(key, a);
  });

  let ticking = false;
  const update = () => {
    ticking = false;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
    let activeId = atBottom ? sections[sections.length - 1].id : sections[0].id;
    if (!atBottom) {
      const marker = window.scrollY + Math.min(220, window.innerHeight * 0.35);
      for (const sec of sections) {
        if (sec.offsetTop <= marker) activeId = sec.id;
      }
    }
    links.forEach((a, key) => a.classList.toggle('nav-link-active', key === activeId));
  };

  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
}

// Copy Email Button
function initCopyEmail() {
  const btn = document.getElementById('copy-email-btn');
  const toast = document.getElementById('toast-notice');
  if (!btn) return;
  const label = btn.querySelector('span');
  const email = 'jyotirmaybiswas.workspace@gmail.com';
  let timer = null;

  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email);
      if (label) label.textContent = 'Copied!';
      if (toast) {
        toast.textContent = 'Email copied to clipboard!';
        toast.style.display = 'block';
        clearTimeout(timer);
        timer = setTimeout(() => {
          toast.style.display = 'none';
          if (label) label.textContent = 'Copy Email Address';
        }, 2500);
      }
    } catch {}
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initThemePicker();
  initHamburgerMenu();
  initScrollSpy();
  initCopyEmail();
  initPreloader();
  init3D();
  initSimulators();
  initMatrixRain();
  initResumeTabs();
  initTerminal();
  initCertificateFilters();
  initRecruiterWidget();
  initAvatarInteractiveTilt();
  initDocPreview();
  initVisitorCounter();
  initRecentUpdatesWidget();
});
