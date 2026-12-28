/* ============================================================================
   EVOLUTION | TERMINAL — Навигация, патчноуты, мини-игра CMD и запуск (app.js)
   ============================================================================ */

const MENU_RENDERERS = {
    main: renderEvoMain,
    evo_about_article: renderEvoAbout,
    download: renderDownloadMenu,
    misc_main: renderMiscMain,
    sas4_plus: renderSas4Plus,
    sfx_download: renderSfxDownload,
    night_main: renderNightMain,
    night_about_article: renderNightAbout,
    aqua_guide: renderAquaGuide,
    qol_guide: renderQolGuide,
    community_packs: renderCommunityPacks
};

const NAV_ALL_CLASSES = [
    'nav-transition-outgoing',
    'nav-transition-incoming',
    'nav-animating-out',
    'nav-animating-in',
    'nav-state-enter-forward',
    'nav-state-exit-forward',
    'nav-state-enter-back',
    'nav-state-exit-back',
    'nav-state-active'
];

const NAV_OVERLAP_DELAY_MS = 120;
const NAV_OUT_CLEANUP_MS = 580;
const NAV_IN_CLEANUP_MS = 700;

let navOverlapTimer = null;
let navOutCleanupTimer = null;
let navInCleanupTimer = null;
let navOutRaf = null;
let navInRaf1 = null;
let navInRaf2 = null;

function getMenuDepth(menuId) {
    switch (menuId) {
        case 'start':
        case '':
            return 0;
        case 'main':
        case 'evo_main':
        case 'night_main':
        case 'misc_main':
            return 1;
        case 'download':
        case 'evo_about_article':
        case 'night_about_article':
        case 'sas4_plus':
        case 'sfx_download':
        case 'aqua_guide':
        case 'qol_guide':
        case 'community_packs':
            return 2;
        default:
            return 1;
    }
}

function clearNavStylesAndClasses(el) {
    if (!el) return;
    NAV_ALL_CLASSES.forEach(cls => el.classList.remove(cls));
    el.style.left = '';
    el.style.top = '';
    el.style.width = '';
    el.style.height = '';
    el.style.transformOrigin = '';
}

function cleanupAllNavTransitions() {
    if (navOverlapTimer) {
        clearTimeout(navOverlapTimer);
        navOverlapTimer = null;
    }
    if (navOutCleanupTimer) {
        clearTimeout(navOutCleanupTimer);
        navOutCleanupTimer = null;
    }
    if (navInCleanupTimer) {
        clearTimeout(navInCleanupTimer);
        navInCleanupTimer = null;
    }
    if (navOutRaf) {
        cancelAnimationFrame(navOutRaf);
        navOutRaf = null;
    }
    if (navInRaf1) {
        cancelAnimationFrame(navInRaf1);
        navInRaf1 = null;
    }
    if (navInRaf2) {
        cancelAnimationFrame(navInRaf2);
        navInRaf2 = null;
    }

    document.querySelectorAll('.evo-section.nav-transition-outgoing').forEach(el => el.remove());

    if (mainWrapper && mainWrapper.classList.contains('nav-transition-outgoing')) {
        mainWrapper.style.display = 'none';
        clearNavStylesAndClasses(mainWrapper);
    }

    document.querySelectorAll('.nav-transition-incoming, .nav-animating-in, .nav-animating-out').forEach(el => {
        clearNavStylesAndClasses(el);
        if (el.classList.contains('evo-section')) {
            el.classList.add('is-visible');
        }
    });
}

function animateOut(outgoingEl, incomingEl, direction = 'forward', callback = null) {
    if (!outgoingEl) {
        if (typeof callback === 'function') callback();
        return;
    }

    const prevRect = outgoingEl.getBoundingClientRect();
    const scrollYBefore = window.scrollY || 0;

    if (outgoingEl.classList.contains('evo-section')) {
        outgoingEl.classList.remove('is-visible');
    }

    if (prevRect.width > 0 && prevRect.height > 0) {
        outgoingEl.style.width = `${prevRect.width}px`;
        outgoingEl.style.height = `${prevRect.height}px`;
        if (prevRect.height > window.innerHeight * 0.95) {
            const originY = Math.max(0, Math.min(prevRect.height, (window.innerHeight * 0.5) - prevRect.top));
            outgoingEl.style.transformOrigin = `50% ${Math.round(originY)}px`;
        } else {
            outgoingEl.style.transformOrigin = '50% 50%';
        }
    }

    outgoingEl.classList.add('nav-transition-outgoing', 'nav-state-active');

    if (incomingEl) {
        if (mainContent) {
            mainContent.style.display = 'flex';
            mainContent.classList.add('visible');
            if (incomingEl.parentElement !== mainContent) {
                mainContent.appendChild(incomingEl);
            }
        }
        if (incomingEl.classList.contains('evo-section')) {
            incomingEl.classList.remove('is-visible');
        }
        incomingEl.classList.add(
            'nav-transition-incoming',
            direction === 'back' ? 'nav-state-enter-back' : 'nav-state-enter-forward'
        );
        incomingEl.style.display = 'flex';
    }

    if (mainContent && mainContent.scrollTop > 0) {
        mainContent.scrollTop = 0;
    }
    if (scrollYBefore > 0) {
        window.scrollTo(0, 0);
    }

    const newHostRect = mainContent ? mainContent.getBoundingClientRect() : { left: 0, top: 0 };
    if (prevRect.width > 0 && prevRect.height > 0) {
        outgoingEl.style.left = `${prevRect.left - newHostRect.left}px`;
        outgoingEl.style.top = `${prevRect.top - newHostRect.top}px`;
    }

    void outgoingEl.offsetWidth;
    if (incomingEl) void incomingEl.offsetHeight;

    navOutRaf = requestAnimationFrame(() => {
        navOutRaf = null;
        if (!document.body.contains(outgoingEl)) return;
        outgoingEl.classList.remove('nav-state-active');
        outgoingEl.classList.add(
            'nav-animating-out',
            direction === 'back' ? 'nav-state-exit-back' : 'nav-state-exit-forward'
        );
    });

    navOverlapTimer = setTimeout(() => {
        navOverlapTimer = null;
        if (typeof callback === 'function') callback();
    }, NAV_OVERLAP_DELAY_MS);

    navOutCleanupTimer = setTimeout(() => {
        navOutCleanupTimer = null;
        if (outgoingEl === mainWrapper) {
            mainWrapper.style.display = 'none';
            clearNavStylesAndClasses(mainWrapper);
        } else if (outgoingEl && document.body.contains(outgoingEl)) {
            outgoingEl.remove();
        }
    }, NAV_OUT_CLEANUP_MS);
}

function animateIn(incomingEl, direction = 'forward') {
    if (!incomingEl) return;

    if (mainContent) {
        mainContent.style.display = 'flex';
        mainContent.classList.add('visible');
        if (incomingEl.parentElement !== mainContent) {
            mainContent.appendChild(incomingEl);
        }
    }

    if (!incomingEl.classList.contains('nav-transition-incoming')) {
        if (incomingEl.classList.contains('evo-section')) {
            incomingEl.classList.remove('is-visible');
        }
        incomingEl.classList.add(
            'nav-transition-incoming',
            direction === 'back' ? 'nav-state-enter-back' : 'nav-state-enter-forward'
        );
        incomingEl.style.display = 'flex';
    }

    void incomingEl.offsetHeight;
    if (isNewYearActive) {
        buildGarland(incomingEl);
    }

    navInRaf1 = requestAnimationFrame(() => {
        navInRaf1 = null;
        if (!document.body.contains(incomingEl)) return;
        void incomingEl.offsetHeight;
        navInRaf2 = requestAnimationFrame(() => {
            navInRaf2 = null;
            if (!document.body.contains(incomingEl)) return;
            incomingEl.classList.remove('nav-state-enter-forward', 'nav-state-enter-back');
            incomingEl.classList.add('nav-animating-in', 'nav-state-active');
            if (incomingEl.classList.contains('evo-section')) {
                incomingEl.classList.add('is-visible');
            }
        });
    });

    navInCleanupTimer = setTimeout(() => {
        navInCleanupTimer = null;
        clearNavStylesAndClasses(incomingEl);
        if (incomingEl.classList.contains('evo-section')) {
            incomingEl.classList.add('is-visible');
        }
    }, NAV_IN_CLEANUP_MS);
}

function transitionScreens(outgoingEl, incomingEl, direction = 'forward', instant = false) {
    if (!incomingEl) return;

    cleanupAllNavTransitions();

    const hasOutgoing = Boolean(
        outgoingEl &&
        outgoingEl !== incomingEl &&
        document.body.contains(outgoingEl) &&
        window.getComputedStyle(outgoingEl).display !== 'none'
    );

    if (instant || !hasOutgoing) {
        if (hasOutgoing) {
            if (outgoingEl === mainWrapper) {
                mainWrapper.style.display = 'none';
                clearNavStylesAndClasses(mainWrapper);
            } else {
                outgoingEl.remove();
            }
        }
        if (mainContent) {
            mainContent.style.display = 'flex';
            mainContent.classList.add('visible');
            if (incomingEl.parentElement !== mainContent) {
                mainContent.appendChild(incomingEl);
            }
        }
        clearNavStylesAndClasses(incomingEl);
        incomingEl.style.display = 'flex';
        if (incomingEl.classList.contains('evo-section')) {
            incomingEl.classList.add('is-visible');
        }
        if (isNewYearActive) {
            buildGarland(incomingEl);
        }
        return;
    }

    animateOut(outgoingEl, incomingEl, direction, () => {
        animateIn(incomingEl, direction);
    });
}

function showMenu(type, prevEl = mainWrapper, options = {}) {
    currentMenuId = type;
    const historyId = (type === 'main') ? 'evo_main' : type;
    const packId = (type === 'community_packs' && options.packId) ? String(options.packId).trim() : '';
    if (type === 'community_packs') {
        cpPendingDeepLinkPackId = packId;
    }
    const targetHash = (type === 'community_packs' && packId && typeof buildCommunityPackHash === 'function')
        ? buildCommunityPackHash(packId)
        : ('#' + historyId);

    if (!options.skipPush && window.location.hash !== targetHash) {
        currentHistoryIdx += 1;
        const stateObj = packId ? { menuId: type, packId, idx: currentHistoryIdx } : { menuId: type, idx: currentHistoryIdx };
        history.pushState(stateObj, "", targetHash);
        updateCornerHomeLogo(true);
    }

    const activePrev = prevEl || document.querySelector('.evo-section:not(.nav-transition-outgoing)') || mainWrapper;

    const section = document.createElement('div');
    section.setAttribute('data-type', type);
    section.dataset.menuId = type;
    section.className = `evo-section active-center ${type === 'download' ? 'dl-menu' : ''}`;

    const renderer = MENU_RENDERERS[type] || MENU_RENDERERS.main;
    renderer(section);
    refreshSpotlightHosts(section);
    if (isNewYearActive) {
        buildGarland(section);
    }

    const direction = options.direction || 'forward';
    const instant = Boolean(options.instant);
    if (type !== 'community_packs') {
        if (typeof closeCommunityModal === 'function') closeCommunityModal(false);
        if (typeof closeCommunitySubmitModal === 'function') closeCommunitySubmitModal(false);
    }
    transitionScreens(activePrev, section, direction, instant);
}

window.addEventListener('popstate', (event) => {
    const parsedHash = (typeof parseAppHash === 'function')
        ? parseAppHash(window.location.hash)
        : { menuId: (window.location.hash.replace('#', '').trim() === 'evo_main' ? 'main' : window.location.hash.replace('#', '').trim()) || 'start', packId: '' };

    const rawMenuId = (event.state && event.state.menuId) || parsedHash.menuId || 'start';
    const menuId = (rawMenuId === 'evo_main') ? 'main' : rawMenuId;
    const packId = (menuId === 'community_packs')
        ? String((event.state && event.state.packId) || parsedHash.packId || '').trim()
        : '';
    const activeSection = document.querySelector('.evo-section:not(.nav-transition-outgoing)');

    if (event.state && typeof event.state.idx === 'number') {
        var direction = event.state.idx < currentHistoryIdx ? 'back' : 'forward';
        currentHistoryIdx = event.state.idx;
    } else {
        var direction = getMenuDepth(menuId) <= getMenuDepth(currentMenuId) ? 'back' : 'forward';
    }

    // Seamless modal open/close if staying inside #community_packs
    if (menuId === 'community_packs' && activeSection && activeSection.dataset.menuId === 'community_packs') {
        if (typeof closeCommunitySubmitModal === 'function') closeCommunitySubmitModal(false);
        if (!packId) {
            if (typeof closeCommunityModal === 'function') closeCommunityModal(false, { skipHash: true });
        } else if (typeof loadCommunityPacks === 'function') {
            loadCommunityPacks()
                .then((packs) => {
                    if (currentMenuId !== 'community_packs') return;
                    const matched = (typeof findCommunityPackById === 'function')
                        ? findCommunityPackById(packs, packId)
                        : null;
                    if (matched && typeof openCommunityModal === 'function') {
                        openCommunityModal(matched, null, { skipHash: true });
                    } else if (typeof closeCommunityModal === 'function') {
                        closeCommunityModal(false, { skipHash: true });
                    }
                })
                .catch(() => {});
        }
        return;
    }

    if (typeof closeCommunityModal === 'function') closeCommunityModal(false, { skipHash: true });
    if (typeof closeCommunitySubmitModal === 'function') closeCommunitySubmitModal(false);

    if (menuId === 'start' || menuId === 'main') {
        if (document.body.classList.contains('red-mode')) {
            document.documentElement.style.removeProperty('--current-accent');
            document.documentElement.style.setProperty('--vignette-color', 'rgba(0, 20, 25, 0.9)');
            document.body.classList.remove('red-mode');
            switchAmbient(false);
            if (modeTextEl) modeTextEl.innerText = "AQUA_CORE";
            if (logoMainEl && !isNewYearActive) logoMainEl.style.backgroundImage = "url('assets/img/evolution/EV_Dark_2k.png')";
        }
    } else if (menuId.startsWith('night') && !document.body.classList.contains('red-mode')) {
        document.body.classList.remove('aqua-mode');
        document.body.classList.add('red-mode');
        document.documentElement.style.setProperty('--current-accent', '#c81e1e');
        if (modeTextEl) modeTextEl.innerText = "NIGHT_PROTOCOL";
        switchAmbient(true);
    }

    if (menuId === 'start' || menuId === '') {
        currentMenuId = 'start';
        updateCornerHomeLogo(false);
        if (activeSection) {
            transitionScreens(activeSection, mainWrapper, direction);
        } else if (mainContent && mainWrapper) {
            mainContent.style.display = 'flex';
            mainWrapper.style.display = 'flex';
        }
    } else {
        if (activeSection && activeSection.dataset.menuId === menuId) return;
        updateCornerHomeLogo(true);
        showMenu(menuId, activeSection || mainWrapper, { skipPush: true, direction, packId });
    }
});


/* ============================================================================
   [08] ВИДЖЕТ ПАТЧНОУТОВ (#patch-widget) И ГЕНЕРАТОР SESS_ID
   ============================================================================ */
let currentPatchIndex = 0;

function initSessionID() {
    const sessionEl = document.getElementById('visitor-count');
    if (!sessionEl) return;

    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = 'EV-';
    for (let i = 0; i < 4; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    sessionEl.innerText = result;

    setInterval(() => {
        sessionEl.style.opacity = '0.3';
        setTimeout(() => { sessionEl.style.opacity = '1'; }, 100);
    }, 30000);
}

function updatePatchUI() {
    const langData = translations[currentLang];
    const patch = langData.patches_data[currentPatchIndex];
    const patchImages = ["assets/img/evolution/patch_evo.jpg", "assets/img/night/patch_night.jpg"];

    const imgEl = document.getElementById('patch-img');
    const textEl = document.getElementById('patch-text');
    const verEl = document.getElementById('patch-version');
    const dotsContainer = document.getElementById('patch-dots');

    if (imgEl && patchImages[currentPatchIndex] && imgEl.getAttribute('src') !== patchImages[currentPatchIndex]) {
        imgEl.src = patchImages[currentPatchIndex];
    }
    if (verEl) verEl.innerText = patch.version;
    if (textEl) textEl.innerText = patch.text;

    const headerTitle = document.getElementById('patch-header-title');
    const prevLabel = document.getElementById('btn-patch-prev');
    const nextLabel = document.getElementById('btn-patch-next');
    if (headerTitle) headerTitle.innerText = langData.patch_header;
    if (prevLabel) prevLabel.innerText = langData.patch_prev;
    if (nextLabel) nextLabel.innerText = langData.patch_next;

    if (dotsContainer) {
        dotsContainer.innerHTML = '';
        langData.patches_data.forEach((_, i) => {
            const dot = document.createElement('div');
            dot.className = `p-dot ${i === currentPatchIndex ? 'active' : ''}`;
            dotsContainer.appendChild(dot);
        });
    }

    return [headerTitle, verEl, textEl, prevLabel, nextLabel].filter(Boolean);
}

function animatePatchTransition() {
    const body = document.querySelector('.patch-body');
    const widget = document.getElementById('patch-widget');

    if (body) {
        body.style.opacity = '0';
        body.style.transform = 'scale(0.98)';
        setTimeout(() => {
            updatePatchUI();
            body.style.opacity = '1';
            body.style.transform = 'scale(1)';
            if (widget) {
                widget.classList.add('patch-change-anim');
                setTimeout(() => widget.classList.remove('patch-change-anim'), 400);
            }
        }, 300);
    } else {
        updatePatchUI();
    }
}

function nextPatch() {
    const total = translations[currentLang].patches_data.length;
    currentPatchIndex = (currentPatchIndex + 1) % total;
    animatePatchTransition();
}

function prevPatch() {
    const total = translations[currentLang].patches_data.length;
    currentPatchIndex = (currentPatchIndex - 1 + total) % total;
    animatePatchTransition();
}

function syncPatchLayoutState(isOpen) {
    document.body.classList.toggle('patch-widget-open', isOpen);
}

function initPatchWidget() {
    const widget = document.getElementById('patch-widget');
    const trigger = document.getElementById('patch-notes-trigger');
    const isNarrowViewport = window.innerWidth <= 1024;
    const savedState = localStorage.getItem('patchWidgetClosed');

    // На ПК виджет открыт по умолчанию (если не закрыт), на планшетах/телефонах — свёрнут
    const shouldStartClosed = isNarrowViewport ? (savedState !== 'false') : (savedState === 'true');

    if (shouldStartClosed) {
        if (widget) widget.classList.add('hidden');
        if (trigger) {
            trigger.style.display = 'block';
            trigger.classList.add('active');
        }
        syncPatchLayoutState(false);
    } else {
        if (widget) widget.classList.remove('hidden');
        if (trigger) {
            trigger.style.display = 'none';
            trigger.classList.remove('active');
        }
        syncPatchLayoutState(true);
    }

    updatePatchUI();
}

function closePatchWidget() {
    const widget = document.getElementById('patch-widget');
    const trigger = document.getElementById('patch-notes-trigger');
    if (!widget || !trigger) return;

    widget.classList.add('hidden');
    syncPatchLayoutState(false);
    localStorage.setItem('patchWidgetClosed', 'true');

    setTimeout(() => {
        trigger.style.setProperty('display', 'flex', 'important');
        requestAnimationFrame(() => {
            trigger.classList.add('active', 'trigger-ripple');
            playSFX('hover');
        });
        setTimeout(() => trigger.classList.remove('trigger-ripple'), 2000);
    }, 350);
}

function openPatchWidget() {
    const widget = document.getElementById('patch-widget');
    const trigger = document.getElementById('patch-notes-trigger');
    if (!widget || !trigger) return;

    trigger.classList.remove('active');
    setTimeout(() => {
        trigger.style.display = 'none';
        widget.classList.remove('hidden');
        syncPatchLayoutState(true);
        localStorage.setItem('patchWidgetClosed', 'false');
        playSFX('click');
    }, 200);
}


/* ============================================================================
   [09] МИНИ-ИГРА ТЕРМИНАЛ MA5BOT0ND_TERM (CMD) И ТОЧКА ЗАПУСКА
   ============================================================================ */
window.cmdSessionState = {
    initialized: false,
    isNightVariant: false,
    isMinimized: false,
    authStage: 'login', // 'login' | 'password' | 'authenticated'
    attemptsLeft: 3,
    logHTML: ''
};

function syncFooterAccessStatus() {
    const footerBar = document.getElementById('footer-access-bar');
    const statusPrefix = document.getElementById('footer-access-status');
    if (!footerBar || !statusPrefix) return;

    const isAuthed = Boolean(window.cmdSessionState && window.cmdSessionState.authStage === 'authenticated');

    if (isAuthed) {
        footerBar.classList.add('is-authorized');
        statusPrefix.textContent = 'ACCESS GRANTED';
    } else {
        footerBar.classList.remove('is-authorized');
        statusPrefix.textContent = 'UNAUTHORIZED ACCESS';
    }
}

function setCmdTrayVisible(visible) {
    const pill = document.getElementById('cmd-tray-pill');
    if (!pill) return;
    pill.style.display = visible ? 'inline-flex' : 'none';
}

function restoreCmdFromTray() {
    const cmdWin = document.getElementById('cmd-game-window');
    const state = window.cmdSessionState;
    if (!cmdWin) {
        setCmdTrayVisible(false);
        state.isMinimized = false;
        launchCmdMinigame();
        return;
    }

    setCmdTrayVisible(false);
    state.isMinimized = false;

    cmdWin.classList.remove('cmd-minimizing', 'cmd-is-minimized');
    cmdWin.classList.add('cmd-restoring');
    void cmdWin.offsetWidth;

    requestAnimationFrame(() => {
        cmdWin.classList.add('cmd-restoring-active');
        cmdWin.classList.remove('cmd-restoring');
        setTimeout(() => {
            cmdWin.classList.remove('cmd-restoring-active');
        }, 230);
    });

    if (typeof cmdWin._scheduleFlicker === 'function') {
        cmdWin._scheduleFlicker();
    }
    const userInput = cmdWin.querySelector('#cmd-user-input');
    const bodyEl = cmdWin.querySelector('#cmd-body');
    if (bodyEl) bodyEl.scrollTop = bodyEl.scrollHeight;
    if (userInput && state.attemptsLeft > 0) {
        setTimeout(() => userInput.focus(), 40);
    }
}

function initCmdTrayUI() {
    syncFooterAccessStatus();

    const trayPill = document.getElementById('cmd-tray-pill');
    if (trayPill && !trayPill.dataset.bound) {
        trayPill.dataset.bound = 'true';
        trayPill.addEventListener('click', (e) => {
            e.preventDefault();
            playSFX('click');
            restoreCmdFromTray();
        });
    }
}

function launchCmdMinigame() {
    const state = window.cmdSessionState;
    const existingWin = document.getElementById('cmd-game-window');

    if (existingWin && state.isMinimized) {
        restoreCmdFromTray();
        return;
    }

    if (existingWin) {
        const existingInput = existingWin.querySelector('#cmd-user-input');
        if (existingInput && state.attemptsLeft > 0) existingInput.focus();
        return;
    }

    const oldVig = document.getElementById('cmd-focus-vignette');
    if (oldVig) oldVig.remove();

    setCmdTrayVisible(false);
    state.isMinimized = false;

    if (!state.initialized) {
        state.isNightVariant = Math.random() < 0.01;
    }

    const focusVignette = document.createElement('div');
    focusVignette.id = 'cmd-focus-vignette';
    document.body.appendChild(focusVignette);

    const cmdWin = document.createElement('div');
    cmdWin.id = 'cmd-game-window';
    if (state.isNightVariant) cmdWin.classList.add('cmd-night-corrupted');

    cmdWin.innerHTML = `
        <div class="cmd-crt-scanlines"></div>
        <div class="cmd-aged-vignette"></div>
        <div class="cmd-win-header" id="cmd-drag-handle">
            <span class="cmd-header-left">
                <span class="cmd-header-icon-mask"></span>
                <span>EVO_OS // MA5BOT0ND.....ET...0RK</span>
            </span>
            <div class="cmd-win-controls">
                <button type="button" class="cmd-win-min" id="cmd-min-btn" title="Minimize to tray">[ _ ]</button>
                <button type="button" class="cmd-win-close" id="cmd-close-btn" title="Close">[X]</button>
            </div>
        </div>
        <div class="cmd-win-body" id="cmd-body">
            <div id="cmd-boot-screen">
                <div class="cmd-boot-title">LOADING EVO_OS KERNEL...</div>
                <div class="cmd-boot-bar"><div class="cmd-boot-fill" id="cmd-boot-fill"></div></div>
                <div class="cmd-boot-percent" id="cmd-boot-percent">0%</div>
            </div>
            <div id="cmd-terminal-view" style="display: none;">
                <div id="cmd-log"></div>
                <div id="cmd-input-row" style="display: none;">
                    <span id="cmd-prompt-label">LOGIN &gt;</span>
                    <input type="text" id="cmd-user-input" autocomplete="off" spellcheck="false">
                </div>
            </div>
        </div>
        <div class="cmd-wind-slice slice-r"></div>
        <div class="cmd-wind-slice slice-b"></div>
    `;
    document.body.appendChild(cmdWin);
    if (typeof window.ensureCursorOnTop === 'function') window.ensureCursorOnTop();

    const minBtn      = cmdWin.querySelector('#cmd-min-btn');
    const closeBtn    = cmdWin.querySelector('#cmd-close-btn');
    const controlsEl  = cmdWin.querySelector('.cmd-win-controls');
    const dragHandle  = cmdWin.querySelector('#cmd-drag-handle');
    const logEl       = cmdWin.querySelector('#cmd-log');
    const inputRow    = cmdWin.querySelector('#cmd-input-row');
    const userInput   = cmdWin.querySelector('#cmd-user-input');
    const promptLabel = cmdWin.querySelector('#cmd-prompt-label');
    const bodyEl      = cmdWin.querySelector('#cmd-body');

    const stickToBottom = () => { bodyEl.scrollTop = bodyEl.scrollHeight; };
    bodyEl.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
    bodyEl.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

    let isDragging = false;
    let dragOffsetX = 0;
    let dragOffsetY = 0;

    const startDrag = (clientX, clientY, target) => {
        if (
            target === closeBtn || closeBtn.contains(target) ||
            target === minBtn || minBtn.contains(target) ||
            (controlsEl && controlsEl.contains(target))
        ) return;
        isDragging = true;
        const rect = cmdWin.getBoundingClientRect();
        cmdWin.style.transform = 'none';
        cmdWin.style.left = rect.left + 'px';
        cmdWin.style.top = rect.top + 'px';
        dragOffsetX = clientX - rect.left;
        dragOffsetY = clientY - rect.top;
    };

    const onDrag = (clientX, clientY) => {
        if (!isDragging) return;
        const newX = Math.max(-cmdWin.offsetWidth + 100, Math.min(clientX - dragOffsetX, window.innerWidth - 60));
        const newY = Math.max(0, Math.min(clientY - dragOffsetY, window.innerHeight - 40));
        cmdWin.style.left = newX + 'px';
        cmdWin.style.top = newY + 'px';
    };

    const stopDrag = () => { isDragging = false; };

    dragHandle.addEventListener('mousedown', (e) => startDrag(e.clientX, e.clientY, e.target));
    window.addEventListener('mousemove', (e) => onDrag(e.clientX, e.clientY));
    window.addEventListener('mouseup', stopDrag);
    dragHandle.addEventListener('touchstart', (e) => startDrag(e.touches[0].clientX, e.touches[0].clientY, e.target), { passive: true });
    window.addEventListener('touchmove', (e) => { if (isDragging) onDrag(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    window.addEventListener('touchend', stopDrag);

    function scheduleBrokenBulbFlicker() {
        if (!document.body.contains(cmdWin) || state.isMinimized) return;
        if (cmdWin._bulbTimer) clearTimeout(cmdWin._bulbTimer);
        const minWait = state.isNightVariant ? 2000 : 4000;
        const maxWait = state.isNightVariant ? 5000 : 9000;
        const nextDelay = Math.floor(Math.random() * (maxWait - minWait)) + minWait;

        cmdWin._bulbTimer = setTimeout(() => {
            if (!document.body.contains(cmdWin) || state.isMinimized) return;
            const flickCount = Math.floor(Math.random() * 3) + 2;
            let step = 0;

            const burstInterval = setInterval(() => {
                if (!document.body.contains(cmdWin) || state.isMinimized) {
                    clearInterval(burstInterval);
                    return;
                }
                if (step < flickCount * 2) {
                    if (step % 2 === 0) {
                        const softOp = state.isNightVariant ? (Math.random() * 0.1 + 0.78) : (Math.random() * 0.08 + 0.85);
                        cmdWin.style.opacity = softOp.toFixed(2);
                        cmdWin.style.filter = 'brightness(0.92)';
                    } else {
                        cmdWin.style.opacity = '0.98';
                        cmdWin.style.filter = 'brightness(1.03)';
                    }
                    step++;
                } else {
                    clearInterval(burstInterval);
                    cmdWin.style.opacity = '0.98';
                    cmdWin.style.filter = 'none';
                    scheduleBrokenBulbFlicker();
                }
            }, Math.floor(Math.random() * 18) + 18);
        }, nextDelay);
    }
    cmdWin._scheduleFlicker = scheduleBrokenBulbFlicker;

    const saveSessionLog = () => { state.logHTML = logEl.innerHTML; };

    function updatePromptUI() {
        if (state.authStage === 'login') {
            promptLabel.innerText = "LOGIN >";
            userInput.type = "text";
        } else if (state.authStage === 'password') {
            promptLabel.innerText = "PASSWORD >";
            userInput.type = "password";
        } else {
            promptLabel.innerText = "ROOT@MA5BOT0ND:~#";
            userInput.type = "text";
        }
    }

    function appendLog(text, className = 'cmd-line cmd-muted-text') {
        const div = document.createElement('div');
        div.className = className;
        div.innerText = text;
        logEl.appendChild(div);
        saveSessionLog();
        stickToBottom();
    }

    function printSessionStatus() {
        const currentSessEl = document.getElementById('visitor-count');
        const activeSessId = currentSessEl ? currentSessEl.innerText.trim() : '--------';

        appendLog("================================================", "cmd-line cmd-aqua-confirm");
        appendLog("EVO_OS TERMINAL // SESSION STATUS", "cmd-line cmd-aqua-confirm");
        appendLog(`SESS_ID:    ${activeSessId}`, "cmd-line cmd-muted-text");
        appendLog(`OPERATOR:   ROOT@MA5BOT0ND`, "cmd-line cmd-muted-text");
        appendLog(`ACCESS:     ${state.authStage === 'authenticated' ? 'GRANTED' : 'LOCKED'}`, "cmd-line cmd-aqua-confirm");
        appendLog("================================================", "cmd-line cmd-aqua-confirm");
    }

    function minimizeCmdWindow() {
        if (state.isMinimized) return;
        playSFX('click');
        saveSessionLog();
        if (cmdWin._bulbTimer) {
            clearTimeout(cmdWin._bulbTimer);
            cmdWin._bulbTimer = null;
        }
        if (focusVignette && document.body.contains(focusVignette)) {
            focusVignette.remove();
        }
        state.isMinimized = true;
        cmdWin.classList.add('cmd-minimizing');
        setTimeout(() => {
            if (!state.isMinimized) return;
            cmdWin.classList.remove('cmd-minimizing');
            cmdWin.classList.add('cmd-is-minimized');
            setCmdTrayVisible(true);
        }, 200);
    }

    minBtn.onclick = (e) => {
        e.stopPropagation();
        minimizeCmdWindow();
    };

    closeBtn.onclick = () => {
        playSFX('click');
        if (cmdWin._bulbTimer) clearTimeout(cmdWin._bulbTimer);
        saveSessionLog();
        state.isMinimized = false;
        setCmdTrayVisible(false);
        cmdWin.remove();
        if (focusVignette && document.body.contains(focusVignette)) {
            focusVignette.remove();
        }
    };

    let progress = 0;
    const fillEl = cmdWin.querySelector('#cmd-boot-fill');
    const percentEl = cmdWin.querySelector('#cmd-boot-percent');

    const bootTimer = setInterval(() => {
        if (!document.body.contains(cmdWin)) {
            clearInterval(bootTimer);
            return;
        }
        progress += Math.floor(Math.random() * 22) + 15;
        if (progress >= 100) {
            progress = 100;
            clearInterval(bootTimer);
            setTimeout(startEditImpact, 100);
        }
        fillEl.style.width = progress + '%';
        percentEl.innerText = progress + '%';
    }, 75);

    function startEditImpact() {
        if (!document.body.contains(cmdWin)) return;
        focusVignette.classList.add('active');
        document.body.classList.add('tiktok-edit-shake');
        cmdWin.classList.add('cmd-rgb-wind');
        playSFX('hover');

        setTimeout(() => {
            document.body.classList.remove('tiktok-edit-shake');
            cmdWin.classList.remove('cmd-rgb-wind');
            focusVignette.classList.remove('active');
            focusVignette.classList.add('fade-out');
            setTimeout(() => {
                if (document.body.contains(focusVignette)) focusVignette.remove();
            }, 1000);

            cmdWin.querySelector('#cmd-boot-screen').style.display = 'none';
            cmdWin.querySelector('#cmd-terminal-view').style.display = 'block';
            scheduleBrokenBulbFlicker();

            if (state.initialized) {
                logEl.innerHTML = state.logHTML;
                updatePromptUI();
                if (state.attemptsLeft > 0) {
                    inputRow.style.display = 'flex';
                    userInput.focus();
                }
                stickToBottom();
            } else {
                printWelcomeSequence();
            }
        }, 320);
    }

    function typeLineText(element, text, speed, callback) {
        let i = 0;
        const timer = setInterval(() => {
            if (!document.body.contains(cmdWin)) {
                clearInterval(timer);
                return;
            }
            if (i < text.length) {
                element.innerText += text[i++];
                stickToBottom();
            } else {
                clearInterval(timer);
                if (callback) callback();
            }
        }, speed);
    }

    function printWelcomeSequence() {
        const bootLines = [
            "EVO_OS Kernel initialized successfully.",
            "Mounting encrypted memory blocks... DONE.",
            "Establishing neural link... CONNECTED.",
            " "
        ];
        const asciiBanner = `
 ███╗   ███╗ █████╗ ███████╗██████╗  ██████╗ ████████╗ ██████╗ ███╗   ██╗██████╗ 
 ████╗ ████║██╔══██╗██╔════╝██╔══██╗██╔═══██╗╚══██╔══╝██╔═████╗████╗  ██║██╔══██╗
 ██╔████╔██║███████║███████╗██████╔╝██║   ██║   ██║   ██║██╔██║██╔██╗ ██║██║  ██║
 ██║╚██╔╝██║██╔══██║╚════██║██╔══██╗██║   ██║   ██║   ████╔╝██║██║╚██╗██║██║  ██║
 ██║ ╚═╝ ██║██║  ██║███████║██████╔╝╚██████╔╝   ██║   ╚██████╔╝██║ ╚████║██████╔╝
 ╚═╝     ╚═╝╚═╝  ╚═╝╚══════╝╚═════╝  ╚═════╝    ╚═╝    ╚═════╝ ╚═╝  ╚═══╝╚═════╝ 
                          [ M A 5 B O T 0 N D _ T E R M ]`;

        let lineIdx = 0;
        function printNextBootLine() {
            if (lineIdx < bootLines.length) {
                const p = document.createElement('div');
                p.className = 'cmd-line cmd-muted-text';
                logEl.appendChild(p);
                typeLineText(p, bootLines[lineIdx], 12, () => {
                    lineIdx++;
                    stickToBottom();
                    setTimeout(printNextBootLine, 80);
                });
            } else {
                const pre = document.createElement('pre');
                pre.className = 'cmd-ascii-logo';
                pre.innerText = asciiBanner;
                logEl.appendChild(pre);
                stickToBottom();

                const subInfo = document.createElement('div');
                subInfo.className = 'cmd-line cmd-warn-text';
                logEl.appendChild(subInfo);

                typeLineText(subInfo, "WARNING: RESTRICTED ACCESS. AUTHORIZATION REQUIRED.", 16, () => {
                    state.initialized = true;
                    updatePromptUI();
                    saveSessionLog();
                    inputRow.style.display = 'flex';
                    stickToBottom();
                    userInput.focus();
                });
            }
        }
        printNextBootLine();
    }

    function handleFailedAttempt(reasonText) {
        cmdWin.classList.add('cmd-rgb-wind');
        setTimeout(() => cmdWin.classList.remove('cmd-rgb-wind'), 220);

        if (state.attemptsLeft > 0) {
            appendLog(`WARNING: ${reasonText} (${state.attemptsLeft} ATTEMPTS LEFT)`, "cmd-line cmd-warn-text");
        } else {
            appendLog(`CRITICAL: INTRUSION DETECTED. EXECUTING KILL PROTOCOL...`, "cmd-line cmd-err-text");
            inputRow.style.display = 'none';
            saveSessionLog();
            stickToBottom();
            setTimeout(triggerSystemKill, 900);
        }
    }

    cmdWin.addEventListener('mousedown', (e) => {
        if (
            e.target !== closeBtn &&
            e.target !== minBtn &&
            (!controlsEl || !controlsEl.contains(e.target)) &&
            !dragHandle.contains(e.target)
        ) {
            setTimeout(() => userInput.focus(), 10);
        }
    });

    userInput.addEventListener('keydown', (e) => {
        if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); return; }
        if (e.key !== 'Enter') return;
        const rawVal = userInput.value;
        const val = rawVal.trim();
        userInput.value = '';
        if (!val) return;

        playSFX('click');

        if (state.authStage === 'login') {
            appendLog(`LOGIN > ${val}`, 'cmd-line cmd-muted-text');
            const currentSessEl = document.getElementById('visitor-count');
            const activeSessId = currentSessEl ? currentSessEl.innerText.trim() : '';

            if (val.toUpperCase() === activeSessId.toUpperCase() && activeSessId !== '') {
                state.authStage = 'password';
                appendLog("IDENTITY VERIFIED. ENTER PASSCODE.", "cmd-line cmd-aqua-confirm");
                updatePromptUI();
                saveSessionLog();
                stickToBottom();
            } else {
                state.attemptsLeft--;
                handleFailedAttempt("ACCESS DENIED: UNKNOWN CREDENTIALS.");
            }
            return;
        }

        if (state.authStage === 'password') {
            appendLog(`PASSWORD > ${'*'.repeat(val.length)}`, 'cmd-line cmd-muted-text');

            if (val.toLowerCase() === 'evolution') {
                state.attemptsLeft = 3;
                state.authStage = 'authenticated';
                syncFooterAccessStatus();
                appendLog("================================================", "cmd-line cmd-aqua-confirm");
                appendLog("ACCESS GRANTED. WELCOME TO MA5BOT0ND_TERM.", "cmd-line cmd-aqua-confirm");
                appendLog("Type 'help' to view available directives.", "cmd-line cmd-aqua-confirm");
                updatePromptUI();
                saveSessionLog();
                stickToBottom();
            } else {
                state.attemptsLeft--;
                handleFailedAttempt("ACCESS DENIED: INVALID PASSWORD.");
            }
            return;
        }

        // Обычные команды авторизованной консоли
        const cmd = val.toLowerCase();
        appendLog(`ROOT@MA5BOT0ND:~# ${val}`, 'cmd-line cmd-muted-text');

        if (cmd === 'help') {
            appendLog("AVAILABLE EVO_OS DIRECTIVES:", "cmd-line cmd-aqua-confirm");
            appendLog("  help        — список доступных директив терминала", "cmd-line cmd-muted-text");
            appendLog("  status      — статус активной сессии", "cmd-line cmd-muted-text");
            appendLog("  whoami      — идентификация активного оператора", "cmd-line cmd-muted-text");
            appendLog("  clear       — очистить вывод терминала", "cmd-line cmd-muted-text");
            appendLog("  minimize    — свернуть консоль в системный трей", "cmd-line cmd-muted-text");
            appendLog("  exit        — закрыть окно терминала", "cmd-line cmd-muted-text");
        } else if (cmd === 'status' || cmd === 'whoami') {
            printSessionStatus();
        } else if (cmd === 'clear') {
            logEl.innerHTML = '';
            saveSessionLog();
        } else if (cmd === 'minimize') {
            minimizeCmdWindow();
        } else if (cmd === 'exit' || cmd === 'close') {
            closeBtn.click();
        } else {
            appendLog(`Executing '${val}'... [Unknown directive. Type 'help'.]`, 'cmd-line cmd-warn-text');
        }
    });
}


/* ============================================================================
   ЕДИНАЯ ИНИЦИАЛИЗАЦИЯ ПРИ ЗАГРУЗКЕ СТРАНИЦЫ
   ============================================================================ */
document.addEventListener('DOMContentLoaded', () => {
    updateSoundUI();

    // Сезонный новогодний режим (1 дек – 20 янв по МСК)
    if (isNewYearScheduleActiveMSK()) {
        localStorage.removeItem('evo_ny_manual');
        const sessionOverride = sessionStorage.getItem('evo_ny_session_override');
        setNewYearMode(sessionOverride !== 'false', false);
    } else {
        sessionStorage.removeItem('evo_ny_session_override');
        if (localStorage.getItem('evo_ny_manual') === 'true') {
            setNewYearMode(true, false);
        }
    }

    initCursorAndParallax();
    initSpotlightEffects();
    initConsoleAndTriggers();
    initPatchWidget();
    initSessionID();
    initCmdTrayUI();
    attachUIEffects();
});

function enforceCleanStartIfEmptyHash(revealMain = true) {
    const parsed = (typeof parseAppHash === 'function')
        ? parseAppHash(window.location.hash)
        : { menuId: window.location.hash.replace('#', '').trim() === 'evo_main' ? 'main' : window.location.hash.replace('#', '').trim(), packId: '' };
    if (parsed.menuId && parsed.menuId !== 'start' && Object.prototype.hasOwnProperty.call(MENU_RENDERERS, parsed.menuId)) {
        return false;
    }

    cleanupAllNavTransitions();
    if (typeof closeCommunityModal === 'function') closeCommunityModal(false);
    if (typeof closeCommunitySubmitModal === 'function') closeCommunitySubmitModal(false);
    currentMenuId = 'start';
    currentHistoryIdx = 0;
    document.querySelectorAll('.evo-section').forEach(el => el.remove());

    if (document.body.classList.contains('red-mode')) {
        document.body.classList.remove('red-mode');
        document.body.classList.add('aqua-mode');
        document.documentElement.style.removeProperty('--current-accent');
        document.documentElement.style.setProperty('--vignette-color', 'rgba(0, 20, 25, 0.9)');
        if (modeTextEl) modeTextEl.innerText = "AQUA_CORE";
        if (logoMainEl && !isNewYearActive) {
            logoMainEl.style.backgroundImage = "url('assets/img/evolution/EV_Dark_2k.png')";
        }
        switchAmbient(false);
    }

    if (mainWrapper) {
        clearNavStylesAndClasses(mainWrapper);
        mainWrapper.style.display = 'flex';
    }
    if (mainContent) {
        mainContent.style.display = 'flex';
        if (revealMain) mainContent.classList.add('visible');
    }
    if (isNewYearActive && mainWrapper) {
        buildGarland(mainWrapper);
    }
    updateCornerHomeLogo(false, true);
    history.replaceState({ menuId: 'start', idx: 0 }, "", window.location.pathname + window.location.search);
    return true;
}

window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
        enforceCleanStartIfEmptyHash();
    }
});

// Плавный прогресс до момента полной загрузки страницы (максимум ~88%)
const __loaderBar = document.querySelector('#loading-screen .progress-bar-fill');
let __loaderProgress = 0;
let __loaderDone = false;

function setLoaderProgress(val) {
    if (!__loaderBar) return;
    __loaderProgress = Math.max(__loaderProgress, Math.min(100, val));
    __loaderBar.style.width = `${__loaderProgress}%`;
}

const __loaderTrickle = setInterval(() => {
    if (__loaderDone) {
        clearInterval(__loaderTrickle);
        return;
    }
    if (__loaderProgress < 88) {
        const step = __loaderProgress < 45 ? 12 : __loaderProgress < 72 ? 5 : 2;
        setLoaderProgress(__loaderProgress + step);
    }
}, 120);

if (document.readyState !== 'loading') {
    setLoaderProgress(35);
} else {
    document.addEventListener('DOMContentLoaded', () => setLoaderProgress(35));
}

window.addEventListener('load', () => {
    const loader = document.getElementById('loading-screen');

    const parsedInit = (typeof parseAppHash === 'function')
        ? parseAppHash(window.location.hash)
        : { menuId: window.location.hash.replace('#', '').trim() === 'evo_main' ? 'main' : window.location.hash.replace('#', '').trim(), packId: '' };
    const currentHash = parsedInit.menuId || '';
    const initPackId = (currentHash === 'community_packs') ? String(parsedInit.packId || '').trim() : '';
    const hasValidMenuHash = Boolean(
        currentHash &&
        currentHash !== 'start' &&
        Object.prototype.hasOwnProperty.call(MENU_RENDERERS, currentHash)
    );

    if (hasValidMenuHash) {
        if (mainWrapper) mainWrapper.style.display = 'none';
        currentHistoryIdx = 0;
        const initHash = (currentHash === 'community_packs' && initPackId && typeof buildCommunityPackHash === 'function')
            ? buildCommunityPackHash(initPackId)
            : ('#' + (currentHash === 'main' ? 'evo_main' : currentHash));
        const initState = initPackId ? { menuId: currentHash, packId: initPackId, idx: 0 } : { menuId: currentHash, idx: 0 };
        history.replaceState(initState, "", initHash);
        if (currentHash.startsWith('night')) {
            document.body.classList.remove('aqua-mode');
            document.body.classList.add('red-mode');
            document.documentElement.style.setProperty('--current-accent', '#c81e1e');
            if (modeTextEl) modeTextEl.innerText = "NIGHT_PROTOCOL";
        }
        setTimeout(() => {
            if (mainContent) {
                mainContent.style.display = 'flex';
                mainContent.classList.add('visible');
            }
            showMenu(currentHash, null, { skipPush: true, instant: true, packId: initPackId });
            updateCornerHomeLogo(false);
        }, 200);
    } else {
        enforceCleanStartIfEmptyHash(false);
    }

    // Добиваем полоску до 100% и сразу плавно скрываем экран загрузки
    __loaderDone = true;
    clearInterval(__loaderTrickle);
    setLoaderProgress(100);

    setTimeout(() => {
        if (loader) {
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.style.display = 'none';
                if (!hasValidMenuHash) {
                    if (mainContent) {
                        mainContent.style.display = 'flex';
                        mainContent.classList.add('visible');
                    }
                    startTyping();
                    if (isNewYearActive && mainWrapper) {
                        buildGarland(mainWrapper);
                    }
                } else {
                    setTimeout(() => updateCornerHomeLogo(true), 350);
                }

                const widget = document.getElementById('patch-widget');
                if (widget) widget.classList.add('loaded');
                if (vignetteEl) vignetteEl.classList.add('visible');
            }, 450);
        }
    }, 220);

    const savedLang = localStorage.getItem('selectedLang') || 'en';
    setLanguage(savedLang, false);

    setInterval(() => {
        const cpu = document.getElementById('cpu-val');
        if (cpu) cpu.innerText = Math.floor(Math.random() * 15) + 5;
    }, 2000);
});