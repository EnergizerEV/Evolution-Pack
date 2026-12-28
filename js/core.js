/* ============================================================================
   EVOLUTION | TERMINAL — Ядро, темы, звук, параллакс, scramble, консоль (core.js)
   ============================================================================ */

// Глобальное состояние приложения и ссылки на основные элементы DOM
let currentMenuId = 'start';
let currentHistoryIdx = 0;
let currentLang = 'en';
let typingIntervals = [];
const isMobileDevice = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

const cursorEl    = document.getElementById('custom-cursor');
const gridCanvas  = document.getElementById('grid-canvas');
const gridCtx     = gridCanvas ? gridCanvas.getContext('2d') : null;
const logoMainEl  = document.getElementById('logo-main');
const vignetteEl  = document.getElementById('vignette');
const consoleEl   = document.getElementById('term-console');
const inputEl     = document.getElementById('term-input');
const modeTextEl  = document.getElementById('mode-text');
const mainContent = document.getElementById('main-content');
const mainWrapper = document.querySelector('.zoom-wrapper');

if (cursorEl) cursorEl.style.zIndex = '2000000';

// Безопасное открытие внешних ссылок (защита от reverse-tabnabbing)
function openExternalSafe(url) {
    if (typeof url !== 'string') return;
    const trimmed = url.trim();
    if (!/^https?:\/\//i.test(trimmed)) return;
    const win = window.open(trimmed, '_blank', 'noopener,noreferrer');
    if (win) {
        try { win.opener = null; } catch (_) {}
    }
}

function buildShareUrl(hashPath = '') {
    const base = window.location.origin + window.location.pathname;
    if (!hashPath) return base;
    return base + (hashPath.startsWith('#') ? hashPath : '#' + hashPath);
}

const _copyFeedbackTimers = new WeakMap();

function copyTextWithFeedback(text, btn, labelEl, copiedText, defaultText) {
    const applyFeedback = () => {
        if (btn) btn.classList.add('is-copied');
        if (labelEl) labelEl.textContent = copiedText;
        const prevTimer = btn ? _copyFeedbackTimers.get(btn) : null;
        if (prevTimer) clearTimeout(prevTimer);
        if (btn) {
            const tid = setTimeout(() => {
                _copyFeedbackTimers.delete(btn);
                btn.classList.remove('is-copied');
                if (labelEl) {
                    const ui = SHARED_UI_STRINGS[currentLang] || SHARED_UI_STRINGS.en;
                    const key = labelEl.dataset.uiKey;
                    labelEl.textContent = (key && ui[key]) ? ui[key] : defaultText;
                }
            }, 1800);
            _copyFeedbackTimers.set(btn, tid);
        }
    };

    const fallback = () => {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        ta.style.top = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand('copy');
            applyFeedback();
        } catch (_) {}
        ta.remove();
    };

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(applyFeedback).catch(fallback);
    } else {
        fallback();
    }
}

function shareOrCopyUrl(url, title, btn, labelEl) {
    const ui = SHARED_UI_STRINGS[currentLang] || SHARED_UI_STRINGS.en;
    const defaultText = (labelEl && labelEl.dataset.uiKey && ui[labelEl.dataset.uiKey])
        ? ui[labelEl.dataset.uiKey]
        : ui.share_btn;
    copyTextWithFeedback(url, btn, labelEl, ui.share_copied, defaultText);
}


/* ============================================================================
   [02] ФОНОВАЯ СЕТКА (#grid-canvas) С ПЛАВНЫМ ДРЕЙФОМ И ПАРАЛЛАКСОМ
   ============================================================================ */
const gridMouse = { x: -1000, y: -1000 };
const gridParallax = { x: 0, y: 0 };

function resizeGridCanvas() {
    if (!gridCanvas) return;
    gridCanvas.width = window.innerWidth;
    gridCanvas.height = window.innerHeight;
}

if (gridCanvas && gridCtx) {
    resizeGridCanvas();
    window.addEventListener('resize', resizeGridCanvas);

    function drawGrid() {
        gridCtx.clearRect(0, 0, gridCanvas.width, gridCanvas.height);

        const size = isMobileDevice ? 60 : 50;
        const accent = getComputedStyle(document.documentElement).getPropertyValue('--current-accent').trim() || '#00ffd8';
        gridCtx.strokeStyle = accent;
        gridCtx.lineWidth = 0.5;

        // Реакция сетки на движение мыши с тягучей инерцией
        const targetGridX = (!isMobileDevice && gridMouse.x > -500) ? -(gridMouse.x - gridCanvas.width / 2) * 0.035 : 0;
        const targetGridY = (!isMobileDevice && gridMouse.y > -500) ? -(gridMouse.y - gridCanvas.height / 2) * 0.035 : 0;
        gridParallax.x += (targetGridX - gridParallax.x) * 0.04;
        gridParallax.y += (targetGridY - gridParallax.y) * 0.04;

        // Непрерывный медленный дрейф фоновой сетки
        const t = performance.now() * 0.001;
        const autoDriftX = (t * 10) % size;
        const autoDriftY = (t * 6) % size;

        for (let x = -size * 2; x < gridCanvas.width + size * 2; x += size) {
            for (let y = -size * 2; y < gridCanvas.height + size * 2; y += size) {
                const drawX = x + gridParallax.x + autoDriftX;
                const drawY = y + gridParallax.y + autoDriftY;

                if (isMobileDevice) {
                    gridCtx.globalAlpha = 0.12;
                    gridCtx.strokeRect(drawX, drawY, size, size);
                } else {
                    const dist = Math.hypot(drawX + size / 2 - gridMouse.x, drawY + size / 2 - gridMouse.y);
                    const offset = Math.max(0, 10 - dist / 30);
                    gridCtx.globalAlpha = offset > 0 ? 0.5 : 0.12;
                    gridCtx.strokeRect(drawX - offset / 2, drawY - offset / 2, size + offset, size + offset);
                }
            }
        }
        requestAnimationFrame(drawGrid);
    }

    drawGrid();
}


/* ============================================================================
   [03] НОВОГОДНИЙ РЕЖИМ (РАСПИСАНИЕ МСК, ПЕРИМЕТР-ГИРЛЯНДА С ФИЗИКОЙ И СНЕГ 60 FPS)
   ============================================================================ */
let isNewYearActive = false;
let snowAnimationId = null;
let snowVisibilityBound = false;
let snowDotSprite = null;
let nyResizeTimer = null;

let nyGarlandControllers = [];
let nyGarlandRafId = null;
let nyGarlandMouseBound = false;
let nyLastMouseX = null;
let nyLastMouseY = null;
let nyGarlandLastTime = 0;
let nyGarlandAccumulator = 0;

const NY_GARLAND_STEP_MS = 1000 / 60;
const NY_GARLAND_RADIUS = 80;
const NY_GARLAND_MAX_DISP = 9;
const NY_GARLAND_MAX_SWING = 12;
const NY_GARLAND_STIFFNESS = 0.08;
const NY_GARLAND_DAMPING = 0.85;

function isNewYearScheduleActiveMSK(nowDate = new Date()) {
    const mskParts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Europe/Moscow',
        month: '2-digit',
        day: '2-digit'
    }).formatToParts(nowDate);

    const month = Number(mskParts.find(p => p.type === 'month')?.value || 0);
    const day   = Number(mskParts.find(p => p.type === 'day')?.value || 0);

    // С 1 декабря по 20 января включительно по МСК
    return (month === 12 && day >= 1) || (month === 1 && day <= 20);
}

function stopGarlandPhysics(clearAll = false) {
    if (nyGarlandRafId) {
        cancelAnimationFrame(nyGarlandRafId);
        nyGarlandRafId = null;
    }
    nyGarlandLastTime = 0;
    nyGarlandAccumulator = 0;
    if (clearAll) {
        nyGarlandControllers = [];
        nyLastMouseX = null;
        nyLastMouseY = null;
    }
}

function buildSmoothClosedPath(nodes) {
    const n = nodes.length;
    if (n < 3) return '';
    const last = nodes[n - 1];
    const first = nodes[0];
    const startX = (last.rx + last.dx + first.rx + first.dx) * 0.5;
    const startY = (last.ry + last.dy + first.ry + first.dy) * 0.5;
    let d = `M ${startX.toFixed(1)} ${startY.toFixed(1)}`;
    for (let i = 0; i < n; i++) {
        const c = nodes[i];
        const nx = nodes[(i + 1) % n];
        const cx = c.rx + c.dx;
        const cy = c.ry + c.dy;
        const mx = (cx + nx.rx + nx.dx) * 0.5;
        const my = (cy + nx.ry + nx.dy) * 0.5;
        d += ` Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
    }
    return d + ' Z';
}

function renderGarlandController(ctrl) {
    const { nodes, bulbs, wirePath } = ctrl;
    const n = nodes.length;
    if (!n) return;

    wirePath.setAttribute('d', buildSmoothClosedPath(nodes));

    for (let i = 0; i < bulbs.length; i++) {
        const b = bulbs[i];
        const n0 = nodes[b.n0];
        const n1 = nodes[b.n1];
        const inv = 1 - b.frac;
        const x = (n0.rx + n0.dx) * inv + (n1.rx + n1.dx) * b.frac;
        const y = (n0.ry + n0.dy) * inv + (n1.ry + n1.dy) * b.frac;
        b.cx = x;
        b.cy = y;
        b.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${b.angle.toFixed(1)}deg)`;
    }
}

function stepGarlandPhysics(now = performance.now()) {
    if (!isNewYearActive || document.hidden) {
        nyGarlandRafId = null;
        nyGarlandLastTime = 0;
        nyGarlandAccumulator = 0;
        return;
    }

    const rawDt = nyGarlandLastTime ? (now - nyGarlandLastTime) : NY_GARLAND_STEP_MS;
    nyGarlandLastTime = now;
    nyGarlandAccumulator = Math.min(
        nyGarlandAccumulator + Math.min(48, Math.max(0, rawDt)),
        NY_GARLAND_STEP_MS * 3
    );

    if (nyGarlandAccumulator < NY_GARLAND_STEP_MS) {
        nyGarlandRafId = requestAnimationFrame(stepGarlandPhysics);
        return;
    }

    let subSteps = 0;
    while (nyGarlandAccumulator >= NY_GARLAND_STEP_MS && subSteps < 3) {
        nyGarlandAccumulator -= NY_GARLAND_STEP_MS;
        subSteps++;

        for (let c = 0; c < nyGarlandControllers.length; c++) {
            const ctrl = nyGarlandControllers[c];
            if (!ctrl.el || !ctrl.el.isConnected || !ctrl.awake) continue;

            const { nodes, bulbs } = ctrl;
            const n = nodes.length;

            // 1. Независимый затухающий возврат узлов провода (stiffness = 0.08, damping = 0.85)
            for (let i = 0; i < n; i++) {
                const node = nodes[i];
                if (node.isCorner) continue;

                const k = node.isPin ? 0.14 : NY_GARLAND_STIFFNESS;
                node.vx = (node.vx - k * node.dx) * NY_GARLAND_DAMPING;
                node.vy = (node.vy - k * node.dy) * NY_GARLAND_DAMPING;
                node.dx += node.vx;
                node.dy += node.vy;

                const maxD = node.isPin ? 3.5 : NY_GARLAND_MAX_DISP;
                const dMag = Math.hypot(node.dx, node.dy);
                if (dMag > maxD) {
                    const s = maxD / dMag;
                    node.dx *= s;
                    node.dy *= s;
                    node.vx *= 0.35;
                    node.vy *= 0.35;
                }
            }

            // 2. Мягкое затухающее покачивание лампочек в своих гнездах (макс. ±12deg)
            for (let bIdx = 0; bIdx < bulbs.length; bIdx++) {
                const b = bulbs[bIdx];
                const diff = b.angle - b.restAngle;
                b.angVel = (b.angVel - NY_GARLAND_STIFFNESS * diff) * NY_GARLAND_DAMPING;
                b.angle += b.angVel;

                const newDiff = b.angle - b.restAngle;
                if (newDiff > NY_GARLAND_MAX_SWING) {
                    b.angle = b.restAngle + NY_GARLAND_MAX_SWING;
                    if (b.angVel > 0) b.angVel *= -0.2;
                } else if (newDiff < -NY_GARLAND_MAX_SWING) {
                    b.angle = b.restAngle - NY_GARLAND_MAX_SWING;
                    if (b.angVel < 0) b.angVel *= -0.2;
                }
            }
        }
    }

    let anyAwake = false;

    for (let c = 0; c < nyGarlandControllers.length; c++) {
        const ctrl = nyGarlandControllers[c];
        if (!ctrl.el || !ctrl.el.isConnected || !ctrl.awake) continue;

        const { nodes, bulbs } = ctrl;
        const n = nodes.length;
        let maxNodeMotion = 0;
        let maxBulbMotion = 0;

        for (let i = 0; i < n; i++) {
            const node = nodes[i];
            if (node.isCorner) continue;
            const m = Math.max(
                Math.abs(node.dx),
                Math.abs(node.dy),
                Math.abs(node.vx),
                Math.abs(node.vy)
            );
            if (m > maxNodeMotion) maxNodeMotion = m;
        }

        for (let bIdx = 0; bIdx < bulbs.length; bIdx++) {
            const b = bulbs[bIdx];
            const m = Math.max(Math.abs(b.angle - b.restAngle), Math.abs(b.angVel));
            if (m > maxBulbMotion) maxBulbMotion = m;
        }

        if (maxNodeMotion < 0.025 && maxBulbMotion < 0.05) {
            for (let i = 0; i < n; i++) {
                nodes[i].dx = 0;
                nodes[i].dy = 0;
                nodes[i].vx = 0;
                nodes[i].vy = 0;
                nodes[i].ax = 0;
                nodes[i].ay = 0;
            }
            for (let bIdx = 0; bIdx < bulbs.length; bIdx++) {
                bulbs[bIdx].angle = bulbs[bIdx].restAngle;
                bulbs[bIdx].angVel = 0;
            }
            ctrl.awake = false;
            ctrl.energy = 0;
            renderGarlandController(ctrl);
        } else {
            anyAwake = true;
            renderGarlandController(ctrl);
        }
    }

    if (anyAwake) {
        nyGarlandRafId = requestAnimationFrame(stepGarlandPhysics);
    } else {
        nyGarlandRafId = null;
        nyGarlandLastTime = 0;
        nyGarlandAccumulator = 0;
    }
}

function ensureGarlandLoopRunning() {
    if (!isNewYearActive || document.hidden || nyGarlandRafId) return;
    nyGarlandLastTime = performance.now();
    nyGarlandAccumulator = 0;
    nyGarlandRafId = requestAnimationFrame(stepGarlandPhysics);
}

function handleGarlandMouseMove(e) {
    if (!isNewYearActive || document.hidden || !nyGarlandControllers.length) return;

    const mx = e.clientX;
    const my = e.clientY;

    if (nyLastMouseX === null || nyLastMouseY === null) {
        nyLastMouseX = mx;
        nyLastMouseY = my;
        return;
    }

    const mdx = Math.max(-22, Math.min(22, mx - nyLastMouseX));
    const mdy = Math.max(-22, Math.min(22, my - nyLastMouseY));
    nyLastMouseX = mx;
    nyLastMouseY = my;

    const moveDist = Math.hypot(mdx, mdy);
    const hasPointerMotion = moveDist >= 0.3;

    const radius = NY_GARLAND_RADIUS;
    const radiusSq = radius * radius;
    let shouldWakeLoop = false;

    for (let c = 0; c < nyGarlandControllers.length; c++) {
        const ctrl = nyGarlandControllers[c];
        const el = ctrl.el;
        if (!el || !el.isConnected) continue;
        if (el.closest('.nav-transition-outgoing, .nav-transition-incoming')) continue;

        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) continue;

        if (
            mx < rect.left - radius - 10 ||
            mx > rect.right + radius + 10 ||
            my < rect.top - radius - 10 ||
            my > rect.bottom + radius + 10
        ) {
            if (ctrl.hasLitBulbs) {
                for (let bIdx = 0; bIdx < ctrl.bulbs.length; bIdx++) {
                    const b = ctrl.bulbs[bIdx];
                    if (b.isNear) {
                        b.isNear = false;
                        b.el.classList.remove('is-near-cursor');
                    }
                }
                ctrl.hasLitBulbs = false;
            }
            continue;
        }

        const scaleX = rect.width / (ctrl.W || rect.width);
        const scaleY = rect.height / (ctrl.H || rect.height);
        const lx = (mx - rect.left) / (scaleX || 1);
        const ly = (my - rect.top) / (scaleY || 1);
        const lmdx = mdx / (scaleX || 1);
        const lmdy = mdy / (scaleY || 1);

        // 1. Реакция лампочек строго в радиусе 80px вокруг движущегося курсора
        let litOnCard = false;
        for (let bIdx = 0; bIdx < ctrl.bulbs.length; bIdx++) {
            const b = ctrl.bulbs[bIdx];
            const ddx = b.cx - lx;
            const ddy = b.cy - ly;
            const dSq = ddx * ddx + ddy * ddy;
            const near = dSq <= radiusSq;

            if (near !== b.isNear) {
                b.isNear = near;
                b.el.classList.toggle('is-near-cursor', near);
            }

            if (near) {
                litOnCard = true;
                if (hasPointerMotion) {
                    const dist = Math.sqrt(dSq);
                    const falloff = 1 - dist / radius;
                    const impulse = (lmdx * b.cosRest + lmdy * b.sinRest) * 0.22 * falloff;
                    b.angVel = Math.max(-2.5, Math.min(2.5, b.angVel + impulse));
                    ctrl.awake = true;
                    shouldWakeLoop = true;
                }
            }
        }
        ctrl.hasLitBulbs = litOnCard;

        // 2. Мягкое локальное смещение участка кабеля строго в радиусе 80px при движении мыши
        if (!hasPointerMotion) continue;

        const nodes = ctrl.nodes;
        let touchedWire = false;
        for (let i = 0; i < nodes.length; i++) {
            const node = nodes[i];
            if (node.isCorner) continue;

            const px = node.rx + node.dx;
            const py = node.ry + node.dy;
            const vx = px - lx;
            const vy = py - ly;
            const distSq = vx * vx + vy * vy;

            if (distSq <= radiusSq) {
                const dist = Math.sqrt(distSq);
                const falloff = 1 - dist / radius;
                const mobility = node.isPin ? 0.25 : 1;
                const invD = dist > 1 ? (1 / dist) : 0;
                const pushX = invD > 0 ? vx * invD : 0;
                const pushY = invD > 0 ? vy * invD : 0;

                node.vx = Math.max(-2.4, Math.min(2.4, node.vx + (lmdx * 0.16 + pushX * 0.28) * falloff * mobility));
                node.vy = Math.max(-2.4, Math.min(2.4, node.vy + (lmdy * 0.16 + pushY * 0.28) * falloff * mobility));

                const maxD = node.isPin ? 3.5 : NY_GARLAND_MAX_DISP;
                node.dx += (lmdx * 0.08 + pushX * 0.15) * falloff * mobility;
                node.dy += (lmdy * 0.08 + pushY * 0.15) * falloff * mobility;
                const dMag = Math.hypot(node.dx, node.dy);
                if (dMag > maxD) {
                    const s = maxD / dMag;
                    node.dx *= s;
                    node.dy *= s;
                }

                touchedWire = true;
            }
        }

        if (touchedWire) {
            ctrl.awake = true;
            shouldWakeLoop = true;
        }
    }

    if (shouldWakeLoop) {
        ensureGarlandLoopRunning();
    }
}

function bindGarlandMouseEvents() {
    if (nyGarlandMouseBound) return;
    document.addEventListener('mousemove', handleGarlandMouseMove, { passive: true });
    document.addEventListener('mouseleave', () => {
        nyLastMouseX = null;
        nyLastMouseY = null;
        for (let c = 0; c < nyGarlandControllers.length; c++) {
            const ctrl = nyGarlandControllers[c];
            if (!ctrl.hasLitBulbs) continue;
            for (let bIdx = 0; bIdx < ctrl.bulbs.length; bIdx++) {
                if (ctrl.bulbs[bIdx].isNear) {
                    ctrl.bulbs[bIdx].isNear = false;
                    ctrl.bulbs[bIdx].el.classList.remove('is-near-cursor');
                }
            }
            ctrl.hasLitBulbs = false;
        }
    });
    nyGarlandMouseBound = true;
}

let nyGarlandResizeObserver = null;

function ensureGarlandResizeObserver() {
    if (nyGarlandResizeObserver || typeof ResizeObserver === 'undefined') return;
    nyGarlandResizeObserver = new ResizeObserver((entries) => {
        if (!isNewYearActive) return;
        for (let i = 0; i < entries.length; i++) {
            const card = entries[i].target;
            if (!card || !card.isConnected) continue;
            if (card.closest('.nav-transition-incoming, .nav-transition-outgoing')) continue;
            const w = card.clientWidth || card.offsetWidth;
            const h = card.clientHeight || card.offsetHeight;
            if (w <= 0 || h <= 0) continue;
            const existing = nyGarlandControllers.find(c => c.el === card);
            if (!existing || existing.W !== w || existing.H !== h) {
                buildGarlandForCard(card);
            }
        }
    });
}

function buildGarland(root = document, forceRebuild = false) {
    const scope = root || document;

    nyGarlandControllers = nyGarlandControllers.filter(ctrl => ctrl.el && ctrl.el.isConnected);

    // Гирлянды только на крупных основных карточках (без кнопок Back/переключателей/мелких элементов)
    const cards = Array.from(
        scope.querySelectorAll('#main-content .card:not(.guide-card), .evo-section .card:not(.guide-card)')
    );
    const uniqueCards = Array.from(new Set(cards));
    if (!uniqueCards.length) return;

    bindGarlandMouseEvents();
    ensureGarlandResizeObserver();

    uniqueCards.forEach((card, idx) => {
        if (!card) return;
        const w = card.clientWidth || card.offsetWidth;
        const h = card.clientHeight || card.offsetHeight;
        const existing = nyGarlandControllers.find(c => c.el === card);
        if (!forceRebuild && existing && card.querySelector(':scope > .ny-card-garland')) {
            if ((w <= 0 || existing.W === w) && (h <= 0 || existing.H === h)) {
                return;
            }
        }
        buildGarlandForCard(card, idx);
    });
}

function buildGarlandForCard(card, cardIdxHint = 0) {
    if (!card || !card.isConnected) return;

    const existingIdx = nyGarlandControllers.findIndex(c => c.el === card);
    const cardIdx = existingIdx >= 0 ? existingIdx : (nyGarlandControllers.length + cardIdxHint);
    if (existingIdx >= 0) {
        nyGarlandControllers.splice(existingIdx, 1);
    }
    card.querySelectorAll(':scope > .ny-card-garland').forEach(el => el.remove());

    const paletteCycle = ['a', 'c', 'b', 'a', 'c', 'd', 'b', 'c', 'a', 'b', 'a', 'd'];
    const svgNS = 'http://www.w3.org/2000/svg';
    const isMobileViewport = window.innerWidth < 768;

    const isSub = card.classList.contains('sub-card');
    const isHalf = card.classList.contains('half-card');
    const W = card.clientWidth || card.offsetWidth;
    const H = card.clientHeight || card.offsetHeight;
    if (W <= 0 || H <= 0) {
        if (nyGarlandResizeObserver) {
            nyGarlandResizeObserver.observe(card);
        }
        return;
    }

    const garland = document.createElement('div');
    garland.className = 'ny-card-garland' + (isSub ? ' ny-card-garland--sub' : '');
    garland.setAttribute('aria-hidden', 'true');

    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.classList.add('ny-garland-svg');

        const wirePath = document.createElementNS(svgNS, 'path');
        wirePath.setAttribute('class', 'ny-wire-strand');
        svg.appendChild(wirePath);

        const horizArcs = (W >= 360 && !isHalf && !isMobileViewport) ? 3 : 2;
        const vertArcs = (H >= 145) ? 2 : 1;
        const isNarrowCard = isHalf || isMobileViewport || W < 420;
        const hArcSpan = Math.max(80, (W - 4) / horizArcs);

        const nodes = [];
        const pins = [];
        const bulbs = [];

        const sampleArcEdge = (edgeName, p0, p2, arcCount, nodesPerArc, sagFn) => {
            for (let a = 0; a < arcCount; a++) {
                const tStart = a / arcCount;
                const tEnd = (a + 1) / arcCount;
                const ax0 = p0.x + (p2.x - p0.x) * tStart;
                const ay0 = p0.y + (p2.y - p0.y) * tStart;
                const ax2 = p0.x + (p2.x - p0.x) * tEnd;
                const ay2 = p0.y + (p2.y - p0.y) * tEnd;

                const ctrlPt = sagFn(ax0, ay0, ax2, ay2, a);
                const startNodeIdx = nodes.length;
                pins.push({ x: ax0, y: ay0 });

                for (let s = 0; s < nodesPerArc; s++) {
                    const t = s / nodesPerArc;
                    const inv = 1 - t;
                    const rx = inv * inv * ax0 + 2 * inv * t * ctrlPt.x + t * t * ax2;
                    const ry = inv * inv * ay0 + 2 * inv * t * ctrlPt.y + t * t * ay2;
                    const tx = 2 * inv * (ctrlPt.x - ax0) + 2 * t * (ax2 - ctrlPt.x);
                    const ty = 2 * inv * (ctrlPt.y - ay0) + 2 * t * (ay2 - ctrlPt.y);
                    const len = Math.hypot(tx, ty) || 1;

                    let nx = -ty / len;
                    let ny = tx / len;
                    if (edgeName === 'top') { nx = 0; ny = 1; }
                    else if (edgeName === 'bottom') { nx = 0; ny = 1; }
                    else if (edgeName === 'right') { nx = 1; ny = 0; }
                    else if (edgeName === 'left') { nx = -1; ny = 0; }

                    const isFirstOnEdge = (a === 0 && s === 0);
                    const isIntermediatePin = (a > 0 && s === 0);

                    nodes.push({
                        edge: edgeName,
                        rx,
                        ry,
                        dx: 0,
                        dy: 0,
                        vx: 0,
                        vy: 0,
                        ax: 0,
                        ay: 0,
                        nx,
                        ny,
                        tx: tx / len,
                        ty: ty / len,
                        isCorner: isFirstOnEdge,
                        isPin: isFirstOnEdge || isIntermediatePin,
                        pinK: isFirstOnEdge ? 0.58 : (isIntermediatePin ? 0.24 : 0.044)
                    });
                }

                // Распределение лампочек вдоль текущего участка дуги
                const arcLen = Math.hypot(ax2 - ax0, ay2 - ay0);
                const bulbCount = (edgeName === 'top' || edgeName === 'bottom')
                    ? (hArcSpan < 145 ? 2 : 3)
                    : Math.max(2, Math.min(3, Math.round(arcLen / 48)));

                for (let b = 0; b < bulbCount; b++) {
                    const evenT = 0.17 + ((b + 0.5) / bulbCount) * 0.66;
                    const jitter = Math.sin((cardIdx + 1) * 19 + a * 37 + b * 53) * 0.045;
                    const tb = Math.max(0.12, Math.min(0.88, evenT + jitter));
                    const exactNodePos = startNodeIdx + tb * nodesPerArc;
                    const n0 = Math.floor(exactNodePos);
                    const frac = exactNodePos - n0;

                    bulbs.push({
                        edge: edgeName,
                        n0,
                        n1Offset: 1,
                        frac,
                        aIdx: a,
                        bIdx: b
                    });
                }
            }
        };

        const hTopSag = isNarrowCard
            ? Math.min(8.5, Math.max(5.5, hArcSpan * 0.048))
            : (isSub ? 9 : 11);
        const hBottomCtrlDrop = isNarrowCard
            ? Math.min(10.5, Math.max(6, hArcSpan * 0.048))
            : Math.min(20, Math.max(12, hArcSpan * 0.075));
        const hSkewAmp = isNarrowCard ? 2.5 : 6;
        const vBowBase = isMobileViewport ? 4 : (isHalf ? 5 : 7);

        // Верхняя грань (слева направо)
        sampleArcEdge('top', { x: 2, y: 1 }, { x: W - 2, y: 1 }, horizArcs, 7, (x0, y0, x2, y2, a) => ({
            x: (x0 + x2) * 0.5 + Math.sin(cardIdx * 7 + a * 11) * hSkewAmp,
            y: Math.max(y0, y2) + (hTopSag + ((a + cardIdx) % 2) * (isNarrowCard ? 1.5 : 3.5)) * (isNarrowCard ? 1.55 : 1.9)
        }));

        // Правая грань (сверху вниз)
        sampleArcEdge('right', { x: W - 1, y: 2 }, { x: W - 1, y: H - 2 }, vertArcs, 6, (x0, y0, x2, y2, a) => ({
            x: Math.max(x0, x2) + (vBowBase + ((a + cardIdx) % 2) * (isNarrowCard ? 2 : 3)) * (isNarrowCard ? 1.3 : 1.6),
            y: (y0 + y2) * 0.5 + (isNarrowCard ? 2 : 4)
        }));

        // Нижняя грань (справа налево, аккуратно прилегает к нижней рамке без вытянутых зигзагов)
        sampleArcEdge('bottom', { x: W - 2, y: H - 1 }, { x: 2, y: H - 1 }, horizArcs, 7, (x0, y0, x2, y2, a) => ({
            x: (x0 + x2) * 0.5 + Math.cos(cardIdx * 9 + a * 13) * hSkewAmp,
            y: Math.max(y0, y2) + hBottomCtrlDrop + ((a + cardIdx + 1) % 2) * (isNarrowCard ? 2 : 3.5)
        }));

        // Левая грань (снизу вверх)
        sampleArcEdge('left', { x: 1, y: H - 2 }, { x: 1, y: 2 }, vertArcs, 6, (x0, y0, x2, y2, a) => ({
            x: Math.min(x0, x2) - (vBowBase + ((a + cardIdx + 1) % 2) * (isNarrowCard ? 2 : 3)) * (isNarrowCard ? 1.3 : 1.6),
            y: (y0 + y2) * 0.5 + (isNarrowCard ? 2 : 4)
        }));

        const totalNodes = nodes.length;
        for (let i = 0; i < pins.length; i++) {
            const pinEl = document.createElementNS(svgNS, 'circle');
            pinEl.setAttribute('cx', pins[i].x.toFixed(1));
            pinEl.setAttribute('cy', pins[i].y.toFixed(1));
            pinEl.setAttribute('r', '2.1');
            pinEl.setAttribute('class', 'ny-wire-pin');
            svg.appendChild(pinEl);
        }

        let colorStep = cardIdx * 3;
        const initializedBulbs = bulbs.map((b, bOrder) => {
            const n0 = b.n0 % totalNodes;
            const n1 = (n0 + 1) % totalNodes;
            const node0 = nodes[n0];
            const node1 = nodes[n1];
            const inv = 1 - b.frac;
            const tx = node0.tx * inv + node1.tx * b.frac;
            const ty = node0.ty * inv + node1.ty * b.frac;

            let restAngle = 0;
            if (b.edge === 'top') {
                restAngle = Math.max(-18, Math.min(18, Math.atan2(ty, Math.max(0.2, tx)) * (180 / Math.PI) * 0.45));
            } else if (b.edge === 'bottom') {
                restAngle = Math.max(-18, Math.min(18, Math.atan2(-ty, Math.max(0.2, -tx)) * (180 / Math.PI) * 0.45));
            } else if (b.edge === 'right') {
                const slopeDeg = Math.atan2(tx, Math.max(0.2, ty)) * (180 / Math.PI) * 0.35;
                restAngle = -72 + slopeDeg;
            } else {
                const slopeDeg = Math.atan2(-tx, Math.max(0.2, -ty)) * (180 / Math.PI) * 0.35;
                restAngle = 72 - slopeDeg;
            }

            const restRad = restAngle * (Math.PI / 180);
            const cKey = paletteCycle[colorStep++ % paletteCycle.length];
            const bulbEl = document.createElement('span');
            bulbEl.className = `ny-mini-bulb ny-bulb--${cKey}`;

            const glassEl = document.createElement('span');
            glassEl.className = 'ny-bulb-glass';
            const phaseSeed = Math.abs(Math.sin((cardIdx + 1) * 13 + bOrder * 29));
            glassEl.style.setProperty('--blink-delay', `${(phaseSeed * 1.9).toFixed(2)}s`);
            glassEl.style.setProperty('--blink-dur', `${(1.45 + phaseSeed * 0.95).toFixed(2)}s`);
            bulbEl.appendChild(glassEl);
            garland.appendChild(bulbEl);

            return {
                el: bulbEl,
                n0,
                n1,
                frac: b.frac,
                restAngle,
                angle: restAngle,
                angVel: 0,
                cosRest: Math.cos(restRad),
                sinRest: Math.sin(restRad),
                cx: 0,
                cy: 0,
                isNear: false
            };
        });

    garland.prepend(svg);
    card.appendChild(garland);

    const ctrl = {
        el: card,
        W,
        H,
        wirePath,
        nodes,
        bulbs: initializedBulbs,
        awake: false,
        energy: 0,
        hasLitBulbs: false
    };

    renderGarlandController(ctrl);
    nyGarlandControllers.push(ctrl);

    if (nyGarlandResizeObserver) {
        nyGarlandResizeObserver.observe(card);
    }
}

function getSnowDotSprite() {
    if (snowDotSprite) return snowDotSprite;
    const size = 24;
    const sprite = document.createElement('canvas');
    sprite.width = size;
    sprite.height = size;
    const c = sprite.getContext('2d');
    const center = size / 2;
    const grad = c.createRadialGradient(center, center, 0, center, center, center);
    grad.addColorStop(0, 'rgba(236, 252, 255, 1)');
    grad.addColorStop(0.42, 'rgba(218, 248, 255, 0.72)');
    grad.addColorStop(0.74, 'rgba(195, 242, 255, 0.22)');
    grad.addColorStop(1, 'rgba(195, 242, 255, 0)');
    c.fillStyle = grad;
    c.beginPath();
    c.arc(center, center, center, 0, Math.PI * 2);
    c.fill();
    snowDotSprite = sprite;
    return sprite;
}

function stopSnowfall(clearCanvas = false) {
    if (snowAnimationId) {
        cancelAnimationFrame(snowAnimationId);
        snowAnimationId = null;
    }
    if (clearCanvas) {
        const snowCanvas = document.getElementById('snow-canvas');
        if (snowCanvas) {
            const sctx = snowCanvas.getContext('2d');
            if (sctx) sctx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
        }
    }
}

function startSnowfall() {
    const snowCanvas = document.getElementById('snow-canvas');
    if (!snowCanvas) return;
    const sctx = snowCanvas.getContext('2d');
    if (!sctx) return;

    stopSnowfall(false);

    const resizeSnow = () => {
        snowCanvas.width = window.innerWidth;
        snowCanvas.height = window.innerHeight;
    };
    resizeSnow();

    const createFlakes = () => {
        const isNarrow = window.innerWidth < 768;
        const flakeCount = isNarrow ? 22 : 46;
        return Array.from({ length: flakeCount }, (_, idx) => {
            const isNear = idx >= Math.floor(flakeCount * 0.58);
            const r = isNear
                ? (2.2 + Math.random() * 1.4)
                : (1.1 + Math.random() * 0.9);
            return {
                isNear,
                r,
                diam: r * 2.2,
                x: Math.random() * snowCanvas.width,
                y: Math.random() * snowCanvas.height,
                speedY: isNear ? (50 + Math.random() * 32) : (24 + Math.random() * 20),
                speedX: isNear ? ((Math.random() - 0.5) * 20) : ((Math.random() - 0.5) * 12),
                swayAmp: isNear ? (14 + Math.random() * 12) : (7 + Math.random() * 7),
                swayFreq: isNear ? (0.9 + Math.random() * 0.6) : (0.6 + Math.random() * 0.5),
                swayOffset: Math.random() * Math.PI * 2,
                opacity: isNear ? (0.48 + Math.random() * 0.3) : (0.22 + Math.random() * 0.2)
            };
        });
    };

    let flakes = createFlakes();
    let lastIsNarrow = window.innerWidth < 768;
    const dotSprite = getSnowDotSprite();
    let lastFrameTime = performance.now();

    if (!snowCanvas._resizeBound) {
        window.addEventListener('resize', () => {
            resizeSnow();
            const nowNarrow = window.innerWidth < 768;
            if (nowNarrow !== lastIsNarrow) {
                lastIsNarrow = nowNarrow;
                flakes = createFlakes();
            }
        });
        snowCanvas._resizeBound = true;
    }

    const renderSnow = (now) => {
        if (!isNewYearActive) {
            stopSnowfall(true);
            return;
        }
        if (document.hidden) {
            snowAnimationId = null;
            return;
        }

        const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) * 0.001));
        lastFrameTime = now;
        const timeSec = now * 0.001;

        sctx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);

        for (let i = 0; i < flakes.length; i++) {
            const f = flakes[i];
            f.y += f.speedY * dt;
            f.x += (f.speedX + Math.sin(timeSec * f.swayFreq + f.swayOffset) * f.swayAmp) * dt;

            if (f.y > snowCanvas.height + 10) {
                f.y = -10;
                f.x = Math.random() * snowCanvas.width;
            }
            if (f.x > snowCanvas.width + 10) f.x = -10;
            if (f.x < -10) f.x = snowCanvas.width + 10;

            sctx.globalAlpha = f.opacity;
            sctx.drawImage(dotSprite, f.x - f.r, f.y - f.r, f.diam, f.diam);
        }
        sctx.globalAlpha = 1;

        snowAnimationId = requestAnimationFrame(renderSnow);
    };

    snowCanvas._resumeSnow = () => {
        if (!isNewYearActive || document.hidden || snowAnimationId) return;
        lastFrameTime = performance.now();
        snowAnimationId = requestAnimationFrame(renderSnow);
    };

    if (!snowVisibilityBound) {
        document.addEventListener('visibilitychange', () => {
            const canvas = document.getElementById('snow-canvas');
            if (document.hidden) {
                stopSnowfall(false);
                stopGarlandPhysics(false);
            } else if (isNewYearActive) {
                if (canvas && typeof canvas._resumeSnow === 'function') {
                    canvas._resumeSnow();
                }
                for (let c = 0; c < nyGarlandControllers.length; c++) {
                    if (nyGarlandControllers[c].awake) {
                        ensureGarlandLoopRunning();
                        break;
                    }
                }
            }
        });
        snowVisibilityBound = true;
    }

    if (!document.hidden) {
        snowAnimationId = requestAnimationFrame(renderSnow);
    }
}

function setNewYearMode(enable, persist = true) {
    isNewYearActive = Boolean(enable);
    const toggleBtn = document.getElementById('ny-toggle');
    const cornerBase = document.querySelector('#home-corner-logo .home-logo-base');

    if (isNewYearActive) {
        document.body.classList.add('ny-mode');
        if (toggleBtn) toggleBtn.classList.add('active');
        if (logoMainEl) logoMainEl.style.backgroundImage = "url('assets/img/newyear/EV_New Year LOGO SAS.png')";
        if (cornerBase) cornerBase.style.backgroundImage = "url('assets/img/newyear/EV_New Year LOGO SAS.png')";
        buildGarland(document);
        startSnowfall();
    } else {
        document.body.classList.remove('ny-mode');
        if (toggleBtn) toggleBtn.classList.remove('active');
        document.querySelectorAll('.ny-card-garland').forEach(el => el.remove());
        if (nyGarlandResizeObserver) nyGarlandResizeObserver.disconnect();
        stopGarlandPhysics(true);

        const isRed = document.body.classList.contains('red-mode');
        const currentLogoUrl = isRed ? "url('assets/img/night/Project_Night_Icon_Logo.png')" : "url('assets/img/evolution/EV_Dark_2k.png')";
        if (logoMainEl) logoMainEl.style.backgroundImage = currentLogoUrl;
        if (cornerBase) cornerBase.style.backgroundImage = currentLogoUrl;

        stopSnowfall(true);
    }

    if (persist) {
        if (isNewYearScheduleActiveMSK()) {
            sessionStorage.setItem('evo_ny_session_override', isNewYearActive ? 'true' : 'false');
        } else {
            localStorage.setItem('evo_ny_manual', isNewYearActive ? 'true' : 'false');
        }
    }
}

function toggleNewYearMode() {
    setNewYearMode(!isNewYearActive, true);
    playSFX('click');
}

window.addEventListener('resize', () => {
    if (!isNewYearActive) return;
    clearTimeout(nyResizeTimer);
    nyResizeTimer = setTimeout(() => {
        if (isNewYearActive) buildGarland(document);
    }, 160);
});


/* ============================================================================
   [04] ЗВУКОВОЙ ДВИЖОК (ЭМБИЕНТ AQUA/NIGHT, SFX И MUTE)
   ============================================================================ */
const audioFiles = {
    ambientAqua: new Audio('assets/audio/Aqua_Embient.wav'),
    ambientRed:  new Audio('assets/audio/Project_Night_Embient.wav'),
    hover:       new Audio('assets/audio/Hover.wav'),
    click:       new Audio('assets/audio/Click.wav')
};

[audioFiles.ambientAqua, audioFiles.ambientRed].forEach(track => {
    track.loop = true;
    track.volume = 0;
});

let currentAmbient = null;
let isMuted = localStorage.getItem('evo_muted') === 'true';

function fadeAudio(audio, targetVolume) {
    if (!audio) return;
    const step = 0.01;
    const timer = setInterval(() => {
        if (audio.volume < targetVolume) {
            audio.volume = Math.min(audio.volume + step, targetVolume);
        } else {
            audio.volume = Math.max(audio.volume - step, targetVolume);
        }

        if (audio.volume === targetVolume) {
            clearInterval(timer);
            if (targetVolume === 0) audio.pause();
        }
    }, 50);
}

function switchAmbient(toRed) {
    const nextAmbient = toRed ? audioFiles.ambientRed : audioFiles.ambientAqua;
    const prevAmbient = toRed ? audioFiles.ambientAqua : audioFiles.ambientRed;

    if (nextAmbient === currentAmbient) return;

    fadeAudio(prevAmbient, 0);
    currentAmbient = nextAmbient;

    if (!isMuted) {
        nextAmbient.play().then(() => {
            fadeAudio(nextAmbient, 0.1);
        }).catch(() => {});
    }
}

function playSFX(name) {
    if (isMuted) return;
    const sound = audioFiles[name];
    if (sound) {
        sound.currentTime = 0;
        sound.play().catch(() => {});
    }
}

function updateSoundUI() {
    const btn = document.getElementById('sound-toggle');
    const icon = document.getElementById('sound-icon');
    if (!btn || !icon) return;

    if (isMuted) {
        btn.classList.add('muted');
        icon.className = 'fas fa-volume-mute';
    } else {
        btn.classList.remove('muted');
        icon.className = 'fas fa-volume-up';
    }
}

function toggleMute() {
    isMuted = !isMuted;
    localStorage.setItem('evo_muted', isMuted);
    updateSoundUI();

    if (isMuted) {
        [audioFiles.ambientAqua, audioFiles.ambientRed].forEach(track => track.pause());
    } else {
        currentAmbient = document.body.classList.contains('red-mode')
            ? audioFiles.ambientRed
            : audioFiles.ambientAqua;

        currentAmbient.play().then(() => {
            fadeAudio(currentAmbient, 0.1);
        }).catch(() => {});

        playSFX('click');
    }
}

function initAudio() {
    currentAmbient = document.body.classList.contains('red-mode')
        ? audioFiles.ambientRed
        : audioFiles.ambientAqua;

    if (!isMuted) {
        currentAmbient.play().then(() => {
            fadeAudio(currentAmbient, 0.1);
        }).catch(() => {});
    }
    document.removeEventListener('click', initAudio);
}
document.addEventListener('click', initAudio);

let uiEffectsAttached = false;
function attachUIEffects() {
    if (!mainContent || uiEffectsAttached) return;
    uiEffectsAttached = true;

    mainContent.addEventListener('click', (e) => {
        const target = e.target.closest('.btn, .download-link, .tab-header, .card, .mini-night-btn, .mini-dl-card, .mini-platform-btn, #unlock-android, #patch-notes-trigger, .qol-dl-btn, .qol-plat-btn');
        if (target) playSFX('click');
    });

    mainContent.addEventListener('mouseover', (e) => {
        const target = e.target.closest('.card, .btn, .menu-item, .checkbox, .sub-card, .mini-night-btn, .mini-dl-card, .mini-platform-btn, .confirm-item, .qol-logo-trigger, .qol-dl-btn, .qol-plat-btn');
        if (target && !target.dataset.hoverTracked) {
            playSFX('hover');
            target.dataset.hoverTracked = 'true';
            target.onmouseleave = () => delete target.dataset.hoverTracked;
        }
    });
}


/* ============================================================================
   [05] СИСТЕМА КУРСОРА, 2.5D-ПАРАЛЛАКС КАРТОЧЕК И ЛОКАЛИЗАЦИЯ
   ============================================================================ */
function initCursorAndParallax() {
    if (!cursorEl) return;

    const cursorImages = {
        aqua: { normal: 'assets/img/ui/Cursor1-AQ1.png', pressed: 'assets/img/ui/Cursor1-AQ2.png' },
        red:  { normal: 'assets/img/ui/Cursor1-F1-32x32x32.png', pressed: 'assets/img/ui/Cursor2-F1-32x32x32.png' }
    };

    const logoImages = {
        aqua: { normal: 'assets/img/evolution/EV_Dark_2k.png', glitch: 'assets/img/evolution/EV_Dark_2k_ERR.png' },
        red:  { normal: 'assets/img/night/Project_Night_Icon_Logo.png', glitch: 'assets/img/night/Project_Night_Icon_ERR.png' }
    };

    Object.assign(cursorEl.style, {
        zIndex: '2000000',
        pointerEvents: 'none',
        position: 'fixed',
        width: '32px',
        height: '32px',
        transform: 'translate(0, 0)',
        backgroundSize: 'contain',
        backgroundRepeat: 'no-repeat',
        display: 'block'
    });

    const updateCursorAppearance = (isPressed = false) => {
        const isRed = document.body.classList.contains('red-mode');
        const theme = isRed ? cursorImages.red : cursorImages.aqua;
        cursorEl.style.backgroundImage = `url('${isPressed ? theme.pressed : theme.normal}')`;
    };

    const updateMainLogo = () => {
        const isRed = document.body.classList.contains('red-mode');
        const logos = isRed ? logoImages.red : logoImages.aqua;

        const glitchLogo = document.getElementById('logo-err');
        const sliceLogo = document.getElementById('logo-slice');
        const cornerBase = document.querySelector('#home-corner-logo .home-logo-base');
        const cornerGlitch = document.querySelector('#home-corner-logo .home-logo-glitch');

        if (logoMainEl && !document.body.classList.contains('ny-mode')) {
            logoMainEl.style.backgroundImage = `url('${logos.normal}')`;
        }
        if (glitchLogo) glitchLogo.style.backgroundImage = `url('${logos.glitch}')`;
        if (sliceLogo) sliceLogo.style.backgroundImage = `url('${logos.glitch}')`;
        if (cornerBase && !document.body.classList.contains('ny-mode')) {
            cornerBase.style.backgroundImage = `url('${logos.normal}')`;
        }
        if (cornerGlitch) cornerGlitch.style.backgroundImage = `url('${logos.glitch}')`;
    };

    let targetMouseX = window.innerWidth / 2;
    let targetMouseY = window.innerHeight / 2;
    const layerStates = new WeakMap();

    document.addEventListener('mousemove', (e) => {
        gridMouse.x = e.clientX;
        gridMouse.y = e.clientY;
        targetMouseX = e.clientX;
        targetMouseY = e.clientY;

        cursorEl.style.left = `${e.clientX}px`;
        cursorEl.style.top = `${e.clientY}px`;
        document.documentElement.style.setProperty('--cursor-x', e.clientX + 'px');
        document.documentElement.style.setProperty('--cursor-y', e.clientY + 'px');
    });

    function animateParallaxLayers() {
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;

        document.querySelectorAll('.parallax-layer').forEach(layer => {
            const str = parseFloat(layer.getAttribute('data-strength'));
            if (!str) return;

            if (!layerStates.has(layer)) {
                layerStates.set(layer, { tx: 0, ty: 0, rx: 0, ry: 0, scale: 1 });
            }
            const state = layerStates.get(layer);

            const isCard = layer.classList.contains('card');
            const moveBoost = isCard ? 3.2 : 0.8;
            const targetTx = ((targetMouseX - centerX) / str) * moveBoost;
            const targetTy = ((targetMouseY - centerY) / str) * moveBoost;

            let targetRx = 0;
            let targetRy = 0;
            let targetScale = 1;

            if (isCard && layer.matches(':hover')) {
                const rect = layer.getBoundingClientRect();
                const normX = Math.max(-1, Math.min(1, (targetMouseX - (rect.left + rect.width / 2)) / (rect.width / 2)));
                const normY = Math.max(-1, Math.min(1, (targetMouseY - (rect.top + rect.height / 2)) / (rect.height / 2)));

                targetRx = -normY * 3.5;
                targetRy = normX * 4.5;
                targetScale = 1.025;
            }

            const ease = 0.085;
            state.tx += (targetTx - state.tx) * ease;
            state.ty += (targetTy - state.ty) * ease;
            state.rx += (targetRx - state.rx) * ease;
            state.ry += (targetRy - state.ry) * ease;
            state.scale += (targetScale - state.scale) * ease;

            if (isCard) {
                layer.style.transform = `perspective(1000px) translate3d(${state.tx.toFixed(2)}px, ${state.ty.toFixed(2)}px, 0) rotateX(${state.rx.toFixed(2)}deg) rotateY(${state.ry.toFixed(2)}deg) scale3d(${state.scale.toFixed(4)}, ${state.scale.toFixed(4)}, 1)`;
            } else {
                layer.style.transform = `translate3d(${state.tx.toFixed(2)}px, ${state.ty.toFixed(2)}px, 0)`;
            }
        });

        requestAnimationFrame(animateParallaxLayers);
    }

    if (!isMobileDevice) {
        animateParallaxLayers();
    }

    document.addEventListener('mousedown', (e) => {
        cursorEl.classList.add('pressed');
        updateCursorAppearance(true);

        const ripple = document.createElement('div');
        ripple.className = 'click-ripple';
        ripple.style.left = e.clientX + 'px';
        ripple.style.top = (e.clientY + window.scrollY) + 'px';
        document.body.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    });

    document.addEventListener('mouseup', () => {
        cursorEl.classList.remove('pressed');
        updateCursorAppearance(false);
    });

    updateCursorAppearance();
    updateMainLogo();

    new MutationObserver(() => {
        updateCursorAppearance(cursorEl.classList.contains('pressed'));
        updateMainLogo();
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

    window.ensureCursorOnTop = function() {
        if (cursorEl && document.body.lastElementChild !== cursorEl) {
            document.body.appendChild(cursorEl);
        }
    };

    new MutationObserver(() => {
        window.ensureCursorOnTop();
    }).observe(document.body, { childList: true });
}

const SPOTLIGHT_SELECTOR = [
    '.misc-gold-card',
    '.samurai-frozen',
    '.minimalism-frozen',
    '.sub-card',
    '.mini-platform-btn',
    '.btn',
    '.qol-plat-btn',
    '.qol-dl-btn',
    '.p-nav',
    '#unlock-android',
    '.btn-fullscreen-video',
    '#patch-notes-trigger',
    '.evo-archive-card',
    '.evo-shot-card',
    '.sas4-author-banner',
    '.cp-card',
    '.cp-showcase-card',
    '.cp-action-btn',
    '.cp-filter-btn',
    '.cp-card-btn',
    '.cp-modal-panel',
    '.cp-modal-close',
    '.cp-modal-dl-btn',
    '.cp-vt-btn',
    '.cp-submit-copy-btn',
    '.cp-submit-join-btn',
    '.cp-submit-tab',
    '.cp-form-submit-btn',
    '.cp-form-pr-link'
].join(', ');

let activeSpotHosts = [];

function ensureSpotlightLayer(el) {
    if (!el || el.nodeType !== 1) return;
    el.classList.add('evo-spotlight-host');
    if (!el.querySelector(':scope > .spot-border-fx')) {
        const fx = document.createElement('span');
        fx.className = 'spot-border-fx';
        fx.setAttribute('aria-hidden', 'true');
        el.prepend(fx);
    }
}

function refreshSpotlightHosts(root = document) {
    if (!root || typeof root.querySelectorAll !== 'function') return;
    if (typeof root.matches === 'function' && root.matches(SPOTLIGHT_SELECTOR)) {
        ensureSpotlightLayer(root);
    }
    root.querySelectorAll(SPOTLIGHT_SELECTOR).forEach(ensureSpotlightLayer);
}

function clearActiveSpotlight() {
    if (activeSpotHosts.length > 0) {
        activeSpotHosts.forEach((h) => h.classList.remove('spot-active'));
        activeSpotHosts = [];
    }
}

function collectSpotlightChain(target) {
    const chain = [];
    let cur = target && typeof target.closest === 'function' ? target.closest(SPOTLIGHT_SELECTOR) : null;
    while (cur) {
        chain.push(cur);
        cur = cur.parentElement && typeof cur.parentElement.closest === 'function'
            ? cur.parentElement.closest(SPOTLIGHT_SELECTOR)
            : null;
    }
    return chain;
}

function updateHostSpotlightCoords(host, clientX, clientY) {
    const rect = host.getBoundingClientRect();
    const scaleX = rect.width > 0 && host.offsetWidth > 0 ? (host.offsetWidth / rect.width) : 1;
    const scaleY = rect.height > 0 && host.offsetHeight > 0 ? (host.offsetHeight / rect.height) : 1;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;
    host.style.setProperty('--spot-x', `${x.toFixed(1)}px`);
    host.style.setProperty('--spot-y', `${y.toFixed(1)}px`);
}

function initSpotlightEffects() {
    refreshSpotlightHosts(document);
    if (isMobileDevice) return;

    document.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const chain = collectSpotlightChain(e.target);

        if (chain.length === 0) {
            clearActiveSpotlight();
            return;
        }

        activeSpotHosts.forEach((prev) => {
            if (!chain.includes(prev)) prev.classList.remove('spot-active');
        });

        activeSpotHosts = chain;
        chain.forEach((host) => {
            ensureSpotlightLayer(host);
            if (host.id === 'unlock-android' && host.disabled) {
                host.classList.remove('spot-active');
                return;
            }
            updateHostSpotlightCoords(host, e.clientX, e.clientY);
            host.classList.add('spot-active');
        });
    }, { passive: true });

    document.addEventListener('mouseleave', clearActiveSpotlight);
    window.addEventListener('blur', clearActiveSpotlight);
}

const drawerSettleTimers = new WeakMap();

function togglePlatformDrawer(drawer) {
    if (!drawer) return;
    const prevTimer = drawerSettleTimers.get(drawer);
    if (prevTimer) {
        clearTimeout(prevTimer);
        drawerSettleTimers.delete(drawer);
    }

    const willOpen = !drawer.classList.contains('open');
    drawer.classList.remove('settled');

    if (willOpen) {
        drawer.classList.add('open');
        const timer = setTimeout(() => {
            if (drawer.classList.contains('open')) {
                drawer.classList.add('settled');
            }
            drawerSettleTimers.delete(drawer);
        }, 450);
        drawerSettleTimers.set(drawer, timer);
    } else {
        drawer.classList.remove('open');
    }
}

function startTyping() {
    typingIntervals.forEach(interval => clearInterval(interval));
    typingIntervals = [];

    document.querySelectorAll('.type-output').forEach(el => {
        const text = el.getAttribute('data-text');
        if (!text) return;

        let i = 0;
        el.innerText = '';
        const type = setInterval(() => {
            if (i < text.length) {
                el.innerText += text[i];
                i++;
            } else {
                clearInterval(type);
            }
        }, 15);
        typingIntervals.push(type);
    });
}

function setSpotlightLabel(el, text) {
    if (!el) return null;
    let labelEl = el.querySelector(':scope > .i18n-label');
    if (labelEl) {
        labelEl.textContent = text;
        return labelEl;
    }

    const spotFx = el.querySelector(':scope > .spot-border-fx');
    const icon = el.querySelector(':scope > i');
    if (icon) {
        const nodesToRemove = [];
        el.childNodes.forEach(node => {
            if (node !== spotFx && node !== icon) nodesToRemove.push(node);
        });
        nodesToRemove.forEach(n => n.remove());
        el.appendChild(document.createTextNode(' '));
        labelEl = document.createElement('span');
        labelEl.className = 'i18n-label';
        labelEl.textContent = text;
        el.appendChild(labelEl);
        return labelEl;
    }

    const nodesToRemove = [];
    el.childNodes.forEach(node => {
        if (node !== spotFx) nodesToRemove.push(node);
    });
    nodesToRemove.forEach(n => n.remove());
    labelEl = document.createElement('span');
    labelEl.className = 'i18n-label';
    labelEl.textContent = text;
    el.appendChild(labelEl);
    return labelEl;
}

function updateStaticStrings(useScramble = false) {
    const cards = document.querySelectorAll('.zoom-wrapper .card');
    const updatedTargets = [];

    // 1. EVolution Pack
    if (cards[0]) {
        const d1 = cards[0].querySelector('.type-output');
        const txt1 = translations[currentLang].desc_evo;
        if (d1) {
            d1.setAttribute('data-text', txt1);
            if (useScramble) {
                d1.innerText = txt1;
                updatedTargets.push(d1);
            }
        }
        const btns = cards[0].querySelectorAll('.btn');
        if (btns[0]) {
            const lbl = setSpotlightLabel(btns[0], translations[currentLang].btn_pc);
            if (lbl) updatedTargets.push(lbl);
        }
        if (btns[1]) {
            const lbl = setSpotlightLabel(btns[1], translations[currentLang].btn_android);
            if (lbl) updatedTargets.push(lbl);
        }
    }

    // 2. Project Night
    if (cards[1]) {
        const d2 = cards[1].querySelector('.type-output');
        const txt2 = translations[currentLang].desc_night;
        if (d2) {
            d2.setAttribute('data-text', txt2);
            if (useScramble) {
                d2.innerText = txt2;
                updatedTargets.push(d2);
            }
        }

        cards[1].onclick = () => {
            document.body.classList.remove('aqua-mode');
            document.body.classList.add('red-mode');
            switchAmbient(true);
            document.documentElement.style.setProperty('--current-accent', '#c81e1e');
            if (modeTextEl) modeTextEl.innerText = "NIGHT_PROTOCOL";
            showMenu('night_main');
        };
    }

    // 3. Misc & Packs (золотой стиль)
    if (cards[2]) {
        const card = cards[2];
        const h2 = card.querySelector('h2');
        const d3 = card.querySelector('.type-output');

        const miscTitles = { ru: "Misc & Packs", en: "Misc & Packs", es: "Varios & Packs" };
        const qolBadgeTexts = { ru: "SAS4+  ПАКИ", en: "SAS4+  PACKS", es: "PACKS SAS4+" };

        if (h2) {
            const nextTitle = miscTitles[currentLang] || miscTitles.en;
            if (h2.textContent !== nextTitle) {
                h2.textContent = nextTitle;
                updatedTargets.push(h2);
            }
            h2.classList.add('glow-part');
        }

        let qolBadge = card.querySelector('.misc-qol-badge');
        if (!qolBadge) {
            qolBadge = document.createElement('div');
            qolBadge.className = 'misc-qol-badge';
            qolBadge.innerHTML = `<i class="fas fa-plus-square"></i> <span class="i18n-label">${qolBadgeTexts[currentLang] || qolBadgeTexts.en}</span>`;
            card.appendChild(qolBadge);
        } else {
            const badgeSpan = qolBadge.querySelector('.i18n-label') || qolBadge.querySelector('span');
            if (badgeSpan) {
                badgeSpan.textContent = qolBadgeTexts[currentLang] || qolBadgeTexts.en;
            } else {
                qolBadge.innerHTML = `<i class="fas fa-plus-square"></i> <span class="i18n-label">${qolBadgeTexts[currentLang] || qolBadgeTexts.en}</span>`;
            }
        }
        const badgeLabel = qolBadge.querySelector('.i18n-label') || qolBadge.querySelector('span');
        if (badgeLabel) updatedTargets.push(badgeLabel);

        const txt3 = translations[currentLang].desc_misc;
        if (d3) {
            d3.setAttribute('data-text', txt3);
            if (useScramble) {
                d3.innerText = txt3;
                updatedTargets.push(d3);
            }
        }

        card.classList.remove('misc-style');
        card.classList.add('misc-gold-card');
        card.onclick = () => showMenu('misc_main');
    }

    // 4. Samurai Pack (Frozen)
    if (cards[3]) {
        const d4 = cards[3].querySelector('.type-output');
        const sTitle = document.getElementById('samurai-title');
        if (sTitle) {
            sTitle.textContent = translations[currentLang].card_samurai_title;
            updatedTargets.push(sTitle);
        }
        const txt4 = translations[currentLang].card_samurai_desc;
        if (d4) {
            d4.setAttribute('data-text', txt4);
            if (useScramble) {
                d4.innerText = txt4;
                updatedTargets.push(d4);
            }
        }
        cards[3].classList.add('samurai-frozen');
        cards[3].onclick = null;
    }

    // 5. Minimalism Pack (Frozen)
    if (cards[4]) {
        const d5 = cards[4].querySelector('.type-output');
        const mTitle = document.getElementById('minimalism-title');
        if (mTitle) {
            mTitle.textContent = translations[currentLang].card_minimalism_title;
            updatedTargets.push(mTitle);
        }
        const txt5 = translations[currentLang].card_minimalism_desc;
        if (d5) {
            d5.setAttribute('data-text', txt5);
            if (useScramble) {
                d5.innerText = txt5;
                updatedTargets.push(d5);
            }
        }
        cards[4].classList.add('minimalism-frozen');
        cards[4].onclick = null;
    }

    typingIntervals.forEach(clearInterval);
    typingIntervals = [];

    if (!useScramble) {
        document.querySelectorAll('.type-output').forEach(el => el.innerText = '');
        setTimeout(startTyping, 50);
    }

    return updatedTargets;
}

const SCRAMBLE_GLYPHS = ['0', '1', '/', '_', '-', '+', '=', '<', '>', '[', ']', '#'];
const LANG_ANIM_DURATION_MS = 1000;
const LANG_FADE_OUT_MS = 450;
const LANG_FADE_IN_MS = 550;
const LONG_TEXT_FADE_SELECTORS = [
    '#patch-text',
    '.evo-intro-p1',
    '.evo-intro-p2',
    '.evo-archive-desc',
    '.evo-article-cta p',
    '.pnt-intro-p1',
    '.pnt-intro-p2',
    '.pnt-module-desc',
    '.pnt-cta-terminal p',
    '.guide-scroll-container p',
    '.guide-scroll-container .confirm-item span',
    '.guide-scroll-container .aqua-verif-title',
    '.guide-scroll-container .qol-pc-header',
    '.guide-scroll-container .qol-and-header'
].join(', ');

let langBtnFxTimer = null;
let langScrambleRaf = null;
let langScrambleEpoch = 0;
let langHeightLocks = [];
let activeLangScrambleEntries = [];
let activeLangFadeEntries = [];
const interruptedFadeOpacity = new WeakMap();

function clearLangHeightLocks() {
    if (langHeightLocks.length === 0) return;
    langHeightLocks.forEach(({ el, prevMinHeight }) => {
        if (el && el.isConnected) {
            el.style.minHeight = prevMinHeight;
        }
    });
    langHeightLocks = [];
}

function cancelActiveLanguageAnimations(commitAll = false) {
    if (langScrambleRaf) {
        cancelAnimationFrame(langScrambleRaf);
        langScrambleRaf = null;
    }
    langScrambleEpoch++;

    if (activeLangScrambleEntries.length > 0) {
        activeLangScrambleEntries.forEach(entry => {
            if (!entry.node || !entry.node.isConnected) return;
            const resolved = commitAll
                ? entry.target
                : (typeof entry.lastCleanText === 'string' ? entry.lastCleanText : entry.oldText);
            if (entry.node.nodeValue !== resolved) {
                entry.node.nodeValue = resolved;
            }
        });
        activeLangScrambleEntries = [];
    }

    if (activeLangFadeEntries.length > 0) {
        activeLangFadeEntries.forEach(entry => {
            if (!entry.el || !entry.el.isConnected) return;
            if (commitAll) {
                if (!entry.swapped) {
                    entry.el.innerHTML = entry.newHtml;
                }
                entry.el.style.opacity = '';
                entry.el.style.filter = '';
                entry.el.style.willChange = '';
                interruptedFadeOpacity.delete(entry.el);
            } else {
                interruptedFadeOpacity.set(
                    entry.el,
                    typeof entry.lastOpacity === 'number' ? entry.lastOpacity : 1
                );
            }
        });
        activeLangFadeEntries = [];
    }

    clearLangHeightLocks();
    document.documentElement.removeAttribute('data-scramble-cyrillic');
}

function isElementVisibleForScramble(el) {
    if (!el || !el.isConnected) return false;
    if (el.closest('.spot-border-fx') || el.closest('.header-title-gfx') || el.closest('.ny-card-garland')) return false;
    const drawer = el.closest('.platform-drawer');
    if (drawer && !drawer.classList.contains('open')) return false;
    const qolDrawer = el.closest('.qol-dl-drawer');
    if (qolDrawer) {
        const packItem = qolDrawer.closest('.qol-pack-item');
        if (packItem && !packItem.classList.contains('open')) return false;
    }
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    if (style.opacity === '0' && !interruptedFadeOpacity.has(el)) return false;
    if (el.offsetParent === null && style.position !== 'fixed') return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
}

function collectElementTextNodes(rootEl) {
    const nodes = [];
    if (!rootEl) return nodes;
    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
    let textNode = walker.nextNode();
    while (textNode) {
        const val = textNode.nodeValue;
        if (val && val.trim().length > 0) {
            const parentEl = textNode.parentElement;
            if (!parentEl || (!parentEl.closest('.spot-border-fx') && !parentEl.closest('.header-title-gfx') && !parentEl.closest('.ny-card-garland'))) {
                nodes.push(textNode);
            }
        }
        textNode = walker.nextNode();
    }
    return nodes;
}

function capturePreLanguageSnapshots(roots) {
    const snapshots = new Map();
    (roots || []).forEach(root => {
        if (!root || !root.isConnected) return;
        const elements = root.querySelectorAll('*');
        for (let i = 0; i < elements.length; i++) {
            const el = elements[i];
            if (el.children.length > 16 || el.closest('.spot-border-fx') || el.closest('.header-title-gfx') || el.closest('.ny-card-garland')) continue;
            snapshots.set(el, {
                html: el.innerHTML,
                textSegments: collectElementTextNodes(el).map(n => n.nodeValue)
            });
        }
    });
    return snapshots;
}

function shouldUseLongTextFade(el, oldText, newText) {
    if (!el) return false;
    if (typeof el.closest === 'function' && el.closest('[data-lang-scramble="force"]')) {
        return false;
    }
    if (typeof el.matches === 'function' && el.matches(LONG_TEXT_FADE_SELECTORS)) {
        return true;
    }
    const maxLen = Math.max((oldText || '').trim().length, (newText || '').trim().length);
    return maxLen > 90;
}

function runLanguageTransition(candidateElements, preSnapshots, durationMs = LANG_ANIM_DURATION_MS) {
    const currentEpoch = langScrambleEpoch;
    const uniqueEls = [];
    const seenEls = new Set();

    (candidateElements || []).forEach(el => {
        if (!el || seenEls.has(el)) return;
        seenEls.add(el);
        if (isElementVisibleForScramble(el)) {
            uniqueEls.push(el);
        } else if (interruptedFadeOpacity.has(el)) {
            el.style.opacity = '';
            el.style.filter = '';
            el.style.willChange = '';
            interruptedFadeOpacity.delete(el);
        }
    });

    if (uniqueEls.length === 0) return;

    const lockContainers = new Set();
    const scrambleEntries = [];
    const fadeEntries = [];

    uniqueEls.forEach(el => {
        const snap = preSnapshots ? preSnapshots.get(el) : null;
        const newFullText = el.textContent || '';
        const oldFullText = snap ? snap.textSegments.join('') : newFullText;

        if (shouldUseLongTextFade(el, oldFullText, newFullText)) {
            const newHtml = el.innerHTML;
            const oldHtml = snap ? snap.html : newHtml;
            const wasInterrupted = interruptedFadeOpacity.has(el);
            const startOpacity = wasInterrupted ? interruptedFadeOpacity.get(el) : 1;
            interruptedFadeOpacity.delete(el);

            if (oldHtml !== newHtml) {
                el.innerHTML = oldHtml;
                el.style.willChange = 'opacity, filter';
                fadeEntries.push({
                    el,
                    oldHtml,
                    newHtml,
                    swapped: false,
                    startOpacity,
                    lastOpacity: startOpacity
                });
            } else if (wasInterrupted) {
                el.style.opacity = '';
                el.style.filter = '';
                el.style.willChange = '';
            }
            return;
        }

        const lockBlock = el.closest(
            'p, h1, h2, h3, .btn, .qol-plat-btn, .qol-dl-btn, .btn-fullscreen-video, #unlock-android, .p-nav, ' +
            '.card, .sub-card, .guide-card, .evo-archive-card, .pnt-module-card, ' +
            '.pnt-overview-box, .evo-article-cta, .pnt-cta-terminal, .patch-content, .confirm-item, ' +
            '.cp-card, .cp-state-box, .cp-info-bar'
        );
        if (
            lockBlock &&
            lockBlock.offsetHeight > 0 &&
            !lockBlock.matches('.zoom-wrapper .card, .zoom-wrapper .card .type-output, .zoom-wrapper .card .misc-qol-badge')
        ) {
            lockContainers.add(lockBlock);
        }
        if (
            el.offsetHeight > 0 &&
            window.getComputedStyle(el).display !== 'inline' &&
            !el.matches('.zoom-wrapper .card, .zoom-wrapper .card .type-output, .zoom-wrapper .card .misc-qol-badge')
        ) {
            lockContainers.add(el);
        }

        const newNodes = collectElementTextNodes(el);
        const oldSegments = snap ? snap.textSegments : [];
        const fallbackOld = oldSegments.join(' ');

        newNodes.forEach((textNode, idx) => {
            const target = textNode.nodeValue;
            const oldText = idx < oldSegments.length
                ? oldSegments[idx]
                : (idx === 0 ? fallbackOld : '');

            if (oldText === target) return;

            textNode.nodeValue = oldText;
            scrambleEntries.push({
                node: textNode,
                oldText,
                target,
                lastCleanText: oldText,
                lastRendered: oldText
            });
        });
    });

    if (scrambleEntries.length === 0 && fadeEntries.length === 0) return;

    lockContainers.forEach(block => {
        const h = block.offsetHeight;
        if (h > 0) {
            langHeightLocks.push({ el: block, prevMinHeight: block.style.minHeight });
            block.style.minHeight = `${h}px`;
        }
    });

    activeLangScrambleEntries = scrambleEntries;
    activeLangFadeEntries = fadeEntries;

    const startTime = performance.now();
    const glyphLen = SCRAMBLE_GLYPHS.length;

    const renderFrame = (now) => {
        if (currentEpoch !== langScrambleEpoch) return;

        const elapsed = Math.max(0, now - startTime);
        const progress = Math.min(1, elapsed / durationMs);

        if (progress >= 1) {
            for (let t = 0; t < scrambleEntries.length; t++) {
                const entry = scrambleEntries[t];
                if (entry.node && entry.node.isConnected && entry.node.nodeValue !== entry.target) {
                    entry.node.nodeValue = entry.target;
                }
            }
            for (let f = 0; f < fadeEntries.length; f++) {
                const fEntry = fadeEntries[f];
                if (!fEntry.el || !fEntry.el.isConnected) continue;
                if (!fEntry.swapped) {
                    fEntry.el.innerHTML = fEntry.newHtml;
                    fEntry.swapped = true;
                }
                fEntry.el.style.opacity = '';
                fEntry.el.style.filter = '';
                fEntry.el.style.willChange = '';
            }
            activeLangScrambleEntries = [];
            activeLangFadeEntries = [];
            clearLangHeightLocks();
            document.documentElement.removeAttribute('data-scramble-cyrillic');
            langScrambleRaf = null;
            return;
        }

        // 1. Синхронный переход длинных текстов: 450 мс затухание -> подмена -> 550 мс проявление
        for (let f = 0; f < fadeEntries.length; f++) {
            const fEntry = fadeEntries[f];
            const el = fEntry.el;
            if (!el || !el.isConnected) continue;

            if (elapsed < LANG_FADE_OUT_MS) {
                const phase = elapsed / LANG_FADE_OUT_MS;
                const eased = 0.5 - 0.5 * Math.cos(Math.PI * phase);
                const opacity = fEntry.startOpacity * (1 - eased);
                const blurPx = 3.5 * eased;
                el.style.opacity = opacity.toFixed(3);
                el.style.filter = blurPx > 0.05 ? `blur(${blurPx.toFixed(1)}px)` : '';
                fEntry.lastOpacity = opacity;
            } else {
                if (!fEntry.swapped) {
                    el.innerHTML = fEntry.newHtml;
                    fEntry.swapped = true;
                }
                const inElapsed = elapsed - LANG_FADE_OUT_MS;
                const phase = Math.min(1, inElapsed / LANG_FADE_IN_MS);
                const eased = 0.5 - 0.5 * Math.cos(Math.PI * phase);
                const opacity = eased;
                const blurPx = 3.5 * (1 - eased);
                el.style.opacity = opacity.toFixed(3);
                el.style.filter = blurPx > 0.05 ? `blur(${blurPx.toFixed(1)}px)` : '';
                fEntry.lastOpacity = opacity;
            }
        }

        // 2. Волна дешифровки слева направо для UI-элементов (ровно 1000 мс)
        if (scrambleEntries.length > 0) {
            const glyphTick = Math.floor(elapsed / 42);
            for (let t = 0; t < scrambleEntries.length; t++) {
                const entry = scrambleEntries[t];
                if (!entry.node || !entry.node.isConnected) continue;

                const { oldText, target } = entry;
                const oldLen = oldText.length;
                const newLen = target.length;
                const displayLen = Math.round(oldLen + (newLen - oldLen) * progress);
                const bandWidth = Math.max(2, Math.min(5, Math.ceil(Math.max(oldLen, newLen) * 0.25)));
                const totalTravel = displayLen + bandWidth;
                const head = progress * totalTravel;
                const lockedCount = Math.max(0, Math.min(displayLen, Math.floor(head - bandWidth)));
                const frontierEnd = Math.max(lockedCount, Math.min(displayLen, Math.ceil(head)));

                let out = '';
                let clean = '';

                for (let i = 0; i < displayLen; i++) {
                    if (i < lockedCount) {
                        const ch = i < newLen ? target[i] : '';
                        out += ch;
                        clean += ch;
                    } else if (i < frontierEnd) {
                        const refCh = i < newLen ? target[i] : (i < oldLen ? oldText[i] : '');
                        const cleanCh = i < newLen ? target[i] : (i < oldLen ? oldText[i] : '');
                        if (refCh === ' ' || refCh === '\n' || refCh === '\r' || refCh === '\t') {
                            out += refCh;
                            clean += refCh;
                        } else {
                            const hash = (t * 31 + i * 17 + glyphTick * 13) >>> 0;
                            out += SCRAMBLE_GLYPHS[hash % glyphLen];
                            clean += cleanCh;
                        }
                    } else {
                        const ch = i < oldLen ? oldText[i] : (i < newLen ? target[i] : '');
                        out += ch;
                        clean += ch;
                    }
                }

                entry.lastCleanText = clean;
                if (out !== entry.lastRendered) {
                    entry.lastRendered = out;
                    entry.node.nodeValue = out;
                }
            }
        }

        langScrambleRaf = requestAnimationFrame(renderFrame);
    };

    langScrambleRaf = requestAnimationFrame(renderFrame);
}

function triggerLanguageFeedback(selectedBtn, scrambleTargets, preSnapshots) {
    if (langBtnFxTimer) {
        clearTimeout(langBtnFxTimer);
        langBtnFxTimer = null;
    }

    const langButtons = document.querySelectorAll('.lang-btn:not(#ny-toggle):not(#sound-toggle)');
    langButtons.forEach(btn => btn.classList.remove('lang-press', 'lang-pulse'));

    if (selectedBtn) {
        void selectedBtn.offsetWidth;
        selectedBtn.classList.add('lang-press', 'lang-pulse');
        langBtnFxTimer = setTimeout(() => {
            langButtons.forEach(btn => btn.classList.remove('lang-press', 'lang-pulse'));
            langBtnFxTimer = null;
        }, 360);
    }

    runLanguageTransition(scrambleTargets, preSnapshots, LANG_ANIM_DURATION_MS);
}

function setLanguage(lang, triggerFx = true) {
    cancelActiveLanguageAnimations(!triggerFx);

    const activeSection = document.querySelector('.evo-section:not(.nav-transition-outgoing)');
    const patchWidget = document.getElementById('patch-widget');
    const footerAccessBar = document.getElementById('footer-access-bar');
    const cpModalEl = document.getElementById('cp-detail-modal');
    const cpSubmitModalEl = document.getElementById('community-submit-modal');
    const preSnapshots = triggerFx
        ? capturePreLanguageSnapshots([mainWrapper, activeSection, patchWidget, footerAccessBar, cpModalEl, cpSubmitModalEl])
        : null;

    const prevLang = currentLang;
    currentLang = lang;
    if (triggerFx && prevLang === 'ru' && lang !== 'ru') {
        // Keep Tektur active while old Cyrillic text scrambles to EN/ES so Orbitron & Tektur never mix in one line
        document.documentElement.setAttribute('data-scramble-cyrillic', '1');
    } else {
        document.documentElement.removeAttribute('data-scramble-cyrillic');
    }
    document.documentElement.lang = (lang === 'ru' || lang === 'es') ? lang : 'en';

    document.querySelectorAll('.lang-btn:not(#ny-toggle):not(#sound-toggle)').forEach(btn => btn.classList.remove('active'));
    const selectedBtn = document.getElementById(`lang-${lang}`);
    if (selectedBtn) selectedBtn.classList.add('active');

    const scrambleTargets = [];

    const mainTargets = updateStaticStrings(triggerFx);
    if (Array.isArray(mainTargets)) {
        mainTargets.forEach(t => scrambleTargets.push(t));
    }

    if (activeSection && typeof activeSection._updateLanguage === 'function') {
        const secTargets = activeSection._updateLanguage();
        if (Array.isArray(secTargets)) {
            secTargets.forEach(t => scrambleTargets.push(t));
        }
    }

    localStorage.setItem('selectedLang', lang);
    const patchTargets = updatePatchUI();
    if (Array.isArray(patchTargets)) {
        patchTargets.forEach(t => scrambleTargets.push(t));
    }

    if (typeof updateCommunityModalLanguage === 'function') {
        const cpModalTargets = updateCommunityModalLanguage();
        if (Array.isArray(cpModalTargets)) {
            cpModalTargets.forEach(t => scrambleTargets.push(t));
        }
    }

    if (typeof updateCommunitySubmitModalLanguage === 'function') {
        const cpSubmitTargets = updateCommunitySubmitModalLanguage();
        if (Array.isArray(cpSubmitTargets)) {
            cpSubmitTargets.forEach(t => scrambleTargets.push(t));
        }
    }

    if (footerAccessBar && footerAccessBar.classList.contains('is-core-leak')) {
        const hintEl = document.getElementById('footer-core-hint');
        if (hintEl) {
            hintEl.textContent = getCoreLeakHintText(lang);
            scrambleTargets.push(hintEl);
        }
    }

    if (triggerFx) {
        triggerLanguageFeedback(selectedBtn, scrambleTargets, preSnapshots);
        triggerLangContentFade(activeSection, cpModalEl, cpSubmitModalEl);
    }
}

let langFadeTimer = null;
function triggerLangContentFade(activeSection, cpModalEl, cpSubmitModalEl) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const targets = [];
    if (mainWrapper) targets.push(mainWrapper);
    if (activeSection) targets.push(activeSection);
    if (cpModalEl && cpModalEl.classList.contains('is-open')) {
        const body = cpModalEl.querySelector('.cp-modal-body');
        if (body) targets.push(body);
    }
    if (cpSubmitModalEl && cpSubmitModalEl.classList.contains('is-open')) {
        const title = document.getElementById('cp-submit-modal-title');
        if (title) targets.push(title);
        const tabs = cpSubmitModalEl.querySelector('.cp-submit-tabs');
        if (tabs) targets.push(tabs);
        // Animate form sections individually, excluding .cp-turnstile-wrap so Turnstile stays untouched
        cpSubmitModalEl.querySelectorAll('.cp-form-section, .cp-form-intro, .cp-form-confirm, #cp-submit-pane-rules').forEach((node) => {
            targets.push(node);
        });
    }
    if (targets.length === 0) return;

    if (langFadeTimer) {
        clearTimeout(langFadeTimer);
        langFadeTimer = null;
    }

    targets.forEach((node) => node.classList.remove('is-lang-fade'));
    if (targets[0]) void targets[0].offsetWidth;
    targets.forEach((node) => node.classList.add('is-lang-fade'));

    langFadeTimer = setTimeout(() => {
        targets.forEach((node) => node.classList.remove('is-lang-fade'));
        langFadeTimer = null;
    }, 240);
}


/* ============================================================================
   [06] КОНСОЛЬ EVO_OS (~ ИЛИ КЛИК ПО НИКУ), ЛОГОТИП-ВОЗВРАТ И ПАСХАЛКИ
   ============================================================================ */
const CORE_LEAK_HINTS = {
    ru: '[CORE_LEAK]: ДАННЫЕ ВХОДА В АРХИВЕ // ВЫЗОВИ ТЕРМИНАЛ (M45T0D0NM4N)...',
    en: '[CORE_LEAK]: CREDENTIALS HIDDEN IN ARCHIVE // ACCESS TERMINAL (M45T0D0NM4N)...',
    es: '[CORE_LEAK]: ACCESO OCULTO EN EL ARCHIVO // ABRE TERMINAL (M45T0D0NM4N)...'
};

let coreLeakFadeTimer = null;
let coreLeakEndTimer = null;
let coreLeakCooldownTimer = null;
let isCoreLeakLocked = false;

function getCoreLeakHintText(lang = currentLang) {
    return CORE_LEAK_HINTS[lang] || CORE_LEAK_HINTS.en;
}

function triggerCoreLeakHint(durationMs = 5000, cooldownMs = 3000) {
    const footerBar = document.getElementById('footer-access-bar');
    const hintEl = document.getElementById('footer-core-hint');
    if (!footerBar || !hintEl) return;

    clearTimeout(coreLeakFadeTimer);
    clearTimeout(coreLeakEndTimer);
    clearTimeout(coreLeakCooldownTimer);

    isCoreLeakLocked = true;
    hintEl.textContent = getCoreLeakHintText(currentLang);
    footerBar.classList.remove('is-fading-out');
    footerBar.classList.remove('is-core-leak');
    void footerBar.offsetWidth;
    footerBar.classList.add('is-core-leak');

    const fadeDelay = Math.max(0, durationMs - 350);
    coreLeakFadeTimer = setTimeout(() => {
        footerBar.classList.add('is-fading-out');
    }, fadeDelay);

    coreLeakEndTimer = setTimeout(() => {
        footerBar.classList.remove('is-core-leak', 'is-fading-out');
        hintEl.textContent = '';
        if (typeof syncFooterAccessStatus === 'function') {
            syncFooterAccessStatus();
        }
        coreLeakCooldownTimer = setTimeout(() => {
            isCoreLeakLocked = false;
            coreLeakCooldownTimer = null;
        }, cooldownMs);
    }, durationMs);
}
function showConsoleError(message, isImage = false, isNightEaster = false) {
    if (!consoleEl) return;
    const oldErr = document.getElementById('console-err-msg');
    if (oldErr) oldErr.remove();

    const errBox = document.createElement('div');
    errBox.id = 'console-err-msg';

    if (isImage) {
        errBox.classList.add('console-easter-icon');
        if (isNightEaster) errBox.classList.add('is-night');
        errBox.innerHTML = `<img src="${message}" alt="M45T0D0NM4N">`;
    } else {
        errBox.innerText = message || "COMMAND_ERR";
    }

    consoleEl.appendChild(errBox);

    setTimeout(() => {
        errBox.style.opacity = '0';
        errBox.style.transform = 'translateY(10px)';
        setTimeout(() => errBox.remove(), 500);
    }, 2000);
}

function triggerSystemKill() {
    showConsoleError("SYSTEM_CRITICAL_FAILURE: TERMINATING...");
    setTimeout(() => {
        document.body.classList.add('crt-power-off');
        setTimeout(() => {
            window.close();
            document.body.innerHTML = `
                <div style="background: #000; height: 100vh; display: flex; align-items: center; justify-content: center;">
                    <div style="width: 4px; height: 4px; background: #fff; border-radius: 50%; box-shadow: 0 0 10px #fff;"></div>
                </div>
            `;
        }, 600);
    }, 1000);
}

function runRoninEasterEgg() {
    const termWindow = document.createElement('div');
    termWindow.id = 'samurai-terminal';
    termWindow.innerHTML = `
        <div class="term-header">
            <span><i class="fas fa-shredder"></i> DECRYPTING_SAMURAI_DATA...</span>
            <div class="term-dots"><span></span><span></span><span></span></div>
        </div>
        <div class="term-body" style="position: relative; width: 500px; height: 500px; background: #000; overflow: hidden;">
            <video id="arg-video" autoplay muted style="width: 100%; height: 100%; object-fit: cover; position: relative; z-index: 1;">
                <source src="assets/video/Samurai_Intro_1.mp4" type="video/mp4">
            </video>
            <div class="video-pattern-overlay"></div>
            <div class="crt-overlay" style="position: absolute; inset: 0; z-index: 5; pointer-events: none;"></div>
        </div>`;
    document.body.appendChild(termWindow);

    const video = document.getElementById('arg-video');
    const finishEverything = () => {
        termWindow.classList.add('crt-breakdown');
        setTimeout(() => {
            termWindow.style.transform = 'translate(-50%, -50%) scaleY(0) scaleX(1.5)';
            termWindow.style.opacity = '0';
            setTimeout(() => {
                termWindow.remove();
                if (consoleEl) consoleEl.classList.remove('active');

                const finalNotice = document.createElement('div');
                finalNotice.innerText = "SAMURAI PACK: Frozen :(";
                Object.assign(finalNotice.style, {
                    position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%) scale(0.8)',
                    fontFamily: "'Orbitron', sans-serif", fontSize: 'clamp(24px, 6vw, 42px)', fontWeight: '900',
                    letterSpacing: '6px', zIndex: '2000005', opacity: '0', textAlign: 'center', pointerEvents: 'none',
                    background: 'linear-gradient(to bottom, #bf953f 0%, #fcf6ba 30%, #b38728 60%, #fcf6ba 80%, #bf953f 100%)',
                    webkitBackgroundClip: 'text', webkitTextFillColor: 'transparent',
                    filter: 'drop-shadow(0 0 10px rgba(255, 0, 0, 0.8)) drop-shadow(0 0 25px rgba(255, 0, 0, 0.4))',
                    transition: 'all 1.5s cubic-bezier(0.2, 1, 0.3, 1)'
                });
                document.body.appendChild(finalNotice);
                requestAnimationFrame(() => {
                    finalNotice.style.opacity = '1';
                    finalNotice.style.transform = 'translate(-50%, -65%) scale(1.1)';
                });
                setTimeout(() => {
                    finalNotice.style.opacity = '0';
                    finalNotice.style.filter = 'drop-shadow(0 0 30px rgba(255, 0, 0, 0)) blur(10px)';
                    setTimeout(() => finalNotice.remove(), 2000);
                }, 4000);

                const nick = document.getElementById('nickname');
                if (nick) nick.innerText = "SAMURAI_DETECTED";
            }, 300);
        }, 1300);
    };

    if (video) {
        video.onplay = () => setTimeout(finishEverything, 7000);
    }
}

function initConsoleAndTriggers() {
    window.addEventListener('keydown', (e) => {
        if (e.code === 'Backquote' && consoleEl && inputEl) {
            if (e.target && e.target.id === 'cmd-user-input') return;
            e.preventDefault();
            consoleEl.classList.toggle('active');
            if (consoleEl.classList.contains('active')) inputEl.focus();
        }
    });

    if (inputEl) {
        inputEl.addEventListener('keypress', (e) => {
            if (e.key !== 'Enter') return;
            const cmd = inputEl.value.toLowerCase().trim();
            inputEl.value = '';
            if (!cmd) return;

            if (cmd === 'ronin') {
                runRoninEasterEgg();
            } else if (cmd === 'red') {
                document.documentElement.style.setProperty('--current-accent', '#c81e1e');
                document.body.classList.add('red-mode');
                if (modeTextEl) modeTextEl.innerText = "NIGHT_PROTOCOL";
                switchAmbient(true);
            } else if (cmd === 'aqua') {
                document.documentElement.style.removeProperty('--current-accent');
                document.documentElement.style.setProperty('--vignette-color', 'rgba(0, 20, 25, 0.9)');
                document.body.classList.remove('red-mode');
                if (modeTextEl) modeTextEl.innerText = "AQUA_CORE";
                switchAmbient(false);
            } else if (cmd === 'clear') {
                if (consoleEl) consoleEl.classList.remove('active');
            } else if (cmd === 'cmd') {
                launchCmdMinigame();
                const isNightCmd = Boolean(window.cmdSessionState && window.cmdSessionState.isNightVariant);
                showConsoleError(isNightCmd ? 'assets/img/ui/Mastodontman_Black_ICON.png' : 'assets/img/ui/Mastodontman_ICON.png', true, isNightCmd);
                setTimeout(() => { if (consoleEl) consoleEl.classList.remove('active'); }, 1400);
            } else if (cmd === 'ny' || cmd === 'newyear') {
                setNewYearMode(true, true);
                showConsoleError("NEW_YEAR_PROTOCOL: ENABLED");
            } else if (cmd === 'ny_off') {
                setNewYearMode(false, true);
                showConsoleError("NEW_YEAR_PROTOCOL: DISABLED");
            } else if (cmd === 'hack') {
                let count = 0;
                const hackInterval = setInterval(() => {
                    showConsoleError("BYPASSING_FIREWALL..." + (count * 20) + "%");
                    count++;
                    if (count > 5) {
                        clearInterval(hackInterval);
                        showConsoleError("ACCESS_DENIED: NICE TRY");
                    }
                }, 400);
            } else if (cmd === 'cake') {
                showConsoleError("THE CAKE IS A CAKE");
            } else if (cmd === 'help') {
                showConsoleError("NO HELP...");
            } else if (cmd === 'matrix') {
                showConsoleError("WAKE UP, NEO...");
                document.body.classList.add('matrix-glitch');
                setTimeout(() => document.body.classList.remove('matrix-glitch'), 2000);
            } else if (cmd === 'shutdown') {
                showConsoleError("SYSTEM_TERMINATED");
                document.body.style.opacity = '0';
                document.body.style.transition = 'opacity 1s ease';
                setTimeout(() => {
                    document.body.style.opacity = '1';
                    showConsoleError("REBOOT_SUCCESSFUL");
                }, 2500);
            } else if (cmd === 'admin') {
                showConsoleError("YOU_HAVE_NO_POWER_HERE");
            } else if (cmd === 'kill') {
                triggerSystemKill();
            } else if (cmd === 'dev') {
                showConsoleError("CREATOR_LOGGED_IN");
                const devLogo = document.querySelector('.zoom-wrapper .header');
                if (devLogo) {
                    devLogo.classList.add('dev-glow-aqua');
                    setTimeout(() => devLogo.classList.remove('dev-glow-aqua'), 5000);
                }
            } else if (cmd === 'ghost') {
                showConsoleError("PARANORMAL_ACTIVITY_DETECTED");
                document.body.classList.add('ghost-mode');
                setTimeout(() => document.body.classList.remove('ghost-mode'), 2000);
            } else {
                showConsoleError("ERROR: UNKNOWN_COMMAND");
            }
        });
    }

    const nicknameTrigger = document.getElementById('nickname');
    if (nicknameTrigger) {
        nicknameTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            if (nicknameTrigger.innerText === "SAMURAI_DETECTED") {
                nicknameTrigger.innerText = "M45T0D0NM4N";
                nicknameTrigger.style.color = 'var(--current-accent)';
                setTimeout(() => { nicknameTrigger.style.color = ''; }, 300);
                playSFX('click');
                return;
            }
            if (consoleEl) {
                consoleEl.classList.toggle('active');
                if (consoleEl.classList.contains('active') && inputEl) inputEl.focus();
            }
            playSFX('click');
        });
    }

    // Пасхалка «Перегрузка ядра» по 5 кликам на главный круглый логотип + процедурный авто-глитч
    if (logoMainEl) {
        const logoErrEl = document.getElementById('logo-err');
        const logoSliceEl = document.getElementById('logo-slice');

        let coreClickCount = 0;
        let coreIdleTimer = null;
        let coreFlashTimer = null;
        let coreOverloadTimer = null;
        let isCoreOverloadActive = false;

        const isCoreBusy = () => isCoreOverloadActive || coreClickCount > 0;

        // --- Процедурный генератор фонового глитча ---
        const bgGlitchStepTimers = new Set();
        let bgGlitchLoopTimer = null;
        let lastGlitchPattern = -1;

        const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
        const randRange = (min, max) => min + Math.random() * (max - min);
        const randSign = () => (Math.random() < 0.5 ? -1 : 1);

        const addBgTimer = (fn, delay) => {
            const id = setTimeout(() => {
                bgGlitchStepTimers.delete(id);
                fn();
            }, delay);
            bgGlitchStepTimers.add(id);
            return id;
        };

        const buildGlitchArtifactFilter = (includeAccentGlow = false) => {
            const parts = [];
            if (includeAccentGlow) {
                parts.push('drop-shadow(0 0 15px var(--current-accent))');
            }
            const useChroma = Math.random() < 0.68;
            const useBright = Math.random() < 0.62;
            const useHue = Math.random() < 0.45;

            if (useChroma || (!useBright && !useHue)) {
                const shift = randInt(2, 4);
                parts.push(`drop-shadow(-${shift}px 0 rgba(255, 0, 60, 0.72)) drop-shadow(${shift}px 0 rgba(0, 255, 255, 0.72))`);
            }
            if (useBright) {
                parts.push(`brightness(${randRange(1.4, 1.8).toFixed(2)})`);
            }
            if (useHue) {
                parts.push(`hue-rotate(${randSign() * randInt(14, 42)}deg)`);
            }
            return parts.join(' ');
        };

        const clearBgGlitchVisuals = () => {
            if (logoErrEl) {
                logoErrEl.style.opacity = '0';
                logoErrEl.style.transform = '';
                logoErrEl.style.filter = '';
                logoErrEl.style.clipPath = '';
            }
            if (logoSliceEl) {
                logoSliceEl.style.opacity = '0';
                logoSliceEl.style.transform = '';
                logoSliceEl.style.filter = '';
                logoSliceEl.style.clipPath = '';
            }
            logoMainEl.classList.remove('bg-glitch-active');
            logoMainEl.style.opacity = '';
            if (!isCoreBusy()) {
                logoMainEl.style.transform = '';
                logoMainEl.style.filter = '';
            }
        };

        const abortBackgroundLogoGlitch = () => {
            bgGlitchStepTimers.forEach(id => clearTimeout(id));
            bgGlitchStepTimers.clear();
            clearBgGlitchVisuals();
        };

        const getRandomTearClip = () => {
            const preset = randInt(0, 3);
            let y1;
            let bandH;
            if (preset === 0) {
                // Верхняя треть
                y1 = randInt(0, 10);
                bandH = randInt(18, 32);
            } else if (preset === 1) {
                // Середина
                y1 = randInt(28, 50);
                bandH = randInt(14, 28);
            } else if (preset === 2) {
                // Нижняя часть
                y1 = randInt(58, 76);
                bandH = randInt(14, 26);
            } else {
                // Узкая полоса
                y1 = randInt(10, 82);
                bandH = randInt(6, 14);
            }
            const y2 = Math.max(0, 100 - y1 - bandH);
            return `inset(${y1}% 0 ${y2}% 0)`;
        };

        const canRunBackgroundGlitch = () => {
            if (!logoMainEl.isConnected) return false;
            if (document.hidden) return false;
            if (isCoreBusy()) return false;
            if (document.body.classList.contains('ny-mode')) return false;
            if (typeof currentMenuId !== 'undefined' && currentMenuId !== 'start') return false;
            return true;
        };

        const runMicroTwitchPattern = (onComplete) => {
            const dur = randInt(40, 70);
            const dx = randSign() * randInt(3, 6);
            const dy = randInt(-1, 1);

            logoMainEl.classList.add('bg-glitch-active');
            logoMainEl.style.opacity = '0';
            if (logoSliceEl) logoSliceEl.style.opacity = '0';
            if (logoErrEl) {
                logoErrEl.style.opacity = '1';
                logoErrEl.style.transform = `translate(${dx}px, ${dy}px)`;
                logoErrEl.style.filter = buildGlitchArtifactFilter(true);
            }

            addBgTimer(() => {
                clearBgGlitchVisuals();
                onComplete();
            }, dur);
        };

        const runDoubleStutterPattern = (onComplete) => {
            const t1 = randInt(50, 80);
            const tGap = randInt(40, 60);
            const t2 = randInt(90, 140);
            const dx1 = randSign() * randInt(4, 7);
            const dy1 = randInt(-2, 2);
            const dx2 = (dx1 > 0 ? -1 : 1) * randInt(4, 9);
            const dy2 = randInt(-2, 2);

            // Вспышка 1: ERR
            logoMainEl.classList.add('bg-glitch-active');
            logoMainEl.style.opacity = '0';
            if (logoSliceEl) logoSliceEl.style.opacity = '0';
            if (logoErrEl) {
                logoErrEl.style.opacity = '1';
                logoErrEl.style.transform = `translate(${dx1}px, ${dy1}px)`;
                logoErrEl.style.filter = buildGlitchArtifactFilter(true);
            }

            // Возврат в норму
            addBgTimer(() => {
                if (!canRunBackgroundGlitch()) {
                    clearBgGlitchVisuals();
                    onComplete();
                    return;
                }
                if (logoErrEl) {
                    logoErrEl.style.opacity = '0';
                    logoErrEl.style.transform = '';
                    logoErrEl.style.filter = '';
                }
                logoMainEl.style.opacity = '1';

                // Вспышка 2: ERR с другим смещением
                addBgTimer(() => {
                    if (!canRunBackgroundGlitch()) {
                        clearBgGlitchVisuals();
                        onComplete();
                        return;
                    }
                    logoMainEl.style.opacity = '0';
                    if (logoErrEl) {
                        logoErrEl.style.opacity = '1';
                        logoErrEl.style.transform = `translate(${dx2}px, ${dy2}px)`;
                        logoErrEl.style.filter = buildGlitchArtifactFilter(true);
                    }

                    addBgTimer(() => {
                        clearBgGlitchVisuals();
                        onComplete();
                    }, t2);
                }, tGap);
            }, t1);
        };

        const runScanlineTearPattern = (onComplete) => {
            const dur = randInt(120, 220);
            const dx = randSign() * randInt(5, 10);
            const skew = (randSign() * randRange(2, 6)).toFixed(1);

            logoMainEl.classList.add('bg-glitch-active');
            if (logoErrEl) logoErrEl.style.opacity = '0';
            if (logoSliceEl) {
                logoSliceEl.style.opacity = randRange(0.86, 1).toFixed(2);
                logoSliceEl.style.clipPath = getRandomTearClip();
                logoSliceEl.style.transform = `translateX(${dx}px) skewX(${skew}deg)`;
                logoSliceEl.style.filter = buildGlitchArtifactFilter(false);
            }

            addBgTimer(() => {
                clearBgGlitchVisuals();
                onComplete();
            }, dur);
        };

        const runSignalDropPattern = (onComplete) => {
            const totalTicks = randInt(3, 5);
            let tickIndex = 0;

            const runTick = () => {
                if (!canRunBackgroundGlitch()) {
                    clearBgGlitchVisuals();
                    onComplete();
                    return;
                }

                if (tickIndex >= totalTicks) {
                    clearBgGlitchVisuals();
                    onComplete();
                    return;
                }

                tickIndex += 1;
                const tickDur = randInt(30, 60);
                const useSlice = Math.random() < 0.78;

                logoMainEl.classList.add('bg-glitch-active');

                if (useSlice && logoSliceEl) {
                    if (logoErrEl) logoErrEl.style.opacity = '0';
                    logoMainEl.style.opacity = randRange(0.75, 1).toFixed(2);
                    const y1 = randInt(0, 82);
                    const bandH = randInt(10, 46);
                    const y2 = Math.max(0, 100 - y1 - bandH);
                    const dx = randSign() * randInt(4, 12);
                    const dy = randInt(-2, 2);
                    const skew = (randSign() * randRange(0, 6)).toFixed(1);

                    logoSliceEl.style.opacity = randRange(0.45, 1).toFixed(2);
                    logoSliceEl.style.clipPath = `inset(${y1}% 0 ${y2}% 0)`;
                    logoSliceEl.style.transform = `translate(${dx}px, ${dy}px) skewX(${skew}deg)`;
                    logoSliceEl.style.filter = buildGlitchArtifactFilter(false);
                } else {
                    if (logoSliceEl) logoSliceEl.style.opacity = '0';
                    logoMainEl.style.opacity = '0';
                    if (logoErrEl) {
                        const dx = randSign() * randInt(3, 8);
                        const dy = randInt(-2, 2);
                        logoErrEl.style.opacity = randRange(0.65, 1).toFixed(2);
                        logoErrEl.style.transform = `translate(${dx}px, ${dy}px)`;
                        logoErrEl.style.filter = buildGlitchArtifactFilter(true);
                    }
                }

                addBgTimer(runTick, tickDur);
            };

            runTick();
        };

        const pickGlitchPattern = () => {
            let idx = randInt(0, 3);
            if (idx === lastGlitchPattern && Math.random() < 0.75) {
                idx = (idx + randInt(1, 3)) % 4;
            }
            lastGlitchPattern = idx;
            return idx;
        };

        const executeGlitchPattern = (patternIdx, onDone) => {
            if (patternIdx === 0) runMicroTwitchPattern(onDone);
            else if (patternIdx === 1) runDoubleStutterPattern(onDone);
            else if (patternIdx === 2) runScanlineTearPattern(onDone);
            else runSignalDropPattern(onDone);
        };

        const scheduleNextBackgroundGlitch = (customDelayMs) => {
            clearTimeout(bgGlitchLoopTimer);
            const delay = typeof customDelayMs === 'number' ? customDelayMs : randInt(2500, 8500);
            bgGlitchLoopTimer = setTimeout(() => {
                if (!canRunBackgroundGlitch()) {
                    scheduleNextBackgroundGlitch(randInt(1000, 1800));
                    return;
                }

                const patternIdx = pickGlitchPattern();
                executeGlitchPattern(patternIdx, () => {
                    // ~25% шанс короткого повторного «афтершока» через 300–500 мс
                    if (Math.random() < 0.25 && canRunBackgroundGlitch()) {
                        const aftershockDelay = randInt(300, 500);
                        addBgTimer(() => {
                            if (!canRunBackgroundGlitch()) {
                                scheduleNextBackgroundGlitch();
                                return;
                            }
                            const aftershockPattern = Math.random() < 0.5 ? 0 : 2;
                            executeGlitchPattern(aftershockPattern, () => {
                                scheduleNextBackgroundGlitch();
                            });
                        }, aftershockDelay);
                    } else {
                        scheduleNextBackgroundGlitch();
                    }
                });
            }, delay);
        };

        // Первый запуск с естественной случайной задержкой
        scheduleNextBackgroundGlitch(randInt(1800, 4200));

        // --- Логика пасхалки «Перегрузка ядра» ---
        const getActiveLogoUrls = () => {
            const isRed = document.body.classList.contains('red-mode');
            const isNy = document.body.classList.contains('ny-mode');
            return {
                normal: isNy
                    ? "url('assets/img/newyear/EV_New Year LOGO SAS.png')"
                    : (isRed ? "url('assets/img/night/Project_Night_Icon_Logo.png')" : "url('assets/img/evolution/EV_Dark_2k.png')"),
                err: isRed
                    ? "url('assets/img/night/Project_Night_Icon_ERR.png')"
                    : "url('assets/img/evolution/EV_Dark_2k_ERR.png')"
            };
        };

        const instabilityFilters = [
            'drop-shadow(0 0 18px var(--current-accent)) brightness(1.12)',
            'drop-shadow(0 0 22px var(--current-accent)) drop-shadow(0 0 10px rgba(var(--spot-rgb), 0.5)) brightness(1.22)',
            'drop-shadow(0 0 26px var(--current-accent)) drop-shadow(0 0 20px rgba(var(--spot-rgb), 0.65)) brightness(1.32)',
            'drop-shadow(0 0 32px var(--current-accent)) drop-shadow(0 0 32px rgba(var(--spot-rgb), 0.8)) brightness(1.42)'
        ];

        const flashOffsets = [
            'translate(3px, -2px)',
            'translate(-4px, 2px)',
            'translate(4px, 2px)',
            'translate(-3px, -3px)'
        ];

        const resetCoreInstability = () => {
            coreClickCount = 0;
            clearTimeout(coreIdleTimer);
            clearTimeout(coreFlashTimer);
            logoMainEl.classList.remove('core-instability', 'core-flash');
            logoMainEl.style.filter = '';
            logoMainEl.style.transform = '';
            logoMainEl.style.backgroundImage = getActiveLogoUrls().normal;
        };

        logoMainEl.addEventListener('click', () => {
            if (isCoreOverloadActive || isCoreLeakLocked) return;

            abortBackgroundLogoGlitch();

            coreClickCount += 1;
            clearTimeout(coreIdleTimer);
            clearTimeout(coreFlashTimer);

            if (coreClickCount < 5) {
                const stepIdx = coreClickCount - 1;
                const { err } = getActiveLogoUrls();

                playSFX('hover');
                logoMainEl.classList.add('core-instability', 'core-flash');
                logoMainEl.style.backgroundImage = err;
                logoMainEl.style.filter = instabilityFilters[stepIdx];
                logoMainEl.style.transform = flashOffsets[stepIdx % flashOffsets.length];

                coreFlashTimer = setTimeout(() => {
                    if (isCoreOverloadActive) return;
                    logoMainEl.classList.remove('core-flash');
                    logoMainEl.style.backgroundImage = getActiveLogoUrls().normal;
                    logoMainEl.style.transform = '';
                }, 130);

                coreIdleTimer = setTimeout(() => {
                    if (!isCoreOverloadActive) {
                        resetCoreInstability();
                    }
                }, 2500);
            } else {
                // 5-й клик: «Перегрузка ядра»
                coreClickCount = 0;
                isCoreOverloadActive = true;
                clearTimeout(coreOverloadTimer);

                playSFX('click');
                logoMainEl.classList.remove('core-instability', 'core-flash');
                logoMainEl.style.filter = '';
                logoMainEl.style.transform = '';
                logoMainEl.style.backgroundImage = getActiveLogoUrls().err;
                logoMainEl.classList.add('core-overload');

                triggerCoreLeakHint(5000, 3000);

                coreOverloadTimer = setTimeout(() => {
                    logoMainEl.classList.remove('core-overload');
                    logoMainEl.style.backgroundImage = getActiveLogoUrls().normal;
                    logoMainEl.style.filter = '';
                    logoMainEl.style.transform = '';
                    isCoreOverloadActive = false;
                }, 700);
            }
        });
    }

    // Клик по главной карточке EVolution Pack
    const evoCard = document.querySelector('.card.aqua-style');
    if (evoCard) {
        evoCard.addEventListener('click', (e) => {
            if (e.target.closest('.btn')) return;
            showMenu('main');
        });
    }

    // Клик по логотипу возврата на главную в левом верхнем углу
    const cornerLogo = document.getElementById('home-corner-logo');
    if (cornerLogo) {
        cornerLogo.addEventListener('click', (e) => {
            e.preventDefault();
            returnToMainScreen();
        });
    }
}

function updateCornerHomeLogo(isSubMenu, instant = false) {
    const cornerLogo = document.getElementById('home-corner-logo');
    const mainLogoWrapper = document.querySelector('.zoom-wrapper .logo-wrapper');
    if (!cornerLogo) return;

    if (isSubMenu) {
        cornerLogo.classList.remove('is-hiding');
        if (mainLogoWrapper) mainLogoWrapper.style.opacity = '0';

        if (instant) {
            cornerLogo.classList.add('in-corner');
        } else {
            requestAnimationFrame(() => {
                requestAnimationFrame(() => cornerLogo.classList.add('in-corner'));
            });
        }
    } else {
        if (cornerLogo.classList.contains('in-corner')) {
            cornerLogo.classList.add('is-hiding');
            cornerLogo.classList.remove('in-corner');
            setTimeout(() => cornerLogo.classList.remove('is-hiding'), 300);
        }
        if (mainLogoWrapper) mainLogoWrapper.style.opacity = '1';
    }
}

function returnToMainScreen() {
    const activeSection = document.querySelector('.evo-section:not(.nav-transition-outgoing)');
    if (!activeSection && currentMenuId === 'start') return;

    playSFX('click');
    updateCornerHomeLogo(false);

    if (document.body.classList.contains('red-mode')) {
        document.documentElement.style.removeProperty('--current-accent');
        document.documentElement.style.setProperty('--vignette-color', 'rgba(0, 20, 25, 0.9)');
        document.body.classList.remove('red-mode');
        switchAmbient(false);

        if (modeTextEl) modeTextEl.innerText = "AQUA_CORE";
        if (logoMainEl && !isNewYearActive) {
            logoMainEl.style.backgroundImage = "url('assets/img/evolution/EV_Dark_2k.png')";
        }
    }

    currentMenuId = 'start';
    currentHistoryIdx += 1;
    history.pushState({ menuId: 'start', idx: currentHistoryIdx }, "", window.location.pathname);

    if (activeSection) {
        transitionScreens(activeSection, mainWrapper, 'back');
    } else if (mainContent && mainWrapper) {
        mainContent.style.display = 'flex';
        mainWrapper.style.display = 'flex';
    }
}

