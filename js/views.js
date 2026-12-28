/* ============================================================================
   EVOLUTION | TERMINAL — Рендереры вкладок и гайдов (views.js)
   ============================================================================ */

/* ============================================================================
   [07] НАВИГАЦИЯ И РЕНДЕРЕРЫ РАЗДЕЛОВ
   ============================================================================ */
function openSmoothLightbox(card, isNight = false) {
    const imgSrc = card.getAttribute('data-full');
    const imgCap = card.getAttribute('data-caption');
    const thumbImg = card.querySelector('img');

    playSFX('click');
    document.querySelectorAll('.smooth-lightbox').forEach(el => el.remove());

    const rect = thumbImg ? thumbImg.getBoundingClientRect() : card.getBoundingClientRect();
    const lightbox = document.createElement('div');
    lightbox.className = `smooth-lightbox ${isNight ? 'is-night' : 'is-evo'}`;
    lightbox.innerHTML = `
        <div class="smooth-lightbox-inner">
            <div class="smooth-lightbox-top">
                <span>${imgCap}</span>
                <button type="button" class="smooth-lightbox-close">[X]</button>
            </div>
            <div class="smooth-lightbox-img-box">
                <img src="${imgSrc}" alt="${imgCap}">
            </div>
        </div>
    `;

    document.body.appendChild(lightbox);
    if (typeof window.ensureCursorOnTop === 'function') window.ensureCursorOnTop();

    const inner = lightbox.querySelector('.smooth-lightbox-inner');
    const topBar = lightbox.querySelector('.smooth-lightbox-top');

    const deltaX = (rect.left + rect.width / 2) - (window.innerWidth / 2);
    const deltaY = (rect.top + rect.height / 2) - (window.innerHeight / 2);
    const targetWidth = Math.min(window.innerWidth * 0.88, 1280);
    const startScale = Math.max(0.15, Math.min(0.95, rect.width / targetWidth));

    inner.style.transition = 'none';
    inner.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(${startScale})`;
    inner.style.opacity = '0.2';
    topBar.style.opacity = '0';
    inner.offsetHeight;

    requestAnimationFrame(() => {
        lightbox.classList.add('is-open');
        inner.style.transition = 'transform 0.36s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease';
        inner.style.transform = 'translate(0px, 0px) scale(1)';
        inner.style.opacity = '1';
        topBar.style.transition = 'opacity 0.25s ease 0.14s';
        topBar.style.opacity = '1';
    });

    let isClosing = false;
    const onEsc = (ev) => { if (ev.key === 'Escape') closeLightbox(); };

    const closeLightbox = () => {
        if (isClosing) return;
        isClosing = true;
        playSFX('click');

        const currentRect = thumbImg ? thumbImg.getBoundingClientRect() : card.getBoundingClientRect();
        const curDeltaX = (currentRect.left + currentRect.width / 2) - (window.innerWidth / 2);
        const curDeltaY = (currentRect.top + currentRect.height / 2) - (window.innerHeight / 2);
        const curScale = Math.max(0.15, Math.min(0.95, currentRect.width / targetWidth));

        lightbox.classList.remove('is-open');
        topBar.style.transition = 'opacity 0.12s ease';
        topBar.style.opacity = '0';

        inner.style.transition = 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.24s ease';
        inner.style.transform = `translate(${curDeltaX}px, ${curDeltaY}px) scale(${curScale})`;
        inner.style.opacity = '0';

        document.removeEventListener('keydown', onEsc);
        setTimeout(() => lightbox.remove(), 310);
    };

    document.addEventListener('keydown', onEsc);
    lightbox.onclick = (ev) => {
        if (ev.target === lightbox || ev.target.closest('.smooth-lightbox-close')) closeLightbox();
    };
}

function getYoutubeEmbedHTML(url) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    const videoId = (match && match[2].length === 11) ? match[2] : null;
    if (!videoId) return `<p style="color:red;">Error: Invalid Video ID</p>`;

    return `
        <div class="video-wrapper">
            <div class="video-container">
                <iframe
                    src="https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&origin=${window.location.origin}"
                    style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 1;"
                    frameborder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerpolicy="strict-origin-when-cross-origin"
                    allowfullscreen>
                </iframe>
            </div>
        </div>
    `;
}

function mobileBackTopHTML(backText, isNight = false) {
    return `
        <div class="mobile-back-top">
            <a href="#" class="btn ${isNight ? 'btn-night ' : ''}btn-mobile-back" onclick="event.preventDefault(); history.back();">
                <i class="fas fa-chevron-left"></i> <span class="i18n-label">${backText}</span>
            </a>
        </div>
    `;
}

function renderShareBarHTML(hashPath, titleText = '', isNight = false) {
    const ui = SHARED_UI_STRINGS[currentLang] || SHARED_UI_STRINGS.en;
    const safeHash = String(hashPath || '').replace(/"/g, '&quot;');
    const safeTitle = String(titleText || '').replace(/"/g, '&quot;');
    const safeLabel = String(ui.share_btn || 'LINK').replace(/"/g, '&quot;');
    return `
        <button type="button" class="share-link-btn header-share-btn ${isNight ? 'is-night ' : ''}evo-spotlight-host" data-share-hash="${safeHash}" data-share-title="${safeTitle}" aria-label="${safeLabel}" title="${safeLabel}">
            <span class="spot-border-fx" aria-hidden="true"></span>
            <i class="fas fa-link share-link-icon" aria-hidden="true"></i>
            <span class="share-btn-label" data-ui-key="share_btn">${ui.share_btn}</span>
        </button>
    `;
}

function bindShareButtons(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll('.share-link-btn[data-share-hash]').forEach((btn) => {
        if (btn.dataset.shareBound === '1') return;
        btn.dataset.shareBound = '1';
        btn.addEventListener('click', () => {
            playSFX('click');
            const hash = btn.dataset.shareHash || '';
            const title = btn.dataset.shareTitle || document.title;
            const lbl = btn.querySelector('.share-btn-label');
            shareOrCopyUrl(buildShareUrl(hash), title, btn, lbl);
        });
        btn.addEventListener('mouseenter', () => playSFX('hover'));
    });
}

function updateShareButtonsLanguage(rootEl, targets) {
    if (!rootEl) return;
    const ui = SHARED_UI_STRINGS[currentLang] || SHARED_UI_STRINGS.en;
    rootEl.querySelectorAll('.share-btn-label[data-ui-key]').forEach((lbl) => {
        const key = lbl.dataset.uiKey;
        const btn = lbl.closest('button');
        if (btn && key && ui[key]) {
            btn.setAttribute('aria-label', ui[key]);
            btn.setAttribute('title', ui[key]);
        }
        if (btn && btn.classList.contains('is-copied')) return;
        if (key && ui[key]) {
            lbl.textContent = ui[key];
            if (Array.isArray(targets)) targets.push(lbl);
        }
    });
}

function enhanceGuidePaneWithChecklistAndCopy(paneEl) {
    if (!paneEl) return null;
    const ui = SHARED_UI_STRINGS[currentLang] || SHARED_UI_STRINGS.en;

    // Wrap each .code-path with a copy button
    paneEl.querySelectorAll('.code-path').forEach((pathEl) => {
        if (pathEl.parentElement && pathEl.parentElement.classList.contains('code-path-row')) return;
        const rawPath = (pathEl.textContent || '').trim();
        const row = document.createElement('div');
        row.className = 'code-path-row';
        pathEl.parentNode.insertBefore(row, pathEl);
        row.appendChild(pathEl);

        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'code-path-copy-btn evo-spotlight-host';
        const fx = document.createElement('span');
        fx.className = 'spot-border-fx';
        fx.setAttribute('aria-hidden', 'true');
        const lbl = document.createElement('span');
        lbl.className = 'code-path-copy-label';
        lbl.dataset.uiKey = 'copy_path';
        lbl.textContent = ui.copy_path;
        copyBtn.appendChild(fx);
        copyBtn.appendChild(lbl);
        copyBtn.addEventListener('click', () => {
            playSFX('click');
            const curUi = SHARED_UI_STRINGS[currentLang] || SHARED_UI_STRINGS.en;
            copyTextWithFeedback(rawPath, copyBtn, lbl, curUi.copied_path, curUi.copy_path);
        });
        copyBtn.addEventListener('mouseenter', () => playSFX('hover'));
        row.appendChild(copyBtn);
    });

    return {
        updateLanguage(targets) {
            const curUi = SHARED_UI_STRINGS[currentLang] || SHARED_UI_STRINGS.en;
            paneEl.querySelectorAll('.code-path-copy-label').forEach((lbl) => {
                const btn = lbl.closest('button');
                if (btn && btn.classList.contains('is-copied')) return;
                lbl.textContent = curUi.copy_path;
                if (Array.isArray(targets)) targets.push(lbl);
            });
        }
    };
}

function renderEvoMain(section) {
    const lang = translations[currentLang];
    section.innerHTML = `
        <div class="header"><h1>${lang.evo_header}</h1></div>
        <div class="card sub-card" id="go-download">
            <h2>${lang.btn_download}</h2>
            <div class="tag-info evolution-tag">STABLE</div>
        </div>
        <div class="card sub-card" id="go-about-evo">
            <h2>${lang.btn_about}</h2>
            <div class="tag-info skin-tag">INFO</div>
        </div>
        <div class="back-btn-wrapper">
            <a href="#" class="btn" id="back-to-start"><span class="i18n-label">${lang.btn_back}</span></a>
        </div>
    `;

    section.querySelector('#go-download').onclick = () => showMenu('download', section);
    section.querySelector('#go-about-evo').onclick = () => showMenu('evo_about_article', section);
    section.querySelector('#back-to-start').onclick = (e) => { e.preventDefault(); history.back(); };

    section._updateLanguage = () => {
        const l = translations[currentLang];
        const headerH1 = section.querySelector('.header h1');
        const dlTitle = section.querySelector('#go-download h2');
        const aboutTitle = section.querySelector('#go-about-evo h2');
        const backBtn = section.querySelector('#back-to-start');

        if (headerH1) headerH1.innerHTML = l.evo_header;
        if (dlTitle) dlTitle.innerText = l.btn_download;
        if (aboutTitle) aboutTitle.innerText = l.btn_about;
        const backLbl = setSpotlightLabel(backBtn, l.btn_back);

        return [headerH1, dlTitle, aboutTitle, backLbl].filter(Boolean);
    };
}

function renderEvoAbout(section) {
    const lang = translations[currentLang];
    const subHeaderTop = "EVolution Pack — Dark-Aqua / Equipments & Skins / SFX-Pack";
    const authorCredit = "By [EV] Energizer";

    const evoContent = {
        ru: {
            introTitle: "ОБЗОР ПРОЕКТА",
            p1: "<b>EVolution Pack</b> — это масштабное визуальное переосмысление SAS: Zombie Assault 4. Если вам хотелось увидеть в игре свежий взгляд, проработанные скины и обновлённую атмосферу — этот пак создан именно для этого.",
            p2: "Проект начинался как моя самая первая личная модификация «для себя», но со временем вырос в полноценную серию текстур-паков с поддержкой сообщества, фирменной тёмно-бирюзовой темой <b>Dark-Aqua</b>, переработкой снаряжения и адаптацией для <b>SAS4 Plus mod</b>.",
            archivesTitle: "МОДУЛЬНАЯ СТРУКТУРА АРХИВОВ",
            archives: [
                {
                    name: "EVolution Pack (Full)",
                    tags: ["THEME & SKINS", "PC & Android"],
                    desc: "Оригинальный полный комплект для ПК и Android: объединяет тёмно-бирюзовый интерфейс Dark-Aqua, переработанную броню и скины оружия в одном паке без разделений. Идеально для тех, кто хочет получить максимум изменений сразу."
                },
                {
                    name: "Dark-Aqua EVolution",
                    tags: ["THEME ONLY", "PC"],
                    desc: "Модуль, изменяющий исключительно интерфейс, меню, фон и иконки в фирменный тёмно-бирюзовый стиль Dark-Aqua. Оружие и броня остаются в оригинальном виде."
                },
                {
                    name: "Equipment & Weapons EVolution",
                    tags: ["SKINS ONLY", "PC"],
                    desc: "Набор текстур, затрагивающий только вооружение и экипировку. Отличный выбор для тех, кто хочет обновить внешний вид арсенала, сохранив стандартный интерфейс игры."
                },
                {
                    name: "EVolution Pack — SAS4 Plus mod",
                    tags: ["THEME & SKINS", "PC & Android"],
                    desc: "Универсальный архив для SAS4 Plus mod, включающий полный набор темы и скинов. Подходит как для ПК, так и для Android-версии мода без необходимости ручной замены игровых файлов."
                }
            ],
            galleryTitle: "СКРИНШОТЫ ИЗ ИГРЫ",
            screenshots: [
                { src: "assets/img/evolution/evo_preview1.jpg", caption: "FIG.01 // СТАРТОВЫЙ ЭКРАН В СТИЛЕ DARK-AQUA" },
                { src: "assets/img/evolution/evo_preview2.jpg", caption: "FIG.02 // ДЕМОНСТРАЦИЯ ОБНОВЛЁННОГО СКИНА ОРУЖИЯ" },
                { src: "assets/img/evolution/evo_preview3.jpg", caption: "FIG.03 // ДЕМОНСТРАЦИЯ ПЕРЕРАБОТАННОЙ БРОНИ" },
                { src: "assets/img/evolution/evo_preview4.jpg", caption: "FIG.04 // ЭЛИТНЫЙ ИНВЕНТАРЬ" },
                { src: "assets/img/evolution/evo_preview5.jpg", caption: "FIG.05 // БОЕВОЙ ИНТЕРФЕЙС И СКИНЫ В МАТЧЕ" }
            ],
            footerTitle: "ГОТОВЫ ОБНОВИТЬ СВОЙ SAS4?",
            footerNote: "Поддерживаются оригинальные версии для PC (Steam) и Android, а также SAS4 Plus mod.",
            btnGoDl: "ПЕРЕЙТИ К ЗАГРУЗКЕ"
        },
        en: {
            introTitle: "PROJECT OVERVIEW",
            p1: "<b>EVolution Pack</b> is a complete visual overhaul for SAS: Zombie Assault 4. If you ever wanted something fresh in SAS4 — custom skins, redesigned gear, and a clean dark-aqua atmosphere — this pack was built for you.",
            p2: "This pack started as my very first personal project made just for myself, but over time it evolved into a full collection featuring the signature <b>Dark-Aqua</b> UI theme, custom equipment, and adapted support for the <b>SAS4 Plus mod</b>.",
            archivesTitle: "MODULAR ARCHIVE BREAKDOWN",
            archives: [
                {
                    name: "EVolution Pack (Full)",
                    tags: ["THEME & SKINS", "PC & Android"],
                    desc: "The original all-in-one texture pack for both PC and Android, combining the Dark-Aqua interface with redesigned armor and weapon skins. Perfect for players who want the complete visual transformation."
                },
                {
                    name: "Dark-Aqua EVolution",
                    tags: ["THEME ONLY", "PC"],
                    desc: "Changes only the user interface, menus, backgrounds, and icons into the signature dark-aqua style while keeping all weapons and armor vanilla."
                },
                {
                    name: "Equipment & Weapons EVolution",
                    tags: ["SKINS ONLY", "PC"],
                    desc: "Focuses strictly on weapon and armor textures. Great for players who want upgraded gear visuals while keeping the classic game UI intact."
                },
                {
                    name: "EVolution Pack — SAS4 Plus mod",
                    tags: ["THEME & SKINS", "PC & Android"],
                    desc: "Universal texture pack archive adapted for the SAS4 Plus mod, combining both the Dark-Aqua theme and equipment skins. Compatible with both PC and Android versions of the mod."
                }
            ],
            galleryTitle: "IN-GAME SCREENSHOTS",
            screenshots: [
                { src: "assets/img/evolution/evo_preview1.jpg", caption: "FIG.01 // DARK-AQUA STARTUP SCREEN" },
                { src: "assets/img/evolution/evo_preview2.jpg", caption: "FIG.02 // CUSTOM WEAPON SKIN SHOWCASE" },
                { src: "assets/img/evolution/evo_preview3.jpg", caption: "FIG.03 // REDESIGNED ARMOR PIECE SHOWCASE" },
                { src: "assets/img/evolution/evo_preview4.jpg", caption: "FIG.04 // ELITE INVENTORY UI" },
                { src: "assets/img/evolution/evo_preview5.jpg", caption: "FIG.05 // IN-MATCH HUD & GAMEPLAY VISUALS" }
            ],
            footerTitle: "READY TO UPGRADE YOUR SAS4?",
            footerNote: "Available for vanilla PC (Steam), Android, and the SAS4 Plus mod.",
            btnGoDl: "GO TO DOWNLOADS"
        },
        es: {
            introTitle: "RESUMEN DEL PROYECTO",
            p1: "<b>EVolution Pack</b> es una renovación visual completa para SAS: Zombie Assault 4. Si alguna vez quisiste algo nuevo en SAS4 — skins detalladas, equipo rediseñado y una atmósfera Dark-Aqua — este paquete es para ti.",
            p2: "Este paquete comenzó como mi primer proyecto personal, pero con el tiempo creció hasta convertirse en una colección completa con la interfaz <b>Dark-Aqua</b>, equipamiento personalizado y soporte adaptado para <b>SAS4 Plus mod</b>.",
            archivesTitle: "ESTRUCTURA MODULAR DE ARCHIVOS",
            archives: [
                {
                    name: "EVolution Pack (Full)",
                    tags: ["THEME & SKINS", "PC & Android"],
                    desc: "El paquete original todo en uno para PC y Android que combina la interfaz Dark-Aqua con skins de armas y armaduras. Perfecto para quienes quieren la experiencia completa."
                },
                {
                    name: "Dark-Aqua EVolution",
                    tags: ["THEME ONLY", "PC"],
                    desc: "Cambia únicamente la interfaz, menús, fondos e iconos al estilo Dark-Aqua, manteniendo las armas y armaduras originales."
                },
                {
                    name: "Equipment & Weapons EVolution",
                    tags: ["SKINS ONLY", "PC"],
                    desc: "Se centra exclusivamente en las texturas de armas y armaduras. Ideal si deseas mejorar el arsenal conservando la interfaz clásica."
                },
                {
                    name: "EVolution Pack — SAS4 Plus mod",
                    tags: ["THEME & SKINS", "PC & Android"],
                    desc: "Archivo universal adaptado para SAS4 Plus mod que incluye tanto el tema Dark-Aqua como las skins de equipo. Compatible con las versiones de PC y Android del mod."
                }
            ],
            galleryTitle: "CAPTURAS DEL JUEGO",
            screenshots: [
                { src: "assets/img/evolution/evo_preview1.jpg", caption: "FIG.01 // PANTALLA DE INICIO DARK-AQUA" },
                { src: "assets/img/evolution/evo_preview2.jpg", caption: "FIG.02 // MUESTRA DE SKIN DE ARMA" },
                { src: "assets/img/evolution/evo_preview3.jpg", caption: "FIG.03 // MUESTRA DE ARMADURA REDISEÑADA" },
                { src: "assets/img/evolution/evo_preview4.jpg", caption: "FIG.04 // INVENTARIO ÉLITE" },
                { src: "assets/img/evolution/evo_preview5.jpg", caption: "FIG.05 // INTERFAZ Y SKINS EN PARTIDA" }
            ],
            footerTitle: "¿LISTO PARA ACTUALIZAR TU SAS4?",
            footerNote: "Disponible para PC (Steam), Android y SAS4 Plus mod.",
            btnGoDl: "IR A DESCARGAS"
        }
    };

    const t = evoContent[currentLang] || evoContent.en;
    const glowSpan = (text) => `<span style="color: var(--current-accent); text-shadow: 0 0 10px var(--current-accent);">${text}</span>`;

    const archivesHTML = t.archives.map(item => `
        <div class="evo-archive-card">
            <div class="evo-archive-top">
                <span class="evo-archive-name">${item.name}</span>
                <div class="evo-archive-badges">
                    ${item.tags.map(tag => `<span class="evo-archive-badge">${tag}</span>`).join('')}
                </div>
            </div>
            <p class="evo-archive-desc">${item.desc}</p>
        </div>
    `).join('');

    const galleryHTML = t.screenshots.map(shot => `
        <div class="evo-shot-card" data-full="${shot.src}" data-caption="${shot.caption}">
            <div class="evo-shot-img-wrap">
                <img src="${shot.src}" alt="${shot.caption}" loading="lazy" onerror="this.closest('.evo-shot-card').style.display='none'">
                <div class="evo-shot-zoom-hint"><i class="fas fa-search-plus"></i></div>
            </div>
            <div class="evo-shot-caption">${shot.caption}</div>
        </div>
    `).join('');

    section.innerHTML = `
        ${mobileBackTopHTML(lang.btn_back)}
        <div class="evo-article-full-scroll">
            <div class="header evo-article-header">
                <div class="evo-article-avatar-ring">
                    <img src="assets/img/ui/VK_AVATAR.png" alt="EVolution Pack">
                </div>
                <h1>${glowSpan('EV')}olution ${glowSpan('Pa')}ck</h1>
                <div class="evo-article-subtitle">${subHeaderTop}</div>
                <div class="evo-article-author">${authorCredit}</div>
            </div>

            <div class="article-content evo-article-body">
                <div class="evo-article-intro selectable-text">
                    <div class="evo-section-label"><i class="fas fa-info-circle"></i> <span class="i18n-label">${t.introTitle}</span></div>
                    <p class="evo-intro-p1">${t.p1}</p>
                    <p class="evo-intro-p2">${t.p2}</p>
                </div>

                <div class="evo-section-label evo-archives-label"><i class="fas fa-layer-group"></i> <span class="i18n-label">${t.archivesTitle}</span></div>
                <div class="evo-archives-grid selectable-text">${archivesHTML}</div>

                <div class="evo-section-label evo-gallery-label"><i class="fas fa-camera"></i> <span class="i18n-label">${t.galleryTitle}</span></div>
                <div class="evo-screenshots-grid">${galleryHTML}</div>

                <div class="evo-article-cta selectable-text">
                    <h3>${t.footerTitle}</h3>
                    <p>${t.footerNote}</p>
                    <a href="#" class="btn evo-cta-btn" id="evo-article-go-dl">
                        <i class="fas fa-download"></i> <span class="i18n-label">${t.btnGoDl}</span>
                    </a>
                </div>
            </div>

            <div class="back-btn-wrapper">
                <a href="#" class="btn" id="back-to-main-from-article"><span class="i18n-label">${lang.btn_back}</span></a>
            </div>
        </div>
    `;

    section.querySelectorAll('.evo-shot-card').forEach(card => {
        card.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            openSmoothLightbox(card, false);
        };
    });

    section.querySelector('#evo-article-go-dl').onclick = (e) => {
        e.preventDefault();
        showMenu('download', section);
    };
    section.querySelector('#back-to-main-from-article').onclick = (e) => {
        e.preventDefault();
        history.back();
    };

    section._updateLanguage = () => {
        const l = translations[currentLang];
        const nt = evoContent[currentLang] || evoContent.en;
        const targets = [];

        const mobBackLbl = setSpotlightLabel(section.querySelector('.btn-mobile-back'), l.btn_back);
        if (mobBackLbl) targets.push(mobBackLbl);

        const introLbl = section.querySelector('.evo-article-intro .evo-section-label .i18n-label');
        if (introLbl) { introLbl.textContent = nt.introTitle; targets.push(introLbl); }

        const p1 = section.querySelector('.evo-intro-p1');
        const p2 = section.querySelector('.evo-intro-p2');
        if (p1) { p1.innerHTML = nt.p1; targets.push(p1); }
        if (p2) { p2.innerHTML = nt.p2; targets.push(p2); }

        const archLbl = section.querySelector('.evo-archives-label .i18n-label');
        if (archLbl) { archLbl.textContent = nt.archivesTitle; targets.push(archLbl); }

        section.querySelectorAll('.evo-archive-card').forEach((cardEl, idx) => {
            const item = nt.archives[idx];
            if (!item) return;
            const nameEl = cardEl.querySelector('.evo-archive-name');
            const descEl = cardEl.querySelector('.evo-archive-desc');
            if (nameEl) { nameEl.textContent = item.name; targets.push(nameEl); }
            if (descEl) { descEl.textContent = item.desc; targets.push(descEl); }
            const badges = cardEl.querySelectorAll('.evo-archive-badge');
            badges.forEach((b, bIdx) => {
                if (item.tags[bIdx]) { b.textContent = item.tags[bIdx]; targets.push(b); }
            });
        });

        const galLbl = section.querySelector('.evo-gallery-label .i18n-label');
        if (galLbl) { galLbl.textContent = nt.galleryTitle; targets.push(galLbl); }

        section.querySelectorAll('.evo-shot-card').forEach((shotEl, idx) => {
            const shot = nt.screenshots[idx];
            if (!shot) return;
            shotEl.setAttribute('data-caption', shot.caption);
            const img = shotEl.querySelector('img');
            if (img) img.alt = shot.caption;
            const cap = shotEl.querySelector('.evo-shot-caption');
            if (cap) { cap.textContent = shot.caption; targets.push(cap); }
        });

        const ctaH3 = section.querySelector('.evo-article-cta h3');
        const ctaP = section.querySelector('.evo-article-cta p');
        if (ctaH3) { ctaH3.textContent = nt.footerTitle; targets.push(ctaH3); }
        if (ctaP) { ctaP.textContent = nt.footerNote; targets.push(ctaP); }

        const dlLbl = setSpotlightLabel(section.querySelector('#evo-article-go-dl'), nt.btnGoDl);
        if (dlLbl) targets.push(dlLbl);

        const backLbl = setSpotlightLabel(section.querySelector('#back-to-main-from-article'), l.btn_back);
        if (backLbl) targets.push(backLbl);

        return targets;
    };
}

function renderDownloadMenu(section) {
    const lang = translations[currentLang];
    section.innerHTML = `
        ${mobileBackTopHTML(lang.btn_back)}
        <div class="header header-has-share"><h1>${lang.select_file}</h1>${renderShareBarHTML('#download', 'EVolution Pack — Download')}</div>

        <div class="expand-container" style="width:100%; display:flex; flex-direction:column; align-items:center;">
            <div class="card sub-card" id="main-pack-trigger" style="position: relative;">
                <div class="platform-tags" style="position: absolute; top: 8px; right: 8px; display: flex; gap: 4px; pointer-events: none;">
                    <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(0, 255, 216, 0.5); color: #00ffd8; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">PC</span>
                    <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(255, 157, 0, 0.5); color: #ff9d00; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">Android</span>
                    <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(255, 215, 0, 0.5); color: #ffd700; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">SAS4+</span>
                </div>
                <h2>EVolution Pack</h2>
                <div class="tag-info evolution-tag">${lang.tag_theme_skins}</div>
            </div>
            <div class="platform-drawer" id="platforms">
                <div class="platform-drawer-inner">
                    <div class="mini-platform-btn" onclick="openExternalSafe('https://drive.google.com/file/d/1Qw3G5LnlaEteiOD51bF1Oy1uh2A63R9O/view?usp=drive_link')">PC</div>
                    <div class="mini-platform-btn" onclick="openExternalSafe('https://drive.google.com/file/d/19GXDO7E-SCvKzvF9ZIklORNZ1xmfN8dC/view?usp=drive_link')">ANDROID</div>
                    <div class="mini-platform-btn" onclick="openExternalSafe('https://drive.google.com/file/d/1at3sqvMh9IcsiJt3Pn8aRvbRPQlSMo7_/view?usp=drive_link')">SAS4 PLUS</div>
                </div>
            </div>
        </div>

        <div class="card sub-card" id="dl-dark-aqua-card" onclick="openExternalSafe('https://drive.google.com/file/d/1cdFySQJEFkNO4x36GO-y4YcZvnWCIQxz/view?usp=drive_link')" style="position: relative;">
            <div class="platform-tags" style="position: absolute; top: 8px; right: 8px; pointer-events: none;">
                <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(0, 255, 216, 0.5); color: #00ffd8; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">PC</span>
            </div>
            <h2>Dark-Aqua</h2>
            <div class="tag-info theme-tag">${lang.tag_theme_only}</div>
        </div>

        <div class="card sub-card" id="dl-skins-card" onclick="openExternalSafe('https://drive.google.com/file/d/1WdR-eB83XePCYBPATInek2FTfpAIkxJB/view?usp=drive_link')" style="position: relative;">
            <div class="platform-tags" style="position: absolute; top: 8px; right: 8px; pointer-events: none;">
                <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(0, 255, 216, 0.5); color: #00ffd8; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">PC</span>
            </div>
            <h2>Equipments & Skins</h2>
            <div class="tag-info skin-tag">${lang.tag_skins_only}</div>
        </div>

        <div class="back-btn-wrapper"><a href="#" class="btn" id="back-to-evo"><span class="i18n-label">${lang.btn_back}</span></a></div>
    `;

    bindShareButtons(section);
    section.querySelector('#main-pack-trigger').onclick = () => {
        togglePlatformDrawer(section.querySelector('#platforms'));
        playSFX('click');
    };
    section.querySelector('#back-to-evo').onclick = (e) => { e.preventDefault(); history.back(); };

    section._updateLanguage = () => {
        const l = translations[currentLang];
        const targets = [];
        const mobBackLbl = setSpotlightLabel(section.querySelector('.btn-mobile-back'), l.btn_back);
        if (mobBackLbl) targets.push(mobBackLbl);

        const headerH1 = section.querySelector('.header h1');
        if (headerH1) { headerH1.innerHTML = l.select_file; targets.push(headerH1); }

        const tag1 = section.querySelector('#main-pack-trigger .tag-info');
        const tag2 = section.querySelector('#dl-dark-aqua-card .tag-info');
        const tag3 = section.querySelector('#dl-skins-card .tag-info');
        if (tag1) { tag1.textContent = l.tag_theme_skins; targets.push(tag1); }
        if (tag2) { tag2.textContent = l.tag_theme_only; targets.push(tag2); }
        if (tag3) { tag3.textContent = l.tag_skins_only; targets.push(tag3); }

        updateShareButtonsLanguage(section, targets);

        const backLbl = setSpotlightLabel(section.querySelector('#back-to-evo'), l.btn_back);
        if (backLbl) targets.push(backLbl);

        return targets;
    };
}

function renderMiscMain(section) {
    const lang = translations[currentLang];
    const localStrings = {
        ru: {
            title: "СИСТЕМА_ДАННЫХ_MISC",
            sfx_btn: "SFX-ПАК",
            inst_btn: "ИНСТРУКЦИЯ ПО УСТАНОВКЕ",
            guide_old: "По старинке",
            guide_qol: "SAS4-Plus mod (QoL)",
            qol_btn: "SAS4 Plus МОД",
            ny_btn: "НОВОГОДНИЙ ПАК",
            steam_btn: "КАСТОМИЗАЦИЯ STEAM",
            community_btn: "ПАКИ СООБЩЕСТВА",
            community_desc: "Архив текстур-паков и модов от игроков: скины, UI, SFX и фильтры.",
            community_tag: "ARCHIVE"
        },
        en: {
            title: "MISC_DATA_SYSTEM",
            sfx_btn: "SFX-Pack",
            inst_btn: "INSTALLATION GUIDE",
            guide_old: "Classic Way",
            guide_qol: "SAS4-Plus mod (QoL)",
            qol_btn: "SAS4 Plus MOD",
            ny_btn: "NEW YEAR PACK",
            steam_btn: "STEAM CUSTOMIZE",
            community_btn: "COMMUNITY PACKS",
            community_desc: "Archive of player-made texture packs and mods: skins, UI, SFX, and filters.",
            community_tag: "ARCHIVE"
        },
        es: {
            title: "SISTEMA_DE_DATOS_MISC",
            sfx_btn: "SFX-Pack",
            inst_btn: "GUÍA DE INSTALACIÓN",
            guide_old: "Método Clásico",
            guide_qol: "SAS4-Plus mod (QoL)",
            qol_btn: "SAS4 Plus MOD",
            ny_btn: "PACK DE AÑO NUEVO",
            steam_btn: "PERSONALIZAR STEAM",
            community_btn: "PAQUETES DE LA COMUNIDAD",
            community_desc: "Archivo de paquetes de texturas y mods de la comunidad: skins, UI, SFX y filtros.",
            community_tag: "ARCHIVE"
        }
    };
    const s = localStrings[currentLang] || localStrings.en;

    section.innerHTML = `
        ${mobileBackTopHTML(lang.btn_back)}
        <div class="header"><h1>${s.title}</h1></div>

        <div class="expand-container" style="width:100%; display:flex; flex-direction:column; align-items:center; gap: 15px;">
            <div style="width: 100%; display: flex; flex-direction: column; align-items: center;">
                <div class="card sub-card aqua-glow" id="misc-guide-trigger" style="width: 100%; padding: 20px 15px; text-align: center;">
                    <h2 data-i18n="misc_inst_btn" style="margin: 0 0 15px 0;">${s.inst_btn}</h2>
                    <div class="tag-info evolution-tag" style="margin: 0 auto;">DOCS</div>
                </div>

                <div class="platform-drawer" id="guide-options-drawer">
                    <div class="platform-drawer-inner">
                        <div class="mini-platform-btn" id="btn-guide-old"><span class="i18n-label">${s.guide_old}</span></div>
                        <div class="mini-platform-btn" id="btn-guide-qol"><span class="i18n-label">${s.guide_qol}</span></div>
                    </div>
                </div>
            </div>

            <div class="card sub-card aqua-glow" id="qol-mod-trigger" style="width: 100%; padding: 20px 15px; position: relative; text-align: center;">
                <div class="platform-tags" style="position: absolute; top: 8px; right: 8px; display: flex; gap: 4px; pointer-events: none;">
                    <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(0, 255, 216, 0.5); color: #00ffd8; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">PC</span>
                    <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(255, 157, 0, 0.5); color: #ff9d00; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">Android</span>
                </div>
                <h2 data-i18n="misc_qol_btn" style="margin: 0 0 15px 0;">${s.qol_btn}</h2>
                <div class="tag-info evolution-tag" style="margin: 0 auto;">Texture Packs</div>
            </div>

            <div style="width: 100%; display: flex; flex-direction: column; align-items: center;">
                <div class="card sub-card aqua-glow" id="ny-pack-trigger" style="width: 100%; padding: 20px 15px; position: relative; text-align: center;">
                    <div class="platform-tags" style="position: absolute; top: 8px; right: 8px; display: flex; gap: 4px; pointer-events: none;">
                        <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(0, 255, 216, 0.5); color: #00ffd8; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">PC</span>
                        <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(255, 157, 0, 0.5); color: #ff9d00; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">Android</span>
                    </div>
                    <h2 data-i18n="misc_ny_btn" style="margin: 0 0 15px 0;">${s.ny_btn}</h2>
                    <div id="season-tag-main" class="tag-info tag-season">
                        <i class="fas fa-snowflake"></i> <span>SEASON</span>
                    </div>
                </div>

                <div class="platform-drawer" id="ny-platforms">
                    <div class="platform-drawer-inner">
                        <div class="mini-platform-btn" onclick="openExternalSafe('https://drive.google.com/file/d/1zQdaMpYY8EtXITAhSXVN8l6YgH5hyvAl/view?usp=drive_link')">PC</div>
                        <div class="mini-platform-btn" onclick="openExternalSafe('https://drive.google.com/file/d/1OgIYHkroQPnPtbmTgjNoKWWb-WdF0kuo/view?usp=drive_link')">ANDROID</div>
                        <div class="mini-platform-btn" style="min-width: 120px;" onclick="openExternalSafe('https://drive.google.com/file/d/1ONF7vnk8qx3G8Z21T8Uuo5qd0cSDbbRJ/view')">SAS4 PLUS</div>
                    </div>
                </div>
            </div>

            <div class="card sub-card aqua-glow" id="sfx-menu-trigger" style="width: 100%; padding: 20px 15px; position: relative; text-align: center;">
                <div class="platform-tags" style="position: absolute; top: 8px; right: 8px; display: flex; gap: 4px; pointer-events: none;">
                    <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(0, 255, 216, 0.5); color: #00ffd8; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">PC</span>
                    <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(255, 157, 0, 0.5); color: #ff9d00; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">Android</span>
                </div>
                <h2 data-i18n="misc_sfx_btn" style="margin: 0 0 15px 0;">${s.sfx_btn}</h2>
                <div class="tag-info tag-sounds" style="margin: 0 auto;">SOUNDS</div>
            </div>

            <div class="card sub-card aqua-glow" id="steam-cust-trigger" style="width: 100%; padding: 20px 15px; position: relative; text-align: center;">
                <div class="platform-tags" style="position: absolute; top: 8px; right: 8px; pointer-events: none;">
                    <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(0, 255, 216, 0.5); color: #00ffd8; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">PC</span>
                </div>
                <h2 data-i18n="misc_steam_btn" style="margin: 0 0 15px 0;">${s.steam_btn}</h2>
                <div class="tag-info evolution-tag" style="margin: 0 auto;">STEAM</div>
            </div>

            <div class="cp-showcase-divider" aria-hidden="true">
                <span class="cp-showcase-divider-line"></span>
                <span class="cp-showcase-divider-label">// COMMUNITY_ARCHIVE</span>
                <span class="cp-showcase-divider-line"></span>
            </div>

            <div class="cp-showcase-card evo-spotlight-host" id="community-packs-trigger" role="button" tabindex="0" data-lang-scramble="force">
                <div class="spot-border-fx" aria-hidden="true"></div>
                <span class="cp-showcase-rail" aria-hidden="true"></span>
                <div class="cp-showcase-bg" aria-hidden="true">
                    <div class="cp-showcase-collage">
                        <div class="cp-showcase-tile cp-showcase-tile-1">
                            <img src="assets/img/ui/VK_AVATAR.png" alt="" draggable="false" decoding="async" data-fallback="assets/img/ui/VK_AVATAR.png">
                        </div>
                        <div class="cp-showcase-tile cp-showcase-tile-2">
                            <img src="assets/img/night/ProjectNight_Logo_Pack.png" alt="" draggable="false" decoding="async" data-fallback="assets/img/night/ProjectNight_Logo_Pack.png">
                        </div>
                        <div class="cp-showcase-tile cp-showcase-tile-3">
                            <img src="assets/img/ui/Icon_SFX_PACK.png" alt="" draggable="false" decoding="async" data-fallback="assets/img/ui/Icon_SFX_PACK.png">
                        </div>
                    </div>
                    <div class="cp-showcase-grid-fx"></div>
                    <div class="cp-showcase-mask-fx"></div>
                </div>
                <div class="cp-showcase-content">
                    <h2 class="cp-showcase-title" data-i18n="misc_community_btn">${s.community_btn}</h2>
                    <p class="cp-showcase-desc" id="community-packs-desc">${s.community_desc}</p>
                    <div class="cp-showcase-meta">
                        <span class="cp-showcase-count" id="community-packs-count">${s.community_tag}</span>
                    </div>
                </div>
            </div>
        </div>

        <div class="back-btn-wrapper">
            <a href="#" class="btn" id="back-to-main-from-misc"><span class="i18n-label">${lang.btn_back}</span></a>
        </div>
    `;

    section.querySelector('#misc-guide-trigger').onclick = () => {
        togglePlatformDrawer(section.querySelector('#guide-options-drawer'));
        playSFX('click');
    };
    section.querySelector('#btn-guide-old').onclick = () => showMenu('aqua_guide', section);
    section.querySelector('#btn-guide-qol').onclick = () => showMenu('qol_guide', section);

    section.querySelector('#ny-pack-trigger').onclick = () => {
        togglePlatformDrawer(section.querySelector('#ny-platforms'));
        playSFX('click');
    };

    section.querySelector('#qol-mod-trigger').onclick = () => showMenu('sas4_plus', section);
    section.querySelector('#sfx-menu-trigger').onclick = () => showMenu('sfx_download', section);
    section.querySelector('#steam-cust-trigger').onclick = () => {
        openExternalSafe('https://drive.google.com/file/d/1VxQS4WRV639ZodFzEG46Q3mzNrfX3DdM/view?usp=drive_link');
    };

    const openCommunityFromMisc = () => {
        cpOpenedFromMisc = true;
        showMenu('community_packs', section);
    };
    const cpTriggerEl = section.querySelector('#community-packs-trigger');
    cpTriggerEl.onclick = openCommunityFromMisc;
    cpTriggerEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            playSFX('click');
            openCommunityFromMisc();
        }
    });
    cpTriggerEl.querySelectorAll('.cp-showcase-tile img').forEach((img) => {
        img.addEventListener('error', () => {
            const fb = img.dataset.fallback;
            if (fb && img.getAttribute('src') !== fb) {
                img.src = fb;
            }
        });
    });

    // Подтягиваем актуальный счётчик паков и обложки для витрины из единого кеша
    const cpCountEl = section.querySelector('#community-packs-count');
    const cpTileImgs = section.querySelectorAll('.cp-showcase-tile img');
    const fallbackCovers = ['assets/img/ui/VK_AVATAR.png', 'assets/img/night/ProjectNight_Logo_Pack.png', 'assets/img/ui/Icon_SFX_PACK.png'];
    loadCommunityPacks()
        .then((data) => {
            if (!section.isConnected || !Array.isArray(data)) return;
            if (cpCountEl && data.length > 0 && Number.isFinite(data.length)) {
                const padded = String(data.length).padStart(2, '0');
                cpCountEl.textContent = `[ ${padded} PACKS ]`;
                cpCountEl.classList.add('is-loaded');
            }
            const covers = data
                .map((item) => getCommunityCoverSrc(item))
                .filter(Boolean)
                .slice(0, 3);
            if (covers.length > 0) {
                const orderedCovers = covers.slice();
                const trailingFallbacks = ['assets/img/ui/Icon_SFX_PACK.png', 'assets/img/night/ProjectNight_Logo_Pack.png', 'assets/img/ui/VK_AVATAR.png'];
                for (const fb of trailingFallbacks) {
                    if (orderedCovers.length >= 3) break;
                    if (!orderedCovers.includes(fb)) orderedCovers.push(fb);
                }
                // tile-1 (idx 0) = самый дальний/задний, tile-2 (idx 1) = средний, tile-3 (idx 2) = передний/справа
                const visualSlots = [orderedCovers[2], orderedCovers[1], orderedCovers[0]];
                cpTileImgs.forEach((img, idx) => {
                    const src = visualSlots[idx] || fallbackCovers[idx];
                    if (src && img.getAttribute('src') !== src) {
                        img.src = src;
                    }
                });
            }
        })
        .catch(() => {
            // При ошибке или пустом архиве оставляем аккуратную метку ARCHIVE и фолбэк-иконки
        });

    section.querySelector('#back-to-main-from-misc').onclick = (e) => { e.preventDefault(); history.back(); };

    section._updateLanguage = () => {
        const l = translations[currentLang];
        const ns = localStrings[currentLang] || localStrings.en;
        const targets = [];

        const mobBackLbl = setSpotlightLabel(section.querySelector('.btn-mobile-back'), l.btn_back);
        if (mobBackLbl) targets.push(mobBackLbl);

        const headerH1 = section.querySelector('.header h1');
        if (headerH1) { headerH1.textContent = ns.title; targets.push(headerH1); }

        const instH2 = section.querySelector('#misc-guide-trigger h2');
        if (instH2) { instH2.textContent = ns.inst_btn; targets.push(instH2); }

        const oldLbl = setSpotlightLabel(section.querySelector('#btn-guide-old'), ns.guide_old);
        const qolLbl = setSpotlightLabel(section.querySelector('#btn-guide-qol'), ns.guide_qol);
        if (oldLbl) targets.push(oldLbl);
        if (qolLbl) targets.push(qolLbl);

        const qolH2 = section.querySelector('#qol-mod-trigger h2');
        const nyH2 = section.querySelector('#ny-pack-trigger h2');
        const sfxH2 = section.querySelector('#sfx-menu-trigger h2');
        const steamH2 = section.querySelector('#steam-cust-trigger h2');
        const cpH2 = section.querySelector('#community-packs-trigger .cp-showcase-title');
        const cpDesc = section.querySelector('#community-packs-desc');
        if (qolH2) { qolH2.textContent = ns.qol_btn; targets.push(qolH2); }
        if (nyH2) { nyH2.textContent = ns.ny_btn; targets.push(nyH2); }
        if (sfxH2) { sfxH2.textContent = ns.sfx_btn; targets.push(sfxH2); }
        if (steamH2) { steamH2.textContent = ns.steam_btn; targets.push(steamH2); }
        if (cpH2) { cpH2.textContent = ns.community_btn; targets.push(cpH2); }
        if (cpDesc) { cpDesc.textContent = ns.community_desc; targets.push(cpDesc); }

        const backLbl = setSpotlightLabel(section.querySelector('#back-to-main-from-misc'), l.btn_back);
        if (backLbl) targets.push(backLbl);

        return targets;
    };
}

function renderSas4Plus(section) {
    const lang = translations[currentLang] || translations.en || {};
    const plusTexts = {
        ru: { modTitle: "СКАЧАТЬ SAS4 PLUS MOD", modTag: "ОРИГИНАЛЬНЫЙ МОД", authorLabel: "АВТОР МОДА" },
        en: { modTitle: "DOWNLOAD SAS4 PLUS MOD", modTag: "ORIGINAL MOD", authorLabel: "MOD AUTHOR" },
        es: { modTitle: "DESCARGAR SAS4 PLUS MOD", modTag: "MOD ORIGINAL", authorLabel: "AUTOR DEL MOD" }
    };
    const t = plusTexts[currentLang] || plusTexts.en;
    const dlText = lang.btn_download || "DOWNLOAD";
    const backText = lang.btn_back || "BACK";

    const modLinks = {
        pc: "https://drive.google.com/file/d/1n3cp4RVlTuja6rXXU4jv7_O7lsTk2tzw/view",
        android: "https://drive.google.com/file/d/10YmpQyRynAtVArUCmO_uVAe30w0Wm8So/view",
        ios: "https://drive.google.com/file/d/166U0eGraUqF0yJQ_3NxNrwcRDbFlWD0J/view"
    };

    section.innerHTML = `
        ${mobileBackTopHTML(backText)}
        <div class="header header-has-share"><h1>SAS4<span>_PLUS</span></h1>${renderShareBarHTML('#sas4_plus', 'SAS4 Plus MOD — Evolution | Terminal')}</div>

        <div class="qol-logos-row">
            <div class="qol-pack-item" data-theme="aqua">
                <div class="qol-logo-trigger">
                    <img src="assets/img/ui/VK_AVATAR.png" alt="EVolution Pack" class="qol-logo-img">
                    <div class="sas4-plus-title-slot">
                        <img src="assets/img/ui/EV_Pack_Text.png" alt="EVolution Pack" class="sas4-plus-title-img sas4-plus-title-img--evo" draggable="false">
                    </div>
                </div>
                <div class="qol-dl-drawer">
                    <a href="https://drive.google.com/file/d/1at3sqvMh9IcsiJt3Pn8aRvbRPQlSMo7_/view?usp=drive_link" target="_blank" rel="noopener noreferrer" class="qol-dl-btn"><span class="i18n-label">${dlText}</span></a>
                </div>
            </div>

            <div class="qol-pack-item" data-theme="red">
                <div class="qol-logo-trigger">
                    <img src="assets/img/night/ProjectNight_Logo_Pack.png" alt="Project Night" class="qol-logo-img">
                    <div class="sas4-plus-title-slot sas4-plus-title-slot--night">
                        <img src="assets/img/night/kiwi_splash_Night_PN.png" alt="Project Night" class="sas4-plus-title-img sas4-plus-title-img--night" draggable="false">
                    </div>
                </div>
                <div class="qol-dl-drawer">
                    <a href="https://drive.google.com/file/d/1bkbJ6OEsHAvdOvUfWU6PatQUzx3kRTGE/view?usp=sharing" target="_blank" rel="noopener noreferrer" class="qol-dl-btn"><span class="i18n-label">${dlText}</span></a>
                </div>
            </div>

            <div class="qol-pack-item" data-theme="ny">
                <div class="qol-logo-trigger">
                    <img src="assets/img/newyear/NewYear_Logo_Pack.png" alt="New Year Pack" class="qol-logo-img">
                    <div class="sas4-plus-title-slot">
                        <img src="assets/img/newyear/New_Year_TXT.png" alt="New Year Pack" class="sas4-plus-title-img sas4-plus-title-img--ny" draggable="false">
                    </div>
                </div>
                <div class="qol-dl-drawer">
                    <a href="https://drive.google.com/file/d/1ONF7vnk8qx3G8Z21T8Uuo5qd0cSDbbRJ/view?usp=sharing" target="_blank" rel="noopener noreferrer" class="qol-dl-btn"><span class="i18n-label">${dlText}</span></a>
                </div>
            </div>
        </div>

        <div class="expand-container" style="width:100%; display:flex; flex-direction:column; align-items:center; margin-top: 10px;">
            <div class="card sub-card" id="sas4-plus-mod-trigger" style="position: relative; width: 100%;">
                <div class="platform-tags" style="position: absolute; top: 8px; right: 8px; display: flex; gap: 4px; pointer-events: none;">
                    <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(0, 255, 216, 0.5); color: #00ffd8; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">PC</span>
                    <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(255, 157, 0, 0.5); color: #ff9d00; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">Android</span>
                    <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(255, 255, 255, 0.5); color: #ffffff; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">iOS</span>
                </div>
                <h2>${t.modTitle}</h2>
                <div class="tag-info evolution-tag">${t.modTag}</div>
            </div>

            <div class="platform-drawer" id="sas4-plus-platforms">
                <div class="platform-drawer-inner">
                    <a href="${modLinks.pc}" target="_blank" rel="noopener noreferrer" class="mini-platform-btn">PC</a>
                    <a href="${modLinks.android}" target="_blank" rel="noopener noreferrer" class="mini-platform-btn">ANDROID</a>
                    <a href="${modLinks.ios}" target="_blank" rel="noopener noreferrer" class="mini-platform-btn">IOS</a>
                </div>
            </div>
        </div>

        <div class="sas4-author-banner">
            <span class="sas4-author-badge">${t.authorLabel}</span>
            <div class="sas4-author-strip"></div>
            <div class="sas4-author-content">
                <div class="sas4-author-avatar-wrap">
                    <img src="assets/img/packs/Scorch_Logo.png" alt="Scorcher" class="sas4-author-logo" draggable="false">
                    <span class="sas4-author-ring" aria-hidden="true"></span>
                </div>
                <div class="sas4-author-meta">
                    <div class="sas4-author-text-wrap" role="img" aria-label="Scorcher">
                        <span class="sas4-author-text-fill" aria-hidden="true"></span>
                        <span class="sas4-author-text-shimmer" aria-hidden="true"></span>
                    </div>
                </div>
            </div>
        </div>

        <div class="back-btn-wrapper">
            <a href="#" class="btn" id="back-to-misc-from-qol"><span class="i18n-label">${backText}</span></a>
        </div>
    `;

    const items = section.querySelectorAll('.qol-pack-item');
    items.forEach(item => {
        item.querySelector('.qol-logo-trigger').onclick = () => {
            const isOpen = item.classList.contains('open');
            items.forEach(el => el.classList.remove('open'));
            if (!isOpen) item.classList.add('open');
            playSFX('click');
        };
    });

    const modTrigger = section.querySelector('#sas4-plus-mod-trigger');
    const modDrawer = section.querySelector('#sas4-plus-platforms');
    if (modTrigger && modDrawer) {
        const modTitleEl = modTrigger.querySelector('h2');
        const modTagEl = modTrigger.querySelector('.tag-info');
        const modPlatformsEl = modTrigger.querySelector('.platform-tags');

        modTrigger.onclick = () => {
            togglePlatformDrawer(modDrawer);
            playSFX('click');
        };

        modTrigger.addEventListener('mousemove', (e) => {
            if (window.innerWidth <= 768) return;
            modTrigger.classList.remove('is-resetting');
            const rect = modTrigger.getBoundingClientRect();
            const scaleX = rect.width > 0 && modTrigger.offsetWidth > 0 ? (modTrigger.offsetWidth / rect.width) : 1;
            const scaleY = rect.height > 0 && modTrigger.offsetHeight > 0 ? (modTrigger.offsetHeight / rect.height) : 1;
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            modTrigger.style.setProperty('--mouse-x', `${x}px`);
            modTrigger.style.setProperty('--mouse-y', `${y}px`);
            modTrigger.style.setProperty('--spot-x', `${(x * scaleX).toFixed(1)}px`);
            modTrigger.style.setProperty('--spot-y', `${(y * scaleY).toFixed(1)}px`);

            const normX = (x / rect.width) - 0.5;
            const normY = (y / rect.height) - 0.5;

            modTrigger.style.setProperty(
                'transform',
                `perspective(1000px) rotateX(${(-normY * 7).toFixed(2)}deg) rotateY(${(normX * 6).toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`,
                'important'
            );
            if (modTitleEl) modTitleEl.style.transform = `translate3d(${(normX * 3).toFixed(1)}px, ${(normY * 2).toFixed(1)}px, 14px)`;
            if (modTagEl) modTagEl.style.transform = `translate3d(${(normX * 2).toFixed(1)}px, ${(normY * 1.5).toFixed(1)}px, 8px)`;
            if (modPlatformsEl) modPlatformsEl.style.transform = `translate3d(${(normX * 4).toFixed(1)}px, ${(normY * 2.5).toFixed(1)}px, 10px)`;
        });

        modTrigger.addEventListener('mouseleave', () => {
            modTrigger.classList.add('is-resetting');
            modTrigger.classList.remove('spot-active');
            modTrigger.style.setProperty(
                'transform',
                'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
                'important'
            );
            if (modTitleEl) modTitleEl.style.transform = 'translate3d(0, 0, 0)';
            if (modTagEl) modTagEl.style.transform = 'translate3d(0, 0, 0)';
            if (modPlatformsEl) modPlatformsEl.style.transform = 'translate3d(0, 0, 0)';
        });
    }

    section.querySelector('#back-to-misc-from-qol').onclick = (e) => { e.preventDefault(); history.back(); };

    section._updateLanguage = () => {
        const l = translations[currentLang] || translations.en || {};
        const nt = plusTexts[currentLang] || plusTexts.en;
        const nDlText = l.btn_download || "DOWNLOAD";
        const nBackText = l.btn_back || "BACK";
        const targets = [];

        const mobBackLbl = setSpotlightLabel(section.querySelector('.btn-mobile-back'), nBackText);
        if (mobBackLbl) targets.push(mobBackLbl);

        section.querySelectorAll('.qol-dl-btn').forEach(btn => {
            const lbl = setSpotlightLabel(btn, nDlText);
            if (lbl) targets.push(lbl);
        });

        const packAltNames = {
            ru: { evo: "EVolution Pack", night: "Project Night", ny: "Новогодний пак" },
            en: { evo: "EVolution Pack", night: "Project Night", ny: "New Year Pack" },
            es: { evo: "EVolution Pack", night: "Project Night", ny: "Pack de Año Nuevo" }
        };
        const alts = packAltNames[currentLang] || packAltNames.en;
        const evoTitleImg = section.querySelector('.sas4-plus-title-img--evo');
        const nightTitleImg = section.querySelector('.sas4-plus-title-img--night');
        const nyTitleImg = section.querySelector('.sas4-plus-title-img--ny');
        if (evoTitleImg) evoTitleImg.alt = alts.evo;
        if (nightTitleImg) nightTitleImg.alt = alts.night;
        if (nyTitleImg) nyTitleImg.alt = alts.ny;

        const modH2 = section.querySelector('#sas4-plus-mod-trigger h2');
        const modTag = section.querySelector('#sas4-plus-mod-trigger .tag-info');
        const authorBadge = section.querySelector('.sas4-author-badge');
        if (modH2) { modH2.textContent = nt.modTitle; targets.push(modH2); }
        if (modTag) { modTag.textContent = nt.modTag; targets.push(modTag); }
        if (authorBadge) { authorBadge.textContent = nt.authorLabel; targets.push(authorBadge); }

        bindShareButtons(section);
        updateShareButtonsLanguage(section, targets);

        const backLbl = setSpotlightLabel(section.querySelector('#back-to-misc-from-qol'), nBackText);
        if (backLbl) targets.push(backLbl);

        return targets;
    };
}

function renderSfxDownload(section) {
    const lang = translations[currentLang];
    const sfxStrings = {
        ru: { header: "ЦЕНТР_ЗАГРУЗКИ_SFX", with_evo: "С Evolution Pack", with_night: "С Project Night", standalone: "SFX-Pack (Отдельный)", pc_dl: "PC", android_dl: "ANDROID", plus_dl: "SAS4 PLUS" },
        en: { header: "SFX_DOWNLOAD_CENTRAL", with_evo: "With Evolution Pack", with_night: "With Project Night", standalone: "SFX-Pack (Standalone)", pc_dl: "PC", android_dl: "ANDROID", plus_dl: "SAS4 PLUS" },
        es: { header: "CENTRO_DE_DESCARGA_SFX", with_evo: "Con Evolution Pack", with_night: "Con Project Night", standalone: "SFX-Pack (Independiente)", pc_dl: "PC", android_dl: "ANDROID", plus_dl: "SAS4 PLUS" }
    };
    const s = sfxStrings[currentLang] || sfxStrings.en;

    section.innerHTML = `
        ${mobileBackTopHTML(lang.btn_back)}
        <div class="header header-has-share"><h1>${s.header}</h1>${renderShareBarHTML('#sfx_download', 'SFX Pack — Download')}</div>

        <div class="expand-container" style="width:100%; display:flex; flex-direction:column; align-items: center;">
            <div style="width:100%; display:flex; flex-direction:column; align-items:center; margin-bottom: 15px;">
                <div class="card sub-card" id="trigger-evo" style="position: relative; width: 100%;">
                    <div class="platform-tags" style="position: absolute; top: 8px; right: 8px; display: flex; gap: 4px; pointer-events: none;">
                        <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(0, 255, 216, 0.5); color: #00ffd8; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">PC</span>
                        <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(255, 157, 0, 0.5); color: #ff9d00; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">Android</span>
                    </div>
                    <h2 style="margin:0;">${s.with_evo}</h2>
                    <div class="tag-info evolution-tag">STABLE</div>
                </div>
                <div class="platform-drawer" id="drawer-evo">
                    <div class="platform-drawer-inner">
                        <div class="mini-platform-btn" onclick="openExternalSafe('https://drive.google.com/file/d/1CFzc7VNsI62WJ-vqXmUrNQVsn-Hrx6V_/view?usp=drive_link')">${s.pc_dl}</div>
                        <div class="mini-platform-btn" onclick="openExternalSafe('https://drive.google.com/file/d/1g9T2t5I5dK16JnGZAZDSQmXWLMYsGdYj/view?usp=sharing')">${s.android_dl}</div>
                        <div class="mini-platform-btn" onclick="openExternalSafe('https://drive.google.com/file/d/1at3sqvMh9IcsiJt3Pn8aRvbRPQlSMo7_/view')">${s.plus_dl}</div>
                    </div>
                </div>
            </div>

            <div style="width:100%; display:flex; flex-direction:column; align-items:center; margin-bottom: 15px;">
                <div class="card sub-card" id="trigger-night" style="position: relative; width: 100%;">
                    <div class="platform-tags" style="position: absolute; top: 8px; right: 8px; display: flex; gap: 4px; pointer-events: none;">
                        <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(0, 255, 216, 0.5); color: #00ffd8; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">PC</span>
                        <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(255, 157, 0, 0.5); color: #ff9d00; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">Android</span>
                    </div>
                    <h2 style="margin:0;">${s.with_night}</h2>
                    <div class="tag-info evolution-tag">STABLE</div>
                </div>
                <div class="platform-drawer" id="drawer-night">
                    <div class="platform-drawer-inner">
                        <div class="mini-platform-btn" onclick="openExternalSafe('https://drive.google.com/file/d/1vTHRdhPLM-Y8fun7mB4f1gSPzC56NjeU/view?usp=drive_link')">${s.pc_dl}</div>
                        <div class="mini-platform-btn" onclick="openExternalSafe('https://drive.google.com/file/d/1SmxEvSj8OprV0UoTg_9yb9KdL5WcT6Pd/view?usp=drive_link')">${s.android_dl}</div>
                        <div class="mini-platform-btn" onclick="openExternalSafe('https://drive.google.com/file/d/1bkbJ6OEsHAvdOvUfWU6PatQUzx3kRTGE/view')">${s.plus_dl}</div>
                    </div>
                </div>
            </div>

            <div class="card sub-card aqua-glow" id="trigger-sfx-standalone" onclick="openExternalSafe('https://drive.google.com/file/d/1XBx4KyfAAUxS3thjF2i20IK37Qoa-3uY/view?usp=drive_link')" style="width: 100%; text-align: center; position: relative;">
                <div class="platform-tags" style="position: absolute; top: 8px; right: 8px; pointer-events: none;">
                    <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(0, 255, 216, 0.5); color: #00ffd8; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">PC</span>
                </div>
                <h2 style="margin:0; color:#fff;">${s.standalone}</h2>
                <div class="tag-info evolution-tag">PC ONLY</div>
            </div>
        </div>

        <div class="back-btn-wrapper">
            <a href="#" class="btn" id="back-to-misc-from-sfx"><span class="i18n-label">${lang.btn_back}</span></a>
        </div>
    `;

    bindShareButtons(section);
    section.querySelector('#trigger-evo').onclick = () => {
        togglePlatformDrawer(section.querySelector('#drawer-evo'));
        playSFX('click');
    };
    section.querySelector('#trigger-night').onclick = () => {
        togglePlatformDrawer(section.querySelector('#drawer-night'));
        playSFX('click');
    };
    section.querySelector('#back-to-misc-from-sfx').onclick = (e) => { e.preventDefault(); history.back(); };

    section._updateLanguage = () => {
        const l = translations[currentLang];
        const ns = sfxStrings[currentLang] || sfxStrings.en;
        const targets = [];

        const mobBackLbl = setSpotlightLabel(section.querySelector('.btn-mobile-back'), l.btn_back);
        if (mobBackLbl) targets.push(mobBackLbl);

        const headerH1 = section.querySelector('.header h1');
        const hEvo = section.querySelector('#trigger-evo h2');
        const hNight = section.querySelector('#trigger-night h2');
        const hSolo = section.querySelector('#trigger-sfx-standalone h2');
        if (headerH1) { headerH1.textContent = ns.header; targets.push(headerH1); }
        if (hEvo) { hEvo.textContent = ns.with_evo; targets.push(hEvo); }
        if (hNight) { hNight.textContent = ns.with_night; targets.push(hNight); }
        if (hSolo) { hSolo.textContent = ns.standalone; targets.push(hSolo); }

        updateShareButtonsLanguage(section, targets);

        const backLbl = setSpotlightLabel(section.querySelector('#back-to-misc-from-sfx'), l.btn_back);
        if (backLbl) targets.push(backLbl);

        return targets;
    };
}

function renderNightMain(section) {
    const lang = translations[currentLang];
    section.innerHTML = `
        <div class="header header-has-share"><h1>${lang.night_header}</h1>${renderShareBarHTML('#night_main', 'Project Night — Download', true)}</div>

        <div class="expand-container" style="width:100%; display:flex; flex-direction:column; align-items:center;">
            <div style="width:100%; display:flex; flex-direction:column; align-items:center; margin-bottom: 15px;">
                <div class="card sub-card night-card" id="night-download-trigger" style="position: relative; width: 100%;">
                    <div class="platform-tags" style="position: absolute; top: 8px; right: 8px; display: flex; gap: 4px; pointer-events: none;">
                        <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(158, 20, 20, 0.6); color: #c82828; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">PC</span>
                        <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(255, 157, 0, 0.5); color: #ff9d00; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">Android</span>
                        <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(255, 215, 0, 0.5); color: #ffd700; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">SAS4+</span>
                    </div>
                    <h2>${lang.btn_night_download}</h2>
                    <div class="tag-info evolution-tag">STABLE</div>
                </div>

                <div class="platform-drawer" id="night-platforms">
                    <div class="platform-drawer-inner">
                        <div class="mini-platform-btn" onclick="openExternalSafe('https://drive.google.com/file/d/1nIO79tg17x5P7VQxxa_dwtIzr42Kk9fq/view?usp=drive_link')">PC</div>
                        <div class="mini-platform-btn" onclick="openExternalSafe('https://drive.google.com/file/d/1SmxEvSj8OprV0UoTg_9yb9KdL5WcT6Pd/view?usp=drive_link')">ANDROID</div>
                        <div class="mini-platform-btn" onclick="openExternalSafe('https://drive.google.com/file/d/1bkbJ6OEsHAvdOvUfWU6PatQUzx3kRTGE/view')">SAS4 PLUS</div>
                    </div>
                </div>
            </div>

            <div class="card sub-card night-card" id="night-about-trigger" style="width: 100%;">
                <h2>${lang.btn_night_about}</h2>
                <div class="tag-info skin-tag">SYSTEM</div>
            </div>
        </div>

        <div class="back-btn-wrapper">
            <a href="#" class="btn" id="back-to-start-night"><span class="i18n-label">${lang.btn_back}</span></a>
        </div>
    `;

    switchAmbient(true);
    bindShareButtons(section);
    section.querySelector('#night-download-trigger').onclick = () => {
        togglePlatformDrawer(section.querySelector('#night-platforms'));
        playSFX('click');
    };
    section.querySelector('#night-about-trigger').onclick = () => showMenu('night_about_article', section);
    section.querySelector('#back-to-start-night').onclick = (e) => { e.preventDefault(); history.back(); };

    section._updateLanguage = () => {
        const l = translations[currentLang];
        const targets = [];

        const headerH1 = section.querySelector('.header h1');
        const dlTitle = section.querySelector('#night-download-trigger h2');
        const aboutTitle = section.querySelector('#night-about-trigger h2');
        if (headerH1) { headerH1.innerHTML = l.night_header; targets.push(headerH1); }
        if (dlTitle) { dlTitle.innerText = l.btn_night_download; targets.push(dlTitle); }
        if (aboutTitle) { aboutTitle.innerText = l.btn_night_about; targets.push(aboutTitle); }

        updateShareButtonsLanguage(section, targets);

        const backLbl = setSpotlightLabel(section.querySelector('#back-to-start-night'), l.btn_back);
        if (backLbl) targets.push(backLbl);

        return targets;
    };
}

function renderNightAbout(section) {
    const lang = translations[currentLang];
    section.classList.add("night-mode-article");

    const subHeaderTop = "Project Night — SAS4 Plus Mod // UI + Equipment & Weapons + SFX Pack";
    const authorCredit = "BY [EV] ENERGIZER";

    const nightContent = {
        ru: {
            sysBoot: "PN.T OPERATING SYSTEM // VER 1.0",
            sysTrace: ">> ESTABLISHING A SECURE CONNECTION... [OK]\n>> LOADING TACTICAL OVERHAUL ARCHIVE...",
            introLog: "-- LOG 01: PROJECT OVERVIEW --",
            p1: "<b>Project Night</b> — это комплексная атмосферная переработка для SAS: Zombie Assault 4, объединяющая три полноценных модуля в одном паке: <b>Project Night UI</b>, <b>Equipment & Weapons</b> и <b>SFX Pack</b>.",
            p2: "Модификация радикально меняет визуальный стиль и атмосферу игры, превращая стандартные миссии в напряжённые ночные операции в стиле тактического терминала.",
            featuresLog: "-- LOG 02: PACK MODULES --",
            features: [
                { code: "[MOD_01]", name: "Project Night UI", tags: ["THEME ONLY", "PC & Android"], desc: "Глобально отличается от Dark-Aqua — выполнен в тёмно-багровом тактическом стиле армейского терминала." },
                { code: "[MOD_02]", name: "Power Out & Фонарики", tags: ["MAPS & LIGHTING", "PC & Android"], desc: "Карта Power Out (в будущем появятся и другие) переработана в кромешной темноте. Ориентироваться помогают тусклый свет локации и фонарик — причём фонарики на оружии работают как активная механика освещения." },
                { code: "[MOD_03]", name: "Equipment & Weapons", tags: ["SKINS ONLY", "PC & Android"], desc: "Добавляет уникальные кастомные скины для большинства видов оружия и комплектов брони." },
                { code: "[MOD_04]", name: "SFX Pack", tags: ["SOUNDS ONLY", "PC & Android"], desc: "Атмосферный звуковой пакет, входящий в состав сборки и усиливающий эффект погружения в ночные операции." }
            ],
            galleryLog: "-- LOG 03: VISUAL CAPTURE --",
            screenshots: [
                { src: "assets/img/night/Night_preview4.jpg", caption: "REC.01 // PN.T INTERFACE VISUALIZATION" },
                { src: "assets/img/night/Night_preview3.jpg", caption: "REC.02 // POWER OUT PITCH-BLACK LIGHTING" },
                { src: "assets/img/night/Night_preview2.jpg", caption: "REC.03 // TACTICAL HUD & LOW VISIBILITY" },
                { src: "assets/img/night/Night_preview1.jpg", caption: "REC.04 // CUSTOM WEAPON & ARMOR SKINS" }
            ],
            footerLog: "-- END LOG // DEPLOYMENT READY --",
            footerTitle: "ИСПЫТАЙТЕ PROJECT NIGHT ПРЯМО СЕЙЧАС",
            footerNote: "Поддерживаются PC (Steam) и Android (SAS4 Plus Mod).",
            btnGoDl: "ПЕРЕЙТИ К ЗАГРУЗКЕ"
        },
        en: {
            sysBoot: "PN.T OPERATING SYSTEM // VER 1.0",
            sysTrace: ">> ESTABLISHING A SECURE CONNECTION... [OK]\n>> LOADING TACTICAL OVERHAUL ARCHIVE...",
            introLog: "-- LOG 01: PROJECT OVERVIEW --",
            p1: "<b>Project Night</b> is a complete atmospheric overhaul pack that combines three core modules in one release: <b>Project Night UI</b>, <b>Equipment & Weapons</b>, and <b>SFX Pack</b>.",
            p2: "Designed to completely transform the game's visual identity, it replaces the standard look with a dark crimson tactical terminal aesthetic and tense pitch-black combat.",
            featuresLog: "-- LOG 02: PACK MODULES --",
            features: [
                { code: "[MOD_01]", name: "Project Night UI", tags: ["THEME ONLY", "PC & Android"], desc: "Globally differs from Dark-Aqua — features a dark crimson, tactical terminal-style interface." },
                { code: "[MOD_02]", name: "Power Out & Active Flashlights", tags: ["MAPS & LIGHTING", "PC & Android"], desc: "The Power Out map (with more maps planned in the future) is redesigned in pitch-black darkness, where you navigate using your flashlight and faint ambient map lighting. Weapon flashlights also act as an active lighting mechanic to illuminate your surroundings." },
                { code: "[MOD_03]", name: "Equipment & Weapons", tags: ["SKINS ONLY", "PC & Android"], desc: "Adds custom, unique skins for most weapons and armor sets." },
                { code: "[MOD_04]", name: "SFX Pack", tags: ["SOUNDS ONLY", "PC & Android"], desc: "Complete sound overhaul integrated into the pack to deepen immersion during night operations." }
            ],
            galleryLog: "-- LOG 03: VISUAL CAPTURE --",
            screenshots: [
                { src: "assets/img/night/Night_preview4.jpg", caption: "REC.01 // PN.T INTERFACE VISUALIZATION" },
                { src: "assets/img/night/Night_preview3.jpg", caption: "REC.02 // POWER OUT PITCH-BLACK LIGHTING" },
                { src: "assets/img/night/Night_preview2.jpg", caption: "REC.03 // TACTICAL HUD & LOW VISIBILITY" },
                { src: "assets/img/night/Night_preview1.jpg", caption: "REC.04 // CUSTOM WEAPON & ARMOR SKINS" }
            ],
            footerLog: "-- END LOG // DEPLOYMENT READY --",
            footerTitle: "EXPERIENCE PROJECT NIGHT RIGHT NOW",
            footerNote: "Available for PC (Steam) and Android (SAS4 Plus Mod).",
            btnGoDl: "GO TO DOWNLOADS"
        },
        es: {
            sysBoot: "PN.T OPERATING SYSTEM // VER 1.0",
            sysTrace: ">> ESTABLISHING A SECURE CONNECTION... [OK]\n>> LOADING TACTICAL OVERHAUL ARCHIVE...",
            introLog: "-- LOG 01: PROJECT OVERVIEW --",
            p1: "<b>Project Night</b> es un paquete completo de renovación atmosférica que combina tres módulos principales: <b>Project Night UI</b>, <b>Equipment & Weapons</b> y <b>SFX Pack</b>.",
            p2: "Transforma por completo la identidad visual del juego con una interfaz táctica carmesí oscura y combates en oscuridad absoluta.",
            featuresLog: "-- LOG 02: PACK MODULES --",
            features: [
                { code: "[MOD_01]", name: "Project Night UI", tags: ["THEME ONLY", "PC & Android"], desc: "Difiere globalmente de Dark-Aqua — cuenta con una interfaz estilo terminal táctica en tono carmesí oscuro." },
                { code: "[MOD_02]", name: "Power Out y Linternas Activas", tags: ["MAPS & LIGHTING", "PC & Android"], desc: "El mapa Power Out (con más mapas planeados a futuro) está rediseñado en oscuridad total, donde te guías con tu linterna y la tenue luz ambiental. Las linternas de las armas funcionan como una mecánica activa para iluminar el entorno." },
                { code: "[MOD_03]", name: "Equipment & Weapons", tags: ["SKINS ONLY", "PC & Android"], desc: "Añade skins personalizadas y únicas para la mayoría de armas y conjuntos de armadura." },
                { code: "[MOD_04]", name: "SFX Pack", tags: ["SOUNDS ONLY", "PC & Android"], desc: "Paquete de sonido completo integrado para una mayor inmersión en operaciones nocturnas." }
            ],
            galleryLog: "-- LOG 03: VISUAL CAPTURE --",
            screenshots: [
                { src: "assets/img/night/Night_preview4.jpg", caption: "REC.01 // PN.T INTERFACE VISUALIZATION" },
                { src: "assets/img/night/Night_preview3.jpg", caption: "REC.02 // POWER OUT PITCH-BLACK LIGHTING" },
                { src: "assets/img/night/Night_preview2.jpg", caption: "REC.03 // TACTICAL HUD & LOW VISIBILITY" },
                { src: "assets/img/night/Night_preview1.jpg", caption: "REC.04 // CUSTOM WEAPON & ARMOR SKINS" }
            ],
            footerLog: "-- END LOG // DEPLOYMENT READY --",
            footerTitle: "¡PRUEBA PROJECT NIGHT AHORA MISMO!",
            footerNote: "Disponible para PC (Steam) y Android (SAS4 Plus Mod).",
            btnGoDl: "IR A DESCARGAS"
        }
    };

    const t = nightContent[currentLang] || nightContent.en;
    const featuresHTML = t.features.map(item => `
        <div class="pnt-module-card">
            <div class="pnt-module-top">
                <div class="pnt-module-title-group">
                    <span class="pnt-module-code">${item.code}</span>
                    <span class="pnt-module-name">${item.name}</span>
                </div>
                <div class="pnt-module-badges">
                    ${item.tags.map(tag => `<span class="pnt-module-badge">${tag}</span>`).join('')}
                </div>
            </div>
            <p class="pnt-module-desc">${item.desc}</p>
        </div>
    `).join('');

    const galleryHTML = t.screenshots.map(shot => `
        <div class="pnt-shot-card" data-full="${shot.src}" data-caption="${shot.caption}">
            <div class="pnt-shot-img-wrap">
                <img src="${shot.src}" alt="${shot.caption}" loading="lazy" onerror="this.closest('.pnt-shot-card').style.display='none'">
                <div class="pnt-shot-zoom-hint"><i class="fas fa-expand"></i></div>
            </div>
            <div class="pnt-shot-caption">${shot.caption}</div>
        </div>
    `).join('');

    section.innerHTML = `
        <div class="pnt-terminal-bg"></div>
        ${mobileBackTopHTML(lang.btn_back, true)}
        <div class="night-article-full-scroll">
            <div class="pnt-top-telemetry">
                <div class="pnt-boot-line">${t.sysBoot}</div>
                <div class="pnt-trace-lines">${t.sysTrace}</div>
            </div>

            <div class="header pnt-hero-header">
                <div class="pnt-square-icon-frame">
                    <span class="pnt-corner tl"></span>
                    <span class="pnt-corner tr"></span>
                    <span class="pnt-corner bl"></span>
                    <span class="pnt-corner br"></span>
                    <img src="assets/img/night/Project_night_Icon.png" alt="Project Night Icon">
                </div>
                <img src="assets/img/night/kiwi_splash_Night_PN.png" alt="Project Night" class="pnt-title-png">
                <div class="pnt-subtitle">${subHeaderTop}</div>
                <div class="pnt-author">${authorCredit}</div>
            </div>

            <div class="article-content pnt-terminal-body">
                <div class="pnt-log-block">
                    <div class="pnt-log-divider">${t.introLog}</div>
                    <div class="pnt-overview-box selectable-text"><p class="pnt-intro-p1">${t.p1}</p><p class="pnt-intro-p2">${t.p2}</p></div>
                </div>
                <div class="pnt-log-block">
                    <div class="pnt-log-divider">${t.featuresLog}</div>
                    <div class="pnt-modules-grid selectable-text">${featuresHTML}</div>
                </div>
                <div class="pnt-log-block">
                    <div class="pnt-log-divider">${t.galleryLog}</div>
                    <div class="pnt-screenshots-grid">${galleryHTML}</div>
                </div>
                <div class="pnt-log-block">
                    <div class="pnt-log-divider">${t.footerLog}</div>
                    <div class="pnt-cta-terminal selectable-text">
                        <h3>${t.footerTitle}</h3>
                        <p>${t.footerNote}</p>
                        <a href="#" class="btn pnt-cta-btn" id="night-article-go-dl">
                            <i class="fas fa-download"></i> <span class="i18n-label">${t.btnGoDl}</span>
                        </a>
                    </div>
                </div>
            </div>

            <div class="back-btn-wrapper">
                <a href="#" class="btn btn-night" id="back-to-night-main"><span class="i18n-label">${lang.btn_back}</span></a>
            </div>
        </div>
    `;

    section.querySelectorAll('.pnt-shot-card').forEach(card => {
        let startX = 0;
        let startY = 0;
        let moved = false;

        card.addEventListener('pointerdown', (e) => {
            startX = e.clientX;
            startY = e.clientY;
            moved = false;
            e.stopPropagation();
        }, true);

        card.addEventListener('pointermove', (e) => {
            if (Math.abs(e.clientX - startX) > 10 || Math.abs(e.clientY - startY) > 10) moved = true;
        }, true);

        card.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!moved) openSmoothLightbox(card, true);
        };
    });

    section.querySelector('#night-article-go-dl').onclick = (e) => { e.preventDefault(); history.back(); };
    section.querySelector('#back-to-night-main').onclick = (e) => { e.preventDefault(); history.back(); };

    section._updateLanguage = () => {
        const l = translations[currentLang];
        const nt = nightContent[currentLang] || nightContent.en;
        const targets = [];

        const mobBackLbl = setSpotlightLabel(section.querySelector('.btn-mobile-back'), l.btn_back);
        if (mobBackLbl) targets.push(mobBackLbl);

        const p1 = section.querySelector('.pnt-intro-p1');
        const p2 = section.querySelector('.pnt-intro-p2');
        if (p1) { p1.innerHTML = nt.p1; targets.push(p1); }
        if (p2) { p2.innerHTML = nt.p2; targets.push(p2); }

        section.querySelectorAll('.pnt-module-card').forEach((cardEl, idx) => {
            const feat = nt.features[idx];
            if (!feat) return;
            const codeEl = cardEl.querySelector('.pnt-module-code');
            const nameEl = cardEl.querySelector('.pnt-module-name');
            const descEl = cardEl.querySelector('.pnt-module-desc');
            if (codeEl) codeEl.textContent = feat.code;
            if (nameEl) { nameEl.textContent = feat.name; targets.push(nameEl); }
            if (descEl) { descEl.textContent = feat.desc; targets.push(descEl); }
        });

        const ctaH3 = section.querySelector('.pnt-cta-terminal h3');
        const ctaP = section.querySelector('.pnt-cta-terminal p');
        if (ctaH3) { ctaH3.textContent = nt.footerTitle; targets.push(ctaH3); }
        if (ctaP) { ctaP.textContent = nt.footerNote; targets.push(ctaP); }

        const dlLbl = setSpotlightLabel(section.querySelector('#night-article-go-dl'), nt.btnGoDl);
        if (dlLbl) targets.push(dlLbl);

        const backLbl = setSpotlightLabel(section.querySelector('#back-to-night-main'), l.btn_back);
        if (backLbl) targets.push(backLbl);

        return targets;
    };
}

function renderAquaGuide(section) {
    // Унифицированный классический гайд с переключением вкладок PC (STEAM) / ANDROID
    const lang = translations[currentLang] || translations.en;

    section.innerHTML = `
        ${mobileBackTopHTML(lang.btn_back)}
        <div class="header header-has-share"><h1>${lang.guide_title}</h1>${renderShareBarHTML('#aqua_guide', 'Installation Guide — Evolution | Terminal')}</div>

        <div style="text-align: center; margin-bottom: 15px; width: 100%;">
            <div class="guide-platform-prompt" style="font-size: 0.75rem; color: var(--current-accent); letter-spacing: 2px; margin-bottom: 10px; opacity: 0.8;">
                ${lang.guide_select_platform}
            </div>
            <div class="qol-platform-switcher">
                <button type="button" class="qol-plat-btn active" id="aqua-select-pc">
                    <i class="fas fa-desktop"></i> <span class="i18n-label">${lang.guide_tab_pc}</span>
                </button>
                <button type="button" class="qol-plat-btn" id="aqua-select-android">
                    <i class="fab fa-android"></i> <span class="i18n-label">${lang.guide_tab_android}</span>
                </button>
            </div>
        </div>

        <div class="guide-scroll-container selectable-text" style="max-height: 58vh; overflow-y: auto; padding: 10px;">
            <!-- ВКЛАДКА PC (STEAM) -->
            <div id="aqua-pc-content" class="qol-guide-pane">
                <div class="guide-card highlight-cyan" style="text-align: center;">
                    <h3 class="aqua-pc-vis-title" style="color: var(--current-accent); margin-top: 0;">${lang.pc_visual_guide}</h3>
                    <p class="aqua-pc-watch-text">${lang.pc_watch_text}</p>
                    ${getYoutubeEmbedHTML("https://www.youtube.com/watch?v=7E3BnJOXd9Y")}
                </div>

                <div class="guide-card">
                    <div class="step-num">01</div>
                    <p class="aqua-pc-s1">${lang.pc_step_1}</p>
                    <div class="code-path">:\\SteamLibrary\\steamapps\\common\\SAS Zombie Assault 4</div>
                </div>

                <div class="guide-card">
                    <div class="step-num">02</div>
                    <p class="aqua-pc-s2">${lang.pc_step_2}</p>
                    <img src="pc_step_properties.jpg" class="guide-img" alt="Properties" onerror="this.style.display='none'">
                </div>

                <div class="guide-card">
                    <div class="step-num">03</div>
                    <p class="aqua-pc-s3">${lang.pc_step_3}</p>
                    <img src="pc_step_browse.jpg" class="guide-img" alt="Browse" onerror="this.style.display='none'">
                </div>

                <div class="guide-card">
                    <div class="step-num">04</div>
                    <p class="aqua-pc-s4">${lang.pc_step_4}</p>
                </div>

                <div class="guide-card finish-card">
                    <div class="step-num">05</div>
                    <p class="aqua-pc-s5">${lang.pc_step_5}</p>
                    <h3 class="aqua-pc-granted" style="color: var(--current-accent); text-align: center; margin-top: 10px;">${lang.pc_granted}</h3>
                </div>
            </div>

            <!-- ВКЛАДКА ANDROID (С ПОДТВЕРЖДЕНИЕМ БЕЗОПАСНОСТИ) -->
            <div id="aqua-android-content" class="qol-guide-pane" style="display: none;">
                <div class="guide-card warning-card" id="lock-screen">
                    <div class="aqua-verif-title" style="color: #ff9d00; margin-bottom: 15px; font-weight: bold;">${lang.verification_req}</div>
                    <label class="confirm-item">
                        <input type="checkbox" id="risk1">
                        <span class="aqua-risk-1">${lang.confirm_risk_1}</span>
                    </label>
                    <label class="confirm-item">
                        <input type="checkbox" id="risk2">
                        <span class="aqua-risk-2">${lang.confirm_risk_2}</span>
                    </label>
                    <button id="unlock-android" disabled style="margin-top:10px;"><span class="i18n-label">${lang.btn_show_android}</span></button>
                </div>

                <div id="android-steps" style="display: none; width: 100%;">
                    <div class="guide-card highlight-cyan" style="text-align: center;">
                        <h3 class="aqua-and-vis-title" style="color: var(--current-accent); margin-top: 0;">${lang.android_visual_guide}</h3>
                        ${getYoutubeEmbedHTML("https://www.youtube.com/watch?v=ip5U2XV_yCs")}
                    </div>
                    <div class="guide-card">
                        <div class="step-num">01</div>
                        <p class="aqua-and-s1">${lang.android_step_1}</p>
                    </div>
                    <div class="guide-card">
                        <div class="step-num">02</div>
                        <p class="aqua-and-s2">${lang.android_step_2}</p>
                    </div>
                    <div class="guide-card finish-card">
                        <div class="step-num">03</div>
                        <h3 class="aqua-and-s3" style="color: var(--current-accent); text-align: center; margin: 0;">${lang.android_step_3}</h3>
                    </div>
                </div>
            </div>
        </div>

        <div class="back-btn-wrapper">
            <a href="#" class="btn" id="back-to-prev"><span class="i18n-label">${lang.btn_back}</span></a>
        </div>
    `;

    const btnPc = section.querySelector('#aqua-select-pc');
    const btnAnd = section.querySelector('#aqua-select-android');
    const panePc = section.querySelector('#aqua-pc-content');
    const paneAnd = section.querySelector('#aqua-android-content');

    btnPc.onclick = () => {
        btnPc.classList.add('active');
        btnAnd.classList.remove('active');
        panePc.style.display = 'block';
        paneAnd.style.display = 'none';
        playSFX('click');
    };

    btnAnd.onclick = () => {
        btnAnd.classList.add('active');
        btnPc.classList.remove('active');
        paneAnd.style.display = 'block';
        panePc.style.display = 'none';
        playSFX('click');
    };

    const r1 = section.querySelector('#risk1');
    const r2 = section.querySelector('#risk2');
    const btnUnlock = section.querySelector('#unlock-android');
    const lockScreen = section.querySelector('#lock-screen');
    const androidSteps = section.querySelector('#android-steps');

    if (r1 && r2 && btnUnlock) {
        const check = () => { btnUnlock.disabled = !(r1.checked && r2.checked); };
        r1.onchange = check;
        r2.onchange = check;

        btnUnlock.onclick = () => {
            lockScreen.style.display = 'none';
            androidSteps.style.display = 'block';
            androidSteps.scrollIntoView({ behavior: 'smooth' });
        };
    }

    bindShareButtons(section);
    const aquaScrollEl = section.querySelector('.guide-scroll-container');
    const aquaPcToc = enhanceGuidePaneWithChecklistAndCopy(panePc, 'aqua', 'pc', aquaScrollEl);
    const aquaAndToc = enhanceGuidePaneWithChecklistAndCopy(androidSteps, 'aqua', 'android', aquaScrollEl);

    const backBtn = section.querySelector('#back-to-prev');
    if (backBtn) {
        backBtn.onclick = (e) => { e.preventDefault(); history.back(); };
    }

    section._updateLanguage = () => {
        const l = translations[currentLang] || translations.en;
        const targets = [];

        const mobBackLbl = setSpotlightLabel(section.querySelector('.btn-mobile-back'), l.btn_back);
        if (mobBackLbl) targets.push(mobBackLbl);

        const headerH1 = section.querySelector('.header h1');
        const promptEl = section.querySelector('.guide-platform-prompt');
        if (headerH1) { headerH1.textContent = l.guide_title; targets.push(headerH1); }
        if (promptEl) { promptEl.textContent = l.guide_select_platform; targets.push(promptEl); }

        const pcBtnLbl = setSpotlightLabel(btnPc, l.guide_tab_pc);
        const andBtnLbl = setSpotlightLabel(btnAnd, l.guide_tab_android);
        if (pcBtnLbl) targets.push(pcBtnLbl);
        if (andBtnLbl) targets.push(andBtnLbl);

        const updates = [
            ['.aqua-pc-vis-title', l.pc_visual_guide, true],
            ['.aqua-pc-watch-text', l.pc_watch_text, true],
            ['.aqua-pc-s1', l.pc_step_1, true],
            ['.aqua-pc-s2', l.pc_step_2, true],
            ['.aqua-pc-s3', l.pc_step_3, true],
            ['.aqua-pc-s4', l.pc_step_4, true],
            ['.aqua-pc-s5', l.pc_step_5, true],
            ['.aqua-pc-granted', l.pc_granted, true],
            ['.aqua-verif-title', l.verification_req, false],
            ['.aqua-risk-1', l.confirm_risk_1, false],
            ['.aqua-risk-2', l.confirm_risk_2, false],
            ['.aqua-and-vis-title', l.android_visual_guide, true],
            ['.aqua-and-s1', l.android_step_1, true],
            ['.aqua-and-s2', l.android_step_2, true],
            ['.aqua-and-s3', l.android_step_3, true]
        ];

        updates.forEach(([sel, val, isHtml]) => {
            const el = section.querySelector(sel);
            if (!el) return;
            if (isHtml) el.innerHTML = val;
            else el.textContent = val;
            targets.push(el);
        });

        if (aquaPcToc) aquaPcToc.updateLanguage(targets);
        if (aquaAndToc) aquaAndToc.updateLanguage(targets);
        updateShareButtonsLanguage(section, targets);

        const unlockLbl = setSpotlightLabel(btnUnlock, l.btn_show_android);
        if (unlockLbl) targets.push(unlockLbl);

        const backLbl = setSpotlightLabel(backBtn, l.btn_back);
        if (backLbl) targets.push(backLbl);

        return targets;
    };
}

function renderQolGuide(section) {
    const lang = translations[currentLang];
    const qolGuideStrings = {
        ru: {
            title: "ИНСТРУКЦИЯ SAS4-PLUS (QoL)",
            select_prompt: "ВЫБЕРИТЕ ПЛАТФОРМУ ДЛЯ УСТАНОВКИ:",
            btn_pc: "ПК (STEAM)",
            btn_android: "ANDROID",
            fullscreen_btn: "НА ВЕСЬ ЭКРАН",
            pc_header: "Как установить EVolution Pack (для QoL Mod) — PC (Steam)",
            pc_s1: "Убедитесь, что мод <b>QoL (SAS4-Plus)</b> уже установлен.",
            pc_s2: "Перейдите в корневую папку с игрой:",
            pc_s3: "Найдите папку <b>TexturePacks</b> (создайте её, если она отсутствует).",
            pc_s4: "Скопируйте архив <b>EVolution Pack for QoL.zip</b> напрямую в папку <b>TexturePacks</b>. <span style='color:#ff4444; font-weight:bold;'>Не распаковывайте zip-архив!</span>",
            pc_s5: "Запустите игру.",
            and_header: "Как установить EVolution Pack (для QoL Mod) — Android",
            and_warn: "Перед началом обязательно сделайте принудительное сохранение (Force Backup) вашего профиля в настройках игры. Вход через Google Play не работает на модифицированном APK.",
            and_s1: "Установите APK мода <b>QoL</b> и запустите игру хотя бы один раз, чтобы создались необходимые системные папки.",
            and_s2: "Используя любой файловый менеджер (например, <b>ZArchiver</b>), перейдите по пути:",
            and_s2_fallback: "Если эта папка не создалась, используйте резервный путь:",
            and_s3: "Скопируйте <b>EVolution Pack for QoL.zip</b> в эту папку. <span style='color:#ff4444; font-weight:bold;'>Не распаковывайте архив!</span>",
            and_s4: "Запустите игру."
        },
        en: {
            title: "SAS4-PLUS (QoL) GUIDE",
            select_prompt: "SELECT INSTALLATION PLATFORM:",
            btn_pc: "PC (STEAM)",
            btn_android: "ANDROID",
            fullscreen_btn: "FULLSCREEN",
            pc_header: "How to Install EVolution Pack (for QoL Mod) — PC (Steam)",
            pc_s1: "Make sure the <b>QoL mod</b> is already installed.",
            pc_s2: "Navigate to your game's root directory:",
            pc_s3: "Locate the <b>TexturePacks</b> folder (create one if it does not exist).",
            pc_s4: "Copy <b>EVolution Pack for QoL.zip</b> directly into the <b>TexturePacks</b> folder. <span style='color:#ff4444; font-weight:bold;'>Do not extract the zip file.</span>",
            pc_s5: "Launch the game.",
            and_header: "How to Install EVolution Pack (for QoL Mod) — Android",
            and_warn: "Before proceeding, make sure to perform a Force Backup of your profile in the game settings. Google Play login does not work on the modded APK.",
            and_s1: "Install the <b>QoL mod APK</b> and launch the game at least once so the required system directories are created.",
            and_s2: "Using any file manager (e.g., <b>ZArchiver</b>), navigate to:",
            and_s2_fallback: "If this folder was not created, use the fallback path:",
            and_s3: "Copy <b>EVolution Pack for QoL.zip</b> into this folder. <span style='color:#ff4444; font-weight:bold;'>Do not extract the file.</span>",
            and_s4: "Launch the game."
        },
        es: {
            title: "GUÍA SAS4-PLUS (QoL)",
            select_prompt: "SELECCIONA LA PLATAFORMA DE INSTALACIÓN:",
            btn_pc: "PC (STEAM)",
            btn_android: "ANDROID",
            fullscreen_btn: "PANTALLA COMPLETA",
            pc_header: "Cómo instalar EVolution Pack (para QoL Mod) — PC (Steam)",
            pc_s1: "Asegúrate de que el <b>mod QoL</b> ya esté instalado.",
            pc_s2: "Ve al directorio raíz de tu juego:",
            pc_s3: "Busca la carpeta <b>TexturePacks</b> (créala si no existe).",
            pc_s4: "Copia <b>EVolution Pack for QoL.zip</b> directamente en la carpeta <b>TexturePacks</b>. <span style='color:#ff4444; font-weight:bold;'>No extraigas el archivo zip.</span>",
            pc_s5: "Inicia el juego.",
            and_header: "Cómo instalar EVolution Pack (para QoL Mod) — Android",
            and_warn: "Antes de continuar, asegúrate de realizar un Force Backup de tu perfil en los ajustes del juego. El inicio de sesión con Google Play no funciona en el APK modificado.",
            and_s1: "Instala el <b>APK del mod QoL</b> e inicia el juego al menos una vez para que se creen los directorios necesarios del sistema.",
            and_s2: "Usando cualquier gestor de archivos (por ejemplo, <b>ZArchiver</b>), navega hasta:",
            and_s2_fallback: "Si esta carpeta no se creó, usa la ruta de respaldo:",
            and_s3: "Copia <b>EVolution Pack for QoL.zip</b> en esta carpeta. <span style='color:#ff4444; font-weight:bold;'>No extraigas el archivo.</span>",
            and_s4: "Inicia el juego."
        }
    };

    const g = qolGuideStrings[currentLang] || qolGuideStrings.en;

    section.innerHTML = `
        ${mobileBackTopHTML(lang.btn_back)}
        <div class="header header-has-share"><h1>${g.title}</h1>${renderShareBarHTML('#qol_guide', 'SAS4-Plus (QoL) Guide — Evolution | Terminal')}</div>

        <div style="text-align: center; margin-bottom: 15px; width: 100%;">
            <div class="guide-platform-prompt" style="font-size: 0.75rem; color: var(--current-accent); letter-spacing: 2px; margin-bottom: 10px; opacity: 0.8;">
                ${g.select_prompt}
            </div>
            <div class="qol-platform-switcher">
                <button type="button" class="qol-plat-btn active" id="qol-select-pc">
                    <i class="fas fa-desktop"></i> <span class="i18n-label">${g.btn_pc}</span>
                </button>
                <button type="button" class="qol-plat-btn" id="qol-select-android">
                    <i class="fab fa-android"></i> <span class="i18n-label">${g.btn_android}</span>
                </button>
            </div>
        </div>

        <div class="guide-scroll-container selectable-text" style="max-height: 58vh; overflow-y: auto; padding: 10px;">
            <div id="qol-pc-content" class="qol-guide-pane">
                <div class="guide-card highlight-cyan" style="text-align: center;">
                    <h3 class="qol-pc-header" style="color: var(--current-accent); margin-top: 0;">${g.pc_header}</h3>
                    <div class="local-video-box">
                        <video id="qol-video-pc" controls playsinline preload="metadata" class="qol-guide-video">
                            <source src="assets/video/PC_GUIDE.mp4" type="video/mp4">
                            <source src="assets/video/PC_GUIDE.webm" type="video/webm">
                        </video>
                        <button type="button" class="btn-fullscreen-video" data-target="qol-video-pc">
                            <i class="fas fa-expand"></i> <span class="i18n-label">${g.fullscreen_btn}</span>
                        </button>
                    </div>
                </div>
                <div class="guide-card"><div class="step-num">01</div><p class="qol-pc-s1">${g.pc_s1}</p></div>
                <div class="guide-card"><div class="step-num">02</div><p class="qol-pc-s2">${g.pc_s2}</p><div class="code-path">C:\\Program Files (x86)\\Steam\\steamapps\\common\\SAS Zombie Assault 4</div></div>
                <div class="guide-card"><div class="step-num">03</div><p class="qol-pc-s3">${g.pc_s3}</p></div>
                <div class="guide-card"><div class="step-num">04</div><p class="qol-pc-s4">${g.pc_s4}</p></div>
                <div class="guide-card finish-card"><div class="step-num">05</div><h3 class="qol-pc-s5" style="color: var(--current-accent); text-align: center; margin: 5px 0 0 0;">${g.pc_s5}</h3></div>
            </div>

            <div id="qol-android-content" class="qol-guide-pane" style="display: none;">
                <div class="guide-card warning-card" style="border-left: 4px solid #ff9d00;">
                    <div style="color: #ff9d00; font-weight: bold; margin-bottom: 8px;"><i class="fas fa-exclamation-triangle"></i> [ IMPORTANT / BACKUP ]</div>
                    <p class="qol-and-warn" style="margin: 0; color: #ffe0b2; line-height: 1.5;">${g.and_warn}</p>
                </div>
                <div class="guide-card highlight-cyan" style="text-align: center;">
                    <h3 class="qol-and-header" style="color: var(--current-accent); margin-top: 0;">${g.and_header}</h3>
                    <div class="local-video-box">
                        <video id="qol-video-android" controls playsinline preload="metadata" class="qol-guide-video">
                            <source src="assets/video/ANDROID_GUIDE.mp4" type="video/mp4">
                            <source src="assets/video/ANDROID_GUIDE.webm" type="video/webm">
                        </video>
                        <button type="button" class="btn-fullscreen-video" data-target="qol-video-android">
                            <i class="fas fa-expand"></i> <span class="i18n-label">${g.fullscreen_btn}</span>
                        </button>
                    </div>
                </div>
                <div class="guide-card"><div class="step-num">01</div><p class="qol-and-s1">${g.and_s1}</p></div>
                <div class="guide-card">
                    <div class="step-num">02</div>
                    <p class="qol-and-s2">${g.and_s2}</p>
                    <div class="code-path">Android/media/com.ninjakiwi.sasza4/SAS4/TexturePacks/</div>
                    <p class="qol-and-s2-fallback">${g.and_s2_fallback}</p>
                    <div class="code-path">storage/emulated/0/SAS4/TexturePacks/</div>
                </div>
                <div class="guide-card"><div class="step-num">03</div><p class="qol-and-s3">${g.and_s3}</p></div>
                <div class="guide-card finish-card"><div class="step-num">04</div><h3 class="qol-and-s4" style="color: var(--current-accent); text-align: center; margin: 5px 0 0 0;">${g.and_s4}</h3></div>
            </div>
        </div>

        <div class="back-btn-wrapper">
            <a href="#" class="btn" id="back-from-qol-guide"><span class="i18n-label">${lang.btn_back}</span></a>
        </div>
    `;

    const btnPc = section.querySelector('#qol-select-pc');
    const btnAnd = section.querySelector('#qol-select-android');
    const panePc = section.querySelector('#qol-pc-content');
    const paneAnd = section.querySelector('#qol-android-content');
    const vidPc = section.querySelector('#qol-video-pc');
    const vidAnd = section.querySelector('#qol-video-android');

    btnPc.onclick = () => {
        btnPc.classList.add('active');
        btnAnd.classList.remove('active');
        panePc.style.display = 'block';
        paneAnd.style.display = 'none';
        if (vidAnd) vidAnd.pause();
        playSFX('click');
    };

    btnAnd.onclick = () => {
        btnAnd.classList.add('active');
        btnPc.classList.remove('active');
        paneAnd.style.display = 'block';
        panePc.style.display = 'none';
        if (vidPc) vidPc.pause();
        playSFX('click');
    };

    section.querySelectorAll('.btn-fullscreen-video').forEach(fsBtn => {
        fsBtn.onclick = () => {
            const videoEl = section.querySelector('#' + fsBtn.getAttribute('data-target'));
            if (!videoEl) return;
            if (videoEl.requestFullscreen) videoEl.requestFullscreen();
            else if (videoEl.webkitRequestFullscreen) videoEl.webkitRequestFullscreen();
            else if (videoEl.webkitEnterFullscreen) videoEl.webkitEnterFullscreen();
        };
    });

    bindShareButtons(section);
    const qolScrollEl = section.querySelector('.guide-scroll-container');
    const qolPcToc = enhanceGuidePaneWithChecklistAndCopy(panePc, 'qol', 'pc', qolScrollEl);
    const qolAndToc = enhanceGuidePaneWithChecklistAndCopy(paneAnd, 'qol', 'android', qolScrollEl);

    const restoreMobileViewport = () => {
        if (!document.fullscreenElement && !document.webkitFullscreenElement) {
            const vp = document.querySelector('meta[name="viewport"]');
            if (vp) vp.setAttribute('content', 'width=device-width, initial-scale=1.0');
            setTimeout(() => {
                window.scrollTo(0, 0);
                const switcher = section.querySelector('.qol-platform-switcher');
                if (switcher) switcher.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 150);
        }
    };

    document.addEventListener('fullscreenchange', restoreMobileViewport);
    document.addEventListener('webkitfullscreenchange', restoreMobileViewport);
    if (vidPc) vidPc.addEventListener('webkitendfullscreen', restoreMobileViewport);
    if (vidAnd) vidAnd.addEventListener('webkitendfullscreen', restoreMobileViewport);

    section.querySelector('#back-from-qol-guide').onclick = (e) => {
        e.preventDefault();
        if (vidPc) vidPc.pause();
        if (vidAnd) vidAnd.pause();
        document.removeEventListener('fullscreenchange', restoreMobileViewport);
        document.removeEventListener('webkitfullscreenchange', restoreMobileViewport);
        history.back();
    };

    section._updateLanguage = () => {
        const l = translations[currentLang];
        const ng = qolGuideStrings[currentLang] || qolGuideStrings.en;
        const targets = [];

        const mobBackLbl = setSpotlightLabel(section.querySelector('.btn-mobile-back'), l.btn_back);
        if (mobBackLbl) targets.push(mobBackLbl);

        const headerH1 = section.querySelector('.header h1');
        const promptEl = section.querySelector('.guide-platform-prompt');
        if (headerH1) { headerH1.textContent = ng.title; targets.push(headerH1); }
        if (promptEl) { promptEl.textContent = ng.select_prompt; targets.push(promptEl); }

        const pcLbl = setSpotlightLabel(btnPc, ng.btn_pc);
        const andLbl = setSpotlightLabel(btnAnd, ng.btn_android);
        if (pcLbl) targets.push(pcLbl);
        if (andLbl) targets.push(andLbl);

        section.querySelectorAll('.btn-fullscreen-video').forEach(fsBtn => {
            const lbl = setSpotlightLabel(fsBtn, ng.fullscreen_btn);
            if (lbl) targets.push(lbl);
        });

        const updates = [
            ['.qol-pc-header', ng.pc_header, false],
            ['.qol-pc-s1', ng.pc_s1, true],
            ['.qol-pc-s2', ng.pc_s2, false],
            ['.qol-pc-s3', ng.pc_s3, true],
            ['.qol-pc-s4', ng.pc_s4, true],
            ['.qol-pc-s5', ng.pc_s5, false],
            ['.qol-and-warn', ng.and_warn, false],
            ['.qol-and-header', ng.and_header, false],
            ['.qol-and-s1', ng.and_s1, true],
            ['.qol-and-s2', ng.and_s2, false],
            ['.qol-and-s2-fallback', ng.and_s2_fallback, false],
            ['.qol-and-s3', ng.and_s3, true],
            ['.qol-and-s4', ng.and_s4, false]
        ];

        updates.forEach(([sel, val, isHtml]) => {
            const el = section.querySelector(sel);
            if (!el) return;
            if (isHtml) el.innerHTML = val;
            else el.textContent = val;
            targets.push(el);
        });

        if (qolPcToc) qolPcToc.updateLanguage(targets);
        if (qolAndToc) qolAndToc.updateLanguage(targets);
        updateShareButtonsLanguage(section, targets);

        const backLbl = setSpotlightLabel(section.querySelector('#back-from-qol-guide'), l.btn_back);
        if (backLbl) targets.push(backLbl);

        return targets;
    };
}
