let lastAppliedPhotosSignature = null;

function escapeHtmlText(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

// ရိုးရိုးစာသား (Enter ခေါက်ထားသော စာကြောင်းများ) ကို HTML သို့ အလိုအလျောက် ပြောင်းပေးခြင်း
function formatHostIntroContent(raw) {
    if (!raw) return '';
    if (/<[a-z][\s\S]*>/i.test(raw)) {
        return raw;
    }

    return raw.split(/\r?\n/).map(line => {
        const trimmed = line.trim();
        if (!trimmed) {
            return '<p style="height:8px; margin:0;"></p>';
        }

        // @ ခံရေးထားလျှင် Win Font အလှစာလုံးဖြင့် ပြမည်
        if (trimmed.startsWith('@')) {
            const winText = escapeHtmlText(trimmed.slice(1).trim());
            return `<p class="name-line win-name" style="font-family: 'Win', 'Pyidaungsu', sans-serif; font-size: 38px; font-weight: 500; line-height: 1.3;">${winText}</p>`;
        }

        if (trimmed === 'နှင့်' || trimmed === 'တို့၏') {
            return `<p class="and-line">${escapeHtmlText(trimmed)}</p>`;
        }

        let safe = escapeHtmlText(trimmed);
        safe = safe.replace(/(\([A-Za-z0-9.,\s\-]+\)|e-ID)/g, '<span class="latin">$1</span>');
        safe = safe.replace(/မင်္ဂလာဧည့်ခံပွဲ/g, '<span class="quote">မင်္ဂလာဧည့်ခံပွဲ</span>');

        return `<p>${safe}</p>`;
    }).join('');
}

window.applyCustomColors = function (customColors) {
    let styleEl = document.getElementById('customThemeOverrideStyle');
    if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = 'customThemeOverrideStyle';
        document.head.appendChild(styleEl);
    }

    // (၁) အဖွင့်စာအိတ် သီးသန့် CSS (အတွင်း Page ကို လုံးဝ မထိပါ)
    // (၁) အဖွင့်စာအိတ် သီးသန့် CSS (အခေါက်မျဉ်းနှင့် အလင်းအမှောင် ခွဲထားသည်)
    let envCss = '';
    if (customColors && customColors.envEnabled) {
        const ec = customColors;
        const titleCol = ec.envTitleColor || ec.envText || '#8c6218';
        const nameCol = ec.envNameColor || ec.envText || '#b47b16';
        const noteCol = ec.envNoteColor || ec.envText || '#4b5563';
        const hintCol = ec.envHintColor || '#fef08a';

        envCss = `
            .envelope-overlay .env-back {
                background: color-mix(in srgb, ${ec.envBody} 75%, #000000) !important;
            }
            .envelope-overlay .env-pocket-left {
                background: linear-gradient(135deg, color-mix(in srgb, ${ec.envBody} 88%, #ffffff) 0%, ${ec.envBody} 100%) !important;
            }
            .envelope-overlay .env-pocket-right {
                background: linear-gradient(225deg, color-mix(in srgb, ${ec.envBody} 88%, #ffffff) 0%, ${ec.envBody} 100%) !important;
            }
            .envelope-overlay .env-pocket-bottom {
                background: linear-gradient(180deg, color-mix(in srgb, ${ec.envBody} 94%, #ffffff) 0%, color-mix(in srgb, ${ec.envBody} 85%, #000000) 100%) !important;
                filter: drop-shadow(0 -3px 6px rgba(0, 0, 0, 0.22)) !important;
            }
            .envelope-overlay .env-flap {
                background: linear-gradient(180deg, color-mix(in srgb, ${ec.envBody} 82%, #ffffff) 0%, ${ec.envBody} 100%) !important;
                filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.28)) !important;
            }
            .envelope-overlay .env-letter {
                background: ${ec.envCard} !important;
            }
            .envelope-overlay .env-letter-border {
                border-color: ${ec.envSeal} !important;
            }
            .envelope-overlay .env-wax-seal {
                background: ${ec.envSeal} !important;
            }
            .envelope-overlay .env-sub-label {
                color: ${titleCol} !important;
            }
            .envelope-overlay .env-couple-name {
                color: ${nameCol} !important;
            }
            .envelope-overlay .env-invite-note {
                color: ${noteCol} !important;
            }
            .envelope-overlay .env-tap-hint {
                color: ${hintCol} !important;
                border-color: ${hintCol} !important;
            }
        `;
    }

    if (!customColors || !customColors.enabled) {
        styleEl.textContent = envCss;
        return;
    }

    // (၂) အတွင်း ဖိတ်စာ Page သီးသန့် CSS (စာအိတ်ကို လုံးဝ မထိပါ)
    const c = customColors;
    styleEl.textContent = envCss + `
        body[data-theme] {
            background-image: linear-gradient(135deg, ${c.bg1} 0%, ${c.bg2} 50%, ${c.bg3} 100%) !important;
            --border-gold: ${c.border} !important;
            --ornament-color: ${c.border} !important;
            --divider-bg: ${c.card2} !important;
        }
        body[data-theme]:not([data-theme="celestial"]) .container {
            background: linear-gradient(160deg, ${c.card1} 0%, ${c.card2} 50%, ${c.card3} 100%) !important;
            border-color: ${c.border} !important;
            outline-color: ${c.border} !important;
            color: ${c.text} !important;
        }
        body[data-theme="celestial"] .header,
        body[data-theme="celestial"] .host-intro,
        body[data-theme="celestial"] .info-box,
        body[data-theme="celestial"] .countdown-box,
        body[data-theme="celestial"] .swiper-container,
        body[data-theme="celestial"] .map-container,
        body[data-theme="celestial"] .gift-section {
            background: linear-gradient(160deg, ${c.card1} 0%, ${c.card2} 50%, ${c.card3} 100%) !important;
            border-color: ${c.border} !important;
        }
        body[data-theme="royal"] .header::after {
            background: linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.55) 48%, ${c.card1} 100%) !important;
        }
        body[data-theme="emerald"] .header-title {
            background: linear-gradient(160deg, ${c.card1} 0%, ${c.card2} 100%) !important;
            border-color: ${c.border} !important;
        }
        body[data-theme] .header-img,
        body[data-theme] .swiper-container,
        body[data-theme] .map-container iframe {
            border-color: ${c.border} !important;
        }
        body[data-theme] .header-title h1.fancy-name {
            color: ${c.name} !important;
            text-shadow: 0 2px 12px rgba(0, 0, 0, 0.25) !important;
        }
        body[data-theme] .title-with-icons {
            background: linear-gradient(135deg, ${c.banner1} 0%, ${c.banner2} 100%) !important;
            border-color: ${c.border} !important;
        }
        body[data-theme] .invite-title {
            color: ${c.name} !important;
            text-shadow: none !important;
        }
        body[data-theme]:not([data-theme="ruby"]) .host-intro {
            background: ${c.introBox} !important;
            border-color: ${c.border} !important;
            color: ${c.text} !important;
        }
        body[data-theme="ruby"] .host-intro {
            border-left-color: ${c.border} !important;
            border-right-color: ${c.border} !important;
        }
        body[data-theme]:not([data-theme="lavender"]):not([data-theme="sakura"]) .info-box {
            background: ${c.infoBox} !important;
            border-color: ${c.border} !important;
            color: ${c.text} !important;
        }
        body[data-theme="lavender"] .info-box p,
        body[data-theme="sakura"] .info-box p {
            background: ${c.infoBox} !important;
            border-color: ${c.border} !important;
            color: ${c.text} !important;
        }
        body[data-theme] .countdown-box,
        body[data-theme] .gift-section {
            background: ${c.cdBox} !important;
            border-color: ${c.border} !important;
            color: ${c.text} !important;
        }
        body[data-theme] .host-intro p,
        body[data-theme] .info-box p,
        body[data-theme] .wishes,
        body[data-theme] .gallery-title,
        body[data-theme] .header-title > p,
        body[data-theme] .gift-top-text,
        body[data-theme] .gift-bottom-text {
            color: ${c.text} !important;
            text-shadow: none !important;
        }
        body[data-theme] .host-intro .name-line,
        body[data-theme] .host-intro .quote,
        body[data-theme] .invitation-highlight,
        body[data-theme] .countdown-title {
            color: ${c.name} !important;
            text-shadow: none !important;
        }
        body[data-theme] .cd-item {
            background: ${c.cdBg} !important;
            color: ${c.cdText} !important;
            border-color: ${c.border} !important;
        }
        body[data-theme] .map-link {
            background: ${c.btnBg} !important;
            color: ${c.btnText} !important;
            border-color: ${c.border} !important;
        }
    `;
};

window.applyWeddingData = function (data) {
    if (!data) return;

    if (data.pageTitle) document.title = data.pageTitle;

    const activeTheme = data.theme || 'classic';
    document.body.setAttribute('data-theme', activeTheme);
    window.applyCustomColors(data.customColors);

    if (typeof window.updateThemeDecorations === 'function') {
        const illArray = Array.isArray(data.illustrations)
            ? data.illustrations
            : [data.illustrationImage || '', '', ''];

        window.updateThemeDecorations(
            activeTheme,
            illArray,
            data.cornerStyle || 'classic-scroll',
            data.cornerColor || 'auto'
        );
    }

    const setText = (id, text) => {
        const el = document.getElementById(id);
        if (el && text !== undefined) el.textContent = text;
    };

    const setHTML = (id, html) => {
        const el = document.getElementById(id);
        if (el && html !== undefined) el.innerHTML = html;
    };

    // အတွင်း Page Header & Names
    const headerImg = document.getElementById('headerImg');
    if (headerImg && data.headerImage) headerImg.src = data.headerImage;
    setText('groomFancyName', data.groomFancyName);
    setText('brideFancyName', data.brideFancyName);

    // အဖွင့်စာအိတ် သီးသန့်စာသားများ
    const envData = data.envelope || {};
    const envSubEl = document.querySelector('.env-sub-label');
    if (envSubEl && envData.subLabel !== undefined) envSubEl.textContent = envData.subLabel;

    setText('envGroomName', envData.groomName !== undefined ? envData.groomName : data.groomFancyName);
    setText('envBrideName', envData.brideName !== undefined ? envData.brideName : data.brideFancyName);

    const envNoteEl = document.querySelector('.env-invite-note');
    if (envNoteEl && envData.inviteNote !== undefined) envNoteEl.textContent = envData.inviteNote;

    const envHintEl = document.querySelector('.env-tap-hint span');
    if (envHintEl && envData.tapHint !== undefined) envHintEl.textContent = envData.tapHint;

    // Content & Wishes
    setHTML('hostIntro', formatHostIntroContent(data.hostIntroHTML));
    setText('wishes1', data.wishes1);
    setText('wishes2', data.wishes2);
    setText('inviteHighlight', data.inviteHighlight);

    // Event Info & Countdown
    if (data.event) {
        setText('eventDate', data.event.date);
        setText('eventTime', data.event.time);
        setText('eventVenue', data.event.venue);

        if (data.event.targetDate && typeof window.startWeddingCountdown === 'function') {
            window.startWeddingCountdown(data.event.targetDate);
        }

        const mapIframe = document.getElementById('mapIframe');
        if (mapIframe && data.event.mapEmbedUrl) mapIframe.src = data.event.mapEmbedUrl;

        const mapLink = document.getElementById('mapDirectLink');
        if (mapLink) {
            const directUrl = (data.event.mapDirectLink || '').trim();
            if (directUrl) {
                mapLink.href = directUrl;
                mapLink.style.display = '';
            } else {
                mapLink.href = 'javascript:void(0)';
                mapLink.style.display = 'none';
            }
        }
    }

    // Music
    const bgmSource = document.getElementById('bgmSource');
    const bgm = document.getElementById('bgm');
    if (bgmSource && bgm && data.music && bgmSource.getAttribute('src') !== data.music) {
        bgmSource.src = data.music;
        bgm.load();
    }

    // Gallery Photos
    const galleryWrapper = document.getElementById('galleryWrapper');
    if (galleryWrapper && Array.isArray(data.photos)) {
        const nextSignature = JSON.stringify(data.photos);
        if (nextSignature !== lastAppliedPhotosSignature) {
            lastAppliedPhotosSignature = nextSignature;
            galleryWrapper.innerHTML = data.photos.map((src, idx) => `
                <div class="swiper-slide">
                    <img src="${src}" alt="Photo ${idx + 1}" class="swiper-img" loading="lazy">
                </div>
            `).join('');

            if (typeof window.initWeddingSwiper === 'function') {
                window.initWeddingSwiper();
            }
        }
    }

    // Mobile Pay QR Section
    const giftDivider = document.getElementById('giftDivider');
    const giftSection = document.getElementById('giftSection');
    const giftTopEl = document.getElementById('giftTopText');
    const giftQrGrid = document.getElementById('giftQrGrid');
    const giftBottomEl = document.getElementById('giftBottomText');

    if (giftSection && giftDivider) {
        const gift = data.gift || {};
        const topStr = (gift.topText || '').trim();
        const bottomStr = (gift.bottomText || '').trim();
        const qrList = Array.isArray(gift.qrImages) ? gift.qrImages : [];

        if (!topStr && !bottomStr && qrList.length === 0) {
            giftDivider.style.display = 'none';
            giftSection.style.display = 'none';
        } else {
            giftDivider.style.display = '';
            giftSection.style.display = '';

            if (giftTopEl) {
                giftTopEl.textContent = topStr;
                giftTopEl.style.display = topStr ? 'block' : 'none';
            }

            if (giftQrGrid) {
                if (qrList.length > 0) {
                    giftQrGrid.style.display = 'flex';
                    giftQrGrid.innerHTML = qrList.map((src, idx) => `
                        <div class="gift-qr-card">
                            <img src="${src}" alt="Mobile Pay QR ${idx + 1}" loading="lazy">
                        </div>
                    `).join('');
                } else {
                    giftQrGrid.style.display = 'none';
                    giftQrGrid.innerHTML = '';
                }
            }

            if (giftBottomEl) {
                giftBottomEl.textContent = bottomStr;
                giftBottomEl.style.display = bottomStr ? 'block' : 'none';
            }
        }
    }
};

document.addEventListener('DOMContentLoaded', async () => {
    if (window.WEDDING_DATA) {
        window.applyWeddingData(window.WEDDING_DATA);
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id') || 'phyo-may';

    try {
        const res = await fetch(`../../data/weddings/${id}.json`);
        if (res.ok) {
            const data = await res.json();
            window.applyWeddingData(data);
        }
    } catch (err) {
        console.log('Waiting for live preview data or local JSON...');
    }
});

window.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'UPDATE_PREVIEW') {
        window.applyWeddingData(event.data.payload);
    } else if (event.data && event.data.type === 'RESET_ENVELOPE') {
        if (typeof window.resetEnvelopeOverlay === 'function') {
            window.resetEnvelopeOverlay();
        }
    } else if (event.data && event.data.type === 'SKIP_ENVELOPE') {
        if (typeof window.skipEnvelopeOverlay === 'function') {
            window.skipEnvelopeOverlay();
        }
    }
});
