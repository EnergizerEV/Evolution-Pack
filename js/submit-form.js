/* ============================================================================
   EVOLUTION | TERMINAL — Форма отправки Community Packs (submit-form.js)
   Cloudflare Worker + Cloudflare Turnstile (explicit rendering)
   ============================================================================ */

const EVO_SUBMIT_ENDPOINT = 'https://evo-pack-submit.energizer-game.workers.dev';
const EVO_TURNSTILE_SITEKEY = '0x4AAAAAAHF9KX1AhjpL9z6O';

const EVO_SUBMIT_PLATFORMS = [
    { key: 'pc', label: 'PC', dlLabel: 'DOWNLOAD PC' },
    { key: 'android', label: 'ANDROID', dlLabel: 'DOWNLOAD ANDROID' },
    { key: 'sas4plus', label: 'SAS4+', dlLabel: 'DOWNLOAD SAS4+' }
];

const EVO_SUBMIT_TAGS = [
    'WEAPON',
    'ARMOR',
    'SFX',
    'MUSIC',
    'SKINS',
    'UI',
    'ENHANCED',
    'VISUAL',
    'MEME'
];

const EVO_DRIVE_FILE_RE = /^https:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]{10,})(?:\/|$|\?)/;
const EVO_GH_LATEST_RE = /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/releases\/latest\/download\/[^/\s?#]+$/;

const SUBMIT_FORM_I18N = {
    ru: {
        tab_form: 'ФОРМА',
        tab_rules: 'ПРАВИЛА И ПРИМЕР',
        modal_title_form: '>_ ОТПРАВИТЬ ПАК',
        modal_title_rules: '>_ ПРАВИЛА И ПРИМЕР',
        intro: 'Заполните форму ниже, чтобы отправить пак на проверку.',
        sec_basic: '01 // ОСНОВНОЕ',
        title_label: 'Название пака',
        title_ph: 'Например: Neon HUD Pack',
        author_label: 'Автор',
        author_ph: 'Никнейм (без @)',
        sec_platforms: '02 // ПЛАТФОРМЫ И ССЫЛКИ',
        platforms_label: 'Платформы (минимум 1)',
        dl_section_label: 'Ссылки на скачивание',
        dl_hint_title: 'ТОЛЬКО ПОСТОЯННЫЕ ССЫЛКИ',
        dl_hint_drive: 'Google Drive: ссылка /file/d/ — обновляйте файл через «Управление версиями», URL останется прежним.',
        dl_hint_gh: 'GitHub Releases: прямая ссылка /releases/latest/download/.',
        dl_placeholder_pc: 'https://drive.google.com/file/d/... или .../releases/latest/download/pack-pc.zip',
        dl_placeholder_android: 'https://drive.google.com/file/d/... или .../releases/latest/download/pack-android.zip',
        dl_placeholder_sas4plus: 'https://drive.google.com/file/d/... или .../releases/latest/download/pack-sas4plus.zip',
        dl_none_selected: 'Выберите платформу выше, чтобы добавить ссылку.',
        vt_label: 'VirusTotal (по желанию, https://)',
        vt_ph: 'https://www.virustotal.com/gui/file/...',
        vt_hint: 'Необязательно. Принимается ссылка на отчёт проверки файла (/gui/file/) или URL (/gui/url/).',
        sec_tags: '03 // ТЕГИ (ПО ЖЕЛАНИЮ)',
        tags_label: 'До 6 тегов из архива',
        sec_media: '04 // МЕДИА',
        cover_label: 'Обложка (https://)',
        cover_ph: 'https://... (прямая ссылка на картинку)',
        preview_empty: 'NO IMG',
        preview_loading: '...',
        preview_bad_url: 'BAD URL',
        preview_cover_err: 'ERR',
        preview_no_signal: 'NO SIGNAL',
        preview_hint_bad_url: 'Нужна корректная прямая https:// ссылка на изображение.',
        preview_hint_no_signal: 'Не удалось загрузить изображение — нужна прямая ссылка (PNG/JPG/WebP/GIF).',
        preview_shots_bad: 'Нужен https://',
        preview_shots_fail: 'Нет сигнала',
        screenshots_label: 'Скриншоты (до 6 ссылок, по одной на строку)',
        screenshots_ph: 'https://.../preview1.jpg\nhttps://.../preview2.jpg',
        screenshots_hint: 'По желанию. Используются для слайдшоу на карточке и в галерее.',
        media_guide_summary: 'Как получить прямую ссылку на картинку?',
        media_guide_ok_title: 'ЧТО ИСПОЛЬЗОВАТЬ',
        media_guide_ok_items: [
            { lead: 'GitHub Raw: ', text: 'загрузите картинку в свой репозиторий, откройте файл → кнопка Raw → скопируйте ссылку из адресной строки (', code: 'raw.githubusercontent.com/...' },
            { lead: 'Postimages (postimages.org): ', text: 'загрузите файл → скопируйте именно Direct link (', code: 'i.postimg.cc/...' },
            { lead: 'ImgBB (imgbb.com): ', text: 'лучше с бесплатным аккаунтом (без автоудаления) → выберите формат Direct link (', code: 'i.ibb.co/...' }
        ],
        media_guide_bad_title: 'ЧТО НЕ ПОДОЙДЁТ',
        media_guide_bad_text: 'Google Drive (открывает страницу просмотра, а не файл), Discord (cdn.discordapp.com — временные ссылки, они протухают) и обычные страницы просмотра (ibb.co/..., postimg.cc/...).',
        media_guide_ext_note: 'Ссылка должна вести прямо на .png, .jpg, .jpeg или .webp.',
        listen_label: 'Аудио-превью (по желанию, https://)',
        listen_ph: 'https://... (YouTube, SoundCloud, Drive и т. п.)',
        sec_desc: '05 // ОПИСАНИЕ',
        short_en_label: 'Кратко (EN, обязательно)',
        short_en_ph: '10–160 символов — показывается в карточке.',
        full_en_label: 'Подробно (EN, обязательно)',
        full_en_ph: '20–1500 символов: что изменено, совместимость, установка.',
        i18n_optional_summary: 'ДОБАВИТЬ RU / ES (ПО ЖЕЛАНИЮ)',
        i18n_optional_hint: 'Если оставить пустыми, подставится английский текст.',
        short_ru_label: 'Кратко (RU)',
        short_ru_ph: 'До 160 символов',
        full_ru_label: 'Подробно (RU)',
        full_ru_ph: 'До 1500 символов',
        short_es_label: 'Кратко (ES)',
        short_es_ph: 'До 160 символов',
        full_es_label: 'Подробно (ES)',
        full_es_ph: 'До 1500 символов',
        confirm_label: 'Подтверждаю, что все ссылки постоянные (Google Drive /file/d/ с «Управление версиями» или GitHub /releases/latest/download/) и обновляются без смены URL.',
        turnstile_label: 'ПРОВЕРКА',
        turnstile_loading: '[ ЗАГРУЗКА TURNSTILE... ]',
        turnstile_required: 'Пройдите проверку Cloudflare Turnstile перед отправкой.',
        turnstile_expired: 'Проверка истекла. Пройдите её ещё раз.',
        turnstile_error: 'Не удалось загрузить Turnstile. Попробуйте повторить.',
        turnstile_retry: 'ПОВТОРИТЬ',
        submit_btn: 'ОТПРАВИТЬ ПАК',
        submit_loading: '[ >_ ОТПРАВКА... ]',
        err_title: 'Название: от 2 до 60 символов.',
        err_author: 'Автор: от 2 до 40 символов.',
        err_platforms: 'Выберите хотя бы одну платформу (PC, ANDROID или SAS4+).',
        err_tags_max: 'Максимум 6 тегов.',
        err_dl_missing: 'Добавьте ссылку для {platform}.',
        err_dl_https: 'Ссылка для {platform} должна быть корректным https:// URL.',
        err_dl_format: 'Неподходящая ссылка для {platform}. Нужна Google Drive (/file/d/...) или GitHub Releases (/releases/latest/download/...).',
        err_vt_url: 'Некорректная ссылка VirusTotal. Используйте https://www.virustotal.com/gui/file/... или /gui/url/...',
        err_cover: 'Укажите корректную ссылку https:// на обложку (до 500 символов).',
        err_screenshots_count: 'Максимум 6 ссылок на скриншоты.',
        err_screenshot_url: 'Некорректная ссылка в строке #{n}. Нужен https:// (до 500 символов).',
        err_listen_url: 'Некорректная ссылка на аудио-превью. Нужен https:// (до 500 символов).',
        err_short_en: 'Краткое описание (EN): от 10 до 160 символов.',
        err_full_en: 'Полное описание (EN): от 20 до 1500 символов.',
        err_short_ru: 'Краткое описание (RU): не более 160 символов.',
        err_full_ru: 'Полное описание (RU): не более 1500 символов.',
        err_short_es: 'Краткое описание (ES): не более 160 символов.',
        err_full_es: 'Полное описание (ES): не более 1500 символов.',
        err_confirm: 'Подтвердите использование постоянных ссылок.',
        err_network: 'Нет связи с сервером. Проверьте подключение и попробуйте снова.',
        err_server: 'Заявка отклонена ({status}). Проверьте поля и повторите.',
        success_title: '[ OK ] ОТПРАВЛЕНО НА ПРОВЕРКУ',
        success_body: 'Спасибо! Пак появится в каталоге после модерации.',
        success_id: 'ID: {id}',
        success_pr_link: 'ОТКРЫТЬ PR'
    },
    en: {
        tab_form: 'FORM',
        tab_rules: 'RULES & DEMO',
        modal_title_form: '>_ SUBMIT PACK',
        modal_title_rules: '>_ RULES & DEMO',
        intro: 'Fill out the form below to send your pack for review.',
        sec_basic: '01 // BASIC INFO',
        title_label: 'Pack Title',
        title_ph: 'e.g. Neon HUD Pack',
        author_label: 'Author',
        author_ph: 'Handle (without @)',
        sec_platforms: '02 // PLATFORMS & LINKS',
        platforms_label: 'Platforms (at least 1)',
        dl_section_label: 'Download Links',
        dl_hint_title: 'PERMANENT UPDATABLE LINKS ONLY',
        dl_hint_drive: 'Google Drive: /file/d/ link — update files via "Manage versions" without changing the URL.',
        dl_hint_gh: 'GitHub Releases: direct /releases/latest/download/ link.',
        dl_placeholder_pc: 'https://drive.google.com/file/d/... or .../releases/latest/download/pack-pc.zip',
        dl_placeholder_android: 'https://drive.google.com/file/d/... or .../releases/latest/download/pack-android.zip',
        dl_placeholder_sas4plus: 'https://drive.google.com/file/d/... or .../releases/latest/download/pack-sas4plus.zip',
        dl_none_selected: 'Pick a platform above to unlock its link field.',
        vt_label: 'VirusTotal (optional, https://)',
        vt_ph: 'https://www.virustotal.com/gui/file/...',
        vt_hint: 'Optional. Accepts a file (/gui/file/) or URL (/gui/url/) scan report link.',
        sec_tags: '03 // TAGS (OPTIONAL)',
        tags_label: 'Up to 6 archive tags',
        sec_media: '04 // MEDIA',
        cover_label: 'Cover URL (https://)',
        cover_ph: 'https://... (direct image link)',
        preview_empty: 'NO IMG',
        preview_loading: '...',
        preview_bad_url: 'BAD URL',
        preview_cover_err: 'ERR',
        preview_no_signal: 'NO SIGNAL',
        preview_hint_bad_url: 'Use a valid direct https:// image URL.',
        preview_hint_no_signal: 'Could not load image — use a direct image link (PNG/JPG/WebP/GIF).',
        preview_shots_bad: 'Need https://',
        preview_shots_fail: 'No signal',
        screenshots_label: 'Screenshots (up to 6 URLs, one per line)',
        screenshots_ph: 'https://.../preview1.jpg\nhttps://.../preview2.jpg',
        screenshots_hint: 'Optional. Used in the card hover slideshow and gallery.',
        media_guide_summary: 'How to get a direct image link?',
        media_guide_ok_title: 'RECOMMENDED HOSTS',
        media_guide_ok_items: [
            { lead: 'GitHub Raw: ', text: 'upload the image to your repository, open the file → click Raw → copy the URL from the address bar (', code: 'raw.githubusercontent.com/...' },
            { lead: 'Postimages (postimages.org): ', text: 'upload your file → copy the Direct link (', code: 'i.postimg.cc/...' },
            { lead: 'ImgBB (imgbb.com): ', text: 'use a free account (so links do not expire) → choose Direct link (', code: 'i.ibb.co/...' }
        ],
        media_guide_bad_title: 'WILL NOT WORK',
        media_guide_bad_text: 'Google Drive (opens a viewer page, not the file), Discord (cdn.discordapp.com — temporary links that expire), and regular viewer pages (ibb.co/..., postimg.cc/...).',
        media_guide_ext_note: 'The URL must point directly to a .png, .jpg, .jpeg, or .webp file.',
        listen_label: 'Audio Preview (optional, https://)',
        listen_ph: 'https://... (YouTube, SoundCloud, Drive, etc.)',
        sec_desc: '05 // DESCRIPTION',
        short_en_label: 'Short (EN, required)',
        short_en_ph: '10–160 chars — shown on the catalog card.',
        full_en_label: 'Full (EN, required)',
        full_en_ph: '20–1500 chars: changes, compatibility, install notes.',
        i18n_optional_summary: 'ADD RU / ES (OPTIONAL)',
        i18n_optional_hint: 'Leave blank to fall back to the English text.',
        short_ru_label: 'Short (RU)',
        short_ru_ph: 'Up to 160 chars',
        full_ru_label: 'Full (RU)',
        full_ru_ph: 'Up to 1500 chars',
        short_es_label: 'Short (ES)',
        short_es_ph: 'Up to 160 chars',
        full_es_label: 'Full (ES)',
        full_es_ph: 'Up to 1500 chars',
        confirm_label: 'I confirm all links are permanent (Google Drive /file/d/ with Manage versions or GitHub /releases/latest/download/) and updatable without changing the URL.',
        turnstile_label: 'VERIFICATION',
        turnstile_loading: '[ LOADING TURNSTILE... ]',
        turnstile_required: 'Complete the Cloudflare Turnstile check before submitting.',
        turnstile_expired: 'Verification expired. Please try again.',
        turnstile_error: 'Could not load Turnstile. Please retry.',
        turnstile_retry: 'RETRY',
        submit_btn: 'SUBMIT PACK',
        submit_loading: '[ >_ SENDING... ]',
        err_title: 'Title must be 2–60 characters.',
        err_author: 'Author must be 2–40 characters.',
        err_platforms: 'Select at least one platform (PC, ANDROID, or SAS4+).',
        err_tags_max: 'Maximum 6 tags allowed.',
        err_dl_missing: 'Enter a download link for {platform}.',
        err_dl_https: 'The {platform} link must be a valid https:// URL.',
        err_dl_format: 'Invalid {platform} link. Use Google Drive (/file/d/...) or GitHub Releases (/releases/latest/download/...).',
        err_vt_url: 'Invalid VirusTotal link. Use https://www.virustotal.com/gui/file/... or /gui/url/...',
        err_cover: 'Enter a valid https:// cover URL (max 500 chars).',
        err_screenshots_count: 'Maximum 6 screenshot URLs allowed.',
        err_screenshot_url: 'Invalid screenshot URL on line #{n}. Use https:// (max 500 chars).',
        err_listen_url: 'Invalid audio preview URL. Use https:// (max 500 chars).',
        err_short_en: 'Short description (EN): 10–160 characters.',
        err_full_en: 'Full description (EN): 20–1500 characters.',
        err_short_ru: 'Short description (RU): max 160 characters.',
        err_full_ru: 'Full description (RU): max 1500 characters.',
        err_short_es: 'Short description (ES): max 160 characters.',
        err_full_es: 'Full description (ES): max 1500 characters.',
        err_confirm: 'Confirm the permanent links checkbox.',
        err_network: 'Could not reach the server. Check your connection and try again.',
        err_server: 'Submission rejected ({status}). Check your fields and try again.',
        success_title: '[ OK ] SENT FOR REVIEW',
        success_body: 'Thanks! Your pack will appear in the catalog after review.',
        success_id: 'ID: {id}',
        success_pr_link: 'OPEN PR'
    },
    es: {
        tab_form: 'FORMULARIO',
        tab_rules: 'REGLAS Y EJEMPLO',
        modal_title_form: '>_ ENVIAR PACK',
        modal_title_rules: '>_ REGLAS Y EJEMPLO',
        intro: 'Completa el formulario para enviar tu pack a revisión.',
        sec_basic: '01 // DATOS BÁSICOS',
        title_label: 'Nombre del pack',
        title_ph: 'Ej.: Neon HUD Pack',
        author_label: 'Autor',
        author_ph: 'Alias (sin @)',
        sec_platforms: '02 // PLATAFORMAS Y ENLACES',
        platforms_label: 'Plataformas (mínimo 1)',
        dl_section_label: 'Enlaces de descarga',
        dl_hint_title: 'SOLO ENLACES PERMANENTES',
        dl_hint_drive: 'Google Drive: enlace /file/d/ — actualiza con «Manage versions» sin cambiar la URL.',
        dl_hint_gh: 'GitHub Releases: enlace directo /releases/latest/download/.',
        dl_placeholder_pc: 'https://drive.google.com/file/d/... o .../releases/latest/download/pack-pc.zip',
        dl_placeholder_android: 'https://drive.google.com/file/d/... o .../releases/latest/download/pack-android.zip',
        dl_placeholder_sas4plus: 'https://drive.google.com/file/d/... o .../releases/latest/download/pack-sas4plus.zip',
        dl_none_selected: 'Elige una plataforma arriba para añadir su enlace.',
        vt_label: 'VirusTotal (opcional, https://)',
        vt_ph: 'https://www.virustotal.com/gui/file/...',
        vt_hint: 'Opcional. Acepta informes de archivo (/gui/file/) o de URL (/gui/url/).',
        sec_tags: '03 // ETIQUETAS (OPCIONAL)',
        tags_label: 'Hasta 6 etiquetas del archivo',
        sec_media: '04 // MULTIMEDIA',
        cover_label: 'Portada (https://)',
        cover_ph: 'https://... (enlace directo de imagen)',
        preview_empty: 'NO IMG',
        preview_loading: '...',
        preview_bad_url: 'BAD URL',
        preview_cover_err: 'ERR',
        preview_no_signal: 'NO SIGNAL',
        preview_hint_bad_url: 'Usa una URL https:// directa de imagen.',
        preview_hint_no_signal: 'No se pudo cargar — usa un enlace directo a imagen (PNG/JPG/WebP/GIF).',
        preview_shots_bad: 'Requiere https://',
        preview_shots_fail: 'Sin señal',
        screenshots_label: 'Capturas (hasta 6 URLs, una por línea)',
        screenshots_ph: 'https://.../preview1.jpg\nhttps://.../preview2.jpg',
        screenshots_hint: 'Opcional. Para el pase de diapositivas y la galería.',
        media_guide_summary: '¿Cómo obtener un enlace directo a una imagen?',
        media_guide_ok_title: 'SERVICIOS RECOMENDADOS',
        media_guide_ok_items: [
            { lead: 'GitHub Raw: ', text: 'sube la imagen a tu repositorio, abre el archivo → botón Raw → copia el enlace de la barra de direcciones (', code: 'raw.githubusercontent.com/...' },
            { lead: 'Postimages (postimages.org): ', text: 'sube el archivo → copia el Direct link (', code: 'i.postimg.cc/...' },
            { lead: 'ImgBB (imgbb.com): ', text: 'mejor con cuenta gratuita (sin borrado automático) → elige Direct link (', code: 'i.ibb.co/...' }
        ],
        media_guide_bad_title: 'NO FUNCIONARÁ',
        media_guide_bad_text: 'Google Drive (abre una página de vista previa, no el archivo), Discord (cdn.discordapp.com — enlaces temporales que caducan) y páginas de visor normales (ibb.co/..., postimg.cc/...).',
        media_guide_ext_note: 'El enlace debe apuntar directamente a un archivo .png, .jpg, .jpeg o .webp.',
        listen_label: 'Vista previa de audio (opcional, https://)',
        listen_ph: 'https://... (YouTube, SoundCloud, Drive, etc.)',
        sec_desc: '05 // DESCRIPCIÓN',
        short_en_label: 'Corta (EN, obligatoria)',
        short_en_ph: '10–160 caracteres — visible en la tarjeta.',
        full_en_label: 'Completa (EN, obligatoria)',
        full_en_ph: '20–1500 caracteres: cambios, compatibilidad, instalación.',
        i18n_optional_summary: 'AÑADIR RU / ES (OPCIONAL)',
        i18n_optional_hint: 'Si se dejan vacías, se usará el texto en inglés.',
        short_ru_label: 'Corta (RU)',
        short_ru_ph: 'Hasta 160 caracteres',
        full_ru_label: 'Completa (RU)',
        full_ru_ph: 'Hasta 1500 caracteres',
        short_es_label: 'Corta (ES)',
        short_es_ph: 'Hasta 160 caracteres',
        full_es_label: 'Completa (ES)',
        full_es_ph: 'Hasta 1500 caracteres',
        confirm_label: 'Confirmo que todos los enlaces son permanentes (Google Drive /file/d/ con Manage versions o GitHub /releases/latest/download/) y se actualizan sin cambiar la URL.',
        turnstile_label: 'VERIFICACIÓN',
        turnstile_loading: '[ CARGANDO TURNSTILE... ]',
        turnstile_required: 'Completa la verificación Turnstile antes de enviar.',
        turnstile_expired: 'La verificación expiró. Inténtalo de nuevo.',
        turnstile_error: 'No se pudo cargar Turnstile. Reintenta.',
        turnstile_retry: 'REINTENTAR',
        submit_btn: 'ENVIAR PACK',
        submit_loading: '[ >_ ENVIANDO... ]',
        err_title: 'Nombre: entre 2 y 60 caracteres.',
        err_author: 'Autor: entre 2 y 40 caracteres.',
        err_platforms: 'Elige al menos una plataforma (PC, ANDROID o SAS4+).',
        err_tags_max: 'Máximo 6 etiquetas.',
        err_dl_missing: 'Añade el enlace para {platform}.',
        err_dl_https: 'El enlace de {platform} debe ser una URL https:// válida.',
        err_dl_format: 'Enlace inválido para {platform}. Usa Google Drive (/file/d/...) o GitHub Releases (/releases/latest/download/...).',
        err_vt_url: 'Enlace de VirusTotal inválido. Usa https://www.virustotal.com/gui/file/... o /gui/url/...',
        err_cover: 'Introduce una URL https:// válida para la portada (máx. 500 caracteres).',
        err_screenshots_count: 'Máximo 6 capturas.',
        err_screenshot_url: 'URL inválida en la línea #{n}. Usa https:// (máx. 500 caracteres).',
        err_listen_url: 'URL de audio inválida. Usa https:// (máx. 500 caracteres).',
        err_short_en: 'Descripción corta (EN): 10–160 caracteres.',
        err_full_en: 'Descripción completa (EN): 20–1500 caracteres.',
        err_short_ru: 'Descripción corta (RU): máx. 160 caracteres.',
        err_full_ru: 'Descripción completa (RU): máx. 1500 caracteres.',
        err_short_es: 'Descripción corta (ES): máx. 160 caracteres.',
        err_full_es: 'Descripción completa (ES): máx. 1500 caracteres.',
        err_confirm: 'Marca la casilla de enlaces permanentes.',
        err_network: 'No se pudo conectar con el servidor. Inténtalo de nuevo.',
        err_server: 'Solicitud rechazada ({status}). Revisa los campos y reintenta.',
        success_title: '[ OK ] ENVIADO A REVISIÓN',
        success_body: '¡Gracias! Tu pack aparecerá en el catálogo tras ser revisado.',
        success_id: 'ID: {id}',
        success_pr_link: 'ABRIR PR'
    }
};

const _cpSubmitState = {
    built: false,
    activeTab: 'form',
    selectedPlatforms: new Set(),
    selectedTags: new Set(),
    turnstileWidgetId: null,
    turnstileToken: '',
    turnstilePollTimer: null,
    turnstilePollAttempts: 0,
    isSubmitting: false,
    statusMode: 'idle', // idle | loading | error | success
    statusPayload: null,
    turnstileNoteKey: '',
    coverDebounceTimer: null,
    coverToken: 0,
    coverStatus: 'empty', // empty | loading | ok | bad_url | no_signal
    coverLoadedUrl: '',
    shotsDebounceTimer: null,
    shotsToken: 0,
    defaultDemoCoverSrc: ''
};

let _cpSubmitRefs = null;

function getSubmitFormStrings() {
    return SUBMIT_FORM_I18N[currentLang] || SUBMIT_FORM_I18N.en;
}

function cleanSubmitText(value, maxLen) {
    if (typeof value !== 'string') return '';
    return value.replace(/\r\n/g, '\n').trim().slice(0, maxLen);
}

function isValidSubmitHttpsUrl(raw, maxLen = 500) {
    if (typeof raw !== 'string') return false;
    const trimmed = raw.trim();
    if (!trimmed || trimmed.length > maxLen) return false;
    try {
        const u = new URL(trimmed);
        return u.protocol === 'https:' && typeof u.hostname === 'string' && u.hostname.includes('.');
    } catch (_) {
        return false;
    }
}

function validateUpdatableDownloadUrl(raw) {
    if (!isValidSubmitHttpsUrl(raw, 500)) {
        return { ok: false, reason: 'https' };
    }
    const trimmed = raw.trim();
    if (EVO_DRIVE_FILE_RE.test(trimmed) || EVO_GH_LATEST_RE.test(trimmed)) {
        return { ok: true, url: trimmed };
    }
    return { ok: false, reason: 'format' };
}

function validateVirusTotalUrl(raw) {
    const trimmed = typeof raw === 'string' ? raw.trim() : '';
    if (!trimmed) return { ok: true, url: '' };
    if (trimmed.length > 500) return { ok: false };
    try {
        const u = new URL(trimmed);
        if (u.protocol !== 'https:') return { ok: false };
        const host = u.hostname.toLowerCase();
        if (host !== 'virustotal.com' && host !== 'www.virustotal.com') return { ok: false };
        if (!/^\/gui\/(file|url)\/.+/.test(u.pathname)) return { ok: false };
        return { ok: true, url: u.href };
    } catch (_) {
        return { ok: false };
    }
}

function formatSubmitMsg(template, vars = {}) {
    return String(template || '').replace(/\{(\w+)\}/g, (_, k) => (
        Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : ''
    ));
}

function el(tag, attrs = {}, text = '') {
    const node = document.createElement(tag);
    Object.keys(attrs).forEach((k) => {
        if (k === 'className') node.className = attrs[k];
        else if (k === 'htmlFor') node.htmlFor = attrs[k];
        else if (k === 'checked' || k === 'disabled' || k === 'required' || k === 'hidden') node[k] = Boolean(attrs[k]);
        else node.setAttribute(k, attrs[k]);
    });
    if (text) node.textContent = text;
    return node;
}

function addSpotLayer(btn) {
    const fx = document.createElement('span');
    fx.className = 'spot-border-fx';
    fx.setAttribute('aria-hidden', 'true');
    btn.prepend(fx);
}

function updateCharCounter(inputEl, counterEl, maxLen) {
    if (!inputEl || !counterEl) return;
    const len = inputEl.value.trim().length;
    counterEl.textContent = `[ ${len} / ${maxLen} ]`;
    counterEl.classList.toggle('is-limit', len >= maxLen);
}

function updateTagsCounter() {
    if (!_cpSubmitRefs || !_cpSubmitRefs.tagsCounter) return;
    _cpSubmitRefs.tagsCounter.textContent = `[ ${_cpSubmitState.selectedTags.size} / 6 ]`;
}

function getDemoCoverImg() {
    const img = document.querySelector('#cp-submit-pane-rules .cp-demo-cover-img');
    if (img && !_cpSubmitState.defaultDemoCoverSrc) {
        _cpSubmitState.defaultDemoCoverSrc = img.getAttribute('src') || 'assets/img/ui/VK_AVATAR.png';
    }
    return img;
}

function setDemoCardCover(url) {
    const img = getDemoCoverImg();
    if (!img) return;
    const targetSrc = (url && isValidSubmitHttpsUrl(url, 500))
        ? url.trim()
        : (_cpSubmitState.defaultDemoCoverSrc || 'assets/img/ui/VK_AVATAR.png');
    img.referrerPolicy = 'no-referrer';
    img.decoding = 'async';
    if (img.getAttribute('src') !== targetSrc) {
        img.setAttribute('src', targetSrc);
    }
}

function applyCoverPreviewState(status, loadedUrl = '') {
    _cpSubmitState.coverStatus = status;
    _cpSubmitState.coverLoadedUrl = status === 'ok' ? loadedUrl : '';
    if (!_cpSubmitRefs || !_cpSubmitRefs.coverPreviewBox) return;

    const s = getSubmitFormStrings();
    const box = _cpSubmitRefs.coverPreviewBox;
    const img = _cpSubmitRefs.coverPreviewImg;
    const badge = _cpSubmitRefs.coverPreviewBadge;
    const hint = _cpSubmitRefs.coverPreviewHint;

    box.classList.remove('is-empty', 'is-loading', 'is-ok', 'is-error');
    if (status === 'empty') {
        box.classList.add('is-empty');
        img.hidden = true;
        img.alt = '';
        img.removeAttribute('src');
        badge.hidden = false;
        badge.textContent = s.preview_empty;
        hint.hidden = true;
        hint.textContent = '';
        setDemoCardCover('');
        return;
    }

    if (status === 'loading') {
        box.classList.add('is-loading');
        img.hidden = true;
        img.alt = '';
        img.removeAttribute('src');
        badge.hidden = false;
        badge.textContent = s.preview_loading;
        hint.hidden = true;
        hint.textContent = '';
        return;
    }

    if (status === 'ok' && loadedUrl) {
        box.classList.add('is-ok');
        img.referrerPolicy = 'no-referrer';
        img.decoding = 'async';
        img.alt = 'Cover preview';
        if (img.getAttribute('src') !== loadedUrl) {
            img.setAttribute('src', loadedUrl);
        }
        img.hidden = false;
        badge.hidden = true;
        badge.textContent = '';
        hint.hidden = true;
        hint.textContent = '';
        setDemoCardCover(loadedUrl);
        return;
    }

    box.classList.add('is-error');
    img.hidden = true;
    img.alt = '';
    img.removeAttribute('src');
    badge.hidden = false;
    badge.textContent = status === 'bad_url' ? s.preview_bad_url : s.preview_cover_err;
    hint.hidden = false;
    hint.textContent = status === 'bad_url' ? s.preview_hint_bad_url : s.preview_hint_no_signal;
    setDemoCardCover('');
}

function updateCoverPreviewNow() {
    if (!_cpSubmitRefs || !_cpSubmitRefs.coverInput) return;
    const raw = _cpSubmitRefs.coverInput.value.trim();
    const token = ++_cpSubmitState.coverToken;

    if (!raw) {
        applyCoverPreviewState('empty');
        return;
    }

    if (!isValidSubmitHttpsUrl(raw, 500)) {
        applyCoverPreviewState('bad_url');
        return;
    }

    applyCoverPreviewState('loading');
    const probe = new Image();
    probe.referrerPolicy = 'no-referrer';
    probe.decoding = 'async';
    probe.onload = () => {
        if (token !== _cpSubmitState.coverToken) return;
        applyCoverPreviewState('ok', raw);
    };
    probe.onerror = () => {
        if (token !== _cpSubmitState.coverToken) return;
        applyCoverPreviewState('no_signal');
    };
    probe.src = raw;
}

function scheduleCoverPreview() {
    if (_cpSubmitState.coverDebounceTimer) {
        clearTimeout(_cpSubmitState.coverDebounceTimer);
    }
    _cpSubmitState.coverDebounceTimer = setTimeout(() => {
        _cpSubmitState.coverDebounceTimer = null;
        updateCoverPreviewNow();
    }, 350);
}

function syncShotTileLanguage(tile) {
    if (!tile) return;
    const s = getSubmitFormStrings();
    const status = tile.dataset.status || 'loading';
    const badge = tile.querySelector('.cp-shot-thumb-badge');
    const sub = tile.querySelector('.cp-shot-thumb-sub');
    if (status === 'loading') {
        if (badge) badge.textContent = s.preview_loading;
        if (sub) { sub.hidden = true; sub.textContent = ''; }
    } else if (status === 'bad_url') {
        if (badge) badge.textContent = s.preview_bad_url;
        if (sub) { sub.hidden = false; sub.textContent = s.preview_shots_bad; }
    } else if (status === 'no_signal') {
        if (badge) badge.textContent = s.preview_no_signal;
        if (sub) { sub.hidden = false; sub.textContent = s.preview_shots_fail; }
    } else if (badge) {
        badge.textContent = '';
    }
}

function updateScreenshotsPreviewNow() {
    if (!_cpSubmitRefs || !_cpSubmitRefs.shotsInput || !_cpSubmitRefs.shotsPreviewGrid) return;
    const grid = _cpSubmitRefs.shotsPreviewGrid;
    const token = ++_cpSubmitState.shotsToken;
    const lines = _cpSubmitRefs.shotsInput.value
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 6);

    grid.innerHTML = '';
    if (lines.length === 0) {
        grid.hidden = true;
        return;
    }

    grid.hidden = false;
    lines.forEach((rawUrl, idx) => {
        const num = String(idx + 1).padStart(2, '0');
        const tile = el('div', { className: 'cp-shot-thumb is-loading', 'data-status': 'loading' });
        const idxEl = el('span', { className: 'cp-shot-thumb-idx' }, num);
        const img = el('img', {
            className: 'cp-shot-thumb-img',
            alt: `Screenshot ${num}`,
            draggable: 'false',
            loading: 'lazy',
            decoding: 'async',
            referrerpolicy: 'no-referrer',
            hidden: true
        });
        const statusWrap = el('div', { className: 'cp-shot-thumb-state' });
        const badge = el('span', { className: 'cp-shot-thumb-badge' });
        const sub = el('span', { className: 'cp-shot-thumb-sub', hidden: true });
        statusWrap.append(badge, sub);
        tile.append(img, statusWrap, idxEl);
        grid.appendChild(tile);

        if (!isValidSubmitHttpsUrl(rawUrl, 500)) {
            tile.className = 'cp-shot-thumb is-error';
            tile.dataset.status = 'bad_url';
            syncShotTileLanguage(tile);
            return;
        }

        syncShotTileLanguage(tile);
        const probe = new Image();
        probe.referrerPolicy = 'no-referrer';
        probe.decoding = 'async';
        probe.onload = () => {
            if (token !== _cpSubmitState.shotsToken || !tile.isConnected) return;
            img.src = rawUrl;
            img.hidden = false;
            statusWrap.hidden = true;
            tile.className = 'cp-shot-thumb is-ok';
            tile.dataset.status = 'ok';
        };
        probe.onerror = () => {
            if (token !== _cpSubmitState.shotsToken || !tile.isConnected) return;
            img.hidden = true;
            img.removeAttribute('src');
            statusWrap.hidden = false;
            tile.className = 'cp-shot-thumb is-error';
            tile.dataset.status = 'no_signal';
            syncShotTileLanguage(tile);
        };
        probe.src = rawUrl;
    });
}

function scheduleScreenshotsPreview() {
    if (_cpSubmitState.shotsDebounceTimer) {
        clearTimeout(_cpSubmitState.shotsDebounceTimer);
    }
    _cpSubmitState.shotsDebounceTimer = setTimeout(() => {
        _cpSubmitState.shotsDebounceTimer = null;
        updateScreenshotsPreviewNow();
    }, 350);
}

function resetMediaPreviews() {
    if (_cpSubmitState.coverDebounceTimer) {
        clearTimeout(_cpSubmitState.coverDebounceTimer);
        _cpSubmitState.coverDebounceTimer = null;
    }
    if (_cpSubmitState.shotsDebounceTimer) {
        clearTimeout(_cpSubmitState.shotsDebounceTimer);
        _cpSubmitState.shotsDebounceTimer = null;
    }
    _cpSubmitState.coverToken += 1;
    _cpSubmitState.shotsToken += 1;
    applyCoverPreviewState('empty');
    if (_cpSubmitRefs && _cpSubmitRefs.shotsPreviewGrid) {
        _cpSubmitRefs.shotsPreviewGrid.innerHTML = '';
        _cpSubmitRefs.shotsPreviewGrid.hidden = true;
    }
}

function setTurnstileNote(noteKey, showRetry = false) {
    _cpSubmitState.turnstileNoteKey = noteKey || '';
    if (!_cpSubmitRefs) return;
    const s = getSubmitFormStrings();
    if (!noteKey) {
        _cpSubmitRefs.turnstileNote.textContent = '';
        _cpSubmitRefs.turnstileNote.hidden = true;
    } else {
        _cpSubmitRefs.turnstileNote.textContent = s[noteKey] || '';
        _cpSubmitRefs.turnstileNote.hidden = false;
    }
    _cpSubmitRefs.turnstileRetryBtn.hidden = !showRetry;
}

function stopTurnstilePoll() {
    if (_cpSubmitState.turnstilePollTimer) {
        clearInterval(_cpSubmitState.turnstilePollTimer);
        _cpSubmitState.turnstilePollTimer = null;
    }
}

function renderTurnstileWidget() {
    if (!_cpSubmitRefs || !_cpSubmitRefs.turnstileMount) return false;
    const modal = document.getElementById('community-submit-modal');
    if (!modal || !modal.classList.contains('is-open')) return false;
    if (_cpSubmitState.activeTab !== 'form') return false;

    if (!window.turnstile || typeof window.turnstile.render !== 'function') {
        return false;
    }

    stopTurnstilePoll();

    if (_cpSubmitState.turnstileWidgetId !== null) {
        setTurnstileNote('', false);
        return true;
    }

    try {
        _cpSubmitRefs.turnstileMount.innerHTML = '';
        _cpSubmitState.turnstileWidgetId = window.turnstile.render(_cpSubmitRefs.turnstileMount, {
            sitekey: EVO_TURNSTILE_SITEKEY,
            theme: 'dark',
            callback: (token) => {
                _cpSubmitState.turnstileToken = typeof token === 'string' ? token : '';
                setTurnstileNote('', false);
            },
            'expired-callback': () => {
                _cpSubmitState.turnstileToken = '';
                setTurnstileNote('turnstile_expired', false);
            },
            'error-callback': () => {
                _cpSubmitState.turnstileToken = '';
                setTurnstileNote('turnstile_error', true);
            }
        });
        setTurnstileNote('', false);
        return true;
    } catch (_) {
        setTurnstileNote('turnstile_error', true);
        return false;
    }
}

function ensureTurnstileRendered() {
    if (_cpSubmitState.turnstileWidgetId !== null) {
        setTurnstileNote('', false);
        return;
    }
    if (renderTurnstileWidget()) return;

    setTurnstileNote('turnstile_loading', false);
    if (_cpSubmitState.turnstilePollTimer) return;
    _cpSubmitState.turnstilePollAttempts = 0;

    _cpSubmitState.turnstilePollTimer = setInterval(() => {
        _cpSubmitState.turnstilePollAttempts += 1;
        if (renderTurnstileWidget()) {
            stopTurnstilePoll();
            return;
        }
        if (_cpSubmitState.turnstilePollAttempts >= 40) {
            stopTurnstilePoll();
            setTurnstileNote('turnstile_error', true);
        }
    }, 250);
}

function resetTurnstileWidget() {
    _cpSubmitState.turnstileToken = '';
    if (_cpSubmitState.turnstileWidgetId !== null && window.turnstile && typeof window.turnstile.reset === 'function') {
        try {
            window.turnstile.reset(_cpSubmitState.turnstileWidgetId);
        } catch (_) {}
    } else if (_cpSubmitState.turnstileWidgetId !== null && window.turnstile && typeof window.turnstile.remove === 'function') {
        try {
            window.turnstile.remove(_cpSubmitState.turnstileWidgetId);
        } catch (_) {}
        _cpSubmitState.turnstileWidgetId = null;
        ensureTurnstileRendered();
    }
}

function clearSubmitStatus() {
    _cpSubmitState.statusMode = 'idle';
    _cpSubmitState.statusPayload = null;
    if (!_cpSubmitRefs || !_cpSubmitRefs.statusBox) return;
    const box = _cpSubmitRefs.statusBox;
    box.hidden = true;
    box.className = 'cp-form-status';
    box.innerHTML = '';
}

function renderSubmitStatus(mode, payload = {}) {
    _cpSubmitState.statusMode = mode;
    _cpSubmitState.statusPayload = payload;
    if (!_cpSubmitRefs || !_cpSubmitRefs.statusBox) return;
    const s = getSubmitFormStrings();
    const box = _cpSubmitRefs.statusBox;

    box.innerHTML = '';
    box.className = 'cp-form-status';
    if (mode === 'idle') {
        box.hidden = true;
        return;
    }

    box.hidden = false;
    if (mode === 'loading') {
        box.classList.add('is-loading');
        box.textContent = s.submit_loading;
        return;
    }

    if (mode === 'error') {
        box.classList.add('is-error');
        const msg = payload.rawMessage
            ? String(payload.rawMessage)
            : (payload.i18nKey ? formatSubmitMsg(s[payload.i18nKey], payload.vars) : s.err_network);
        box.textContent = msg;
        return;
    }

    if (mode === 'success') {
        box.classList.add('is-success');
        const head = el('div', { className: 'cp-form-status-title' }, s.success_title);
        const body = el('div', { className: 'cp-form-status-body' }, s.success_body);
        box.appendChild(head);
        box.appendChild(body);

        if (payload.id) {
            const idEl = el('div', { className: 'cp-form-status-id' }, formatSubmitMsg(s.success_id, { id: payload.id }));
            box.appendChild(idEl);
        }

        if (payload.prUrl && isValidSubmitHttpsUrl(payload.prUrl, 1000)) {
            const link = el('a', {
                className: 'cp-form-pr-link evo-spotlight-host',
                href: payload.prUrl,
                target: '_blank',
                rel: 'noopener noreferrer'
            });
            addSpotLayer(link);
            link.appendChild(el('span', {}, s.success_pr_link));
            link.addEventListener('click', () => playSFX('click'));
            link.addEventListener('mouseenter', () => playSFX('hover'));
            box.appendChild(link);
            if (typeof refreshSpotlightHosts === 'function') {
                refreshSpotlightHosts(box);
            }
        }
    }
}

function setFormSubmitting(isBusy) {
    _cpSubmitState.isSubmitting = Boolean(isBusy);
    if (!_cpSubmitRefs) return;
    const s = getSubmitFormStrings();
    const btn = _cpSubmitRefs.submitBtn;
    btn.disabled = _cpSubmitState.isSubmitting;
    btn.classList.toggle('is-loading', _cpSubmitState.isSubmitting);
    _cpSubmitRefs.submitText.textContent = _cpSubmitState.isSubmitting ? s.submit_loading : s.submit_btn;
}

function syncPlatformDownloadInputs() {
    if (!_cpSubmitRefs) return;
    const anySelected = _cpSubmitState.selectedPlatforms.size > 0;
    _cpSubmitRefs.dlEmptyHint.hidden = anySelected;

    EVO_SUBMIT_PLATFORMS.forEach((p) => {
        const isOn = _cpSubmitState.selectedPlatforms.has(p.key);
        const row = _cpSubmitRefs.dlRows[p.key];
        if (!row) return;
        row.hidden = !isOn;
        const input = _cpSubmitRefs.dlInputs[p.key];
        if (input) {
            input.required = isOn;
            if (!isOn) input.classList.remove('is-invalid');
        }
    });
}

function clearFieldInvalidStates() {
    if (!_cpSubmitRefs || !_cpSubmitRefs.form) return;
    _cpSubmitRefs.form.querySelectorAll('.is-invalid').forEach((node) => {
        node.classList.remove('is-invalid');
    });
}

function markInvalidField(node) {
    if (!node) return;
    node.classList.add('is-invalid');
    try {
        node.focus({ preventScroll: false });
    } catch (_) {}
}

function resetSubmitFormFields() {
    if (!_cpSubmitRefs) return;
    _cpSubmitRefs.form.reset();
    _cpSubmitState.selectedPlatforms.clear();
    _cpSubmitState.selectedTags.clear();
    clearFieldInvalidStates();

    Object.keys(_cpSubmitRefs.platformChecks).forEach((key) => {
        _cpSubmitRefs.platformChecks[key].checked = false;
        _cpSubmitRefs.platformLabels[key].classList.remove('is-active');
    });
    Object.keys(_cpSubmitRefs.tagBtns).forEach((tag) => {
        _cpSubmitRefs.tagBtns[tag].classList.remove('is-active');
        _cpSubmitRefs.tagBtns[tag].setAttribute('aria-pressed', 'false');
    });
    syncPlatformDownloadInputs();
    updateTagsCounter();
    updateCharCounter(_cpSubmitRefs.shortEn, _cpSubmitRefs.shortEnCounter, 160);
    updateCharCounter(_cpSubmitRefs.fullEn, _cpSubmitRefs.fullEnCounter, 1500);
    updateCharCounter(_cpSubmitRefs.shortRu, _cpSubmitRefs.shortRuCounter, 160);
    updateCharCounter(_cpSubmitRefs.fullRu, _cpSubmitRefs.fullRuCounter, 1500);
    updateCharCounter(_cpSubmitRefs.shortEs, _cpSubmitRefs.shortEsCounter, 160);
    updateCharCounter(_cpSubmitRefs.fullEs, _cpSubmitRefs.fullEsCounter, 1500);
    _cpSubmitRefs.i18nDetails.open = false;
    if (_cpSubmitRefs.mediaGuideDetails) _cpSubmitRefs.mediaGuideDetails.open = false;
    resetMediaPreviews();
}

function getCommunitySubmitActiveTab() {
    return _cpSubmitState.activeTab === 'rules' ? 'rules' : 'form';
}

function syncCommunitySubmitModalTitle() {
    const titleEl = document.getElementById('cp-submit-modal-title');
    if (!titleEl) return null;
    const s = getSubmitFormStrings();
    titleEl.textContent = _cpSubmitState.activeTab === 'rules'
        ? s.modal_title_rules
        : s.modal_title_form;
    return titleEl;
}

function setCommunitySubmitTab(tabName) {
    const nextTab = tabName === 'rules' ? 'rules' : 'form';
    _cpSubmitState.activeTab = nextTab;

    const tabFormBtn = document.getElementById('cp-tab-form');
    const tabRulesBtn = document.getElementById('cp-tab-rules');
    const paneForm = document.getElementById('cp-submit-pane-form');
    const paneRules = document.getElementById('cp-submit-pane-rules');

    const isForm = nextTab === 'form';
    if (tabFormBtn) {
        tabFormBtn.classList.toggle('is-active', isForm);
        tabFormBtn.setAttribute('aria-selected', isForm ? 'true' : 'false');
    }
    if (tabRulesBtn) {
        tabRulesBtn.classList.toggle('is-active', !isForm);
        tabRulesBtn.setAttribute('aria-selected', !isForm ? 'true' : 'false');
    }
    if (paneForm) {
        paneForm.classList.toggle('is-active', isForm);
        paneForm.hidden = !isForm;
    }
    if (paneRules) {
        paneRules.classList.toggle('is-active', !isForm);
        paneRules.hidden = isForm;
    }

    const activePane = isForm ? paneForm : paneRules;
    const titleEl = syncCommunitySubmitModalTitle();
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduceMotion) {
        if (activePane) {
            activePane.classList.remove('is-tab-entering');
            void activePane.offsetWidth;
            activePane.classList.add('is-tab-entering');
        }
        if (titleEl) {
            titleEl.classList.remove('is-tab-entering');
            void titleEl.offsetWidth;
            titleEl.classList.add('is-tab-entering');
        }
    }

    if (isForm) {
        ensureTurnstileRendered();
    } else {
        stopTurnstilePoll();
    }
}

function bindSubmitTabs() {
    const tabFormBtn = document.getElementById('cp-tab-form');
    const tabRulesBtn = document.getElementById('cp-tab-rules');
    if (tabFormBtn && !tabFormBtn.dataset.boundTab) {
        tabFormBtn.dataset.boundTab = '1';
        tabFormBtn.addEventListener('click', () => {
            playSFX('click');
            setCommunitySubmitTab('form');
        });
        tabFormBtn.addEventListener('mouseenter', () => playSFX('hover'));
    }
    if (tabRulesBtn && !tabRulesBtn.dataset.boundTab) {
        tabRulesBtn.dataset.boundTab = '1';
        tabRulesBtn.addEventListener('click', () => {
            playSFX('click');
            setCommunitySubmitTab('rules');
        });
        tabRulesBtn.addEventListener('mouseenter', () => playSFX('hover'));
    }
}

function buildCommunitySubmitForm() {
    const mount = document.getElementById('cp-submit-form-mount');
    if (!mount || _cpSubmitState.built) return;
    _cpSubmitState.built = true;

    const form = el('form', {
        className: 'cp-submit-form',
        id: 'cp-submit-form',
        novalidate: 'novalidate',
        autocomplete: 'off'
    });

    // Honeypot (hidden off-screen, must remain empty)
    const honeypotWrap = el('div', { className: 'cp-form-honeypot', 'aria-hidden': 'true' });
    const honeypotInput = el('input', {
        type: 'text',
        name: 'website',
        id: 'cp-f-website',
        tabindex: '-1',
        autocomplete: 'off'
    });
    honeypotWrap.appendChild(honeypotInput);
    form.appendChild(honeypotWrap);

    const intro = el('p', { className: 'cp-form-intro' });
    form.appendChild(intro);

    // 01 // Basic info
    const secBasic = el('div', { className: 'cp-form-section' });
    const secBasicLabel = el('div', { className: 'cp-submit-section-label' });
    const basicGrid = el('div', { className: 'cp-form-grid' });

    const titleField = el('div', { className: 'cp-form-field' });
    const titleLabel = el('label', { className: 'cp-form-label', htmlFor: 'cp-f-title' });
    const titleInput = el('input', {
        className: 'cp-form-input',
        type: 'text',
        id: 'cp-f-title',
        name: 'title',
        maxlength: '60',
        required: true
    });
    titleField.append(titleLabel, titleInput);

    const authorField = el('div', { className: 'cp-form-field' });
    const authorLabel = el('label', { className: 'cp-form-label', htmlFor: 'cp-f-author' });
    const authorInput = el('input', {
        className: 'cp-form-input',
        type: 'text',
        id: 'cp-f-author',
        name: 'author',
        maxlength: '40',
        required: true
    });
    authorField.append(authorLabel, authorInput);

    basicGrid.append(titleField, authorField);
    secBasic.append(secBasicLabel, basicGrid);
    form.appendChild(secBasic);

    // 02 // Platforms & updatable download links
    const secPlat = el('div', { className: 'cp-form-section' });
    const secPlatLabel = el('div', { className: 'cp-submit-section-label' });
    const platLabel = el('div', { className: 'cp-form-label' });
    const platRow = el('div', { className: 'cp-form-checks' });
    const platformChecks = {};
    const platformLabels = {};

    EVO_SUBMIT_PLATFORMS.forEach((p) => {
        const lbl = el('label', { className: `cp-form-chip cp-plat-chip-${p.key}` });
        const cb = el('input', {
            type: 'checkbox',
            name: 'platforms',
            value: p.key
        });
        const span = el('span', {}, p.label);
        cb.addEventListener('change', () => {
            playSFX('click');
            if (cb.checked) _cpSubmitState.selectedPlatforms.add(p.key);
            else _cpSubmitState.selectedPlatforms.delete(p.key);
            lbl.classList.toggle('is-active', cb.checked);
            syncPlatformDownloadInputs();
        });
        lbl.addEventListener('mouseenter', () => playSFX('hover'));
        lbl.append(cb, span);
        platRow.appendChild(lbl);
        platformChecks[p.key] = cb;
        platformLabels[p.key] = lbl;
    });

    const dlHintBox = el('div', { className: 'cp-form-hint-box' });
    const dlHintTitle = el('div', { className: 'cp-form-hint-title' });
    const dlHintList = el('ul', { className: 'cp-form-hint-list' });
    const dlHintDrive = el('li');
    const dlHintGh = el('li');
    dlHintList.append(dlHintDrive, dlHintGh);
    dlHintBox.append(dlHintTitle, dlHintList);

    const dlGroup = el('div', { className: 'cp-form-dl-group' });
    const dlSectionLabel = el('div', { className: 'cp-form-label' });
    const dlEmptyHint = el('div', { className: 'cp-form-hint cp-form-dl-empty' });
    dlGroup.append(dlSectionLabel, dlEmptyHint);

    const dlRows = {};
    const dlInputs = {};
    EVO_SUBMIT_PLATFORMS.forEach((p) => {
        const row = el('div', { className: 'cp-form-field cp-form-dl-row', hidden: true });
        const lbl = el('label', { className: 'cp-form-label', htmlFor: `cp-f-dl-${p.key}` }, `${p.dlLabel} (https://) *`);
        const inp = el('input', {
            className: 'cp-form-input',
            type: 'url',
            id: `cp-f-dl-${p.key}`,
            name: `download_${p.key}`,
            maxlength: '500',
            inputmode: 'url'
        });
        inp.addEventListener('input', () => inp.classList.remove('is-invalid'));
        row.append(lbl, inp);
        dlGroup.appendChild(row);
        dlRows[p.key] = row;
        dlInputs[p.key] = inp;
    });

    const vtField = el('div', { className: 'cp-form-field cp-form-vt-field' });
    const vtLabel = el('label', { className: 'cp-form-label', htmlFor: 'cp-f-vt' });
    const vtInput = el('input', {
        className: 'cp-form-input',
        type: 'url',
        id: 'cp-f-vt',
        name: 'virusTotalUrl',
        maxlength: '500',
        inputmode: 'url'
    });
    const vtHint = el('div', { className: 'cp-form-hint' });
    vtField.append(vtLabel, vtInput, vtHint);

    secPlat.append(secPlatLabel, platLabel, platRow, dlHintBox, dlGroup, vtField);
    form.appendChild(secPlat);

    // 03 // Tags
    const secTags = el('div', { className: 'cp-form-section' });
    const tagsHead = el('div', { className: 'cp-form-row-head' });
    const secTagsLabel = el('div', { className: 'cp-submit-section-label' });
    const tagsCounter = el('span', { className: 'cp-form-counter' }, '[ 0 / 6 ]');
    tagsHead.append(secTagsLabel, tagsCounter);

    const tagsSubLabel = el('div', { className: 'cp-form-label' });
    const tagsWrap = el('div', { className: 'cp-form-tags' });
    const tagBtns = {};

    EVO_SUBMIT_TAGS.forEach((tag) => {
        const btn = el('button', {
            type: 'button',
            className: 'cp-form-tag-btn',
            'aria-pressed': 'false'
        }, tag);
        btn.addEventListener('click', () => {
            playSFX('click');
            if (_cpSubmitState.selectedTags.has(tag)) {
                _cpSubmitState.selectedTags.delete(tag);
                btn.classList.remove('is-active');
                btn.setAttribute('aria-pressed', 'false');
            } else {
                if (_cpSubmitState.selectedTags.size >= 6) {
                    renderSubmitStatus('error', { i18nKey: 'err_tags_max' });
                    return;
                }
                _cpSubmitState.selectedTags.add(tag);
                btn.classList.add('is-active');
                btn.setAttribute('aria-pressed', 'true');
            }
            updateTagsCounter();
        });
        btn.addEventListener('mouseenter', () => playSFX('hover'));
        tagsWrap.appendChild(btn);
        tagBtns[tag] = btn;
    });

    secTags.append(tagsHead, tagsSubLabel, tagsWrap);
    form.appendChild(secTags);

    // 04 // Media
    const secMedia = el('div', { className: 'cp-form-section' });
    const secMediaLabel = el('div', { className: 'cp-submit-section-label' });

    const coverField = el('div', { className: 'cp-form-field' });
    const coverLabel = el('label', { className: 'cp-form-label', htmlFor: 'cp-f-cover' });
    const coverRow = el('div', { className: 'cp-form-cover-row' });
    const coverInput = el('input', {
        className: 'cp-form-input',
        type: 'url',
        id: 'cp-f-cover',
        name: 'cover',
        maxlength: '500',
        inputmode: 'url',
        required: true
    });
    const coverPreviewBox = el('div', { className: 'cp-cover-preview is-empty', 'aria-live': 'polite' });
    const coverPreviewImg = el('img', {
        className: 'cp-cover-preview-img',
        alt: '',
        draggable: 'false',
        decoding: 'async',
        referrerpolicy: 'no-referrer',
        hidden: true
    });
    const coverPreviewBadge = el('span', { className: 'cp-cover-preview-badge' });
    coverPreviewBox.append(coverPreviewImg, coverPreviewBadge);
    coverRow.append(coverInput, coverPreviewBox);
    const coverPreviewHint = el('div', { className: 'cp-form-hint cp-preview-error-hint', hidden: true });
    coverField.append(coverLabel, coverRow, coverPreviewHint);

    const shotsField = el('div', { className: 'cp-form-field' });
    const shotsLabel = el('label', { className: 'cp-form-label', htmlFor: 'cp-f-shots' });
    const shotsInput = el('textarea', {
        className: 'cp-form-textarea cp-form-textarea-sm',
        id: 'cp-f-shots',
        name: 'screenshots',
        rows: '3'
    });
    const shotsHint = el('div', { className: 'cp-form-hint' });
    const shotsPreviewGrid = el('div', { className: 'cp-form-shots-preview', hidden: true, 'aria-live': 'polite' });
    shotsField.append(shotsLabel, shotsInput, shotsHint, shotsPreviewGrid);

    const mediaGuideDetails = el('details', { className: 'cp-form-media-guide' });
    const mediaGuideSummary = el('summary', { className: 'cp-form-media-guide-summary' });
    const mediaGuideBody = el('div', { className: 'cp-form-media-guide-body' });
    const mediaGuideOkTitle = el('div', { className: 'cp-form-media-guide-heading is-ok' });
    const mediaGuideOkList = el('ul', { className: 'cp-form-media-guide-list' });
    const mediaGuideBadBox = el('div', { className: 'cp-form-media-guide-warn' });
    const mediaGuideBadTitle = el('div', { className: 'cp-form-media-guide-heading is-bad' });
    const mediaGuideBadText = el('p', { className: 'cp-form-media-guide-text' });
    const mediaGuideExtNote = el('p', { className: 'cp-form-media-guide-ext' });
    mediaGuideBadBox.append(mediaGuideBadTitle, mediaGuideBadText, mediaGuideExtNote);
    mediaGuideBody.append(mediaGuideOkTitle, mediaGuideOkList, mediaGuideBadBox);
    mediaGuideDetails.append(mediaGuideSummary, mediaGuideBody);

    const listenField = el('div', { className: 'cp-form-field' });
    const listenLabel = el('label', { className: 'cp-form-label', htmlFor: 'cp-f-listen' });
    const listenInput = el('input', {
        className: 'cp-form-input',
        type: 'url',
        id: 'cp-f-listen',
        name: 'listenUrl',
        maxlength: '500',
        inputmode: 'url'
    });
    listenField.append(listenLabel, listenInput);

    secMedia.append(secMediaLabel, coverField, shotsField, mediaGuideDetails, listenField);
    form.appendChild(secMedia);

    // 05 // Descriptions
    const secDesc = el('div', { className: 'cp-form-section' });
    const secDescLabel = el('div', { className: 'cp-submit-section-label' });

    const shortEnField = el('div', { className: 'cp-form-field' });
    const shortEnHead = el('div', { className: 'cp-form-row-head' });
    const shortEnLabel = el('label', { className: 'cp-form-label', htmlFor: 'cp-f-short-en' });
    const shortEnCounter = el('span', { className: 'cp-form-counter' }, '[ 0 / 160 ]');
    shortEnHead.append(shortEnLabel, shortEnCounter);
    const shortEn = el('input', {
        className: 'cp-form-input',
        type: 'text',
        id: 'cp-f-short-en',
        name: 'shortEn',
        maxlength: '160',
        required: true
    });
    shortEnField.append(shortEnHead, shortEn);

    const fullEnField = el('div', { className: 'cp-form-field' });
    const fullEnHead = el('div', { className: 'cp-form-row-head' });
    const fullEnLabel = el('label', { className: 'cp-form-label', htmlFor: 'cp-f-full-en' });
    const fullEnCounter = el('span', { className: 'cp-form-counter' }, '[ 0 / 1500 ]');
    fullEnHead.append(fullEnLabel, fullEnCounter);
    const fullEn = el('textarea', {
        className: 'cp-form-textarea',
        id: 'cp-f-full-en',
        name: 'fullEn',
        rows: '4',
        maxlength: '1500',
        required: true
    });
    fullEnField.append(fullEnHead, fullEn);

    // Collapsible optional RU/ES
    const i18nDetails = el('details', { className: 'cp-form-i18n-details' });
    const i18nSummary = el('summary', { className: 'cp-form-i18n-summary' });
    const i18nBody = el('div', { className: 'cp-form-i18n-body' });
    const i18nHint = el('div', { className: 'cp-form-hint' });

    const shortRuField = el('div', { className: 'cp-form-field' });
    const shortRuHead = el('div', { className: 'cp-form-row-head' });
    const shortRuLabel = el('label', { className: 'cp-form-label', htmlFor: 'cp-f-short-ru' });
    const shortRuCounter = el('span', { className: 'cp-form-counter' }, '[ 0 / 160 ]');
    shortRuHead.append(shortRuLabel, shortRuCounter);
    const shortRu = el('input', { className: 'cp-form-input', type: 'text', id: 'cp-f-short-ru', name: 'shortRu', maxlength: '160' });
    shortRuField.append(shortRuHead, shortRu);

    const fullRuField = el('div', { className: 'cp-form-field' });
    const fullRuHead = el('div', { className: 'cp-form-row-head' });
    const fullRuLabel = el('label', { className: 'cp-form-label', htmlFor: 'cp-f-full-ru' });
    const fullRuCounter = el('span', { className: 'cp-form-counter' }, '[ 0 / 1500 ]');
    fullRuHead.append(fullRuLabel, fullRuCounter);
    const fullRu = el('textarea', { className: 'cp-form-textarea cp-form-textarea-sm', id: 'cp-f-full-ru', name: 'fullRu', rows: '3', maxlength: '1500' });
    fullRuField.append(fullRuHead, fullRu);

    const shortEsField = el('div', { className: 'cp-form-field' });
    const shortEsHead = el('div', { className: 'cp-form-row-head' });
    const shortEsLabel = el('label', { className: 'cp-form-label', htmlFor: 'cp-f-short-es' });
    const shortEsCounter = el('span', { className: 'cp-form-counter' }, '[ 0 / 160 ]');
    shortEsHead.append(shortEsLabel, shortEsCounter);
    const shortEs = el('input', { className: 'cp-form-input', type: 'text', id: 'cp-f-short-es', name: 'shortEs', maxlength: '160' });
    shortEsField.append(shortEsHead, shortEs);

    const fullEsField = el('div', { className: 'cp-form-field' });
    const fullEsHead = el('div', { className: 'cp-form-row-head' });
    const fullEsLabel = el('label', { className: 'cp-form-label', htmlFor: 'cp-f-full-es' });
    const fullEsCounter = el('span', { className: 'cp-form-counter' }, '[ 0 / 1500 ]');
    fullEsHead.append(fullEsLabel, fullEsCounter);
    const fullEs = el('textarea', { className: 'cp-form-textarea cp-form-textarea-sm', id: 'cp-f-full-es', name: 'fullEs', rows: '3', maxlength: '1500' });
    fullEsField.append(fullEsHead, fullEs);

    i18nBody.append(i18nHint, shortRuField, fullRuField, shortEsField, fullEsField);
    i18nDetails.append(i18nSummary, i18nBody);
    secDesc.append(secDescLabel, shortEnField, fullEnField, i18nDetails);
    form.appendChild(secDesc);

    // Confirmation checkbox
    const confirmLabel = el('label', { className: 'cp-form-confirm' });
    const confirmCheck = el('input', {
        type: 'checkbox',
        id: 'cp-f-confirm',
        name: 'confirmUpdatable',
        required: true
    });
    const confirmText = el('span', { className: 'cp-form-confirm-text' });
    confirmLabel.append(confirmCheck, confirmText);
    form.appendChild(confirmLabel);

    // Turnstile (explicit rendering container — NO cf-turnstile class)
    const turnstileWrap = el('div', { className: 'cp-turnstile-wrap' });
    const turnstileHead = el('div', { className: 'cp-form-row-head' });
    const turnstileLabel = el('div', { className: 'cp-submit-section-label' });
    const turnstileRetryBtn = el('button', {
        type: 'button',
        className: 'cp-form-retry-btn',
        hidden: true
    });
    turnstileRetryBtn.addEventListener('click', () => {
        playSFX('click');
        _cpSubmitState.turnstileToken = '';
        if (_cpSubmitState.turnstileWidgetId !== null && window.turnstile && typeof window.turnstile.remove === 'function') {
            try { window.turnstile.remove(_cpSubmitState.turnstileWidgetId); } catch (_) {}
            _cpSubmitState.turnstileWidgetId = null;
        }
        ensureTurnstileRendered();
    });
    turnstileHead.append(turnstileLabel, turnstileRetryBtn);
    const turnstileMount = el('div', { id: 'cp-turnstile-widget', className: 'cp-turnstile-widget' });
    const turnstileNote = el('div', { className: 'cp-form-hint cp-turnstile-note', hidden: true });
    turnstileWrap.append(turnstileHead, turnstileMount, turnstileNote);
    form.appendChild(turnstileWrap);

    // Status message area
    const statusBox = el('div', {
        className: 'cp-form-status',
        role: 'status',
        'aria-live': 'polite',
        hidden: true
    });
    form.appendChild(statusBox);

    // Submit action row
    const actionsRow = el('div', { className: 'cp-form-actions' });
    const submitBtn = el('button', {
        type: 'submit',
        className: 'btn cp-form-submit-btn evo-spotlight-host',
        id: 'cp-form-submit-btn'
    });
    addSpotLayer(submitBtn);
    const submitText = el('span', { className: 'cp-form-submit-text' });
    submitBtn.appendChild(submitText);
    submitBtn.addEventListener('mouseenter', () => playSFX('hover'));
    actionsRow.appendChild(submitBtn);
    form.appendChild(actionsRow);

    // Input listeners
    [titleInput, authorInput, vtInput, coverInput, shotsInput, listenInput, shortEn, fullEn, shortRu, fullRu, shortEs, fullEs].forEach((node) => {
        node.addEventListener('input', () => node.classList.remove('is-invalid'));
    });
    confirmCheck.addEventListener('change', () => confirmLabel.classList.remove('is-invalid'));

    coverInput.addEventListener('input', scheduleCoverPreview);
    coverInput.addEventListener('paste', scheduleCoverPreview);
    coverInput.addEventListener('change', scheduleCoverPreview);
    shotsInput.addEventListener('input', scheduleScreenshotsPreview);
    shotsInput.addEventListener('paste', scheduleScreenshotsPreview);
    shotsInput.addEventListener('change', scheduleScreenshotsPreview);

    shortEn.addEventListener('input', () => updateCharCounter(shortEn, shortEnCounter, 160));
    fullEn.addEventListener('input', () => updateCharCounter(fullEn, fullEnCounter, 1500));
    shortRu.addEventListener('input', () => updateCharCounter(shortRu, shortRuCounter, 160));
    fullRu.addEventListener('input', () => updateCharCounter(fullRu, fullRuCounter, 1500));
    shortEs.addEventListener('input', () => updateCharCounter(shortEs, shortEsCounter, 160));
    fullEs.addEventListener('input', () => updateCharCounter(fullEs, fullEsCounter, 1500));

    form.addEventListener('submit', handleCommunitySubmit);

    mount.innerHTML = '';
    mount.appendChild(form);

    _cpSubmitRefs = {
        form,
        intro,
        honeypotInput,
        secBasicLabel,
        titleLabel,
        titleInput,
        authorLabel,
        authorInput,
        secPlatLabel,
        platLabel,
        platformChecks,
        platformLabels,
        dlHintTitle,
        dlHintDrive,
        dlHintGh,
        dlSectionLabel,
        dlEmptyHint,
        dlRows,
        dlInputs,
        vtLabel,
        vtInput,
        vtHint,
        secTagsLabel,
        tagsSubLabel,
        tagsCounter,
        tagBtns,
        secMediaLabel,
        coverLabel,
        coverInput,
        coverPreviewBox,
        coverPreviewImg,
        coverPreviewBadge,
        coverPreviewHint,
        shotsLabel,
        shotsInput,
        shotsHint,
        shotsPreviewGrid,
        mediaGuideDetails,
        mediaGuideSummary,
        mediaGuideOkTitle,
        mediaGuideOkList,
        mediaGuideBadTitle,
        mediaGuideBadText,
        mediaGuideExtNote,
        listenLabel,
        listenInput,
        secDescLabel,
        shortEnLabel,
        shortEn,
        shortEnCounter,
        fullEnLabel,
        fullEn,
        fullEnCounter,
        i18nDetails,
        i18nSummary,
        i18nHint,
        shortRuLabel,
        shortRu,
        shortRuCounter,
        fullRuLabel,
        fullRu,
        fullRuCounter,
        shortEsLabel,
        shortEs,
        shortEsCounter,
        fullEsLabel,
        fullEs,
        fullEsCounter,
        confirmLabel,
        confirmCheck,
        confirmText,
        turnstileLabel,
        turnstileRetryBtn,
        turnstileMount,
        turnstileNote,
        statusBox,
        submitBtn,
        submitText
    };

    getDemoCoverImg();
    applyCoverPreviewState('empty');
    updateCommunitySubmitFormLanguage();
    if (typeof refreshSpotlightHosts === 'function') {
        refreshSpotlightHosts(form);
    }
}

function updateCommunitySubmitFormLanguage() {
    const s = getSubmitFormStrings();
    const targets = [];

    const tabFormEl = document.getElementById('cp-tab-form-text');
    const tabRulesEl = document.getElementById('cp-tab-rules-text');
    if (tabFormEl) { tabFormEl.textContent = s.tab_form; targets.push(tabFormEl); }
    if (tabRulesEl) { tabRulesEl.textContent = s.tab_rules; targets.push(tabRulesEl); }
    syncCommunitySubmitModalTitle();

    if (!_cpSubmitRefs) return targets;
    const r = _cpSubmitRefs;

    r.intro.textContent = s.intro;
    r.secBasicLabel.textContent = s.sec_basic;
    r.titleLabel.textContent = `${s.title_label} *`;
    r.titleInput.placeholder = s.title_ph;
    r.authorLabel.textContent = `${s.author_label} *`;
    r.authorInput.placeholder = s.author_ph;

    r.secPlatLabel.textContent = s.sec_platforms;
    r.platLabel.textContent = `${s.platforms_label} *`;
    r.dlHintTitle.textContent = s.dl_hint_title;
    r.dlHintDrive.textContent = s.dl_hint_drive;
    r.dlHintGh.textContent = s.dl_hint_gh;
    r.dlSectionLabel.textContent = s.dl_section_label;
    r.dlEmptyHint.textContent = s.dl_none_selected;
    if (r.dlInputs.pc) r.dlInputs.pc.placeholder = s.dl_placeholder_pc;
    if (r.dlInputs.android) r.dlInputs.android.placeholder = s.dl_placeholder_android;
    if (r.dlInputs.sas4plus) r.dlInputs.sas4plus.placeholder = s.dl_placeholder_sas4plus;
    r.vtLabel.textContent = s.vt_label;
    r.vtInput.placeholder = s.vt_ph;
    r.vtHint.textContent = s.vt_hint;

    r.secTagsLabel.textContent = s.sec_tags;
    r.tagsSubLabel.textContent = s.tags_label;

    r.secMediaLabel.textContent = s.sec_media;
    r.coverLabel.textContent = `${s.cover_label} *`;
    r.coverInput.placeholder = s.cover_ph;
    r.shotsLabel.textContent = s.screenshots_label;
    r.shotsInput.placeholder = s.screenshots_ph;
    r.shotsHint.textContent = s.screenshots_hint;
    if (_cpSubmitState.coverStatus) {
        applyCoverPreviewState(_cpSubmitState.coverStatus, _cpSubmitState.coverLoadedUrl);
    }
    if (r.shotsPreviewGrid) {
        r.shotsPreviewGrid.querySelectorAll('.cp-shot-thumb').forEach(syncShotTileLanguage);
    }
    if (r.mediaGuideSummary) {
        r.mediaGuideSummary.textContent = s.media_guide_summary;
        r.mediaGuideOkTitle.textContent = s.media_guide_ok_title;
        r.mediaGuideOkList.innerHTML = '';
        (s.media_guide_ok_items || []).forEach((item) => {
            const li = el('li');
            li.appendChild(el('strong', {}, item.lead));
            li.appendChild(document.createTextNode(item.text));
            if (item.code) {
                li.appendChild(el('code', { className: 'cp-form-media-code' }, item.code));
                li.appendChild(document.createTextNode(').'));
            }
            r.mediaGuideOkList.appendChild(li);
        });
        r.mediaGuideBadTitle.textContent = s.media_guide_bad_title;
        r.mediaGuideBadText.textContent = s.media_guide_bad_text;
        r.mediaGuideExtNote.textContent = s.media_guide_ext_note;
    }
    r.listenLabel.textContent = s.listen_label;
    r.listenInput.placeholder = s.listen_ph;

    r.secDescLabel.textContent = s.sec_desc;
    r.shortEnLabel.textContent = `${s.short_en_label} *`;
    r.shortEn.placeholder = s.short_en_ph;
    r.fullEnLabel.textContent = `${s.full_en_label} *`;
    r.fullEn.placeholder = s.full_en_ph;

    r.i18nSummary.textContent = s.i18n_optional_summary;
    r.i18nHint.textContent = s.i18n_optional_hint;
    r.shortRuLabel.textContent = s.short_ru_label;
    r.shortRu.placeholder = s.short_ru_ph;
    r.fullRuLabel.textContent = s.full_ru_label;
    r.fullRu.placeholder = s.full_ru_ph;
    r.shortEsLabel.textContent = s.short_es_label;
    r.shortEs.placeholder = s.short_es_ph;
    r.fullEsLabel.textContent = s.full_es_label;
    r.fullEs.placeholder = s.full_es_ph;

    r.confirmText.textContent = s.confirm_label;
    r.turnstileLabel.textContent = s.turnstile_label;
    r.turnstileRetryBtn.textContent = s.turnstile_retry;

    if (_cpSubmitState.turnstileNoteKey) {
        r.turnstileNote.textContent = s[_cpSubmitState.turnstileNoteKey] || '';
    }

    r.submitText.textContent = _cpSubmitState.isSubmitting ? s.submit_loading : s.submit_btn;
    if (_cpSubmitState.statusMode !== 'idle') {
        renderSubmitStatus(_cpSubmitState.statusMode, _cpSubmitState.statusPayload || {});
    }

    targets.push(r.secBasicLabel, r.secPlatLabel, r.secTagsLabel, r.secMediaLabel, r.secDescLabel, r.submitText);
    return targets;
}

async function handleCommunitySubmit(event) {
    event.preventDefault();
    if (_cpSubmitState.isSubmitting || !_cpSubmitRefs) return;

    playSFX('click');
    clearFieldInvalidStates();
    clearSubmitStatus();

    const r = _cpSubmitRefs;
    const title = cleanSubmitText(r.titleInput.value, 60);
    const author = cleanSubmitText(r.authorInput.value, 40);
    const website = String(r.honeypotInput.value || '');

    if (title.length < 2 || title.length > 60) {
        markInvalidField(r.titleInput);
        renderSubmitStatus('error', { i18nKey: 'err_title' });
        return;
    }

    if (author.length < 2 || author.length > 40) {
        markInvalidField(r.authorInput);
        renderSubmitStatus('error', { i18nKey: 'err_author' });
        return;
    }

    const platforms = EVO_SUBMIT_PLATFORMS
        .map((p) => p.key)
        .filter((k) => _cpSubmitState.selectedPlatforms.has(k));

    if (platforms.length === 0) {
        renderSubmitStatus('error', { i18nKey: 'err_platforms' });
        return;
    }

    const downloads = {};
    for (let i = 0; i < platforms.length; i += 1) {
        const key = platforms[i];
        const meta = EVO_SUBMIT_PLATFORMS.find((p) => p.key === key);
        const inp = r.dlInputs[key];
        const rawUrl = inp ? inp.value.trim() : '';
        if (!rawUrl) {
            markInvalidField(inp);
            renderSubmitStatus('error', { i18nKey: 'err_dl_missing', vars: { platform: meta ? meta.label : key.toUpperCase() } });
            return;
        }
        const check = validateUpdatableDownloadUrl(rawUrl);
        if (!check.ok) {
            markInvalidField(inp);
            renderSubmitStatus('error', {
                i18nKey: check.reason === 'https' ? 'err_dl_https' : 'err_dl_format',
                vars: { platform: meta ? meta.label : key.toUpperCase() }
            });
            return;
        }
        downloads[key] = check.url;
    }

    const tags = Array.from(_cpSubmitState.selectedTags)
        .map((t) => String(t).toUpperCase().replace(/[^A-Z0-9_+\- ]/g, '').trim().slice(0, 16))
        .filter(Boolean)
        .slice(0, 6);

    const vtCheck = validateVirusTotalUrl(r.vtInput.value);
    if (!vtCheck.ok) {
        markInvalidField(r.vtInput);
        renderSubmitStatus('error', { i18nKey: 'err_vt_url' });
        return;
    }
    const virusTotalUrl = vtCheck.url;

    const cover = r.coverInput.value.trim();
    if (!isValidSubmitHttpsUrl(cover, 500)) {
        markInvalidField(r.coverInput);
        renderSubmitStatus('error', { i18nKey: 'err_cover' });
        return;
    }

    const rawShotLines = r.shotsInput.value
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

    if (rawShotLines.length > 6) {
        markInvalidField(r.shotsInput);
        renderSubmitStatus('error', { i18nKey: 'err_screenshots_count' });
        return;
    }

    const screenshots = [];
    for (let i = 0; i < rawShotLines.length; i += 1) {
        if (!isValidSubmitHttpsUrl(rawShotLines[i], 500)) {
            markInvalidField(r.shotsInput);
            renderSubmitStatus('error', { i18nKey: 'err_screenshot_url', vars: { n: i + 1 } });
            return;
        }
        screenshots.push(rawShotLines[i]);
    }

    const listenUrl = r.listenInput.value.trim();
    if (listenUrl && !isValidSubmitHttpsUrl(listenUrl, 500)) {
        markInvalidField(r.listenInput);
        renderSubmitStatus('error', { i18nKey: 'err_listen_url' });
        return;
    }

    const shortEn = cleanSubmitText(r.shortEn.value, 160);
    if (shortEn.length < 10 || shortEn.length > 160) {
        markInvalidField(r.shortEn);
        renderSubmitStatus('error', { i18nKey: 'err_short_en' });
        return;
    }

    const fullEn = cleanSubmitText(r.fullEn.value, 1500);
    if (fullEn.length < 20 || fullEn.length > 1500) {
        markInvalidField(r.fullEn);
        renderSubmitStatus('error', { i18nKey: 'err_full_en' });
        return;
    }

    const shortRu = cleanSubmitText(r.shortRu.value, 160);
    const fullRu = cleanSubmitText(r.fullRu.value, 1500);
    const shortEs = cleanSubmitText(r.shortEs.value, 160);
    const fullEs = cleanSubmitText(r.fullEs.value, 1500);

    if (r.shortRu.value.trim().length > 160) {
        r.i18nDetails.open = true;
        markInvalidField(r.shortRu);
        renderSubmitStatus('error', { i18nKey: 'err_short_ru' });
        return;
    }
    if (r.fullRu.value.trim().length > 1500) {
        r.i18nDetails.open = true;
        markInvalidField(r.fullRu);
        renderSubmitStatus('error', { i18nKey: 'err_full_ru' });
        return;
    }
    if (r.shortEs.value.trim().length > 160) {
        r.i18nDetails.open = true;
        markInvalidField(r.shortEs);
        renderSubmitStatus('error', { i18nKey: 'err_short_es' });
        return;
    }
    if (r.fullEs.value.trim().length > 1500) {
        r.i18nDetails.open = true;
        markInvalidField(r.fullEs);
        renderSubmitStatus('error', { i18nKey: 'err_full_es' });
        return;
    }

    if (!r.confirmCheck.checked) {
        markInvalidField(r.confirmCheck);
        r.confirmLabel.classList.add('is-invalid');
        renderSubmitStatus('error', { i18nKey: 'err_confirm' });
        return;
    }

    const turnstileToken = String(_cpSubmitState.turnstileToken || '').trim();
    if (!turnstileToken || turnstileToken.length > 2048) {
        renderSubmitStatus('error', { i18nKey: 'turnstile_required' });
        ensureTurnstileRendered();
        return;
    }

    const payload = {
        website,
        turnstileToken,
        title,
        author,
        platforms,
        tags,
        downloads,
        virusTotalUrl,
        cover,
        screenshots,
        listenUrl,
        shortEn,
        fullEn,
        shortRu,
        fullRu,
        shortEs,
        fullEs,
        confirmUpdatable: true
    };

    setFormSubmitting(true);
    renderSubmitStatus('loading');

    try {
        const res = await fetch(EVO_SUBMIT_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        let data = null;
        try {
            data = await res.json();
        } catch (_) {
            data = null;
        }

        if (!res.ok || !data || data.ok !== true) {
            const workerErr = (data && typeof data.error === 'string' && data.error.trim())
                ? data.error.trim()
                : '';
            if (workerErr) {
                renderSubmitStatus('error', { rawMessage: workerErr });
            } else {
                renderSubmitStatus('error', { i18nKey: 'err_server', vars: { status: res.status } });
            }
            return;
        }

        const prUrl = (typeof data.prUrl === 'string' && data.prUrl.trim())
            ? data.prUrl.trim()
            : ((typeof data.url === 'string' && data.url.trim()) ? data.url.trim() : '');
        const subId = (typeof data.id === 'string' && data.id.trim()) ? data.id.trim() : '';

        resetSubmitFormFields();
        renderSubmitStatus('success', { id: subId, prUrl });
    } catch (_) {
        renderSubmitStatus('error', { i18nKey: 'err_network' });
    } finally {
        setFormSubmitting(false);
        resetTurnstileWidget();
    }
}

function initCommunitySubmitForm() {
    bindSubmitTabs();
    buildCommunitySubmitForm();
}

function onCommunitySubmitModalOpen() {
    initCommunitySubmitForm();
    updateCommunitySubmitFormLanguage();
    setCommunitySubmitTab(_cpSubmitState.activeTab || 'form');
    const modal = document.getElementById('community-submit-modal');
    if (modal && typeof refreshSpotlightHosts === 'function') {
        refreshSpotlightHosts(modal);
    }
}

function onCommunitySubmitModalClose() {
    stopTurnstilePoll();
}
