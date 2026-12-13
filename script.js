/* ============================================================================
   ОГЛАВЛЕНИЕ SCRIPT.JS (Evolution | Terminal)
   [01] Переводы (RU / EN / ES) и база патчноутов
   [02] Фоновая сетка (#grid-canvas) с плавным дрейфом и параллаксом
   [03] Новогодний режим (расписание МСК, гирлянда SVG и снег)
   [04] Звуковой движок (эмбиент Aqua/Night, SFX и кнопка Mute)
   [05] Система курсора, 2.5D-параллакс карточек и локализация интерфейса
   [06] Консоль EVO_OS (~ или клик по нику), логотип-возврат и пасхалки
   [07] Навигация и рендереры разделов (включая гайд с вкладками PC/Android)
   [08] Виджет патчноутов (#patch-widget) и генератор SESS_ID
   [09] Мини-игра терминал MA5BOT0ND_TERM (cmd) и точка запуска
   ============================================================================ */


/* ============================================================================
   [01] ПЕРЕВОДЫ (RU / EN / ES) И БАЗА ПАТЧНОУТОВ
   ============================================================================ */
const translations = {
    ru: {
        evo_header: "EVOLUTION<span>_CORE</span>",
        night_header: "NIGHT<span>_PROTOCOL</span>",
        select_file: "Выбрать<span>_Файл</span>",
        btn_download: "СКАЧАТЬ",
        btn_about: "О EVolution Pack",
        btn_back: "НАЗАД",
        btn_access: "Доступ к Файлам",
        btn_pc: "ПК",
        btn_android: "ANDROID",
        btn_misc: "ПРОЧЕЕ",
        btn_night_download: "СКАЧАТЬ NIGHT",
        btn_night_guide: "ИНСТРУКЦИЯ",
        btn_night_about: "ИНФО О NIGHT",

        card_samurai_title: "SAMURAI_PACK",
        card_samurai_desc: "[ОГРАНИЧЕНО]",
        card_minimalism_title: "MINIMALISM_PACK",
        card_minimalism_desc: "[ЗАШИФРОВАНО]",

        tag_theme_skins: "Theme & Skins",
        tag_theme_only: "Theme only",
        tag_skins_only: "Skins only",
        tag_docs: "ИНФО",
        tag_locked: "БЛОК",
        tag_soon: "СКОРО",

        desc_evo: "Классический текстур пак, включающий Dark-Aqua, снаряжение и скины.",
        desc_night: "Ночная тема, новый интерфейс и многое другое!",
        desc_misc: "Дополнительные модификации, музыка, звуки и т.д.",

        misc_header: "СИСТЕМА ДАННЫХ",
        guide_name: "РУКОВОДСТВО ПО УСТАНОВКЕ",
        guide_desc: "Инструкции для систем PC и Android",
        audio_name: "АРХИВ ЗВУКОВ",
        audio_desc: "Высококачественные звуки и саундтреки",
        lab_name: "ЭКСПЕРИМЕНТАЛЬНАЯ ЛАБОРАТОРИЯ",
        lab_desc: "Бета-функции и модификации",

        // Классический гайд (PC & Android)
        guide_title: "ИНСТРУКЦИЯ ПО УСТАНОВКЕ",
        guide_select_platform: "ВЫБЕРИТЕ ПЛАТФОРМУ ДЛЯ УСТАНОВКИ:",
        guide_tab_pc: "ПК (STEAM)",
        guide_tab_android: "ANDROID",
        pc_visual_guide: "Видео-гайд (ПК)",
        pc_watch_text: "Нужна наглядная инструкция для Steam? Смотри здесь:",
        pc_watch_btn: "СМОТРЕТЬ ВИДЕО",
        pc_step_1: "Скачайте архив и найдите папку с игрой:",
        pc_step_2: "ПКМ по игре в Steam, выберите Свойства.",
        pc_step_3: "Перейдите в Установленные файлы -> Обзор.",
        pc_step_4: "Перенесите 2 папки из архива в папку с игрой.",
        pc_step_5: "Подтвердите замену файлов при появлении запроса.",
        pc_granted: "ДОСТУП НА ПК ПОЛУЧЕН!",

        verification_req: "[ ТРЕБУЕТСЯ ПОДТВЕРЖДЕНИЕ БЕЗОПАСНОСТИ ]",
        confirm_risk_1: "Я ПОДТВЕРЖДАЮ, что осознаю риски блокировки или утери данных при ошибке.",
        confirm_risk_2: "Я ПОДТВЕРЖДАЮ, что использую логин через Email/Пароль.",
        btn_show_android: "ОТКРЫТЬ ИНСТРУКЦИЮ ANDROID",
        android_visual_guide: "Видео-гайд (Android)",
        android_watch_btn: "СМОТРЕТЬ ВИДЕО",
        android_step_1: "Удалите официальную версию SAS4.",
        android_step_2: "Установите мод-APK (разрешите 'Неизвестные источники').",
        android_step_3: "НАСЛАЖДАЙТЕСЬ ОБНОВЛЕНИЕМ!",

        night_about_title: "ИНФОРМАЦИЯ О ПРОЕКТЕ",
        night_article_p1: "Project Night — это глобальное визуальное переосмысление SAS4. Мы изменили каждый аспект интерфейса, чтобы погрузить вас в атмосферу темного техно-хоррора.",
        night_article_p2: "В этой версии исправлены критические баги отображения и добавлены эксклюзивные текстуры экипировки, доступные только в этом паке.",

        patch_header: "ЛОГ_СИСТЕМЫ",
        patch_next: "СЛЕД",
        patch_prev: "ПРЕД",
        patches_data: [
            {
                version: "Evolution Pack v.2.3.1",
                text: "• Добавлен скин [Black] Titan Set — 'Infestor' (Infected).\n• Интегрирован стиль 'Dark-Aqua' для иконок магазинов и обложек миссий.\n• Добавлены тени для выдвижных панелей (Drawers).\n• Адаптирован интерфейс 'Global Event'.\n• Skin 'Purifier' — эксклюзивно для Premium Pack."
            },
            {
                version: "Project Night v.0.5",
                text: "ПОСЛЕДНЯЯ ВЕРСИЯ. Первый публичный запуск протокола.\nТекущий статус: Инициализация.\nОписание функционала находится в стадии разработки.\nСистема готова к тестированию."
            }
        ]
    },
    en: {
        evo_header: "EVOLUTION<span>_CORE</span>",
        night_header: "NIGHT<span>_PROTOCOL</span>",
        select_file: "SELECT<span>_FILE</span>",
        btn_download: "DOWNLOAD",
        btn_guide: "GUIDE",
        btn_about: "ABOUT PACK",
        btn_back: "BACK",
        btn_access: "ACCESS FILES",
        btn_pc: "PC",
        btn_android: "ANDROID",
        btn_misc: "ACCESS MISC",
        btn_night_download: "DOWNLOAD NIGHT",
        btn_night_guide: "GUIDE",
        btn_night_about: "ABOUT NIGHT",

        card_samurai_title: "SAMURAI_PACK",
        card_samurai_desc: "[RESTRICTED]",
        card_minimalism_title: "MINIMALISM_PACK",
        card_minimalism_desc: "[ENCRYPTED]",

        tag_theme_skins: "Theme & Skins",
        tag_theme_only: "Theme only",
        tag_skins_only: "Skins only",
        tag_docs: "DOCS",
        tag_locked: "LOCKED",
        tag_soon: "SOON",

        desc_evo: "A classic texture pack that includes Dark-Aqua, Equipments & Skins.",
        desc_night: "Night theme, new interface, and much more!",
        desc_misc: "Additional modifications, music, sounds, etc.",

        misc_header: "MISC DATA SYSTEM",
        guide_name: "INSTALLATION GUIDE",
        guide_desc: "Manual for PC & Android systems",
        audio_name: "AUDIO ARCHIVE",
        audio_desc: "High-quality sounds & soundtracks",
        lab_name: "EXPERIMENTAL LAB",
        lab_desc: "Beta features and modifications",

        // Classic Guide (PC & Android)
        guide_title: "INSTALLATION GUIDE",
        guide_select_platform: "SELECT INSTALLATION PLATFORM:",
        guide_tab_pc: "PC (STEAM)",
        guide_tab_android: "ANDROID",
        pc_visual_guide: "Visual Guide (PC)",
        pc_watch_text: "Need a visual guide for Steam version? Watch here:",
        pc_watch_btn: "WATCH VIDEO",
        pc_step_1: "Download archive and locate game directory:",
        pc_step_2: "Right-click game in Steam, select Properties.",
        pc_step_3: "Go to Installed Files and click Browse.",
        pc_step_4: "Transfer the 2 folders from archive to the game folder.",
        pc_step_5: "Confirm file replacement when prompted.",
        pc_granted: "PC ACCESS GRANTED!",

        verification_req: "[ SECURITY VERIFICATION REQUIRED ]",
        confirm_risk_1: "I CONFIRM that I am aware of the risks of blocking or data loss.",
        confirm_risk_2: "I CONFIRM that I am using Email/Password login.",
        btn_show_android: "OPEN ANDROID GUIDE",
        android_visual_guide: "Visual Guide (Mobile)",
        android_watch_btn: "WATCH VIDEO",
        android_step_1: "Uninstall official SAS4 APK.",
        android_step_2: "Install modified APK (Enable 'Unknown sources').",
        android_step_3: "ENJOY THE NEW EXPERIENCE!",

        patch_header: "SYSTEM_LOG",
        patch_next: "NEXT",
        patch_prev: "PREV",
        patches_data: [
            {
                version: "Evolution Pack v.2.3.1",
                text: "• Added [Black] Titan Set — 'Infestor' (Infected) skin.\n• 'Dark-Aqua' style integrated for shop icons and mission covers.\n• Added dynamic shadows for UI drawers.\n• 'Global Event' interface adapted to Dark-Aqua style.\n• 'Purifier' skin — Premium Pack exclusive."
            },
            {
                version: "Project Night v.0.5",
                text: "LATEST VERSION. First public protocol launch.\nCurrent status: Initialization.\nFeature description is under development.\nSystem ready for testing."
            }
        ]
    },
    es: {
        evo_header: "EVOLUTION<span>_CORE</span>",
        night_header: "NIGHT<span>_PROTOCOL</span>",
        select_file: "ELEGIR<span>_ARCHIVO</span>",
        btn_download: "DESCARGAR",
        btn_guide: "GUÍA",
        btn_about: "SOBRE EL PACK",
        btn_back: "VOLVER",
        btn_access: "ACCEDER",
        btn_misc: "ACCEDER",
        btn_night_download: "DESCARGAR NIGHT",
        btn_night_guide: "GUÍA",
        btn_night_about: "SOBRE NIGHT",

        card_samurai_title: "SAMURAI_PACK",
        card_samurai_desc: "[RESTRINGIDO]",
        card_minimalism_title: "MINIMALISM_PACK",
        card_minimalism_desc: "[ENCRIPTADO]",
        frozen_tag: "CONGELADO",

        tag_theme_skins: "Temas y Skins",
        tag_theme_only: "Solo Tema",
        tag_skins_only: "Solo Skins",
        tag_docs: "DOCS",
        tag_locked: "BLOQUEO",
        tag_soon: "PRONTO",

        desc_evo: "Un paquete de texturas clásico que incluye Dark-Aqua, equipos y skins.",
        desc_night: "¡Tema nocturno, nueva interfaz y mucho más!",
        desc_misc: "Modificaciones adicionales, música, sonidos, etc.",

        misc_header: "SISTEMA DE DATOS",
        guide_name: "GUÍA DE INSTALACIÓN",
        guide_desc: "Manual para sistemas PC y Android",
        audio_name: "ARCHIVO DE AUDIO",
        audio_desc: "Sonidos de alta calidad y bandas sonoras",
        lab_name: "LABORATORIO EXPERIMENTAL",
        lab_desc: "Funciones beta y modificaciones",

        // Classic Guide (PC & Android)
        guide_title: "GUÍA DE INSTALACIÓN",
        guide_select_platform: "SELECCIONA LA PLATAFORMA DE INSTALACIÓN:",
        guide_tab_pc: "PC (STEAM)",
        guide_tab_android: "ANDROID",
        pc_visual_guide: "Guía Visual (PC)",
        pc_watch_text: "¿Necesitas una guía visual para Steam? Mira aquí:",
        pc_watch_btn: "VER VIDEO",
        pc_step_1: "Descarga el archivo y localiza la carpeta del juego:",
        pc_step_2: "Clic derecho en Steam, selecciona Propiedades.",
        pc_step_3: "Ve a Archivos instalados y haz clic en Explorar.",
        pc_step_4: "Transfiere las 2 carpetas del archivo a la carpeta del juego.",
        pc_step_5: "Confirma el reemplazo de archivos cuando se te solicite.",
        pc_granted: "¡ACCESO A PC CONCEDIDO!",

        verification_req: "[ VERIFICACIÓN DE SEGURIDAD REQUERIDA ]",
        confirm_risk_1: "CONFIRMO que soy consciente de los riesgos.",
        confirm_risk_2: "CONFIRMO que uso el inicio de sesión con Email.",
        btn_show_android: "ABRIR GUÍA DE ANDROID",
        android_visual_guide: "Guía Visual (Móvil)",
        android_watch_btn: "VER VIDEO",
        android_step_1: "Desinstala la APK oficial de SAS4.",
        android_step_2: "Instala la APK modificada (Activa 'Fuentes desconocidas').",
        android_step_3: "¡DISFRUTA LA EXPERIENCIA!",

        patch_header: "LOG_SISTEMA",
        patch_next: "SIG",
        patch_prev: "ANT",
        patches_data: [
            {
                version: "Evolution Pack v.2.3.1",
                text: "• Añadido skin [Black] Titan Set — 'Infestor' (Infected).\n• Estilo 'Dark-Aqua' integrado en iconos de tienda y portadas de misiones.\n• Sombras dinámicas añadidas para paneles desplegables.\n• Interfaz 'Global Event' adaptada al estilo Dark-Aqua.\n• Skin 'Purifier' — exclusivo de Premium Pack."
            },
            {
                version: "Project Night v.0.5",
                text: "ÚLTIMA VERSIÓN. Primer lanzamiento público del protocolo.\nEstado actual: Inicialización.\nLa descripción de las funciones está en desarrollo.\nSistema listo para pruebas."
            }
        ]
    }
};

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
        if (logoMainEl) logoMainEl.style.backgroundImage = "url('EV_New Year LOGO SAS.png')";
        if (cornerBase) cornerBase.style.backgroundImage = "url('EV_New Year LOGO SAS.png')";
        buildGarland(document);
        startSnowfall();
    } else {
        document.body.classList.remove('ny-mode');
        if (toggleBtn) toggleBtn.classList.remove('active');
        document.querySelectorAll('.ny-card-garland').forEach(el => el.remove());
        if (nyGarlandResizeObserver) nyGarlandResizeObserver.disconnect();
        stopGarlandPhysics(true);

        const isRed = document.body.classList.contains('red-mode');
        const currentLogoUrl = isRed ? "url('Project_Night_Icon.png')" : "url('EV_Dark_2k.png')";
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
    ambientAqua: new Audio('Aqua_Embient.wav'),
    ambientRed:  new Audio('Project_Night_Embient.wav'),
    hover:       new Audio('Hover.wav'),
    click:       new Audio('Click.wav')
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
        aqua: { normal: 'Cursor1-AQ1.png', pressed: 'Cursor1-AQ2.png' },
        red:  { normal: 'Cursor1-F1-32x32x32.png', pressed: 'Cursor2-F1-32x32x32.png' }
    };

    const logoImages = {
        aqua: { normal: 'EV_Dark_2k.png', glitch: 'EV_Dark_2k_ERR.png' },
        red:  { normal: 'Project_Night_Icon.png', glitch: 'Project_Night_Icon_ERR.png' }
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
    '.sas4-author-banner'
].join(', ');

let activeSpotHost = null;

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
    if (activeSpotHost) {
        activeSpotHost.classList.remove('spot-active');
        activeSpotHost = null;
    }
}

function initSpotlightEffects() {
    refreshSpotlightHosts(document);
    if (isMobileDevice) return;

    document.addEventListener('mousemove', (e) => {
        const host = e.target && typeof e.target.closest === 'function'
            ? e.target.closest(SPOTLIGHT_SELECTOR)
            : null;

        if (!host) {
            clearActiveSpotlight();
            return;
        }

        if (activeSpotHost && activeSpotHost !== host) {
            activeSpotHost.classList.remove('spot-active');
        }
        activeSpotHost = host;
        ensureSpotlightLayer(host);

        if (host.id === 'unlock-android' && host.disabled) {
            host.classList.remove('spot-active');
            return;
        }

        const rect = host.getBoundingClientRect();
        const scaleX = rect.width > 0 && host.offsetWidth > 0 ? (host.offsetWidth / rect.width) : 1;
        const scaleY = rect.height > 0 && host.offsetHeight > 0 ? (host.offsetHeight / rect.height) : 1;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;
        host.style.setProperty('--spot-x', `${x.toFixed(1)}px`);
        host.style.setProperty('--spot-y', `${y.toFixed(1)}px`);
        host.classList.add('spot-active');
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

        const miscTitles = { ru: "Разное & Паки", en: "Misc & Packs", es: "Varios & Packs" };
        const qolBadgeTexts = { ru: "SAS4+  ПАКИ", en: "SAS4+  PACKS", es: "PACKS SAS4+" };

        if (h2) {
            h2.innerText = miscTitles[currentLang] || miscTitles.en;
            h2.classList.add('glow-part');
            updatedTargets.push(h2);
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
            '.pnt-overview-box, .evo-article-cta, .pnt-cta-terminal, .patch-content, .confirm-item'
        );
        if (lockBlock && lockBlock.offsetHeight > 0) lockContainers.add(lockBlock);
        if (el.offsetHeight > 0 && window.getComputedStyle(el).display !== 'inline') {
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
    const preSnapshots = triggerFx
        ? capturePreLanguageSnapshots([mainWrapper, activeSection, patchWidget, footerAccessBar])
        : null;

    currentLang = lang;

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

    if (footerAccessBar && footerAccessBar.classList.contains('is-core-leak')) {
        const hintEl = document.getElementById('footer-core-hint');
        if (hintEl) {
            hintEl.textContent = getCoreLeakHintText(lang);
            scrambleTargets.push(hintEl);
        }
    }

    if (triggerFx) {
        triggerLanguageFeedback(selectedBtn, scrambleTargets, preSnapshots);
    }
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
                <source src="Samurai_Intro_1.mp4" type="video/mp4">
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
                showConsoleError(isNightCmd ? 'Mastodontman_Black_ICON.png' : 'Mastodontman_ICON.png', true, isNightCmd);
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
                    ? "url('EV_New Year LOGO SAS.png')"
                    : (isRed ? "url('Project_Night_Icon.png')" : "url('EV_Dark_2k.png')"),
                err: isRed
                    ? "url('Project_Night_Icon_ERR.png')"
                    : "url('EV_Dark_2k_ERR.png')"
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
            logoMainEl.style.backgroundImage = "url('EV_Dark_2k.png')";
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
                { src: "evo_preview1.jpg", caption: "FIG.01 // СТАРТОВЫЙ ЭКРАН В СТИЛЕ DARK-AQUA" },
                { src: "evo_preview2.jpg", caption: "FIG.02 // ДЕМОНСТРАЦИЯ ОБНОВЛЁННОГО СКИНА ОРУЖИЯ" },
                { src: "evo_preview3.jpg", caption: "FIG.03 // ДЕМОНСТРАЦИЯ ПЕРЕРАБОТАННОЙ БРОНИ" },
                { src: "evo_preview4.jpg", caption: "FIG.04 // ЭЛИТНЫЙ ИНВЕНТАРЬ" },
                { src: "evo_preview5.jpg", caption: "FIG.05 // БОЕВОЙ ИНТЕРФЕЙС И СКИНЫ В МАТЧЕ" }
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
                { src: "evo_preview1.jpg", caption: "FIG.01 // DARK-AQUA STARTUP SCREEN" },
                { src: "evo_preview2.jpg", caption: "FIG.02 // CUSTOM WEAPON SKIN SHOWCASE" },
                { src: "evo_preview3.jpg", caption: "FIG.03 // REDESIGNED ARMOR PIECE SHOWCASE" },
                { src: "evo_preview4.jpg", caption: "FIG.04 // ELITE INVENTORY UI" },
                { src: "evo_preview5.jpg", caption: "FIG.05 // IN-MATCH HUD & GAMEPLAY VISUALS" }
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
                { src: "evo_preview1.jpg", caption: "FIG.01 // PANTALLA DE INICIO DARK-AQUA" },
                { src: "evo_preview2.jpg", caption: "FIG.02 // MUESTRA DE SKIN DE ARMA" },
                { src: "evo_preview3.jpg", caption: "FIG.03 // MUESTRA DE ARMADURA REDISEÑADA" },
                { src: "evo_preview4.jpg", caption: "FIG.04 // INVENTARIO ÉLITE" },
                { src: "evo_preview5.jpg", caption: "FIG.05 // INTERFAZ Y SKINS EN PARTIDA" }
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
                    <img src="VK_AVATAR.png" alt="EVolution Pack">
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
        <div class="header"><h1>${lang.select_file}</h1></div>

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
                    <div class="mini-platform-btn" onclick="window.open('https://drive.google.com/file/d/1Qw3G5LnlaEteiOD51bF1Oy1uh2A63R9O/view?usp=drive_link', '_blank')">PC</div>
                    <div class="mini-platform-btn" onclick="window.open('https://drive.google.com/file/d/19GXDO7E-SCvKzvF9ZIklORNZ1xmfN8dC/view?usp=drive_link', '_blank')">ANDROID</div>
                    <div class="mini-platform-btn" onclick="window.open('https://drive.google.com/file/d/1at3sqvMh9IcsiJt3Pn8aRvbRPQlSMo7_/view?usp=drive_link', '_blank')">SAS4 PLUS</div>
                </div>
            </div>
        </div>

        <div class="card sub-card" id="dl-dark-aqua-card" onclick="window.open('https://drive.google.com/file/d/1cdFySQJEFkNO4x36GO-y4YcZvnWCIQxz/view?usp=drive_link', '_blank')" style="position: relative;">
            <div class="platform-tags" style="position: absolute; top: 8px; right: 8px; pointer-events: none;">
                <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(0, 255, 216, 0.5); color: #00ffd8; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">PC</span>
            </div>
            <h2>Dark-Aqua</h2>
            <div class="tag-info theme-tag">${lang.tag_theme_only}</div>
        </div>

        <div class="card sub-card" id="dl-skins-card" onclick="window.open('https://drive.google.com/file/d/1WdR-eB83XePCYBPATInek2FTfpAIkxJB/view?usp=drive_link', '_blank')" style="position: relative;">
            <div class="platform-tags" style="position: absolute; top: 8px; right: 8px; pointer-events: none;">
                <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(0, 255, 216, 0.5); color: #00ffd8; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">PC</span>
            </div>
            <h2>Equipments & Skins</h2>
            <div class="tag-info skin-tag">${lang.tag_skins_only}</div>
        </div>

        <div class="back-btn-wrapper"><a href="#" class="btn" id="back-to-evo"><span class="i18n-label">${lang.btn_back}</span></a></div>
    `;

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
            sfx_btn: "SFX-Pack",
            inst_btn: "ИНСТРУКЦИЯ ПО УСТАНОВКЕ",
            guide_old: "По старинке",
            guide_qol: "SAS4-Plus mod (QoL)",
            qol_btn: "SAS4 Plus mod",
            ny_btn: "NEW YEAR PACK",
            steam_btn: "STEAM CUSTOMIZE"
        },
        en: {
            title: "MISC_DATA_SYSTEM",
            sfx_btn: "SFX-Pack",
            inst_btn: "INSTALLATION GUIDE",
            guide_old: "Classic Way",
            guide_qol: "SAS4-Plus mod (QoL)",
            qol_btn: "SAS4 Plus mod",
            ny_btn: "NEW YEAR PACK",
            steam_btn: "STEAM CUSTOMIZE"
        },
        es: {
            title: "SISTEMA_DE_DATOS_MISC",
            sfx_btn: "SFX-Pack",
            inst_btn: "GUÍA DE INSTALACIÓN",
            guide_old: "Método Clásico",
            guide_qol: "SAS4-Plus mod (QoL)",
            qol_btn: "SAS4 Plus mod",
            ny_btn: "NEW YEAR PACK",
            steam_btn: "STEAM CUSTOMIZE"
        }
    };
    const s = localStrings[currentLang] || localStrings.en;

    section.innerHTML = `
        ${mobileBackTopHTML(lang.btn_back)}
        <div class="header"><h1>${s.title}</h1></div>

        <div class="expand-container" style="width:100%; display:flex; flex-direction:column; align-items:center; gap: 15px;">
            <div style="width: 100%; display: flex; flex-direction: column; align-items: center;">
                <div class="card sub-card aqua-glow" id="misc-guide-trigger" style="width: 100%; padding: 20px 15px; text-align: center;">
                    <h2 style="margin: 0 0 15px 0;">${s.inst_btn}</h2>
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
                <h2 style="margin: 0 0 15px 0;">${s.qol_btn}</h2>
                <div class="tag-info evolution-tag" style="margin: 0 auto;">Texture Packs</div>
            </div>

            <div style="width: 100%; display: flex; flex-direction: column; align-items: center;">
                <div class="card sub-card aqua-glow" id="ny-pack-trigger" style="width: 100%; padding: 20px 15px; position: relative; text-align: center;">
                    <div class="platform-tags" style="position: absolute; top: 8px; right: 8px; display: flex; gap: 4px; pointer-events: none;">
                        <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(0, 255, 216, 0.5); color: #00ffd8; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">PC</span>
                        <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(255, 157, 0, 0.5); color: #ff9d00; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">Android</span>
                    </div>
                    <h2 style="margin: 0 0 15px 0;">${s.ny_btn}</h2>
                    <div id="season-tag-main" class="tag-info tag-season">
                        <i class="fas fa-snowflake"></i> <span>SEASON</span>
                    </div>
                </div>

                <div class="platform-drawer" id="ny-platforms">
                    <div class="platform-drawer-inner">
                        <div class="mini-platform-btn" onclick="window.open('https://drive.google.com/file/d/1zQdaMpYY8EtXITAhSXVN8l6YgH5hyvAl/view?usp=drive_link', '_blank')">PC</div>
                        <div class="mini-platform-btn" onclick="window.open('https://drive.google.com/file/d/1OgIYHkroQPnPtbmTgjNoKWWb-WdF0kuo/view?usp=drive_link', '_blank')">ANDROID</div>
                        <div class="mini-platform-btn" style="min-width: 120px;" onclick="window.open('https://drive.google.com/file/d/1ONF7vnk8qx3G8Z21T8Uuo5qd0cSDbbRJ/view', '_blank')">SAS4 PLUS</div>
                    </div>
                </div>
            </div>

            <div class="card sub-card aqua-glow" id="sfx-menu-trigger" style="width: 100%; padding: 20px 15px; position: relative; text-align: center;">
                <div class="platform-tags" style="position: absolute; top: 8px; right: 8px; display: flex; gap: 4px; pointer-events: none;">
                    <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(0, 255, 216, 0.5); color: #00ffd8; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">PC</span>
                    <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(255, 157, 0, 0.5); color: #ff9d00; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">Android</span>
                </div>
                <h2 style="margin: 0 0 15px 0;">${s.sfx_btn}</h2>
                <div class="tag-info tag-sounds" style="margin: 0 auto;">SOUNDS</div>
            </div>

            <div class="card sub-card aqua-glow" id="steam-cust-trigger" style="width: 100%; padding: 20px 15px; position: relative; text-align: center;">
                <div class="platform-tags" style="position: absolute; top: 8px; right: 8px; pointer-events: none;">
                    <span style="font-size: 0.55rem; padding: 1px 4px; border: 1px solid rgba(0, 255, 216, 0.5); color: #00ffd8; border-radius: 3px; text-transform: uppercase; font-weight: bold; background: rgba(0,0,0,0.3);">PC</span>
                </div>
                <h2 style="margin: 0 0 15px 0;">${s.steam_btn}</h2>
                <div class="tag-info evolution-tag" style="margin: 0 auto;">STEAM</div>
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
        window.open('https://drive.google.com/file/d/1VxQS4WRV639ZodFzEG46Q3mzNrfX3DdM/view?usp=drive_link', '_blank');
    };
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
        if (qolH2) { qolH2.textContent = ns.qol_btn; targets.push(qolH2); }
        if (nyH2) { nyH2.textContent = ns.ny_btn; targets.push(nyH2); }
        if (sfxH2) { sfxH2.textContent = ns.sfx_btn; targets.push(sfxH2); }
        if (steamH2) { steamH2.textContent = ns.steam_btn; targets.push(steamH2); }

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
        <div class="header"><h1>SAS4<span>_PLUS</span></h1></div>

        <div class="qol-logos-row">
            <div class="qol-pack-item" data-theme="aqua">
                <div class="qol-logo-trigger">
                    <img src="EV_Dark_2k.png" alt="EVolution Pack" class="qol-logo-img">
                    <div class="sas4-plus-title-slot">
                        <img src="EV_Pack_Text.png" alt="EVolution Pack" class="sas4-plus-title-img sas4-plus-title-img--evo" draggable="false">
                    </div>
                </div>
                <div class="qol-dl-drawer">
                    <a href="https://drive.google.com/file/d/1at3sqvMh9IcsiJt3Pn8aRvbRPQlSMo7_/view?usp=drive_link" target="_blank" rel="noopener noreferrer" class="qol-dl-btn"><span class="i18n-label">${dlText}</span></a>
                </div>
            </div>

            <div class="qol-pack-item" data-theme="red">
                <div class="qol-logo-trigger">
                    <img src="ProjectNight_Logo_Pack.png" alt="Project Night" class="qol-logo-img">
                    <div class="sas4-plus-title-slot sas4-plus-title-slot--night">
                        <img src="kiwi_splash_Night_PN.png" alt="Project Night" class="sas4-plus-title-img sas4-plus-title-img--night" draggable="false">
                    </div>
                </div>
                <div class="qol-dl-drawer">
                    <a href="https://drive.google.com/file/d/1bkbJ6OEsHAvdOvUfWU6PatQUzx3kRTGE/view?usp=sharing" target="_blank" rel="noopener noreferrer" class="qol-dl-btn"><span class="i18n-label">${dlText}</span></a>
                </div>
            </div>

            <div class="qol-pack-item" data-theme="ny">
                <div class="qol-logo-trigger">
                    <img src="NewYear_Logo_Pack.png" alt="New Year Pack" class="qol-logo-img">
                    <div class="sas4-plus-title-slot">
                        <img src="New_Year_TXT.png" alt="New Year Pack" class="sas4-plus-title-img sas4-plus-title-img--ny" draggable="false">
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
                    <img src="Scorch_Logo.png" alt="Scorcher" class="sas4-author-logo" draggable="false">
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
        <div class="header"><h1>${s.header}</h1></div>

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
                        <div class="mini-platform-btn" onclick="window.open('https://drive.google.com/file/d/1CFzc7VNsI62WJ-vqXmUrNQVsn-Hrx6V_/view?usp=drive_link', '_blank')">${s.pc_dl}</div>
                        <div class="mini-platform-btn" onclick="window.open('https://drive.google.com/file/d/1g9T2t5I5dK16JnGZAZDSQmXWLMYsGdYj/view?usp=sharing', '_blank')">${s.android_dl}</div>
                        <div class="mini-platform-btn" onclick="window.open('https://drive.google.com/file/d/1at3sqvMh9IcsiJt3Pn8aRvbRPQlSMo7_/view', '_blank')">${s.plus_dl}</div>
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
                        <div class="mini-platform-btn" onclick="window.open('https://drive.google.com/file/d/1vTHRdhPLM-Y8fun7mB4f1gSPzC56NjeU/view?usp=drive_link', '_blank')">${s.pc_dl}</div>
                        <div class="mini-platform-btn" onclick="window.open('https://drive.google.com/file/d/1SmxEvSj8OprV0UoTg_9yb9KdL5WcT6Pd/view?usp=drive_link', '_blank')">${s.android_dl}</div>
                        <div class="mini-platform-btn" onclick="window.open('https://drive.google.com/file/d/1bkbJ6OEsHAvdOvUfWU6PatQUzx3kRTGE/view', '_blank')">${s.plus_dl}</div>
                    </div>
                </div>
            </div>

            <div class="card sub-card aqua-glow" id="trigger-sfx-standalone" onclick="window.open('https://drive.google.com/file/d/1XBx4KyfAAUxS3thjF2i20IK37Qoa-3uY/view?usp=drive_link', '_blank')" style="width: 100%; text-align: center; position: relative;">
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

        const backLbl = setSpotlightLabel(section.querySelector('#back-to-misc-from-sfx'), l.btn_back);
        if (backLbl) targets.push(backLbl);

        return targets;
    };
}

function renderNightMain(section) {
    const lang = translations[currentLang];
    section.innerHTML = `
        ${mobileBackTopHTML(lang.btn_back, true)}
        <div class="header"><h1>${lang.night_header}</h1></div>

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
                        <div class="mini-platform-btn" onclick="window.open('https://drive.google.com/file/d/1nIO79tg17x5P7VQxxa_dwtIzr42Kk9fq/view?usp=drive_link', '_blank')">PC</div>
                        <div class="mini-platform-btn" onclick="window.open('https://drive.google.com/file/d/1SmxEvSj8OprV0UoTg_9yb9KdL5WcT6Pd/view?usp=drive_link', '_blank')">ANDROID</div>
                        <div class="mini-platform-btn" onclick="window.open('https://drive.google.com/file/d/1bkbJ6OEsHAvdOvUfWU6PatQUzx3kRTGE/view', '_blank')">SAS4 PLUS</div>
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
    section.querySelector('#night-download-trigger').onclick = () => {
        togglePlatformDrawer(section.querySelector('#night-platforms'));
        playSFX('click');
    };
    section.querySelector('#night-about-trigger').onclick = () => showMenu('night_about_article', section);
    section.querySelector('#back-to-start-night').onclick = (e) => { e.preventDefault(); history.back(); };

    section._updateLanguage = () => {
        const l = translations[currentLang];
        const targets = [];

        const mobBackLbl = setSpotlightLabel(section.querySelector('.btn-mobile-back'), l.btn_back);
        if (mobBackLbl) targets.push(mobBackLbl);

        const headerH1 = section.querySelector('.header h1');
        const dlTitle = section.querySelector('#night-download-trigger h2');
        const aboutTitle = section.querySelector('#night-about-trigger h2');
        if (headerH1) { headerH1.innerHTML = l.night_header; targets.push(headerH1); }
        if (dlTitle) { dlTitle.innerText = l.btn_night_download; targets.push(dlTitle); }
        if (aboutTitle) { aboutTitle.innerText = l.btn_night_about; targets.push(aboutTitle); }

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
                { src: "Night_preview4.jpg", caption: "REC.01 // PN.T INTERFACE VISUALIZATION" },
                { src: "Night_preview3.jpg", caption: "REC.02 // POWER OUT PITCH-BLACK LIGHTING" },
                { src: "Night_preview2.jpg", caption: "REC.03 // TACTICAL HUD & LOW VISIBILITY" },
                { src: "Night_preview1.jpg", caption: "REC.04 // CUSTOM WEAPON & ARMOR SKINS" }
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
                { src: "Night_preview4.jpg", caption: "REC.01 // PN.T INTERFACE VISUALIZATION" },
                { src: "Night_preview3.jpg", caption: "REC.02 // POWER OUT PITCH-BLACK LIGHTING" },
                { src: "Night_preview2.jpg", caption: "REC.03 // TACTICAL HUD & LOW VISIBILITY" },
                { src: "Night_preview1.jpg", caption: "REC.04 // CUSTOM WEAPON & ARMOR SKINS" }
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
                { src: "Night_preview4.jpg", caption: "REC.01 // PN.T INTERFACE VISUALIZATION" },
                { src: "Night_preview3.jpg", caption: "REC.02 // POWER OUT PITCH-BLACK LIGHTING" },
                { src: "Night_preview2.jpg", caption: "REC.03 // TACTICAL HUD & LOW VISIBILITY" },
                { src: "Night_preview1.jpg", caption: "REC.04 // CUSTOM WEAPON & ARMOR SKINS" }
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
                    <img src="Project_night_Icon.png" alt="Project Night Icon">
                </div>
                <img src="kiwi_splash_Night_PN.png" alt="Project Night" class="pnt-title-png">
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
        <div class="header"><h1>${lang.guide_title}</h1></div>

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
        <div class="header"><h1>${g.title}</h1></div>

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
                            <source src="PC_GUIDE.mp4" type="video/mp4">
                            <source src="PC_GUIDE.webm" type="video/webm">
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
                            <source src="ANDROID_GUIDE.mp4" type="video/mp4">
                            <source src="ANDROID_GUIDE.webm" type="video/webm">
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

    const restoreMobileViewport = () => {
        if (!document.fullscreenElement && !document.webkitFullscreenElement) {
            const vp = document.querySelector('meta[name="viewport"]');
            if (vp) vp.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no');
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

        const backLbl = setSpotlightLabel(section.querySelector('#back-from-qol-guide'), l.btn_back);
        if (backLbl) targets.push(backLbl);

        return targets;
    };
}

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
    qol_guide: renderQolGuide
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
    const targetHash = '#' + historyId;

    if (!options.skipPush && window.location.hash !== targetHash) {
        currentHistoryIdx += 1;
        history.pushState({ menuId: type, idx: currentHistoryIdx }, "", targetHash);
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
    transitionScreens(activePrev, section, direction, instant);
}

window.addEventListener('popstate', (event) => {
    const rawMenuId = (event.state && event.state.menuId) || window.location.hash.replace('#', '') || 'start';
    const menuId = (rawMenuId === 'evo_main') ? 'main' : rawMenuId;
    const activeSection = document.querySelector('.evo-section:not(.nav-transition-outgoing)');

    let direction = 'back';
    if (event.state && typeof event.state.idx === 'number') {
        direction = event.state.idx < currentHistoryIdx ? 'back' : 'forward';
        currentHistoryIdx = event.state.idx;
    } else {
        direction = getMenuDepth(menuId) <= getMenuDepth(currentMenuId) ? 'back' : 'forward';
    }

    if (menuId === 'start' || menuId === 'main') {
        if (document.body.classList.contains('red-mode')) {
            document.documentElement.style.removeProperty('--current-accent');
            document.documentElement.style.setProperty('--vignette-color', 'rgba(0, 20, 25, 0.9)');
            document.body.classList.remove('red-mode');
            switchAmbient(false);
            if (modeTextEl) modeTextEl.innerText = "AQUA_CORE";
            if (logoMainEl && !isNewYearActive) logoMainEl.style.backgroundImage = "url('EV_Dark_2k.png')";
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
        showMenu(menuId, activeSection || mainWrapper, { skipPush: true, direction });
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
    const patchImages = ["patch_evo.jpg", "patch_night.jpg"];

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
    const rawHash = window.location.hash.replace('#', '').trim();
    if (rawHash && rawHash !== 'start' && Object.prototype.hasOwnProperty.call(MENU_RENDERERS, rawHash === 'evo_main' ? 'main' : rawHash)) {
        return false;
    }

    cleanupAllNavTransitions();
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
            logoMainEl.style.backgroundImage = "url('EV_Dark_2k.png')";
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

window.addEventListener('load', () => {
    const loader = document.getElementById('loading-screen');

    let currentHash = window.location.hash.replace('#', '').trim();
    if (currentHash === 'evo_main') currentHash = 'main';
    const hasValidMenuHash = Boolean(
        currentHash &&
        currentHash !== 'start' &&
        Object.prototype.hasOwnProperty.call(MENU_RENDERERS, currentHash)
    );

    if (hasValidMenuHash) {
        if (mainWrapper) mainWrapper.style.display = 'none';
        currentHistoryIdx = 0;
        const initHash = '#' + (currentHash === 'main' ? 'evo_main' : currentHash);
        history.replaceState({ menuId: currentHash, idx: 0 }, "", initHash);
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
            showMenu(currentHash, null, { skipPush: true, instant: true });
            updateCornerHomeLogo(false);
        }, 200);
    } else {
        enforceCleanStartIfEmptyHash(false);
    }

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
            }, 1000);
        }
    }, 3000);

    const savedLang = localStorage.getItem('selectedLang') || 'en';
    setLanguage(savedLang, false);

    setInterval(() => {
        const cpu = document.getElementById('cpu-val');
        if (cpu) cpu.innerText = Math.floor(Math.random() * 15) + 5;
    }, 2000);
});