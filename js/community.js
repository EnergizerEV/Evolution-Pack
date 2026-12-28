/* ============================================================================
   EVOLUTION | TERMINAL — Архив Community Packs, кеш, deep-links, модалки (community.js)
   ============================================================================ */


let cpOpenedFromMisc = false;
let cpModalBound = false;
let cpSubmitModalBound = false;
let cpActivePack = null;
let cpLastOpener = null;
let cpSubmitLastOpener = null;
let cpCopyResetTimer = null;
let cpModalGalleryState = { items: [], index: 0, onStep: null };

let _cpPacksCache = null;
let _cpPacksPromise = null;
let cpPendingDeepLinkPackId = '';

function loadCommunityPacks(force = false) {
    if (!force && Array.isArray(_cpPacksCache)) return Promise.resolve(_cpPacksCache);
    if (!force && _cpPacksPromise) return _cpPacksPromise;
    _cpPacksPromise = fetch('community_packs.json?v=' + Date.now(), { cache: 'no-store' })
        .then((res) => {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return res.json();
        })
        .then((data) => {
            if (!Array.isArray(data)) throw new Error('Invalid JSON array');
            _cpPacksCache = data;
            return data;
        })
        .catch((err) => {
            _cpPacksPromise = null;
            throw err;
        });
    return _cpPacksPromise;
}

function parseAppHash(rawHash) {
    const clean = String(rawHash || '').replace(/^#/, '').trim();
    if (!clean || clean === 'start') return { menuId: 'start', packId: '' };
    const slashIdx = clean.indexOf('/');
    if (slashIdx !== -1) {
        const base = clean.slice(0, slashIdx).trim();
        let packId = '';
        try {
            packId = decodeURIComponent(clean.slice(slashIdx + 1).trim());
        } catch (_) {
            packId = clean.slice(slashIdx + 1).trim();
        }
        const menuId = (base === 'evo_main') ? 'main' : base;
        return { menuId, packId };
    }
    return { menuId: (clean === 'evo_main') ? 'main' : clean, packId: '' };
}

function buildCommunityPackHash(packId) {
    return packId ? `#community_packs/${encodeURIComponent(String(packId))}` : '#community_packs';
}

function findCommunityPackById(packs, rawId) {
    if (!Array.isArray(packs) || !rawId) return null;
    const needle = String(rawId).trim();
    if (!needle) return null;
    const exact = packs.find((p) => p && String(p.id || '') === needle);
    if (exact) return exact;
    const lower = needle.toLowerCase();
    return packs.find((p) => p && String(p.id || '').toLowerCase() === lower) || null;
}

function sanitizeCommunityUrl(rawUrl) {
    if (typeof rawUrl !== 'string') return '';
    const trimmed = rawUrl.trim();
    if (!/^https?:\/\//i.test(trimmed)) return '';
    try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
            return parsed.href;
        }
    } catch (_) {
        return '';
    }
    return '';
}

function sanitizeCommunityPreview(rawPreview) {
    if (typeof rawPreview !== 'string') return '';
    const trimmed = rawPreview.trim();
    if (!trimmed) return '';
    if (/^https?:\/\//i.test(trimmed)) {
        return sanitizeCommunityUrl(trimmed);
    }
    // Reject protocol-relative, javascript:, data:, etc.
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) || trimmed.startsWith('//') || trimmed.includes('..')) {
        return '';
    }
    return trimmed;
}

function normalizeCommunityPlatformKey(val) {
    const k = String(val || '').trim().toLowerCase().replace(/[\s_-]+/g, '');
    if (k === 'sas4+' || k === 'sas4plus' || k === 'sas4+mod' || k === 'sas4plusmod') return 'sas4plus';
    if (k === 'pc') return 'pc';
    if (k === 'android') return 'android';
    if (k === 'vanilla') return 'vanilla';
    return k;
}

function formatCommunityPlatformLabel(val) {
    const key = normalizeCommunityPlatformKey(val);
    if (key === 'sas4plus') return 'SAS4+';
    if (key === 'pc') return 'PC';
    if (key === 'android') return 'ANDROID';
    if (key === 'vanilla') return 'VANILLA';
    return String(val || '').toUpperCase();
}

function shouldShowCompatibleMeta(pack) {
    if (!pack || !pack.compatible) return false;
    const compatNorm = normalizeCommunityPlatformKey(pack.compatible);
    if (!compatNorm) return false;
    const platforms = Array.isArray(pack.platforms) ? pack.platforms : [];
    const matchesPlatform = platforms.some((p) => normalizeCommunityPlatformKey(p) === compatNorm);
    if (matchesPlatform) return false;
    return true;
}

function getCommunityDownloads(pack) {
    const result = [];
    if (pack && Array.isArray(pack.downloads)) {
        pack.downloads.forEach((entry) => {
            if (!entry || typeof entry !== 'object') return;
            const safeUrl = sanitizeCommunityUrl(entry.url);
            if (!safeUrl) return;
            const label = String(entry.label || '').trim();
            result.push({ label, url: safeUrl });
        });
    }
    if (result.length === 0 && pack && pack.downloadUrl) {
        const fallbackUrl = sanitizeCommunityUrl(pack.downloadUrl);
        if (fallbackUrl) {
            result.push({ label: '', url: fallbackUrl });
        }
    }
    return result;
}

function normalizeCommunityTagKey(val) {
    const k = String(val || '').trim().toLowerCase().replace(/[\s_-]+/g, '');
    if (k === 'weapons' || k === 'weapon') return 'weapon';
    if (k === 'skins' || k === 'skin') return 'skins';
    if (k === 'ui') return 'ui';
    if (k === 'sfx') return 'sfx';
    if (k === 'armor' || k === 'armors') return 'armor';
    if (k === 'music') return 'music';
    if (k === 'enhanced') return 'enhanced';
    if (k === 'visual' || k === 'visuals') return 'visual';
    if (k === 'meme' || k === 'memes') return 'meme';
    return k;
}

function getCommunityCoverSrc(pack) {
    if (!pack || typeof pack !== 'object') return '';
    return sanitizeCommunityPreview(pack.cover) || sanitizeCommunityPreview(pack.preview);
}

function getCommunityScreenshots(pack) {
    if (!pack || !Array.isArray(pack.screenshots)) return [];
    const seen = new Set();
    const result = [];
    pack.screenshots.forEach((raw) => {
        const clean = sanitizeCommunityPreview(raw);
        if (!clean || seen.has(clean)) return;
        seen.add(clean);
        result.push(clean);
    });
    return result;
}

function isAudioOnlyCommunityPack(pack) {
    if (!pack || !Array.isArray(pack.tags)) return false;
    const normalized = pack.tags
        .map((t) => normalizeCommunityTagKey(t))
        .filter(Boolean);
    if (normalized.length === 0) return false;
    return normalized.every((key) => key === 'sfx' || key === 'music');
}

function getCommunityListenUrl(pack) {
    if (!isAudioOnlyCommunityPack(pack)) return '';
    return sanitizeCommunityUrl(pack.listenUrl);
}

function applyCommunityImgFit(img, forceFit = '') {
    if (!img) return;
    if (forceFit === 'contain') {
        img.classList.add('is-contain');
        img.classList.remove('is-cover');
        return;
    }
    if (forceFit === 'cover') {
        img.classList.add('is-cover');
        img.classList.remove('is-contain');
        return;
    }
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (w > 0 && h > 0) {
        const ratio = w / h;
        if (ratio >= 0.78 && ratio <= 1.28) {
            img.classList.add('is-contain');
            img.classList.remove('is-cover');
        } else {
            img.classList.add('is-cover');
            img.classList.remove('is-contain');
        }
    }
}

function formatSlideCounter(index, total) {
    const cur = String(index + 1).padStart(2, '0');
    const max = String(total).padStart(2, '0');
    return `[ ${cur} / ${max} ]`;
}

function resolveCommunityDescription(desc) {
    if (typeof desc === 'string') return desc;
    if (desc && typeof desc === 'object') {
        return String(desc[currentLang] || desc.en || desc.ru || desc.es || '');
    }
    return '';
}

function resolveCommunityShortDescription(pack) {
    if (!pack || typeof pack !== 'object') return '';
    return resolveCommunityDescription(pack.shortDescription) || resolveCommunityDescription(pack.description);
}

function resolveCommunityFullDescription(pack) {
    if (!pack || typeof pack !== 'object') return '';
    return resolveCommunityDescription(pack.fullDescription) || resolveCommunityDescription(pack.description);
}

function createCommunityPreviewBox(pack, labelNoPreview, extraClass = '') {
    const box = document.createElement('div');
    box.className = `cp-preview-box${extraClass ? ' ' + extraClass : ''}`;

    const placeholder = document.createElement('div');
    placeholder.className = 'cp-preview-placeholder';
    const txt = document.createElement('span');
    txt.className = 'cp-preview-placeholder-text';
    txt.textContent = `[ ${labelNoPreview} ]`;
    placeholder.appendChild(txt);

    const coverSrc = getCommunityCoverSrc(pack);
    const slidesWrap = document.createElement('div');
    slidesWrap.className = 'cp-preview-slides';
    slidesWrap.setAttribute('aria-hidden', 'true');
    box.appendChild(slidesWrap);

    if (coverSrc) {
        const img = document.createElement('img');
        img.className = 'cp-preview-img cp-preview-cover-img is-cover';
        img.alt = pack && pack.title ? String(pack.title) : '';
        img.loading = 'lazy';
        img.draggable = false;
        const handleLoad = () => applyCommunityImgFit(img);
        img.addEventListener('load', handleLoad, { once: true });
        img.addEventListener('error', () => {
            img.remove();
            if (!placeholder.parentElement) box.appendChild(placeholder);
        }, { once: true });
        img.src = coverSrc;
        if (img.complete && img.naturalWidth > 0) handleLoad();
        box.appendChild(img);
    } else {
        box.appendChild(placeholder);
    }

    const screenshots = getCommunityScreenshots(pack);
    const distinctScreenshots = screenshots.filter((src) => src !== coverSrc);
    const counterEl = document.createElement('span');
    counterEl.className = 'cp-slide-counter';
    counterEl.setAttribute('aria-hidden', 'true');
    if (distinctScreenshots.length > 0) {
        counterEl.textContent = formatSlideCounter(0, distinctScreenshots.length);
        box.appendChild(counterEl);
    }

    return { box, slidesWrap, counterEl, placeholder, coverSrc, screenshots, distinctScreenshots };
}

function attachCommunityCardSlideshow(cardEl, pack, previewRefs) {
    const { box, slidesWrap, counterEl, coverSrc, distinctScreenshots } = previewRefs;
    const slidesList = Array.isArray(distinctScreenshots)
        ? distinctScreenshots
        : (Array.isArray(previewRefs.screenshots) ? previewRefs.screenshots.filter((src) => src !== coverSrc) : []);
    if (slidesList.length === 0) return () => {};

    const hoverMedia = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
    const START_DELAY_MS = 800;
    const SLIDE_INTERVAL_MS = 1450;

    let isPointerOrFocusActive = false;
    let delayElapsed = false;
    let preloadStarted = false;
    let startDelayTimerId = null;
    let timerId = null;
    let activeIdx = 0;
    const loadedSlides = [];

    const stopStartDelayTimer = () => {
        if (startDelayTimerId !== null) {
            window.clearTimeout(startDelayTimerId);
            startDelayTimerId = null;
        }
    };

    const setActiveSlide = (idx) => {
        if (loadedSlides.length === 0) return;
        const safeIdx = ((idx % loadedSlides.length) + loadedSlides.length) % loadedSlides.length;
        activeIdx = safeIdx;
        loadedSlides.forEach((el, i) => {
            el.classList.toggle('is-active', i === safeIdx);
        });
        counterEl.textContent = formatSlideCounter(safeIdx, loadedSlides.length);
        box.classList.add('is-slideshow-active');
    };

    const startTimer = () => {
        if (timerId !== null || loadedSlides.length <= 1) return;
        timerId = window.setInterval(() => {
            if (!cardEl.isConnected) {
                deactivate();
                return;
            }
            if (!isPointerOrFocusActive || !delayElapsed || loadedSlides.length <= 1) return;
            setActiveSlide(activeIdx + 1);
        }, SLIDE_INTERVAL_MS);
    };

    const stopTimer = () => {
        if (timerId !== null) {
            window.clearInterval(timerId);
            timerId = null;
        }
    };

    const ensureSlidesLoaded = () => {
        if (preloadStarted) return;
        preloadStarted = true;
        slidesList.forEach((src, order) => {
            const slideImg = document.createElement('img');
            slideImg.className = 'cp-preview-slide is-cover';
            slideImg.alt = '';
            slideImg.decoding = 'async';
            slideImg.draggable = false;
            slideImg.dataset.slideOrder = String(order);
            slideImg.addEventListener('load', () => {
                applyCommunityImgFit(slideImg);
                // Keep slides sorted by original JSON order
                loadedSlides.push(slideImg);
                loadedSlides.sort((a, b) => Number(a.dataset.slideOrder) - Number(b.dataset.slideOrder));
                slidesWrap.appendChild(slideImg);
                if (isPointerOrFocusActive && delayElapsed && cardEl.isConnected) {
                    if (loadedSlides.length === 1) {
                        setActiveSlide(0);
                    } else {
                        counterEl.textContent = formatSlideCounter(activeIdx, loadedSlides.length);
                        if (!box.classList.contains('is-slideshow-active')) {
                            setActiveSlide(0);
                        }
                        startTimer();
                    }
                }
            }, { once: true });
            slideImg.addEventListener('error', () => {
                slideImg.remove();
            }, { once: true });
            slideImg.src = src;
        });
    };

    const activate = () => {
        if (!hoverMedia.matches || reducedMotionMedia.matches) return;
        if (isPointerOrFocusActive) return;
        isPointerOrFocusActive = true;
        delayElapsed = false;
        stopStartDelayTimer();
        startDelayTimerId = window.setTimeout(() => {
            startDelayTimerId = null;
            if (!isPointerOrFocusActive || !cardEl.isConnected || reducedMotionMedia.matches) return;
            delayElapsed = true;
            ensureSlidesLoaded();
            if (loadedSlides.length > 0) {
                setActiveSlide(0);
                startTimer();
            }
        }, START_DELAY_MS);
    };

    const deactivate = () => {
        isPointerOrFocusActive = false;
        delayElapsed = false;
        stopStartDelayTimer();
        stopTimer();
        box.classList.remove('is-slideshow-active');
        loadedSlides.forEach((el) => el.classList.remove('is-active'));
        activeIdx = 0;
    };

    const onMouseEnter = () => activate();
    const onMouseLeave = () => deactivate();
    const onFocusIn = (e) => {
        if (!hoverMedia.matches || reducedMotionMedia.matches) return;
        if (e.target && typeof e.target.matches === 'function' && e.target.matches(':focus-visible')) {
            activate();
        }
    };
    const onFocusOut = (e) => {
        if (!cardEl.contains(e.relatedTarget)) {
            deactivate();
        }
    };

    cardEl.addEventListener('mouseenter', onMouseEnter);
    cardEl.addEventListener('mouseleave', onMouseLeave);
    cardEl.addEventListener('focusin', onFocusIn);
    cardEl.addEventListener('focusout', onFocusOut);

    return () => {
        deactivate();
        cardEl.removeEventListener('mouseenter', onMouseEnter);
        cardEl.removeEventListener('mouseleave', onMouseLeave);
        cardEl.removeEventListener('focusin', onFocusIn);
        cardEl.removeEventListener('focusout', onFocusOut);
    };
}

function createCommunityBadgesFragment(pack, includeTags = true) {
    const frag = document.createDocumentFragment();
    const platforms = Array.isArray(pack && pack.platforms) ? pack.platforms : [];
    platforms.forEach((p) => {
        const key = normalizeCommunityPlatformKey(p);
        if (!key) return;
        const badge = document.createElement('span');
        badge.className = `cp-badge cp-badge-plat cp-plat-${key === 'sas4plus' || key === 'pc' || key === 'android' || key === 'vanilla' ? key : 'other'}`;
        badge.textContent = formatCommunityPlatformLabel(p);
        frag.appendChild(badge);
    });

    if (includeTags) {
        const tags = Array.isArray(pack && pack.tags) ? pack.tags : [];
        tags.forEach((t) => {
            const label = String(t || '').trim().toUpperCase();
            if (!label) return;
            const badge = document.createElement('span');
            badge.className = 'cp-badge cp-badge-tag';
            badge.textContent = label;
            frag.appendChild(badge);
        });
    }

    return frag;
}

function populateCommunityModal(pack) {
    const modal = document.getElementById('cp-detail-modal');
    if (!modal || !pack) return;
    const s = COMMUNITY_PACKS_I18N[currentLang] || COMMUNITY_PACKS_I18N.en;

    const titleEl = document.getElementById('cp-modal-title');
    const verifiedEl = document.getElementById('cp-modal-verified');
    const verifiedTextEl = document.getElementById('cp-modal-verified-text');
    const metaEl = document.getElementById('cp-modal-meta');
    const previewEl = document.getElementById('cp-modal-preview');
    const badgesEl = document.getElementById('cp-modal-badges');
    const descEl = document.getElementById('cp-modal-desc');
    const creditsEl = document.getElementById('cp-modal-credits');
    const vtEl = document.getElementById('cp-modal-vt');
    const vtTextEl = document.getElementById('cp-modal-vt-text');
    const downloadsWrap = document.getElementById('cp-modal-downloads');
    const reportEl = document.getElementById('cp-modal-report');
    const reportTextEl = document.getElementById('cp-modal-report-text');
    const closeBtn = document.getElementById('cp-modal-close');

    if (titleEl) titleEl.textContent = String(pack.title || 'Untitled Pack');
    if (verifiedEl) verifiedEl.hidden = !pack.verified;
    if (verifiedTextEl) verifiedTextEl.textContent = s.verified_badge;
    if (closeBtn) closeBtn.setAttribute('aria-label', s.close_aria);

    if (metaEl) {
        metaEl.innerHTML = '';
        const ui = (typeof SHARED_UI_STRINGS !== 'undefined' && (SHARED_UI_STRINGS[currentLang] || SHARED_UI_STRINGS.en)) || {};
        const appendMetaItem = (kind, labelText, valueText, valueClass = '') => {
            const val = String(valueText || '').trim();
            if (!val) return;
            const wrap = document.createElement('span');
            wrap.className = 'cp-meta-item';
            const lbl = document.createElement('span');
            lbl.className = 'cp-meta-label';
            lbl.dataset.metaKind = kind;
            lbl.textContent = labelText + ' ';
            const valEl = document.createElement('span');
            if (valueClass) valEl.className = valueClass;
            valEl.textContent = val;
            wrap.appendChild(lbl);
            wrap.appendChild(valEl);
            metaEl.appendChild(wrap);
        };

        appendMetaItem('by', s.by_label, pack.author || 'Unknown', 'community-author-name');
        if (pack.updated) appendMetaItem('updated', s.updated_label, pack.updated);
        if (pack.version) appendMetaItem('version', ui.cp_version_label || 'VER:', pack.version);
        if (pack.fileSize) appendMetaItem('size', ui.cp_size_label || 'SIZE:', pack.fileSize);
        if (shouldShowCompatibleMeta(pack)) appendMetaItem('compat', ui.cp_compat_label || 'COMPAT:', pack.compatible);
    }

    if (previewEl) {
        previewEl.innerHTML = '';
        const previewRefs = createCommunityPreviewBox(pack, s.no_preview, 'cp-preview-box--modal');
        previewEl.appendChild(previewRefs.box);

        // Build gallery candidates: cover (if present) + unique screenshots
        const candidateItems = [];
        if (previewRefs.coverSrc) candidateItems.push(previewRefs.coverSrc);
        previewRefs.screenshots.forEach((src) => {
            if (!candidateItems.includes(src)) candidateItems.push(src);
        });

        cpModalGalleryState = { items: [], index: 0, onStep: null };

        if (candidateItems.length > 0) {
            const validItems = candidateItems.slice();
            let modalReqId = 0;

            const bar = document.createElement('div');
            bar.className = 'cp-modal-gallery-bar';
            bar.hidden = validItems.length <= 1;

            const prevBtn = document.createElement('button');
            prevBtn.type = 'button';
            prevBtn.className = 'cp-gallery-nav-btn';
            prevBtn.textContent = '[ < ]';
            prevBtn.setAttribute('aria-label', 'Previous image');

            const counter = document.createElement('span');
            counter.className = 'cp-gallery-counter';
            counter.textContent = formatSlideCounter(0, validItems.length);

            const nextBtn = document.createElement('button');
            nextBtn.type = 'button';
            nextBtn.className = 'cp-gallery-nav-btn';
            nextBtn.textContent = '[ > ]';
            nextBtn.setAttribute('aria-label', 'Next image');

            bar.appendChild(prevBtn);
            bar.appendChild(counter);
            bar.appendChild(nextBtn);
            previewEl.appendChild(bar);

            const syncGalleryUi = () => {
                cpModalGalleryState.items = validItems;
                const count = validItems.length;
                if (count <= 1) {
                    bar.hidden = true;
                    previewRefs.box.classList.remove('cp-preview-box--gallery');
                } else {
                    bar.hidden = false;
                    previewRefs.box.classList.add('cp-preview-box--gallery');
                    const safeIdx = Math.min(cpModalGalleryState.index, count - 1);
                    cpModalGalleryState.index = Math.max(0, safeIdx);
                    counter.textContent = formatSlideCounter(cpModalGalleryState.index, count);
                }
            };

            const showModalFrame = (nextIdx) => {
                if (validItems.length === 0) {
                    const existingImg = previewRefs.box.querySelector('.cp-preview-cover-img');
                    if (existingImg) existingImg.remove();
                    if (!previewRefs.placeholder.parentElement) previewRefs.box.appendChild(previewRefs.placeholder);
                    syncGalleryUi();
                    return;
                }
                const safeIdx = ((nextIdx % validItems.length) + validItems.length) % validItems.length;
                cpModalGalleryState.index = safeIdx;
                const src = validItems[safeIdx];
                const reqId = ++modalReqId;

                let activeImg = previewRefs.box.querySelector('.cp-preview-cover-img');
                if (!activeImg) {
                    activeImg = document.createElement('img');
                    activeImg.className = 'cp-preview-img cp-preview-cover-img is-cover';
                    activeImg.alt = pack && pack.title ? String(pack.title) : '';
                    activeImg.draggable = false;
                    if (previewRefs.placeholder.parentElement) previewRefs.placeholder.remove();
                    previewRefs.box.appendChild(activeImg);
                }

                activeImg.style.opacity = '0.25';
                const probe = new Image();
                probe.onload = () => {
                    if (reqId !== modalReqId) return;
                    activeImg.src = src;
                    applyCommunityImgFit(activeImg);
                    activeImg.style.opacity = '1';
                    counter.textContent = formatSlideCounter(safeIdx, validItems.length);
                };
                probe.onerror = () => {
                    if (reqId !== modalReqId) return;
                    const badIdx = validItems.indexOf(src);
                    if (badIdx !== -1) validItems.splice(badIdx, 1);
                    syncGalleryUi();
                    if (validItems.length > 0) showModalFrame(safeIdx);
                    else showModalFrame(0);
                };
                probe.src = src;
                syncGalleryUi();
            };

            const step = (delta) => {
                if (validItems.length <= 1) return;
                playSFX('click');
                showModalFrame(cpModalGalleryState.index + delta);
            };

            cpModalGalleryState.onStep = step;

            prevBtn.addEventListener('click', () => step(-1));
            nextBtn.addEventListener('click', () => step(1));
            prevBtn.addEventListener('mouseenter', () => playSFX('hover'));
            nextBtn.addEventListener('mouseenter', () => playSFX('hover'));
            previewRefs.box.addEventListener('click', () => step(1));

            // If cover was empty, immediately load the first screenshot instead of placeholder
            if (!previewRefs.coverSrc && validItems.length > 0) {
                showModalFrame(0);
            } else {
                syncGalleryUi();
                // Quietly probe remaining candidates so broken files drop from counter
                candidateItems.forEach((src) => {
                    if (src === previewRefs.coverSrc) return;
                    const testImg = new Image();
                    testImg.onerror = () => {
                        const badIdx = validItems.indexOf(src);
                        if (badIdx !== -1) {
                            validItems.splice(badIdx, 1);
                            syncGalleryUi();
                        }
                    };
                    testImg.src = src;
                });
            }
        }
    }

    if (badgesEl) {
        badgesEl.innerHTML = '';
        badgesEl.appendChild(createCommunityBadgesFragment(pack, true));
    }

    if (descEl) {
        descEl.textContent = resolveCommunityFullDescription(pack);
    }

    if (creditsEl) {
        const creditsText = typeof pack.credits === 'string' ? pack.credits.trim() : '';
        if (creditsText) {
            creditsEl.innerHTML = '';
            const cLbl = document.createElement('span');
            cLbl.className = 'cp-credits-label';
            cLbl.textContent = s.credits_label + ' ';
            const cVal = document.createElement('span');
            cVal.textContent = creditsText;
            creditsEl.appendChild(cLbl);
            creditsEl.appendChild(cVal);
            creditsEl.hidden = false;
        } else {
            creditsEl.textContent = '';
            creditsEl.hidden = true;
        }
    }

    if (reportEl) reportEl.href = COMMUNITY_REPORT_URL;
    if (reportTextEl) reportTextEl.textContent = s.report_link;

    if (vtEl) {
        const safeVt = sanitizeCommunityUrl(pack.virusTotalUrl);
        if (safeVt) {
            vtEl.href = safeVt;
            vtEl.hidden = false;
        } else {
            vtEl.removeAttribute('href');
            vtEl.hidden = true;
        }
    }
    if (vtTextEl) vtTextEl.textContent = s.virustotal_btn;

    const listenRowEl = document.getElementById('cp-modal-listen-row');
    const listenBtnEl = document.getElementById('cp-modal-listen-btn');
    const listenTextEl = document.getElementById('cp-modal-listen-text');
    const safeListenUrl = getCommunityListenUrl(pack);
    if (listenTextEl) listenTextEl.textContent = s.listen_btn;
    if (listenRowEl && listenBtnEl) {
        if (safeListenUrl) {
            listenBtnEl.href = safeListenUrl;
            listenRowEl.hidden = false;
        } else {
            listenBtnEl.removeAttribute('href');
            listenRowEl.hidden = true;
        }
    }

    const shareBtnEl = document.getElementById('cp-modal-share-btn');
    const shareTextEl = document.getElementById('cp-modal-share-text');
    const uiShare = (typeof SHARED_UI_STRINGS !== 'undefined' && (SHARED_UI_STRINGS[currentLang] || SHARED_UI_STRINGS.en)) || {};
    if (shareBtnEl) {
        shareBtnEl.classList.remove('is-copied');
        shareBtnEl.hidden = !(pack && pack.id);
        const shareLbl = uiShare.share_pack_btn || 'LINK';
        shareBtnEl.setAttribute('aria-label', shareLbl);
        shareBtnEl.setAttribute('title', shareLbl);
    }
    if (shareTextEl) {
        shareTextEl.textContent = uiShare.share_pack_btn || 'LINK';
    }

    if (downloadsWrap) {
        downloadsWrap.innerHTML = '';
        const downloads = getCommunityDownloads(pack);
        downloads.forEach((dl) => {
            const a = document.createElement('a');
            a.className = 'btn cp-modal-dl-btn evo-spotlight-host';
            a.href = dl.url;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            const fx = document.createElement('span');
            fx.className = 'spot-border-fx';
            fx.setAttribute('aria-hidden', 'true');
            const lbl = document.createElement('span');
            lbl.className = 'i18n-label';
            if (!dl.label) {
                lbl.dataset.isGeneric = 'true';
            }
            lbl.textContent = dl.label || s.download_btn;
            a.appendChild(fx);
            a.appendChild(lbl);
            a.addEventListener('click', () => playSFX('click'));
            a.addEventListener('mouseenter', () => playSFX('hover'));
            downloadsWrap.appendChild(a);
        });
        refreshSpotlightHosts(downloadsWrap);
    }
}

function updateCommunityModalLanguage() {
    const modal = document.getElementById('cp-detail-modal');
    if (!modal || !modal.classList.contains('is-open') || !cpActivePack) return [];
    const s = COMMUNITY_PACKS_I18N[currentLang] || COMMUNITY_PACKS_I18N.en;
    const targets = [];

    const closeBtn = document.getElementById('cp-modal-close');
    if (closeBtn) closeBtn.setAttribute('aria-label', s.close_aria);

    const verifiedEl = document.getElementById('cp-modal-verified');
    const verifiedTextEl = document.getElementById('cp-modal-verified-text');
    if (verifiedTextEl && verifiedEl && !verifiedEl.hidden) {
        verifiedTextEl.textContent = s.verified_badge;
        targets.push(verifiedTextEl);
    }

    const ui = (typeof SHARED_UI_STRINGS !== 'undefined' && (SHARED_UI_STRINGS[currentLang] || SHARED_UI_STRINGS.en)) || {};
    const metaLabelMap = {
        by: s.by_label,
        updated: s.updated_label,
        version: ui.cp_version_label || 'VER:',
        size: ui.cp_size_label || 'SIZE:',
        compat: ui.cp_compat_label || 'SAS4:'
    };
    modal.querySelectorAll('#cp-modal-meta .cp-meta-label').forEach((lbl) => {
        const kind = lbl.dataset.metaKind;
        if (kind && metaLabelMap[kind]) {
            lbl.textContent = metaLabelMap[kind] + ' ';
            targets.push(lbl);
        }
    });

    const previewPlaceholderEl = modal.querySelector('#cp-modal-preview .cp-preview-placeholder-text');
    if (previewPlaceholderEl) {
        previewPlaceholderEl.textContent = `[ ${s.no_preview} ]`;
        targets.push(previewPlaceholderEl);
    }

    const descEl = document.getElementById('cp-modal-desc');
    if (descEl) {
        descEl.textContent = resolveCommunityFullDescription(cpActivePack);
        targets.push(descEl);
    }

    const creditsEl = document.getElementById('cp-modal-credits');
    if (creditsEl && !creditsEl.hidden) {
        const creditsLabelEl = creditsEl.querySelector('.cp-credits-label');
        if (creditsLabelEl) {
            creditsLabelEl.textContent = s.credits_label + ' ';
            targets.push(creditsLabelEl);
        }
    }

    const reportTextEl = document.getElementById('cp-modal-report-text');
    if (reportTextEl) {
        reportTextEl.textContent = s.report_link;
        targets.push(reportTextEl);
    }

    const vtEl = document.getElementById('cp-modal-vt');
    const vtTextEl = document.getElementById('cp-modal-vt-text');
    if (vtTextEl && vtEl && !vtEl.hidden) {
        vtTextEl.textContent = s.virustotal_btn;
        targets.push(vtTextEl);
    }

    const listenRowEl = document.getElementById('cp-modal-listen-row');
    const listenTextEl = document.getElementById('cp-modal-listen-text');
    if (listenTextEl && listenRowEl && !listenRowEl.hidden) {
        listenTextEl.textContent = s.listen_btn;
        targets.push(listenTextEl);
    }

    modal.querySelectorAll('#cp-modal-downloads .i18n-label[data-is-generic="true"]').forEach((lbl) => {
        lbl.textContent = s.download_btn;
        targets.push(lbl);
    });

    const shareBtnEl = document.getElementById('cp-modal-share-btn');
    const shareTextEl = document.getElementById('cp-modal-share-text');
    if (shareBtnEl && !shareBtnEl.hidden) {
        const shareLbl = ui.share_pack_btn || 'LINK';
        shareBtnEl.setAttribute('aria-label', shareLbl);
        shareBtnEl.setAttribute('title', shareLbl);
        if (shareTextEl && !shareBtnEl.classList.contains('is-copied')) {
            shareTextEl.textContent = shareLbl;
            targets.push(shareTextEl);
        }
    }

    return targets;
}

function bindCommunityModalEvents() {
    if (cpModalBound) return;
    cpModalBound = true;
    const modal = document.getElementById('cp-detail-modal');
    const closeBtn = document.getElementById('cp-modal-close');
    if (!modal) return;

    refreshSpotlightHosts(modal);

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            playSFX('click');
            closeCommunityModal();
        });
        closeBtn.addEventListener('mouseenter', () => playSFX('hover'));
    }

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            playSFX('click');
            closeCommunityModal();
        }
    });

    const vtBtn = document.getElementById('cp-modal-vt');
    if (vtBtn) {
        vtBtn.addEventListener('click', () => playSFX('click'));
        vtBtn.addEventListener('mouseenter', () => playSFX('hover'));
    }

    const listenBtn = document.getElementById('cp-modal-listen-btn');
    if (listenBtn) {
        listenBtn.addEventListener('click', () => playSFX('click'));
        listenBtn.addEventListener('mouseenter', () => playSFX('hover'));
    }

    const shareBtn = document.getElementById('cp-modal-share-btn');
    const shareTextEl = document.getElementById('cp-modal-share-text');
    if (shareBtn) {
        shareBtn.addEventListener('click', () => {
            if (!cpActivePack || !cpActivePack.id) return;
            playSFX('click');
            const shareUrl = buildShareUrl(buildCommunityPackHash(cpActivePack.id));
            shareOrCopyUrl(shareUrl, String(cpActivePack.title || 'Community Pack'), shareBtn, shareTextEl);
        });
        shareBtn.addEventListener('mouseenter', () => playSFX('hover'));
    }

    document.addEventListener('keydown', (e) => {
        if (!modal.classList.contains('is-open')) return;
        if (e.key === 'Escape') {
            playSFX('click');
            closeCommunityModal();
        } else if (e.key === 'ArrowLeft' && typeof cpModalGalleryState.onStep === 'function') {
            cpModalGalleryState.onStep(-1);
        } else if (e.key === 'ArrowRight' && typeof cpModalGalleryState.onStep === 'function') {
            cpModalGalleryState.onStep(1);
        }
    });
}

function syncCommunityModalScrollLock() {
    const hasOpen = !!document.querySelector('.cp-modal-backdrop.is-open');
    document.documentElement.classList.toggle('cp-modal-open', hasOpen);
    document.body.classList.toggle('cp-modal-open', hasOpen);
    if (hasOpen) {
        document.body.style.overflow = 'hidden';
    } else {
        document.body.style.overflow = '';
    }
}

function resetCommunityModalScroll(modal) {
    if (!modal) return;
    modal.scrollTop = 0;
    const bodyEl = modal.querySelector('.cp-modal-body');
    if (bodyEl) bodyEl.scrollTop = 0;
    if (typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(() => {
            modal.scrollTop = 0;
            if (bodyEl) bodyEl.scrollTop = 0;
        });
    }
}

function openCommunityModal(pack, openerEl = null, options = {}) {
    const modal = document.getElementById('cp-detail-modal');
    if (!modal || !pack) return;
    if (typeof closeCommunitySubmitModal === 'function') closeCommunitySubmitModal(false);
    bindCommunityModalEvents();
    cpActivePack = pack;
    cpLastOpener = openerEl || document.activeElement;
    populateCommunityModal(pack);
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    syncCommunityModalScrollLock();
    resetCommunityModalScroll(modal);

    if (!options.skipHash && pack.id && currentMenuId === 'community_packs') {
        const deepHash = buildCommunityPackHash(pack.id);
        if (window.location.hash !== deepHash) {
            history.replaceState(
                { menuId: 'community_packs', packId: String(pack.id), idx: currentHistoryIdx },
                '',
                deepHash
            );
        }
    }

    const closeBtn = document.getElementById('cp-modal-close');
    if (closeBtn) {
        setTimeout(() => closeBtn.focus({ preventScroll: true }), 40);
    }
}

function closeCommunityModal(restoreFocus = true, options = {}) {
    const modal = document.getElementById('cp-detail-modal');
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    syncCommunityModalScrollLock();

    if (!options.skipHash && currentMenuId === 'community_packs' && parseAppHash(window.location.hash).packId) {
        history.replaceState(
            { menuId: 'community_packs', idx: currentHistoryIdx },
            '',
            '#community_packs'
        );
    }

    if (restoreFocus && cpLastOpener && typeof cpLastOpener.focus === 'function' && document.body.contains(cpLastOpener)) {
        cpLastOpener.focus({ preventScroll: true });
    }
    cpActivePack = null;
    cpLastOpener = null;
    cpModalGalleryState = { items: [], index: 0, onStep: null };
}

function populateCommunitySubmitModal() {
    const modal = document.getElementById('community-submit-modal');
    if (!modal) return;
    const s = COMMUNITY_PACKS_I18N[currentLang] || COMMUNITY_PACKS_I18N.en;

    const titleEl = document.getElementById('cp-submit-modal-title');
    const closeBtn = document.getElementById('cp-submit-modal-close');
    const listLabelEl = document.getElementById('cp-submit-checklist-label');
    const listEl = document.getElementById('cp-submit-checklist');
    const tplLabelEl = document.getElementById('cp-submit-template-label');
    const tplEl = document.getElementById('cp-submit-template');
    const copyBtn = document.getElementById('cp-submit-copy-btn');
    const copyTextEl = document.getElementById('cp-submit-copy-text');
    const joinLink = document.getElementById('cp-submit-join-link');
    const joinTextEl = document.getElementById('cp-submit-join-text');
    const discordBtn = document.getElementById('cp-submit-discord-btn');
    const discordTextEl = document.getElementById('cp-submit-discord-text');

    const isRulesTab = (typeof getCommunitySubmitActiveTab === 'function')
        ? getCommunitySubmitActiveTab() === 'rules'
        : false;
    if (titleEl) titleEl.textContent = isRulesTab ? (s.submit_modal_title_rules || '>_ RULES & DEMO') : s.submit_modal_title;
    if (closeBtn) closeBtn.setAttribute('aria-label', s.close_aria);
    if (listLabelEl) listLabelEl.textContent = s.submit_checklist_label;
    if (tplLabelEl) tplLabelEl.textContent = s.submit_template_label;
    if (tplEl) tplEl.textContent = COMMUNITY_SUBMIT_TEMPLATE;

    if (listEl) {
        listEl.innerHTML = '';
        const rules = Array.isArray(s.submit_checklist) ? s.submit_checklist : [];
        rules.forEach((ruleText) => {
            const li = document.createElement('li');
            li.textContent = ruleText;
            listEl.appendChild(li);
        });
    }

    if (copyTextEl) {
        copyTextEl.textContent = (copyBtn && copyBtn.classList.contains('is-copied'))
            ? s.copied_template
            : s.copy_template;
    }

    if (joinLink) joinLink.href = COMMUNITY_DISCORD_INVITE_URL;
    if (joinTextEl) joinTextEl.textContent = s.join_discord_btn;
    if (discordBtn) discordBtn.href = COMMUNITY_SUBMIT_URL;
    if (discordTextEl) discordTextEl.textContent = s.open_discord_btn;

    const demoLabelEl = document.getElementById('cp-submit-demo-label');
    const demoCaptionEl = document.getElementById('cp-submit-demo-caption');
    const demoVerifiedEl = document.getElementById('cp-demo-verified-text');
    const demoByEl = document.getElementById('cp-demo-by-label');
    const demoDescEl = document.getElementById('cp-demo-card-desc');
    const demoDetailsEl = document.getElementById('cp-demo-details-text');
    const demoDownloadEl = document.getElementById('cp-demo-download-text');

    if (demoLabelEl) demoLabelEl.textContent = s.submit_demo_label;
    if (demoCaptionEl) demoCaptionEl.textContent = s.submit_demo_caption;
    if (demoVerifiedEl) demoVerifiedEl.textContent = s.verified_badge;
    if (demoByEl) demoByEl.textContent = s.by_label;
    if (demoDescEl) demoDescEl.textContent = s.demo_card_desc;
    if (demoDetailsEl) demoDetailsEl.textContent = s.details_btn;
    if (demoDownloadEl) demoDownloadEl.textContent = s.download_btn;

    if (typeof updateCommunitySubmitFormLanguage === 'function') {
        updateCommunitySubmitFormLanguage();
    }
}

function updateCommunitySubmitModalLanguage() {
    const modal = document.getElementById('community-submit-modal');
    if (!modal || !modal.classList.contains('is-open')) return [];
    const s = COMMUNITY_PACKS_I18N[currentLang] || COMMUNITY_PACKS_I18N.en;
    const targets = [];

    const titleEl = document.getElementById('cp-submit-modal-title');
    const closeBtn = document.getElementById('cp-submit-modal-close');
    const listLabelEl = document.getElementById('cp-submit-checklist-label');
    const listEl = document.getElementById('cp-submit-checklist');
    const tplLabelEl = document.getElementById('cp-submit-template-label');
    const copyBtn = document.getElementById('cp-submit-copy-btn');
    const copyTextEl = document.getElementById('cp-submit-copy-text');
    const joinTextEl = document.getElementById('cp-submit-join-text');
    const discordTextEl = document.getElementById('cp-submit-discord-text');

    if (closeBtn) closeBtn.setAttribute('aria-label', s.close_aria);

    if (titleEl) {
        const isRulesTab = (typeof getCommunitySubmitActiveTab === 'function')
            ? getCommunitySubmitActiveTab() === 'rules'
            : false;
        titleEl.textContent = isRulesTab ? (s.submit_modal_title_rules || '>_ RULES & DEMO') : s.submit_modal_title;
        targets.push(titleEl);
    }
    if (listLabelEl) {
        listLabelEl.textContent = s.submit_checklist_label;
        targets.push(listLabelEl);
    }

    if (listEl) {
        const rules = Array.isArray(s.submit_checklist) ? s.submit_checklist : [];
        const existingItems = listEl.querySelectorAll('li');
        if (existingItems.length === rules.length) {
            rules.forEach((ruleText, idx) => {
                existingItems[idx].textContent = ruleText;
                targets.push(existingItems[idx]);
            });
        } else {
            listEl.innerHTML = '';
            rules.forEach((ruleText) => {
                const li = document.createElement('li');
                li.textContent = ruleText;
                listEl.appendChild(li);
                targets.push(li);
            });
        }
    }

    if (tplLabelEl) {
        tplLabelEl.textContent = s.submit_template_label;
        targets.push(tplLabelEl);
    }
    if (copyTextEl) {
        copyTextEl.textContent = (copyBtn && copyBtn.classList.contains('is-copied'))
            ? s.copied_template
            : s.copy_template;
        targets.push(copyTextEl);
    }
    if (joinTextEl) {
        joinTextEl.textContent = s.join_discord_btn;
        targets.push(joinTextEl);
    }
    if (discordTextEl) {
        discordTextEl.textContent = s.open_discord_btn;
        targets.push(discordTextEl);
    }

    const demoLabelEl = document.getElementById('cp-submit-demo-label');
    const demoCaptionEl = document.getElementById('cp-submit-demo-caption');
    const demoVerifiedEl = document.getElementById('cp-demo-verified-text');
    const demoByEl = document.getElementById('cp-demo-by-label');
    const demoDescEl = document.getElementById('cp-demo-card-desc');
    const demoDetailsEl = document.getElementById('cp-demo-details-text');
    const demoDownloadEl = document.getElementById('cp-demo-download-text');

    if (demoLabelEl) { demoLabelEl.textContent = s.submit_demo_label; targets.push(demoLabelEl); }
    if (demoCaptionEl) { demoCaptionEl.textContent = s.submit_demo_caption; targets.push(demoCaptionEl); }
    if (demoVerifiedEl) { demoVerifiedEl.textContent = s.verified_badge; targets.push(demoVerifiedEl); }
    if (demoByEl) { demoByEl.textContent = s.by_label; targets.push(demoByEl); }
    if (demoDescEl) { demoDescEl.textContent = s.demo_card_desc; targets.push(demoDescEl); }
    if (demoDetailsEl) { demoDetailsEl.textContent = s.details_btn; targets.push(demoDetailsEl); }
    if (demoDownloadEl) { demoDownloadEl.textContent = s.download_btn; targets.push(demoDownloadEl); }

    if (typeof updateCommunitySubmitFormLanguage === 'function') {
        const formTargets = updateCommunitySubmitFormLanguage();
        if (Array.isArray(formTargets)) {
            formTargets.forEach((t) => targets.push(t));
        }
    }

    return targets;
}

function copyCommunityTemplate() {
    const copyBtn = document.getElementById('cp-submit-copy-btn');
    const copyTextEl = document.getElementById('cp-submit-copy-text');
    const s = COMMUNITY_PACKS_I18N[currentLang] || COMMUNITY_PACKS_I18N.en;

    const markCopied = () => {
        if (copyBtn) copyBtn.classList.add('is-copied');
        if (copyTextEl) copyTextEl.textContent = s.copied_template;
        if (cpCopyResetTimer) clearTimeout(cpCopyResetTimer);
        cpCopyResetTimer = setTimeout(() => {
            cpCopyResetTimer = null;
            const ns = COMMUNITY_PACKS_I18N[currentLang] || COMMUNITY_PACKS_I18N.en;
            if (copyBtn) copyBtn.classList.remove('is-copied');
            if (copyTextEl) copyTextEl.textContent = ns.copy_template;
        }, 2000);
    };

    const fallbackCopy = () => {
        const ta = document.createElement('textarea');
        ta.value = COMMUNITY_SUBMIT_TEMPLATE;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        ta.style.top = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand('copy');
            markCopied();
        } catch (_) {
            // ignore copy failure in restricted contexts
        }
        ta.remove();
    };

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(COMMUNITY_SUBMIT_TEMPLATE)
            .then(markCopied)
            .catch(fallbackCopy);
    } else {
        fallbackCopy();
    }
}

function bindCommunitySubmitModalEvents() {
    if (cpSubmitModalBound) return;
    cpSubmitModalBound = true;
    const modal = document.getElementById('community-submit-modal');
    const closeBtn = document.getElementById('cp-submit-modal-close');
    const copyBtn = document.getElementById('cp-submit-copy-btn');
    const joinLink = document.getElementById('cp-submit-join-link');
    const discordBtn = document.getElementById('cp-submit-discord-btn');
    if (!modal) return;

    refreshSpotlightHosts(modal);

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            playSFX('click');
            closeCommunitySubmitModal();
        });
        closeBtn.addEventListener('mouseenter', () => playSFX('hover'));
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            playSFX('click');
            copyCommunityTemplate();
        });
        copyBtn.addEventListener('mouseenter', () => playSFX('hover'));
    }

    [joinLink, discordBtn].forEach((el) => {
        if (!el) return;
        el.addEventListener('click', () => playSFX('click'));
        el.addEventListener('mouseenter', () => playSFX('hover'));
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            playSFX('click');
            closeCommunitySubmitModal();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('is-open')) {
            playSFX('click');
            closeCommunitySubmitModal();
        }
    });
}

function openCommunitySubmitModal(openerEl = null) {
    const modal = document.getElementById('community-submit-modal');
    if (!modal) return;
    closeCommunityModal(false);
    bindCommunitySubmitModalEvents();
    cpSubmitLastOpener = openerEl || document.activeElement;
    populateCommunitySubmitModal();
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    syncCommunityModalScrollLock();
    resetCommunityModalScroll(modal);
    if (typeof onCommunitySubmitModalOpen === 'function') {
        onCommunitySubmitModalOpen();
    }
    resetCommunityModalScroll(modal);
    const closeBtn = document.getElementById('cp-submit-modal-close');
    if (closeBtn) {
        setTimeout(() => closeBtn.focus({ preventScroll: true }), 40);
    }
}

function closeCommunitySubmitModal(restoreFocus = true) {
    const modal = document.getElementById('community-submit-modal');
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    syncCommunityModalScrollLock();
    if (typeof onCommunitySubmitModalClose === 'function') {
        onCommunitySubmitModalClose();
    }
    if (restoreFocus && cpSubmitLastOpener && typeof cpSubmitLastOpener.focus === 'function' && document.body.contains(cpSubmitLastOpener)) {
        cpSubmitLastOpener.focus({ preventScroll: true });
    }
    cpSubmitLastOpener = null;
}

function renderCommunityPacks(section) {
    const lang = translations[currentLang] || translations.en;
    const s = COMMUNITY_PACKS_I18N[currentLang] || COMMUNITY_PACKS_I18N.en;
    bindCommunityModalEvents();

    const state = {
        packs: [],
        loaded: false,
        error: false,
        query: '',
        platform: 'all',
        tag: 'all',
        renderedCards: [],
        renderedState: null,
        slideshowCleanups: []
    };

    const cleanupSlideshows = () => {
        while (state.slideshowCleanups.length > 0) {
            const fn = state.slideshowCleanups.pop();
            if (typeof fn === 'function') fn();
        }
    };

    section.innerHTML = `
        ${mobileBackTopHTML(lang.btn_back)}
        <div class="header"><h1>${s.title}</h1></div>

        <div class="cp-container" data-lang-scramble="force">
            <div class="cp-info-bar">
                <div class="cp-info-content">
                    <div class="cp-info-label" id="cp-info-label"></div>
                    <p class="cp-disclaimer" id="cp-disclaimer"></p>
                </div>
                <div class="cp-info-actions">
                    <button type="button" class="btn cp-action-btn evo-spotlight-host" id="cp-submit-btn">
                        <span class="spot-border-fx" aria-hidden="true"></span>
                        <span class="i18n-label" id="cp-submit-text"></span>
                    </button>
                    <button type="button" class="share-link-btn evo-spotlight-host" id="cp-share-archive-btn" data-share-hash="#community_packs" aria-label="LINK">
                        <span class="spot-border-fx" aria-hidden="true"></span>
                        <i class="fas fa-link share-link-icon" aria-hidden="true"></i>
                        <span class="share-btn-label" data-ui-key="share_archive_btn"></span>
                    </button>
                    <a href="${COMMUNITY_REPORT_URL}" class="cp-report-link" id="cp-report-top" target="_blank" rel="noopener noreferrer">
                        <span class="cp-report-prefix" aria-hidden="true">[!]</span>
                        <span id="cp-report-top-text"></span>
                    </a>
                </div>
            </div>

            <div class="cp-toolbar">
                <div class="cp-search-wrap">
                    <span class="cp-search-prefix" aria-hidden="true">&gt;_</span>
                    <input type="search" class="cp-search-input" id="cp-search-input" autocomplete="off" spellcheck="false">
                    <span class="cp-count-badge" id="cp-count-badge"></span>
                </div>
                <div class="cp-filters-row">
                    <div class="cp-filter-group">
                        <span class="cp-filter-label" id="cp-plat-label"></span>
                        <div class="cp-filter-btns" id="cp-plat-filters" role="group">
                            <button type="button" class="cp-filter-btn evo-spotlight-host is-active" data-platform="all"><span class="spot-border-fx" aria-hidden="true"></span><span class="cp-btn-txt"></span></button>
                            <button type="button" class="cp-filter-btn evo-spotlight-host" data-platform="pc"><span class="spot-border-fx" aria-hidden="true"></span><span class="cp-btn-txt"></span></button>
                            <button type="button" class="cp-filter-btn evo-spotlight-host" data-platform="android"><span class="spot-border-fx" aria-hidden="true"></span><span class="cp-btn-txt"></span></button>
                            <button type="button" class="cp-filter-btn evo-spotlight-host" data-platform="sas4plus"><span class="spot-border-fx" aria-hidden="true"></span><span class="cp-btn-txt"></span></button>
                        </div>
                    </div>
                    <div class="cp-filter-group">
                        <span class="cp-filter-label" id="cp-tag-label"></span>
                        <div class="cp-filter-btns" id="cp-tag-filters" role="group">
                            <button type="button" class="cp-filter-btn evo-spotlight-host is-active" data-tag="all"><span class="spot-border-fx" aria-hidden="true"></span><span class="cp-btn-txt"></span></button>
                            <button type="button" class="cp-filter-btn evo-spotlight-host" data-tag="weapon"><span class="spot-border-fx" aria-hidden="true"></span><span class="cp-btn-txt"></span></button>
                            <button type="button" class="cp-filter-btn evo-spotlight-host" data-tag="armor"><span class="spot-border-fx" aria-hidden="true"></span><span class="cp-btn-txt"></span></button>
                            <button type="button" class="cp-filter-btn evo-spotlight-host" data-tag="sfx"><span class="spot-border-fx" aria-hidden="true"></span><span class="cp-btn-txt"></span></button>
                            <button type="button" class="cp-filter-btn evo-spotlight-host" data-tag="music"><span class="spot-border-fx" aria-hidden="true"></span><span class="cp-btn-txt"></span></button>
                            <button type="button" class="cp-filter-btn evo-spotlight-host" data-tag="skins"><span class="spot-border-fx" aria-hidden="true"></span><span class="cp-btn-txt"></span></button>
                            <button type="button" class="cp-filter-btn evo-spotlight-host" data-tag="ui"><span class="spot-border-fx" aria-hidden="true"></span><span class="cp-btn-txt"></span></button>
                            <button type="button" class="cp-filter-btn evo-spotlight-host" data-tag="enhanced"><span class="spot-border-fx" aria-hidden="true"></span><span class="cp-btn-txt"></span></button>
                            <button type="button" class="cp-filter-btn evo-spotlight-host" data-tag="visual"><span class="spot-border-fx" aria-hidden="true"></span><span class="cp-btn-txt"></span></button>
                            <button type="button" class="cp-filter-btn evo-spotlight-host" data-tag="meme"><span class="spot-border-fx" aria-hidden="true"></span><span class="cp-btn-txt"></span></button>
                        </div>
                    </div>
                </div>
            </div>

            <div class="community-grid" id="community-grid"></div>
        </div>

        <div class="back-btn-wrapper">
            <a href="#" class="btn" id="back-to-misc-from-cp"><span class="i18n-label">${lang.btn_back}</span></a>
        </div>
    `;

    const gridEl = section.querySelector('#community-grid');
    const searchInput = section.querySelector('#cp-search-input');
    const countBadge = section.querySelector('#cp-count-badge');

    const handleBackToMisc = (e) => {
        e.preventDefault();
        playSFX('click');
        cleanupSlideshows();
        closeCommunityModal(false);
        closeCommunitySubmitModal(false);
        if (cpOpenedFromMisc && window.history.length > 1) {
            cpOpenedFromMisc = false;
            history.back();
        } else {
            showMenu('misc_main', section, { direction: 'back' });
        }
    };

    const submitTopBtn = section.querySelector('#cp-submit-btn');
    if (submitTopBtn) {
        submitTopBtn.addEventListener('click', () => {
            playSFX('click');
            openCommunitySubmitModal(submitTopBtn);
        });
        submitTopBtn.addEventListener('mouseenter', () => playSFX('hover'));
    }

    if (typeof bindShareButtons === 'function') {
        bindShareButtons(section);
    }

    const mobileBackBtn = section.querySelector('.btn-mobile-back');
    if (mobileBackBtn) mobileBackBtn.onclick = handleBackToMisc;
    const bottomBackBtn = section.querySelector('#back-to-misc-from-cp');
    if (bottomBackBtn) bottomBackBtn.onclick = handleBackToMisc;

    const applyStaticTexts = () => {
        const l = translations[currentLang] || translations.en;
        const ns = COMMUNITY_PACKS_I18N[currentLang] || COMMUNITY_PACKS_I18N.en;
        const targets = [];

        const mobBackLbl = setSpotlightLabel(mobileBackBtn, l.btn_back);
        if (mobBackLbl) targets.push(mobBackLbl);

        const h1 = section.querySelector('.header h1');
        if (h1) { h1.textContent = ns.title; targets.push(h1); }

        const infoLabel = section.querySelector('#cp-info-label');
        if (infoLabel) { infoLabel.textContent = ns.info_label; targets.push(infoLabel); }

        const disclaimer = section.querySelector('#cp-disclaimer');
        if (disclaimer) { disclaimer.textContent = ns.disclaimer; targets.push(disclaimer); }

        const submitTxt = section.querySelector('#cp-submit-text');
        if (submitTxt) { submitTxt.textContent = ns.submit_btn; targets.push(submitTxt); }

        const reportTxt = section.querySelector('#cp-report-top-text');
        if (reportTxt) { reportTxt.textContent = ns.report_link; targets.push(reportTxt); }

        const shareArchiveBtn = section.querySelector('#cp-share-archive-btn');
        if (shareArchiveBtn) shareArchiveBtn.dataset.shareTitle = ns.title;

        if (typeof updateShareButtonsLanguage === 'function') {
            updateShareButtonsLanguage(section, targets);
        }

        if (searchInput) searchInput.placeholder = ns.search_placeholder;

        const platLabel = section.querySelector('#cp-plat-label');
        if (platLabel) { platLabel.textContent = ns.platform_label; targets.push(platLabel); }

        const tagLabel = section.querySelector('#cp-tag-label');
        if (tagLabel) { tagLabel.textContent = ns.tag_label; targets.push(tagLabel); }

        const platMap = {
            all: ns.filter_all,
            pc: ns.filter_pc,
            android: ns.filter_android,
            sas4plus: ns.filter_sas4plus
        };
        section.querySelectorAll('#cp-plat-filters .cp-filter-btn').forEach((btn) => {
            const txtEl = btn.querySelector('.cp-btn-txt');
            if (txtEl) {
                txtEl.textContent = platMap[btn.dataset.platform] || btn.dataset.platform;
                targets.push(txtEl);
            }
        });

        const tagMap = {
            all: ns.filter_all,
            weapon: ns.filter_weapon,
            armor: ns.filter_armor,
            sfx: ns.filter_sfx,
            music: ns.filter_music,
            skins: ns.filter_skins,
            ui: ns.filter_ui,
            enhanced: ns.filter_enhanced,
            visual: ns.filter_visual,
            meme: ns.filter_meme
        };
        section.querySelectorAll('#cp-tag-filters .cp-filter-btn').forEach((btn) => {
            const txtEl = btn.querySelector('.cp-btn-txt');
            if (txtEl) {
                txtEl.textContent = tagMap[btn.dataset.tag] || btn.dataset.tag;
                targets.push(txtEl);
            }
        });

        const backLbl = setSpotlightLabel(bottomBackBtn, l.btn_back);
        if (backLbl) targets.push(backLbl);

        return targets;
    };

    const renderStateMessage = (kind, statusCode, text, actionLabel = '', onAction = null, href = '') => {
        cleanupSlideshows();
        gridEl.innerHTML = '';
        state.renderedCards = [];
        const box = document.createElement('div');
        box.className = 'cp-state-box';

        const codeEl = document.createElement('div');
        codeEl.className = 'cp-state-code';
        codeEl.textContent = `[ ${statusCode} ]`;

        const msg = document.createElement('p');
        msg.className = 'cp-state-text';
        msg.textContent = text;

        box.appendChild(codeEl);
        box.appendChild(msg);

        let actionLabelEl = null;
        if (actionLabel) {
            if (href) {
                const a = document.createElement('a');
                a.href = href;
                a.target = '_blank';
                a.rel = 'noopener noreferrer';
                a.className = 'btn cp-action-btn evo-spotlight-host';
                const fx = document.createElement('span');
                fx.className = 'spot-border-fx';
                fx.setAttribute('aria-hidden', 'true');
                const lbl = document.createElement('span');
                lbl.className = 'i18n-label';
                lbl.textContent = actionLabel;
                actionLabelEl = lbl;
                a.appendChild(fx);
                a.appendChild(lbl);
                box.appendChild(a);
            } else if (typeof onAction === 'function') {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'btn cp-action-btn evo-spotlight-host';
                const fx = document.createElement('span');
                fx.className = 'spot-border-fx';
                fx.setAttribute('aria-hidden', 'true');
                const lbl = document.createElement('span');
                lbl.className = 'i18n-label';
                lbl.textContent = actionLabel;
                actionLabelEl = lbl;
                btn.appendChild(fx);
                btn.appendChild(lbl);
                btn.addEventListener('click', () => {
                    playSFX('click');
                    onAction();
                });
                box.appendChild(btn);
            }
        }

        state.renderedState = { kind, textEl: msg, actionLabelEl };
        gridEl.appendChild(box);
        refreshSpotlightHosts(gridEl);
    };

    const renderGrid = () => {
        const ns = COMMUNITY_PACKS_I18N[currentLang] || COMMUNITY_PACKS_I18N.en;
        if (!state.loaded) {
            if (countBadge) countBadge.textContent = '';
            renderStateMessage('loading', 'LOADING', ns.loading);
            return;
        }
        if (state.error) {
            if (countBadge) countBadge.textContent = '';
            renderStateMessage('error', 'LOAD_ERROR', ns.load_error);
            return;
        }
        if (state.packs.length === 0) {
            if (countBadge) countBadge.textContent = '[ 0 / 0 ]';
            renderStateMessage('empty', 'ARCHIVE_EMPTY', ns.empty_archive, ns.submit_btn, () => {
                const trigger = section.querySelector('#cp-submit-btn');
                openCommunitySubmitModal(trigger);
            });
            return;
        }

        const q = state.query.trim().toLowerCase();
        const filtered = state.packs.filter((pack) => {
            if (!pack || typeof pack !== 'object') return false;
            if (state.platform !== 'all') {
                const plats = Array.isArray(pack.platforms) ? pack.platforms.map(normalizeCommunityPlatformKey) : [];
                if (!plats.includes(state.platform)) return false;
            }
            if (state.tag !== 'all') {
                const tags = Array.isArray(pack.tags) ? pack.tags.map(normalizeCommunityTagKey) : [];
                if (!tags.includes(state.tag)) return false;
            }
            if (q) {
                const title = String(pack.title || '').toLowerCase();
                const author = String(pack.author || '').toLowerCase();
                if (!title.includes(q) && !author.includes(q)) return false;
            }
            return true;
        });

        if (countBadge) {
            countBadge.textContent = `[ ${filtered.length} / ${state.packs.length} ]`;
        }

        if (filtered.length === 0) {
            renderStateMessage('no_results', 'NO_MATCH', ns.no_results, ns.reset_filters, () => {
                state.query = '';
                state.platform = 'all';
                state.tag = 'all';
                if (searchInput) searchInput.value = '';
                section.querySelectorAll('#cp-plat-filters .cp-filter-btn').forEach((b) => {
                    b.classList.toggle('is-active', b.dataset.platform === 'all');
                });
                section.querySelectorAll('#cp-tag-filters .cp-filter-btn').forEach((b) => {
                    b.classList.toggle('is-active', b.dataset.tag === 'all');
                });
                renderGrid();
            });
            return;
        }

        cleanupSlideshows();
        gridEl.innerHTML = '';
        state.renderedState = null;
        state.renderedCards = [];
        filtered.forEach((pack) => {
            const cardEl = document.createElement('article');
            cardEl.className = 'cp-card evo-spotlight-host';

            const spotFx = document.createElement('span');
            spotFx.className = 'spot-border-fx';
            spotFx.setAttribute('aria-hidden', 'true');
            cardEl.appendChild(spotFx);

            const previewBtn = document.createElement('button');
            previewBtn.type = 'button';
            previewBtn.className = 'cp-card-preview-btn';
            previewBtn.setAttribute('aria-label', String(pack.title || ns.details_btn));
            const previewRefs = createCommunityPreviewBox(pack, ns.no_preview);
            previewBtn.appendChild(previewRefs.box);
            previewBtn.addEventListener('click', () => {
                playSFX('click');
                openCommunityModal(pack, previewBtn);
            });
            cardEl.appendChild(previewBtn);

            state.slideshowCleanups.push(attachCommunityCardSlideshow(cardEl, pack, previewRefs));

            const bodyEl = document.createElement('div');
            bodyEl.className = 'cp-card-body';

            const headEl = document.createElement('div');
            headEl.className = 'cp-card-head';

            const titleRow = document.createElement('div');
            titleRow.className = 'cp-card-title-row';

            const titleEl = document.createElement('h3');
            titleEl.className = 'cp-card-title';
            titleEl.textContent = String(pack.title || 'Untitled Pack');
            titleRow.appendChild(titleEl);

            let verifiedTextEl = null;
            if (pack.verified) {
                const verBadge = document.createElement('span');
                verBadge.className = 'cp-badge-verified';
                const verText = document.createElement('span');
                verText.textContent = ns.verified_badge;
                verifiedTextEl = verText;
                verBadge.appendChild(verText);
                titleRow.appendChild(verBadge);
            }
            headEl.appendChild(titleRow);

            const metaRow = document.createElement('div');
            metaRow.className = 'cp-card-meta';

            const authorWrap = document.createElement('span');
            authorWrap.className = 'cp-meta-item';
            const authorPrefix = document.createElement('span');
            authorPrefix.className = 'cp-meta-label';
            authorPrefix.textContent = ns.by_label + ' ';
            authorWrap.appendChild(authorPrefix);

            const authorSpan = document.createElement('span');
            authorSpan.className = 'community-author-name';
            authorSpan.textContent = String(pack.author || 'Unknown');
            authorWrap.appendChild(authorSpan);
            metaRow.appendChild(authorWrap);

            if (pack.updated) {
                const dateEl = document.createElement('span');
                dateEl.className = 'cp-card-date';
                dateEl.textContent = String(pack.updated);
                metaRow.appendChild(dateEl);
            }
            headEl.appendChild(metaRow);
            bodyEl.appendChild(headEl);

            const badgesRow = document.createElement('div');
            badgesRow.className = 'cp-card-badges';
            badgesRow.appendChild(createCommunityBadgesFragment(pack, true));
            bodyEl.appendChild(badgesRow);

            const uiExtra = (typeof SHARED_UI_STRINGS !== 'undefined' && (SHARED_UI_STRINGS[currentLang] || SHARED_UI_STRINGS.en)) || {};
            const extraChips = [];
            const pushExtraChip = (kind, labelText, valueText) => {
                const v = String(valueText || '').trim();
                if (!v) return;
                extraChips.push({ kind, labelText, v });
            };
            if (pack.version) pushExtraChip('version', uiExtra.cp_version_label || 'VER:', pack.version);
            if (pack.fileSize) pushExtraChip('size', uiExtra.cp_size_label || 'SIZE:', pack.fileSize);
            if (shouldShowCompatibleMeta(pack)) pushExtraChip('compat', uiExtra.cp_compat_label || 'COMPAT:', pack.compatible);

            const extraMetaLabelEls = [];
            if (extraChips.length > 0) {
                const extraRow = document.createElement('div');
                extraRow.className = 'cp-card-extra-meta';
                extraChips.forEach((chip) => {
                    const chipEl = document.createElement('span');
                    chipEl.className = 'cp-meta-chip';
                    const lblEl = document.createElement('span');
                    lblEl.className = 'cp-meta-chip-label';
                    lblEl.dataset.metaKind = chip.kind;
                    lblEl.textContent = chip.labelText + ' ';
                    const valEl = document.createElement('span');
                    valEl.textContent = chip.v;
                    chipEl.appendChild(lblEl);
                    chipEl.appendChild(valEl);
                    extraRow.appendChild(chipEl);
                    extraMetaLabelEls.push(lblEl);
                });
                bodyEl.appendChild(extraRow);
            }

            const descEl = document.createElement('p');
            descEl.className = 'cp-card-desc';
            descEl.textContent = resolveCommunityShortDescription(pack);
            bodyEl.appendChild(descEl);

            const actionsRow = document.createElement('div');
            actionsRow.className = 'cp-card-actions';

            const detailsBtn = document.createElement('button');
            detailsBtn.type = 'button';
            detailsBtn.className = 'cp-card-btn cp-card-btn-secondary evo-spotlight-host';
            const dFx = document.createElement('span');
            dFx.className = 'spot-border-fx';
            dFx.setAttribute('aria-hidden', 'true');
            const dLbl = document.createElement('span');
            dLbl.textContent = ns.details_btn;
            detailsBtn.appendChild(dFx);
            detailsBtn.appendChild(dLbl);
            detailsBtn.addEventListener('click', () => {
                playSFX('click');
                openCommunityModal(pack, detailsBtn);
            });
            detailsBtn.addEventListener('mouseenter', () => playSFX('hover'));
            actionsRow.appendChild(detailsBtn);

            const downloads = getCommunityDownloads(pack);
            let downloadLabelEl = null;
            if (downloads.length > 1) {
                const dlBtn = document.createElement('button');
                dlBtn.type = 'button';
                dlBtn.className = 'cp-card-btn cp-card-btn-primary evo-spotlight-host';
                const dlFx = document.createElement('span');
                dlFx.className = 'spot-border-fx';
                dlFx.setAttribute('aria-hidden', 'true');
                const dlLbl = document.createElement('span');
                dlLbl.textContent = ns.download_btn;
                downloadLabelEl = dlLbl;
                dlBtn.appendChild(dlFx);
                dlBtn.appendChild(dlLbl);
                dlBtn.addEventListener('click', () => {
                    playSFX('click');
                    openCommunityModal(pack, dlBtn);
                });
                dlBtn.addEventListener('mouseenter', () => playSFX('hover'));
                actionsRow.appendChild(dlBtn);
            } else if (downloads.length === 1) {
                const dlBtn = document.createElement('a');
                dlBtn.className = 'cp-card-btn cp-card-btn-primary evo-spotlight-host';
                dlBtn.href = downloads[0].url;
                dlBtn.target = '_blank';
                dlBtn.rel = 'noopener noreferrer';
                const dlFx = document.createElement('span');
                dlFx.className = 'spot-border-fx';
                dlFx.setAttribute('aria-hidden', 'true');
                const dlLbl = document.createElement('span');
                dlLbl.textContent = ns.download_btn;
                downloadLabelEl = dlLbl;
                dlBtn.appendChild(dlFx);
                dlBtn.appendChild(dlLbl);
                dlBtn.addEventListener('click', () => playSFX('click'));
                dlBtn.addEventListener('mouseenter', () => playSFX('hover'));
                actionsRow.appendChild(dlBtn);
            }

            const footerStack = document.createElement('div');
            footerStack.className = 'cp-card-footer-stack';
            footerStack.appendChild(actionsRow);

            const listenUrl = getCommunityListenUrl(pack);
            let listenLabelEl = null;
            if (listenUrl) {
                const listenBtn = document.createElement('a');
                listenBtn.className = 'cp-card-btn cp-card-listen-btn evo-spotlight-host';
                listenBtn.href = listenUrl;
                listenBtn.target = '_blank';
                listenBtn.rel = 'noopener noreferrer';
                const lFx = document.createElement('span');
                lFx.className = 'spot-border-fx';
                lFx.setAttribute('aria-hidden', 'true');
                const lLbl = document.createElement('span');
                lLbl.className = 'cp-listen-label';
                lLbl.textContent = ns.listen_btn;
                listenLabelEl = lLbl;
                listenBtn.appendChild(lFx);
                listenBtn.appendChild(lLbl);
                listenBtn.addEventListener('click', () => playSFX('click'));
                listenBtn.addEventListener('mouseenter', () => playSFX('hover'));
                footerStack.appendChild(listenBtn);
            }

            state.renderedCards.push({
                pack,
                previewBtn,
                verifiedTextEl,
                authorLabelEl: authorPrefix,
                extraMetaLabelEls,
                descEl,
                detailsLabelEl: dLbl,
                downloadLabelEl,
                listenLabelEl
            });

            bodyEl.appendChild(footerStack);
            cardEl.appendChild(bodyEl);
            gridEl.appendChild(cardEl);
        });

        refreshSpotlightHosts(gridEl);
    };

    const updateGridLanguageInPlace = () => {
        const ns = COMMUNITY_PACKS_I18N[currentLang] || COMMUNITY_PACKS_I18N.en;
        const targets = [];

        if (state.renderedState) {
            const { kind, textEl, actionLabelEl } = state.renderedState;
            if (textEl) {
                if (kind === 'loading') textEl.textContent = ns.loading;
                else if (kind === 'error') textEl.textContent = ns.load_error;
                else if (kind === 'empty') textEl.textContent = ns.empty_archive;
                else if (kind === 'no_results') textEl.textContent = ns.no_results;
                targets.push(textEl);
            }
            if (actionLabelEl) {
                if (kind === 'empty') actionLabelEl.textContent = ns.submit_btn;
                else if (kind === 'no_results') actionLabelEl.textContent = ns.reset_filters;
                targets.push(actionLabelEl);
            }
            return targets;
        }

        state.renderedCards.forEach((entry) => {
            if (!entry) return;
            if (entry.previewBtn) {
                const placeholderEl = entry.previewBtn.querySelector('.cp-preview-placeholder-text');
                if (placeholderEl) {
                    placeholderEl.textContent = `[ ${ns.no_preview} ]`;
                    targets.push(placeholderEl);
                }
            }
            if (entry.verifiedTextEl) {
                entry.verifiedTextEl.textContent = ns.verified_badge;
                targets.push(entry.verifiedTextEl);
            }
            if (entry.authorLabelEl) {
                entry.authorLabelEl.textContent = ns.by_label + ' ';
                targets.push(entry.authorLabelEl);
            }
            if (Array.isArray(entry.extraMetaLabelEls) && entry.extraMetaLabelEls.length > 0) {
                const uiExtra = (typeof SHARED_UI_STRINGS !== 'undefined' && (SHARED_UI_STRINGS[currentLang] || SHARED_UI_STRINGS.en)) || {};
                const extraMap = {
                    version: uiExtra.cp_version_label || 'VER:',
                    size: uiExtra.cp_size_label || 'SIZE:',
                    compat: uiExtra.cp_compat_label || 'SAS4:'
                };
                entry.extraMetaLabelEls.forEach((lblEl) => {
                    const kind = lblEl.dataset.metaKind;
                    if (kind && extraMap[kind]) {
                        lblEl.textContent = extraMap[kind] + ' ';
                        targets.push(lblEl);
                    }
                });
            }
            if (entry.descEl) {
                entry.descEl.textContent = resolveCommunityShortDescription(entry.pack);
                targets.push(entry.descEl);
            }
            if (entry.detailsLabelEl) {
                entry.detailsLabelEl.textContent = ns.details_btn;
                targets.push(entry.detailsLabelEl);
            }
            if (entry.downloadLabelEl) {
                entry.downloadLabelEl.textContent = ns.download_btn;
                targets.push(entry.downloadLabelEl);
            }
            if (entry.listenLabelEl) {
                entry.listenLabelEl.textContent = ns.listen_btn;
                targets.push(entry.listenLabelEl);
            }
        });

        return targets;
    };

    if (searchInput) {
        searchInput.addEventListener('input', () => {
            state.query = searchInput.value;
            renderGrid();
        });
    }

    section.querySelectorAll('#cp-plat-filters .cp-filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            playSFX('click');
            state.platform = btn.dataset.platform || 'all';
            section.querySelectorAll('#cp-plat-filters .cp-filter-btn').forEach((b) => {
                b.classList.toggle('is-active', b === btn);
            });
            renderGrid();
        });
        btn.addEventListener('mouseenter', () => playSFX('hover'));
    });

    section.querySelectorAll('#cp-tag-filters .cp-filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            playSFX('click');
            state.tag = btn.dataset.tag || 'all';
            section.querySelectorAll('#cp-tag-filters .cp-filter-btn').forEach((b) => {
                b.classList.toggle('is-active', b === btn);
            });
            renderGrid();
        });
        btn.addEventListener('mouseenter', () => playSFX('hover'));
    });

    applyStaticTexts();
    renderGrid();

    section._updateLanguage = () => {
        const staticTargets = applyStaticTexts();
        const gridTargets = updateGridLanguageInPlace();
        return staticTargets.concat(gridTargets);
    };

    loadCommunityPacks()
        .then((data) => {
            state.packs = data;
            state.loaded = true;
            state.error = false;
            if (!section.isConnected) return;
            renderGrid();

            if (cpPendingDeepLinkPackId) {
                const wantedId = cpPendingDeepLinkPackId;
                cpPendingDeepLinkPackId = '';
                const matched = findCommunityPackById(data, wantedId);
                if (matched) {
                    openCommunityModal(matched, null, { skipHash: true });
                } else if (parseAppHash(window.location.hash).packId) {
                    history.replaceState(
                        { menuId: 'community_packs', idx: currentHistoryIdx },
                        '',
                        '#community_packs'
                    );
                }
            }
        })
        .catch(() => {
            cpPendingDeepLinkPackId = '';
            state.loaded = true;
            state.error = true;
            if (section.isConnected) renderGrid();
        });
}
