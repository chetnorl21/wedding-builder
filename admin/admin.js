let currentData = {};
let templatesList = [];
let uploadedHeaderFile = null;
let uploadedHeaderObjectUrl = null;
let uploadedOgFile = null;
let uploadedOgObjectUrl = null;
let uploadedMusicFile = null;
let uploadedMusicObjectUrl = null;
let uploadedIllustrationFiles = [null, null, null];
let illustrationUrls = ['', '', ''];
let galleryItems = [];
let qrItems = [];

const DEFAULT_HEADER_PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750" viewBox="0 0 600 750">
    <rect width="600" height="750" fill="#fef3c7"/>
    <rect x="24" y="24" width="552" height="702" rx="18" fill="none" stroke="#d97706" stroke-width="4" stroke-dasharray="10 8"/>
    <circle cx="300" cy="310" r="95" fill="#fffbeb" stroke="#d97706" stroke-width="4"/>
    <text x="300" y="322" font-family="sans-serif" font-size="48" text-anchor="middle">💑</text>
    <text x="300" y="455" font-family="sans-serif" font-size="24" font-weight="bold" fill="#92400e" text-anchor="middle">HEADER PHOTO</text>
    <text x="300" y="490" font-family="sans-serif" font-size="16" fill="#b45309" text-anchor="middle">Admin Panel မှ စုံတွဲပုံ ရွေးထည့်ပါ</text>
</svg>
`.trim());

const DEFAULT_GIFT_TOP_TEXT = 'Mobile Pay များဖြင့် လက်ဖွဲ့လိုပါက အောက်ပါ QR များကို စကန်ဖတ်၍ လက်ဖွဲ့နိုင်ပါသည်။';

const DEFAULT_ENV_TEXTS = {
    subLabel: 'မင်္ဂလာဧည့်ခံပွဲဖိတ်ကြားလွှာ',
    inviteNote: 'ခင်မင်ရင်းနှီးစွာဖြင့် ဖိတ်ကြားအပ်ပါသည်',
    tapHint: '✉️ စာအိတ်လေးကို ထိ၍ ဖိတ်စာဖွင့်ပါ'
};

const FALLBACK_COLORS = {
    envBody: '#e2cba0', envCard: '#fffdf8', envSeal: '#d97706',
    envTitleColor: '#8c6218', envNameColor: '#b47b16', envNoteColor: '#4b5563', envHintColor: '#fef08a',
    bg1: '#f5e6c8', bg2: '#b7d7c2', bg3: '#f4c6ce',
    card1: '#fffaee', card2: '#e2f2e7', card3: '#fce8ec',
    banner1: '#fae8c8', banner2: '#bfe0ca',
    introBox: '#ffffff', infoBox: '#ffffff', cdBox: '#ffffff',
    border: '#c99a3e', text: '#1f3024', name: '#d48817',
    cdBg: '#3d6349', cdText: '#fdf8ee', btnBg: '#3d6349', btnText: '#fdf8ee'
};

const themeSelect = document.getElementById('f_theme');
const previewFrame = document.getElementById('previewFrame');
const galleryPreviewGrid = document.getElementById('galleryPreviewGrid');
const galleryCount = document.getElementById('galleryCount');
const btnClearGallery = document.getElementById('btnClearGallery');

const qrPreviewGrid = document.getElementById('qrPreviewGrid');
const qrCount = document.getElementById('qrCount');
const btnClearQr = document.getElementById('btnClearQr');

const musicDropZone = document.getElementById('musicDropZone');
const musicFileInput = document.getElementById('f_musicFile');
const musicPreviewBox = document.getElementById('musicPreviewBox');
const musicFileName = document.getElementById('musicFileName');
const adminAudioPreview = document.getElementById('adminAudioPreview');
const btnRemoveMusic = document.getElementById('btnRemoveMusic');

const useEnvCustomColorsCheckbox = document.getElementById('f_useEnvCustomColors');
const useCustomColorsCheckbox = document.getElementById('f_useCustomColors');

function getTemplateConfig(themeId) {
    return templatesList.find(t => t.id === themeId) || templatesList[0] || {
        id: themeId || 'classic',
        name: themeId || 'Classic',
        folder: 'classic',
        defaultColors: FALLBACK_COLORS
    };
}

function getTemplateDefaultColors(themeId) {
    const tpl = getTemplateConfig(themeId);
    return { ...FALLBACK_COLORS, ...(tpl.defaultColors || {}) };
}

function switchPreviewTemplate(themeId) {
    const tpl = getTemplateConfig(themeId);
    const targetSrc = `../templates/${tpl.folder}/index.html`;
    if (previewFrame.getAttribute('src') !== targetSrc) {
        previewFrame.setAttribute('src', targetSrc);
    } else {
        sendToPreview();
    }
}

async function loadTemplatesManifest() {
    try {
        const res = await fetch('../templates/manifest.json?t=' + Date.now());
        if (res.ok) {
            templatesList = await res.json();
        }
    } catch (e) {
        console.warn('manifest.json ဖတ်မရပါ၊ default classic ကို သုံးပါမည်', e);
    }

    if (!Array.isArray(templatesList) || templatesList.length === 0) {
        templatesList = [
            { id: 'classic', name: '1. Classic Garden (စိမ်းနု & ရွှေအို)', folder: 'classic', defaultColors: FALLBACK_COLORS }
        ];
    }

    themeSelect.innerHTML = templatesList.map(tpl =>
        `<option value="${tpl.id}">${tpl.name}</option>`
    ).join('');
}

function getFileExtension(file, fallback = 'jpg') {
    if (!file) return fallback;
    if (file.name && file.name.includes('.')) {
        const ext = file.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '');
        if (ext) return ext === 'jpeg' ? 'jpg' : ext;
    }
    if (file.type && file.type.startsWith('image/')) {
        const mimeExt = file.type.split('/')[1].toLowerCase().replace(/[^a-z0-9]/g, '');
        if (mimeExt) return mimeExt === 'jpeg' ? 'jpg' : mimeExt;
    }
    return fallback;
}

function htmlToReadableLines(raw) {
    if (!raw) return '';
    if (!/<[a-z][\s\S]*>/i.test(raw)) return raw;
    const temp = document.createElement('div');
    temp.innerHTML = raw;
    const blocks = temp.querySelectorAll('p, div');
    if (blocks.length > 0) {
        return Array.from(blocks).map(el => {
            const txt = el.textContent.trim();
            if (!txt) return '';
            if (el.classList.contains('win-name')) return '@' + txt;
            return txt;
        }).filter(Boolean).join('\n');
    }
    return temp.textContent.trim();
}

function setEnvelopeColorInputs(colors) {
    const c = { ...FALLBACK_COLORS, ...(colors || {}) };
    document.getElementById('c_envBody').value = c.envBody;
    document.getElementById('c_envCard').value = c.envCard;
    document.getElementById('c_envSeal').value = c.envSeal;
    document.getElementById('c_envTitleColor').value = c.envTitleColor || c.envText;
    document.getElementById('c_envNameColor').value = c.envNameColor || c.envText;
    document.getElementById('c_envNoteColor').value = c.envNoteColor || c.envText;
    document.getElementById('c_envHintColor').value = c.envHintColor;
}

function setPageColorInputs(colors) {
    const c = { ...FALLBACK_COLORS, ...(colors || {}) };
    document.getElementById('c_bg1').value = c.bg1;
    document.getElementById('c_bg2').value = c.bg2;
    document.getElementById('c_bg3').value = c.bg3;
    document.getElementById('c_card1').value = c.card1;
    document.getElementById('c_card2').value = c.card2;
    document.getElementById('c_card3').value = c.card3;
    document.getElementById('c_banner1').value = c.banner1;
    document.getElementById('c_banner2').value = c.banner2;
    document.getElementById('c_introBox').value = c.introBox;
    document.getElementById('c_infoBox').value = c.infoBox;
    document.getElementById('c_cdBox').value = c.cdBox;
    document.getElementById('c_border').value = c.border;
    document.getElementById('c_text').value = c.text;
    document.getElementById('c_name').value = c.name;
    document.getElementById('c_cdBg').value = c.cdBg;
    document.getElementById('c_cdText').value = c.cdText;
    document.getElementById('c_btnBg').value = c.btnBg;
    document.getElementById('c_btnText').value = c.btnText;
}

async function initApp() {
    await loadTemplatesManifest();
    try {
        const res = await fetch('../data/weddings/phyo-may.json');
        if (res.ok) {
            currentData = await res.json();
            fillForm(currentData);
        } else {
            currentData.headerImage = DEFAULT_HEADER_PLACEHOLDER;
            switchPreviewTemplate(themeSelect.value);
        }
    } catch (e) {
        console.error('JSON ဖတ်မရပါ (VS Code Live Server နဲ့ ဖွင့်ပါ)', e);
        currentData.headerImage = DEFAULT_HEADER_PLACEHOLDER;
        switchPreviewTemplate(themeSelect.value);
    }
}

function fillForm(data) {
    const validTheme = templatesList.some(t => t.id === data.theme)
        ? data.theme
        : (templatesList[0] ? templatesList[0].id : 'classic');

    const themeDefaults = getTemplateDefaultColors(validTheme);

    document.getElementById('f_id').value = data.id || 'wedding-client';
    document.getElementById('f_siteUrl').value = data.siteUrl || '';
    themeSelect.value = validTheme;
    document.getElementById('f_cornerStyle').value = data.cornerStyle || 'classic-scroll';
    document.getElementById('f_cornerColor').value = data.cornerColor || 'auto';
    document.getElementById('f_pageTitle').value = data.pageTitle || '';

    document.getElementById('f_groomFancyName').value = data.groomFancyName || '';
    document.getElementById('f_brideFancyName').value = data.brideFancyName || '';

    const envData = data.envelope || {};
    document.getElementById('f_envSubLabel').value = envData.subLabel !== undefined ? envData.subLabel : DEFAULT_ENV_TEXTS.subLabel;
    document.getElementById('f_envGroomName').value = envData.groomName !== undefined ? envData.groomName : (data.groomFancyName || '');
    document.getElementById('f_envBrideName').value = envData.brideName !== undefined ? envData.brideName : (data.brideFancyName || '');
    document.getElementById('f_envInviteNote').value = envData.inviteNote !== undefined ? envData.inviteNote : DEFAULT_ENV_TEXTS.inviteNote;
    document.getElementById('f_envTapHint').value = envData.tapHint !== undefined ? envData.tapHint : DEFAULT_ENV_TEXTS.tapHint;

    document.getElementById('f_hostIntroHTML').value = htmlToReadableLines(data.hostIntroHTML || '');
    document.getElementById('f_wishes1').value = data.wishes1 || '';
    document.getElementById('f_wishes2').value = data.wishes2 || '';
    document.getElementById('f_inviteHighlight').value = data.inviteHighlight || '';

    if (data.customColors && data.customColors.envEnabled) {
        useEnvCustomColorsCheckbox.checked = true;
        setEnvelopeColorInputs(data.customColors);
    } else {
        useEnvCustomColorsCheckbox.checked = false;
        setEnvelopeColorInputs(themeDefaults);
    }

    if (data.customColors && data.customColors.enabled) {
        useCustomColorsCheckbox.checked = true;
        setPageColorInputs(data.customColors);
    } else {
        useCustomColorsCheckbox.checked = false;
        setPageColorInputs(themeDefaults);
    }

    if (data.event) {
        document.getElementById('f_targetDate').value = data.event.targetDate || '2027-01-01T07:00';
        document.getElementById('f_date').value = data.event.date || '';
        document.getElementById('f_time').value = data.event.time || '';
        document.getElementById('f_venue').value = data.event.venue || '';
        document.getElementById('f_mapEmbedUrl').value = data.event.mapEmbedUrl || '';
        document.getElementById('f_mapDirectLink').value = data.event.mapDirectLink || '';
    }

    if (data.gift) {
        document.getElementById('f_giftTopText').value = data.gift.topText !== undefined ? data.gift.topText : DEFAULT_GIFT_TOP_TEXT;
        document.getElementById('f_giftBottomText').value = data.gift.bottomText || '';
        qrItems = (data.gift.qrImages || []).map(src => ({ src, file: null, origPath: src }));
    } else {
        document.getElementById('f_giftTopText').value = DEFAULT_GIFT_TOP_TEXT;
        document.getElementById('f_giftBottomText').value = '';
        qrItems = [];
    }
    renderQrThumbnails();

    // Header Image Reset & Preview
    if (uploadedHeaderObjectUrl) {
        URL.revokeObjectURL(uploadedHeaderObjectUrl);
        uploadedHeaderObjectUrl = null;
    }
    uploadedHeaderFile = null;
    const headerPreviewBox = document.getElementById('headerPreviewBox');
    const headerThumbImg = document.getElementById('headerThumbImg');
    if (headerPreviewBox && headerThumbImg) {
        if (data.headerImage && !data.headerImage.startsWith('data:image/svg')) {
            headerThumbImg.src = data.headerImage;
            headerPreviewBox.hidden = false;
        } else {
            headerThumbImg.src = '';
            headerPreviewBox.hidden = true;
            currentData.headerImage = DEFAULT_HEADER_PLACEHOLDER;
        }
    }

    // Viber OG Image Reset
    if (uploadedOgObjectUrl) {
        URL.revokeObjectURL(uploadedOgObjectUrl);
        uploadedOgObjectUrl = null;
    }
    uploadedOgFile = null;
    const ogPreviewBox = document.getElementById('ogPreviewBox');
    if (ogPreviewBox) {
        ogPreviewBox.hidden = true;
        document.getElementById('ogThumbImg').src = '';
    }

    if (uploadedMusicObjectUrl) {
        URL.revokeObjectURL(uploadedMusicObjectUrl);
        uploadedMusicObjectUrl = null;
    }
    uploadedMusicFile = null;
    if (musicPreviewBox) {
        musicPreviewBox.hidden = true;
        adminAudioPreview.src = '';
    }

    uploadedIllustrationFiles = [null, null, null];
    const savedIlls = Array.isArray(data.illustrations)
        ? data.illustrations
        : [data.illustrationImage || '', '', ''];
    illustrationUrls = [savedIlls[0] || '', savedIlls[1] || '', savedIlls[2] || ''];

    [0, 1, 2].forEach(idx => {
        const box = document.getElementById(`illPreviewBox${idx + 1}`);
        const img = document.getElementById(`illThumbImg${idx + 1}`);
        if (illustrationUrls[idx]) {
            img.src = illustrationUrls[idx];
            box.hidden = false;
        } else {
            img.src = '';
            box.hidden = true;
        }
    });

    galleryItems = (data.photos || []).map(src => ({
        src: src,
        file: null,
        origPath: src
    }));
    renderGalleryThumbnails();
    switchPreviewTemplate(validTheme);
}

function renderGalleryThumbnails() {
    galleryCount.textContent = `ဓာတ်ပုံ ${galleryItems.length} ပုံ`;
    btnClearGallery.hidden = galleryItems.length === 0;

    galleryPreviewGrid.innerHTML = galleryItems.map((item, index) => `
        <div class="thumb-card">
            <img src="${item.src}" alt="Photo ${index + 1}">
            <span class="thumb-num">${index + 1}</span>
            <button type="button" class="thumb-remove" data-index="${index}" title="ဤပုံကို ဖျက်မည်">❌</button>
        </div>
    `).join('');
}

function renderQrThumbnails() {
    qrCount.textContent = `QR ပုံ ${qrItems.length} ပုံ`;
    btnClearQr.hidden = qrItems.length === 0;

    qrPreviewGrid.innerHTML = qrItems.map((item, index) => `
        <div class="thumb-card">
            <img src="${item.src}" alt="QR ${index + 1}" style="object-fit:contain; padding:4px;">
            <span class="thumb-num">QR ${index + 1}</span>
            <button type="button" class="thumb-remove" data-index="${index}" title="ဤ QR ကို ဖျက်မည်">❌</button>
        </div>
    `).join('');
}

function collectFormData() {
    currentData.id = document.getElementById('f_id').value.trim() || 'wedding';
    currentData.siteUrl = document.getElementById('f_siteUrl').value.trim();
    currentData.theme = themeSelect.value || 'classic';
    currentData.cornerStyle = document.getElementById('f_cornerStyle').value || 'classic-scroll';
    currentData.cornerColor = document.getElementById('f_cornerColor').value || 'auto';
    currentData.pageTitle = document.getElementById('f_pageTitle').value;

    if (!currentData.headerImage) {
        currentData.headerImage = DEFAULT_HEADER_PLACEHOLDER;
    }

    currentData.groomFancyName = document.getElementById('f_groomFancyName').value;
    currentData.brideFancyName = document.getElementById('f_brideFancyName').value;

    currentData.envelope = {
        subLabel: document.getElementById('f_envSubLabel').value,
        groomName: document.getElementById('f_envGroomName').value,
        brideName: document.getElementById('f_envBrideName').value,
        inviteNote: document.getElementById('f_envInviteNote').value,
        tapHint: document.getElementById('f_envTapHint').value
    };

    currentData.hostIntroHTML = document.getElementById('f_hostIntroHTML').value;
    currentData.wishes1 = document.getElementById('f_wishes1').value;
    currentData.wishes2 = document.getElementById('f_wishes2').value;
    currentData.inviteHighlight = document.getElementById('f_inviteHighlight').value;

    currentData.customColors = {
        envEnabled: useEnvCustomColorsCheckbox.checked,
        envBody: document.getElementById('c_envBody').value,
        envCard: document.getElementById('c_envCard').value,
        envSeal: document.getElementById('c_envSeal').value,
        envTitleColor: document.getElementById('c_envTitleColor').value,
        envNameColor: document.getElementById('c_envNameColor').value,
        envNoteColor: document.getElementById('c_envNoteColor').value,
        envHintColor: document.getElementById('c_envHintColor').value,
        enabled: useCustomColorsCheckbox.checked,
        bg1: document.getElementById('c_bg1').value,
        bg2: document.getElementById('c_bg2').value,
        bg3: document.getElementById('c_bg3').value,
        card1: document.getElementById('c_card1').value,
        card2: document.getElementById('c_card2').value,
        card3: document.getElementById('c_card3').value,
        banner1: document.getElementById('c_banner1').value,
        banner2: document.getElementById('c_banner2').value,
        introBox: document.getElementById('c_introBox').value,
        infoBox: document.getElementById('c_infoBox').value,
        cdBox: document.getElementById('c_cdBox').value,
        border: document.getElementById('c_border').value,
        text: document.getElementById('c_text').value,
        name: document.getElementById('c_name').value,
        cdBg: document.getElementById('c_cdBg').value,
        cdText: document.getElementById('c_cdText').value,
        btnBg: document.getElementById('c_btnBg').value,
        btnText: document.getElementById('c_btnText').value
    };

    currentData.event = {
        targetDate: document.getElementById('f_targetDate').value,
        date: document.getElementById('f_date').value,
        time: document.getElementById('f_time').value,
        venue: document.getElementById('f_venue').value,
        mapEmbedUrl: document.getElementById('f_mapEmbedUrl').value,
        mapDirectLink: document.getElementById('f_mapDirectLink').value
    };

    currentData.gift = {
        topText: document.getElementById('f_giftTopText').value,
        qrImages: qrItems.map(item => item.src),
        bottomText: document.getElementById('f_giftBottomText').value
    };

    currentData.illustrations = [...illustrationUrls];
    currentData.illustrationImage = illustrationUrls[0] || '';
    currentData.photos = galleryItems.map(item => item.src);
    return currentData;
}

function sendToPreview() {
    if (previewFrame.contentWindow) {
        previewFrame.contentWindow.postMessage({
            type: 'UPDATE_PREVIEW',
            payload: collectFormData()
        }, '*');
    }
}

document.getElementById('btnReplayEnvelope').addEventListener('click', () => {
    sendToPreview();
    if (previewFrame.contentWindow) {
        previewFrame.contentWindow.postMessage({ type: 'RESET_ENVELOPE' }, '*');
    }
});

themeSelect.addEventListener('change', (e) => {
    const newTheme = e.target.value;
    const defaults = getTemplateDefaultColors(newTheme);
    useCustomColorsCheckbox.checked = false;
    setPageColorInputs(defaults);
    if (!useEnvCustomColorsCheckbox.checked) {
        setEnvelopeColorInputs(defaults);
    }
    switchPreviewTemplate(newTheme);
});

document.querySelectorAll('.env-color-picker').forEach(picker => {
    picker.addEventListener('input', () => {
        useEnvCustomColorsCheckbox.checked = true;
        sendToPreview();
    });
});

document.getElementById('btnResetEnvColors').addEventListener('click', () => {
    const theme = themeSelect.value || 'classic';
    useEnvCustomColorsCheckbox.checked = false;
    setEnvelopeColorInputs(getTemplateDefaultColors(theme));
    sendToPreview();
});

document.querySelectorAll('.color-picker').forEach(picker => {
    picker.addEventListener('input', () => {
        useCustomColorsCheckbox.checked = true;
        sendToPreview();
    });
});

document.getElementById('btnResetColors').addEventListener('click', () => {
    const theme = themeSelect.value || 'classic';
    useCustomColorsCheckbox.checked = false;
    setPageColorInputs(getTemplateDefaultColors(theme));
    sendToPreview();
});

const weddingForm = document.getElementById('weddingForm');
weddingForm.addEventListener('input', (e) => {
    if (e.target && (e.target.type === 'file' || e.target.id === 'f_theme' || e.target.id === 'mapSearchInput')) return;
    sendToPreview();
});
weddingForm.addEventListener('change', (e) => {
    if (e.target && (e.target.type === 'file' || e.target.id === 'f_theme' || e.target.id === 'mapSearchInput')) return;
    sendToPreview();
});
previewFrame.addEventListener('load', sendToPreview);

// =========================================================
// UNIVERSAL DRAG & DROP HELPER
// =========================================================
function setupUniversalDropZone(zoneId, inputId, onFilesSelected) {
    const zone = document.getElementById(zoneId);
    const input = document.getElementById(inputId);
    if (!zone || !input) return;

    zone.addEventListener('click', (e) => {
        if (e.target !== input) input.click();
    });

    zone.addEventListener('dragover', (e) => {
        e.preventDefault();
        zone.classList.add('drag-over');
    });

    zone.addEventListener('dragleave', () => {
        zone.classList.remove('drag-over');
    });

    zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.classList.remove('drag-over');
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            onFilesSelected(e.dataTransfer.files);
        }
    });

    input.addEventListener('change', (e) => {
        if (e.target.files && e.target.files.length > 0) {
            onFilesSelected(e.target.files);
            e.target.value = '';
        }
    });
}

// 1. Header Image (Browse & Drag/Drop)
function applyHeaderFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    if (uploadedHeaderObjectUrl) URL.revokeObjectURL(uploadedHeaderObjectUrl);
    uploadedHeaderFile = file;
    uploadedHeaderObjectUrl = URL.createObjectURL(file);
    currentData.headerImage = uploadedHeaderObjectUrl;

    document.getElementById('headerThumbImg').src = uploadedHeaderObjectUrl;
    document.getElementById('headerPreviewBox').hidden = false;
    sendToPreview();
}
setupUniversalDropZone('headerDropZone', 'f_headerImageFile', (files) => applyHeaderFile(files[0]));

const btnRemoveHeader = document.getElementById('btnRemoveHeader');
if (btnRemoveHeader) {
    btnRemoveHeader.addEventListener('click', () => {
        if (uploadedHeaderObjectUrl) {
            URL.revokeObjectURL(uploadedHeaderObjectUrl);
            uploadedHeaderObjectUrl = null;
        }
        uploadedHeaderFile = null;
        document.getElementById('f_headerImageFile').value = '';
        currentData.headerImage = DEFAULT_HEADER_PLACEHOLDER;
        document.getElementById('headerThumbImg').src = '';
        document.getElementById('headerPreviewBox').hidden = true;
        sendToPreview();
    });
}

// 2. Viber / OG Link Preview Image (Browse & Drag/Drop)
function applyOgFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    if (uploadedOgObjectUrl) URL.revokeObjectURL(uploadedOgObjectUrl);
    uploadedOgFile = file;
    uploadedOgObjectUrl = URL.createObjectURL(file);
    document.getElementById('ogThumbImg').src = uploadedOgObjectUrl;
    document.getElementById('ogPreviewBox').hidden = false;
}
setupUniversalDropZone('ogDropZone', 'f_ogImageFile', (files) => applyOgFile(files[0]));

document.getElementById('btnRemoveOg').addEventListener('click', () => {
    if (uploadedOgObjectUrl) URL.revokeObjectURL(uploadedOgObjectUrl);
    uploadedOgFile = null;
    uploadedOgObjectUrl = null;
    document.getElementById('f_ogImageFile').value = '';
    document.getElementById('ogThumbImg').src = '';
    document.getElementById('ogPreviewBox').hidden = true;
});

// 3. Music Upload & Drag/Drop
function handleMusicFile(file) {
    if (!file || !file.type.startsWith('audio/')) {
        alert('ကျေးဇူးပြု၍ သီချင်းဖိုင် (MP3, M4A, WAV) ကိုသာ ရွေးချယ်ပါ။');
        return;
    }
    if (uploadedMusicObjectUrl) URL.revokeObjectURL(uploadedMusicObjectUrl);
    uploadedMusicFile = file;
    uploadedMusicObjectUrl = URL.createObjectURL(file);
    currentData.music = uploadedMusicObjectUrl;

    musicFileName.textContent = `🎵 ${file.name}`;
    adminAudioPreview.src = uploadedMusicObjectUrl;
    musicPreviewBox.hidden = false;
    sendToPreview();
}
setupUniversalDropZone('musicDropZone', 'f_musicFile', (files) => handleMusicFile(files[0]));

btnRemoveMusic.addEventListener('click', () => {
    if (uploadedMusicObjectUrl) {
        URL.revokeObjectURL(uploadedMusicObjectUrl);
        uploadedMusicObjectUrl = null;
    }
    uploadedMusicFile = null;
    currentData.music = '../../assets/music/bgm.mp3';
    adminAudioPreview.pause();
    adminAudioPreview.src = '';
    musicPreviewBox.hidden = true;
    sendToPreview();
});

// 4. Cartoon Illustrations (3 Slots)
function handleIllustrationSlot(slotIndex, file) {
    if (!file || !file.type.startsWith('image/')) return;
    if (uploadedIllustrationFiles[slotIndex] && illustrationUrls[slotIndex]) {
        URL.revokeObjectURL(illustrationUrls[slotIndex]);
    }
    uploadedIllustrationFiles[slotIndex] = file;
    const objectUrl = URL.createObjectURL(file);
    illustrationUrls[slotIndex] = objectUrl;

    document.getElementById(`illThumbImg${slotIndex + 1}`).src = objectUrl;
    document.getElementById(`illPreviewBox${slotIndex + 1}`).hidden = false;
    sendToPreview();
}

[0, 1, 2].forEach(slotIndex => {
    const num = slotIndex + 1;
    setupUniversalDropZone(`illDropZone${num}`, `f_illustrationFile${num}`, (files) => {
        handleIllustrationSlot(slotIndex, files[0]);
    });

    document.getElementById(`btnRemoveIll${num}`).addEventListener('click', () => {
        if (uploadedIllustrationFiles[slotIndex] && illustrationUrls[slotIndex]) {
            URL.revokeObjectURL(illustrationUrls[slotIndex]);
        }
        uploadedIllustrationFiles[slotIndex] = null;
        illustrationUrls[slotIndex] = '';
        document.getElementById(`illThumbImg${num}`).src = '';
        document.getElementById(`illPreviewBox${num}`).hidden = true;
        sendToPreview();
    });
});

// 5. Gallery Photos (Browse & Drag/Drop)
setupUniversalDropZone('galleryDropZone', 'f_galleryFiles', (files) => {
    Array.from(files).forEach(file => {
        if (file.type.startsWith('image/')) {
            galleryItems.push({
                src: URL.createObjectURL(file),
                file: file,
                origPath: null
            });
        }
    });
    renderGalleryThumbnails();
    sendToPreview();
});

galleryPreviewGrid.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('.thumb-remove');
    if (!removeBtn) return;

    const index = Number(removeBtn.dataset.index);
    const removed = galleryItems[index];
    if (removed && removed.file) URL.revokeObjectURL(removed.src);

    galleryItems.splice(index, 1);
    renderGalleryThumbnails();
    sendToPreview();
});

btnClearGallery.addEventListener('click', () => {
    galleryItems.forEach(item => { if (item.file) URL.revokeObjectURL(item.src); });
    galleryItems = [];
    renderGalleryThumbnails();
    sendToPreview();
});

// 6. QR Photos (Browse & Drag/Drop)
setupUniversalDropZone('qrDropZone', 'f_qrFiles', (files) => {
    Array.from(files).forEach(file => {
        if (file.type.startsWith('image/')) {
            qrItems.push({
                src: URL.createObjectURL(file),
                file: file,
                origPath: null
            });
        }
    });
    renderQrThumbnails();
    sendToPreview();
});

qrPreviewGrid.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('.thumb-remove');
    if (!removeBtn) return;

    const index = Number(removeBtn.dataset.index);
    const removed = qrItems[index];
    if (removed && removed.file) URL.revokeObjectURL(removed.src);

    qrItems.splice(index, 1);
    renderQrThumbnails();
    sendToPreview();
});

btnClearQr.addEventListener('click', () => {
    qrItems.forEach(item => { if (item.file) URL.revokeObjectURL(item.src); });
    qrItems = [];
    renderQrThumbnails();
    sendToPreview();
});

// View Switcher
document.getElementById('btnMobileView').addEventListener('click', (e) => {
    previewFrame.className = 'mobile-view';
    e.target.classList.add('active');
    document.getElementById('btnDesktopView').classList.remove('active');
});
document.getElementById('btnDesktopView').addEventListener('click', (e) => {
    previewFrame.className = 'desktop-view';
    e.target.classList.add('active');
    document.getElementById('btnMobileView').classList.remove('active');
});

// Save & Load JSON
document.getElementById('btnSaveJson').addEventListener('click', () => {
    const data = collectFormData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${data.id}.json`;
    a.click();
});

document.getElementById('inputLoadJson').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
        currentData = JSON.parse(ev.target.result);
        fillForm(currentData);
    };
    reader.readAsText(file);
});

// Export Zip
document.getElementById('btnExportZip').addEventListener('click', async () => {
    const btn = document.getElementById('btnExportZip');
    btn.textContent = '⏳ ထုတ်နေပါသည်...';
    btn.disabled = true;

    try {
        const zip = new JSZip();
        const data = JSON.parse(JSON.stringify(collectFormData()));
        const tpl = getTemplateConfig(data.theme);

        let html = await (await fetch(`../templates/${tpl.folder}/index.html`)).text();
        let css = await (await fetch(`../templates/${tpl.folder}/style.css`)).text();
        const scriptJs = await (await fetch('../shared/script.js')).text();
        const loaderJs = await (await fetch('../shared/data-loader.js')).text();

        html = html
            .replace(/<title>[\s\S]*?<\/title>/i, `<title>${data.pageTitle}</title>`)
            .replace(/content="မင်္ဂလာဧည့်ခံပွဲ ဖိတ်ကြားလွှာ"/g, `content="${data.pageTitle}"`)
            .replace(/data-theme="[^"]*"/i, `data-theme="${data.theme || 'classic'}"`)
            .replace(/\.\.\/\.\.\/assets\/music\/bgm\.mp3/g, 'bgm.mp3')
            .replace('<!-- Export_Data_Placeholder -->', '<script src="data.js"></script>')
            .replace(/\.\.\/\.\.\/shared\/script\.js/g, 'script.js')
            .replace(/\.\.\/\.\.\/shared\/data-loader\.js/g, 'data-loader.js');

        css = css.replace(/\.\.\/\.\.\/assets\//g, 'assets/');

        zip.file('style.css', css);
        zip.file('script.js', scriptJs);
        zip.file('data-loader.js', loaderJs);

        const addAsset = async (url, zipPath) => {
            try {
                const res = await fetch(url);
                if (res.ok) zip.file(zipPath, await res.blob());
            } catch (e) {}
        };
        await addAsset('../assets/fonts/Win.TTF', 'assets/fonts/Win.TTF');
        await addAsset('../assets/icons/heart_icon.png', 'assets/icons/heart_icon.png');
        await addAsset('../assets/icons/birds_blur.png', 'assets/icons/birds_blur.png');

        if (uploadedMusicFile) {
            zip.file('bgm.mp3', uploadedMusicFile);
        } else {
            await addAsset('../assets/music/bgm.mp3', 'bgm.mp3');
        }

        if (uploadedHeaderFile) {
            const headerExt = getFileExtension(uploadedHeaderFile, 'jpg');
            const headerZipPath = `image/header.${headerExt}`;
            zip.file(headerZipPath, uploadedHeaderFile);
            data.headerImage = headerZipPath;
        } else if (data.headerImage && data.headerImage.startsWith('../../')) {
            const origExt = getFileExtension({ name: data.headerImage.split('?')[0] }, 'jpg');
            const headerZipPath = `image/header.${origExt}`;
            await addAsset(data.headerImage.replace('../../', '../'), headerZipPath);
            data.headerImage = headerZipPath;
        }

        // =========================================================
        // Viber / Messenger Link Preview (og:title, og:image, og:url)
        // =========================================================
        let ogZipPath = (data.headerImage && !data.headerImage.startsWith('data:'))
            ? data.headerImage
            : 'image/header.jpg';

        if (uploadedOgFile) {
            const ogExt = getFileExtension(uploadedOgFile, 'jpg');
            ogZipPath = `image/og_preview.${ogExt}`;
            zip.file(ogZipPath, uploadedOgFile);
        }

        // Admin Panel မှ ဖြည့်ထားသော GitHub Pages URL (သို့မဟုတ်) Default Base URL ယူခြင်း
        const rawSiteUrl = (document.getElementById('f_siteUrl')?.value || '').trim();
        const fallbackBase = `https://chetnorl21.github.io/${data.id}/`;
        const cleanBaseUrl = rawSiteUrl ? rawSiteUrl.replace(/\/+$/, '') + '/' : fallbackBase;

        // Viber တွင် ပုံတကယ်ပေါ်စေမည့် Full URL (ဥပမာ - https://chetnorl21.github.io/repo-name/image/og_preview.jpg)
        const fullOgImageUrl = `${cleanBaseUrl}${ogZipPath}`;

        // 1. <title> ပြောင်းခြင်း
        html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${data.pageTitle}</title>`);

        // 2. og:title ပြောင်းခြင်း
        if (/<meta property="og:title" content="[^"]*">/i.test(html)) {
            html = html.replace(
                /<meta property="og:title" content="[^"]*">/i,
                `<meta property="og:title" content="${data.pageTitle}">`
            );
        } else {
            html = html.replace(
                /<\/head>/i,
                `    <meta property="og:title" content="${data.pageTitle}">\n</head>`
            );
        }

        // 3. og:image (Full URL အတိအကျ) ထည့်သွင်းခြင်း
        if (/<meta property="og:image" content="[^"]*">/i.test(html)) {
            html = html.replace(
                /<meta property="og:image" content="[^"]*">/i,
                `<meta property="og:image" content="${fullOgImageUrl}">`
            );
        } else {
            html = html.replace(
                /<\/head>/i,
                `    <meta property="og:image" content="${fullOgImageUrl}">\n</head>`
            );
        }

        // 4. og:url ထည့်သွင်းခြင်း
        if (/<meta property="og:url" content="[^"]*">/i.test(html)) {
            html = html.replace(
                /<meta property="og:url" content="[^"]*">/i,
                `<meta property="og:url" content="${cleanBaseUrl}">`
            );
        } else {
            html = html.replace(
                /<\/head>/i,
                `    <meta property="og:url" content="${cleanBaseUrl}">\n</head>`
            );
        }

        zip.file('index.html', html);

        data.illustrations = ['', '', ''];
        for (let i = 0; i < 3; i++) {
            const file = uploadedIllustrationFiles[i];
            const src = illustrationUrls[i];
            if (file) {
                const ext = getFileExtension(file, 'png');
                const illZipPath = `image/illustration_${i + 1}.${ext}`;
                zip.file(illZipPath, file);
                data.illustrations[i] = illZipPath;
            } else if (src && src.startsWith('../../')) {
                const ext = getFileExtension({ name: src.split('?')[0] }, 'png');
                const illZipPath = `image/illustration_${i + 1}.${ext}`;
                await addAsset(src.replace('../../', '../'), illZipPath);
                data.illustrations[i] = illZipPath;
            }
        }
        data.illustrationImage = data.illustrations[0] || '';

        data.photos = [];
        for (let i = 0; i < galleryItems.length; i++) {
            const item = galleryItems[i];
            if (item.file) {
                const ext = getFileExtension(item.file, 'jpg');
                const zipPath = `image/photo_${i + 1}.${ext}`;
                zip.file(zipPath, item.file);
                data.photos.push(zipPath);
            } else if (item.origPath && item.origPath.startsWith('../../')) {
                const ext = getFileExtension({ name: item.origPath.split('?')[0] }, 'jpg');
                const zipPath = `image/photo_${i + 1}.${ext}`;
                await addAsset(item.origPath.replace('../../', '../'), zipPath);
                data.photos.push(zipPath);
            } else if (item.src) {
                data.photos.push(item.src);
            }
        }

        data.gift.qrImages = [];
        for (let i = 0; i < qrItems.length; i++) {
            const item = qrItems[i];
            const ext = item.file ? getFileExtension(item.file, 'png') : 'png';
            const zipPath = `image/qr_${i + 1}.${ext}`;
            if (item.file) {
                zip.file(zipPath, item.file);
                data.gift.qrImages.push(zipPath);
            } else if (item.origPath && item.origPath.startsWith('../../')) {
                await addAsset(item.origPath.replace('../../', '../'), zipPath);
                data.gift.qrImages.push(zipPath);
            } else if (item.src) {
                data.gift.qrImages.push(item.src);
            }
        }

        data.music = 'bgm.mp3';

        zip.file('data.js', `window.WEDDING_DATA = ${JSON.stringify(data, null, 2)};`);

        const content = await zip.generateAsync({ type: 'blob' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(content);
        a.download = `${data.id}-${data.theme || 'classic'}.zip`;
        a.click();
    } catch (err) {
        alert('Export လုပ်ရာတွင် အမှားရှိနေပါသည်: ' + err.message);
    } finally {
        btn.textContent = '📦 Export (.zip)';
        btn.disabled = false;
    }
});

// =========================================================
// INTERACTIVE MAP PICKER & GOOGLE MAP AUTO-EXTRACTOR
// =========================================================
let adminMap = null;
let adminMarker = null;

function setMapLinksFromCoords(lat, lng) {
    const fixedLat = Number(lat).toFixed(6);
    const fixedLng = Number(lng).toFixed(6);

    const embedUrl = `https://maps.google.com/maps?q=${fixedLat},${fixedLng}&hl=my&z=16&output=embed`;
    const directUrl = `https://www.google.com/maps/search/?api=1&query=${fixedLat},${fixedLng}`;

    document.getElementById('f_mapEmbedUrl').value = embedUrl;
    document.getElementById('f_mapDirectLink').value = directUrl;
    sendToPreview();
}

function updateAdminMapMarker(lat, lng, zoom = 16) {
    if (!adminMap) return;
    setTimeout(() => adminMap.invalidateSize(), 100);
    adminMap.setView([lat, lng], zoom);
    if (adminMarker) {
        adminMarker.setLatLng([lat, lng]);
    } else {
        adminMarker = L.marker([lat, lng]).addTo(adminMap);
    }
}

function extractCoordsFromGoogleUrl(text) {
    if (!text) return null;
    const atMatch = text.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (atMatch) return { lat: parseFloat(atMatch[1]), lng: parseFloat(atMatch[2]) };

    const qMatch = text.match(/[?&](?:q|query|ll)=(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (qMatch) return { lat: parseFloat(qMatch[1]), lng: parseFloat(qMatch[2]) };

    const bangMatch = text.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
    if (bangMatch) return { lat: parseFloat(bangMatch[1]), lng: parseFloat(bangMatch[2]) };

    const rawMatch = text.trim().match(/^(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)$/);
    if (rawMatch) return { lat: parseFloat(rawMatch[1]), lng: parseFloat(rawMatch[2]) };

    return null;
}

function handleSmartMapInput(rawText) {
    const text = (rawText || '').trim();
    if (!text) return false;

    const iframeSrcMatch = text.match(/src=["']([^"']+)["']/i);
    if (iframeSrcMatch) {
        document.getElementById('f_mapEmbedUrl').value = iframeSrcMatch[1];
        const coords = extractCoordsFromGoogleUrl(iframeSrcMatch[1]);
        if (coords) {
            updateAdminMapMarker(coords.lat, coords.lng, 16);
            document.getElementById('f_mapDirectLink').value = `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`;
        }
        sendToPreview();
        return true;
    }

    const coords = extractCoordsFromGoogleUrl(text);
    if (coords) {
        updateAdminMapMarker(coords.lat, coords.lng, 17);
        setMapLinksFromCoords(coords.lat, coords.lng);
        return true;
    }

    return false;
}

function initAdminMapPicker() {
    const mapEl = document.getElementById('adminMapPicker');
    if (!mapEl) return;
    if (typeof L === 'undefined') {
        console.error('Leaflet JS မပါဝင်သေးပါ — admin/index.html ၏ <head> ထဲတွင် Leaflet link ထည့်ပါ');
        return;
    }

    const defaultLat = 16.8409;
    const defaultLng = 96.1735;

    adminMap = L.map('adminMapPicker').setView([defaultLat, defaultLng], 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap'
    }).addTo(adminMap);

    setTimeout(() => adminMap.invalidateSize(), 300);

    adminMap.on('click', (e) => {
        const { lat, lng } = e.latlng;
        updateAdminMapMarker(lat, lng, adminMap.getZoom());
        setMapLinksFromCoords(lat, lng);
    });

    const searchInput = document.getElementById('mapSearchInput');
    const searchBtn = document.getElementById('btnSearchMap');
    const embedInput = document.getElementById('f_mapEmbedUrl');

    embedInput.addEventListener('input', () => {
        const val = embedInput.value;
        const m = val.match(/src=["']([^"']+)["']/i);
        if (m) {
            embedInput.value = m[1];
            sendToPreview();
        }
    });

    searchInput.addEventListener('paste', () => {
        setTimeout(() => {
            if (handleSmartMapInput(searchInput.value)) {
                searchInput.value = '';
            }
        }, 50);
    });

    const doMapSearch = async () => {
        const query = searchInput.value.trim();
        if (!query) return;

        if (handleSmartMapInput(query)) {
            searchInput.value = '';
            return;
        }

        searchBtn.textContent = '⏳...';
        searchBtn.disabled = true;

        try {
            let url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`;
            let res = await fetch(url);
            let results = await res.json();

            if ((!results || results.length === 0) && query.includes(',')) {
                const cityPart = query.split(',').pop().trim();
                if (cityPart) {
                    url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(cityPart + ', Myanmar')}`;
                    res = await fetch(url);
                    results = await res.json();
                }
            }

            if (results && results.length > 0) {
                const lat = parseFloat(results[0].lat);
                const lng = parseFloat(results[0].lon);
                updateAdminMapMarker(lat, lng, 15);
                setMapLinksFromCoords(lat, lng);
            } else {
                alert('ရှာမတွေ့ပါ။ Google Maps မှ Link ကို Copy ကူးပြီး ဒီ Box ထဲ Paste ချပါ (သို့) မြို့နာမည်ကို အင်္ဂလိပ်လို ရိုက်ရှာပါ။');
            }
        } catch (err) {
            alert('မြေပုံရှာဖွေရာတွင် အင်တာနက်ချိတ်ဆက်မှု စစ်ဆေးပါ။');
        } finally {
            searchBtn.textContent = '🔍 ရှာမည်';
            searchBtn.disabled = false;
        }
    };

    searchBtn.addEventListener('click', doMapSearch);
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            doMapSearch();
        }
    });
}

initApp();
initAdminMapPicker();