let mySwiper = null;
let countdownInterval = null;
let envelopeOpened = false;

// ထောင့်လေးထောင့် ပန်းခက်ဒီဇိုင်း ၁၀ မျိုး (Vector SVG)
const CORNER_DESIGNS = {
    'classic-scroll': `
        <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 110 L10 26 Q10 10 26 10 L110 10" stroke="currentColor" stroke-width="2.5"/>
            <path d="M18 92 L18 30 Q18 18 30 18 L92 18" stroke="currentColor" stroke-width="1.2"/>
            <circle cx="28" cy="28" r="5" fill="currentColor"/>
            <path d="M28 28 C48 26, 56 14, 68 10" stroke="currentColor" stroke-width="2"/>
            <path d="M28 28 C26 48, 14 56, 10 68" stroke="currentColor" stroke-width="2"/>
            <path d="M36 36 C52 34, 58 44, 48 50 C42 54, 34 46, 36 36 Z" fill="currentColor" opacity="0.8"/>
            <circle cx="76" cy="10" r="2.5" fill="currentColor"/>
            <circle cx="10" cy="76" r="2.5" fill="currentColor"/>
        </svg>`,
    'royal-baroque': `
        <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 112 C8 65, 22 48, 36 36 C48 22, 65 8, 112 8" stroke="currentColor" stroke-width="2.5"/>
            <path d="M16 98 C16 68, 28 54, 40 40 C54 28, 68 16, 98 16" stroke="currentColor" stroke-width="1.3"/>
            <path d="M22 22 C35 12, 48 22, 38 34 C30 42, 16 32, 22 22 Z" fill="currentColor"/>
            <path d="M46 14 C56 6, 68 14, 60 22" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <path d="M14 46 C6 56, 14 68, 22 60" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <circle cx="14" cy="14" r="4" fill="currentColor"/>
        </svg>`,
    'myanmar-kanote': `
        <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 112 Q12 52 34 34 Q52 12 112 10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M34 34 C22 24, 24 10, 38 14 C48 17, 46 28, 38 28" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <path d="M34 34 C24 22, 10 24, 14 38 C17 48, 28 46, 28 38" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <path d="M56 22 C66 10, 82 14, 76 24 C72 30, 62 26, 66 20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
            <path d="M22 56 C10 66, 14 82, 24 76 C30 72, 26 62, 20 66" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
            <path d="M12 12 L26 26" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <circle cx="12" cy="12" r="3.5" fill="currentColor"/>
        </svg>`,
    'rose-vine': `
        <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 110 Q14 45 32 32 Q45 14 110 12" stroke="currentColor" stroke-width="2"/>
            <circle cx="30" cy="30" r="14" fill="currentColor" opacity="0.25"/>
            <circle cx="30" cy="30" r="9" stroke="currentColor" stroke-width="2"/>
            <path d="M30 24 C35 24, 36 31, 31 34 C26 36, 23 30, 27 27" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
            <path d="M52 20 C60 12, 70 16, 64 24 C59 28, 52 24, 52 20 Z" fill="currentColor"/>
            <path d="M20 52 C12 60, 16 70, 24 64 C28 59, 24 52, 20 52 Z" fill="currentColor"/>
            <path d="M78 14 C86 8, 94 12, 88 18 Z" fill="currentColor" opacity="0.8"/>
            <path d="M14 78 C8 86, 12 94, 18 88 Z" fill="currentColor" opacity="0.8"/>
        </svg>`,
    'lotus-petal': `
        <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 110 L10 10 L110 10" stroke="currentColor" stroke-width="2"/>
            <path d="M14 14 C34 14, 48 28, 48 48 C28 48, 14 34, 14 14 Z" fill="currentColor" opacity="0.25" stroke="currentColor" stroke-width="1.8"/>
            <path d="M14 14 C44 12, 62 20, 68 32 C50 34, 32 28, 14 14 Z" fill="currentColor" opacity="0.65"/>
            <path d="M14 14 C12 44, 20 62, 32 68 C34 50, 28 32, 14 14 Z" fill="currentColor" opacity="0.65"/>
            <circle cx="56" cy="56" r="3" fill="currentColor"/>
            <circle cx="80" cy="18" r="2.5" fill="currentColor"/>
            <circle cx="18" cy="80" r="2.5" fill="currentColor"/>
        </svg>`,
    'art-deco': `
        <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 112 L8 8 L112 8" stroke="currentColor" stroke-width="2.5"/>
            <path d="M16 96 L16 16 L96 16" stroke="currentColor" stroke-width="1.5"/>
            <path d="M24 76 L24 24 L76 24" stroke="currentColor" stroke-width="1.2"/>
            <line x1="8" y1="8" x2="54" y2="54" stroke="currentColor" stroke-width="1.5"/>
            <polygon points="36,36 46,32 50,42 40,46" fill="currentColor"/>
            <rect x="8" y="8" width="16" height="16" stroke="currentColor" stroke-width="2"/>
        </svg>`,
    'hearts-lace': `
        <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 108 Q22 98 10 88 Q22 78 10 68 Q22 58 10 48 Q22 38 10 28 Q18 14 28 10 Q38 22 48 10 Q58 22 68 10 Q78 22 88 10 Q98 22 108 10" stroke="currentColor" stroke-width="2" fill="none"/>
            <path d="M32 28 C29 23, 22 23, 22 29 C22 35, 32 42, 32 42 C32 42, 42 35, 42 29 C42 23, 35 23, 32 28 Z" fill="currentColor"/>
            <circle cx="56" cy="22" r="2.5" fill="currentColor"/>
            <circle cx="22" cy="56" r="2.5" fill="currentColor"/>
        </svg>`,
    'botanical-fern': `
        <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 110 C14 55, 55 14, 110 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <ellipse cx="32" cy="54" rx="9" ry="4" transform="rotate(-45 32 54)" fill="currentColor"/>
            <ellipse cx="54" cy="32" rx="9" ry="4" transform="rotate(-45 54 32)" fill="currentColor"/>
            <ellipse cx="22" cy="78" rx="8" ry="3.5" transform="rotate(-30 22 78)" fill="currentColor"/>
            <ellipse cx="78" cy="22" rx="8" ry="3.5" transform="rotate(-60 78 22)" fill="currentColor"/>
            <circle cx="24" cy="24" r="4" fill="currentColor"/>
        </svg>`,
    'starlight-celestial': `
        <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 108 L10 10 L108 10" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 4"/>
            <path d="M34 18 A16 16 0 1 0 46 42 A13 13 0 1 1 34 18 Z" fill="currentColor"/>
            <path d="M68 18 L70 25 L77 27 L70 29 L68 36 L66 29 L59 27 L66 25 Z" fill="currentColor"/>
            <path d="M27 59 L29 66 L36 68 L29 70 L27 77 L25 70 L18 68 L25 66 Z" fill="currentColor"/>
        </svg>`,
    'double-diamond': `
        <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 112 L8 8 L112 8" stroke="currentColor" stroke-width="2.5"/>
            <path d="M16 104 L16 16 L104 16" stroke="currentColor" stroke-width="1.5"/>
            <polygon points="28,16 40,28 28,40 16,28" stroke="currentColor" stroke-width="2" fill="none"/>
            <polygon points="28,22 34,28 28,34 22,28" fill="currentColor"/>
        </svg>`,
    'none': ''
};

window.updateThemeDecorations = function (theme, customIllustrations, cornerStyle, cornerColor) {
    // အဟောင်း (String) ဖြစ်ဖြစ် အသစ် (Array ၃ ခု) ဖြစ်ဖြစ် အလုပ်လုပ်စေရန်
    const illList = Array.isArray(customIllustrations)
        ? customIllustrations
        : [customIllustrations || '', '', ''];

    [1, 2, 3].forEach((num, idx) => {
        const el = document.getElementById(`weddingIllustration${num}`) || (num === 1 ? document.getElementById('weddingIllustration') : null);
        if (!el) return;
        const src = illList[idx] || '';
        if (src && src.trim() !== '') {
            el.style.display = 'flex';
            el.innerHTML = `<img src="${src}" alt="Wedding Illustration ${num}" class="illustration-img" onerror="this.parentElement.style.display='none'">`;
        } else {
            el.style.display = 'none';
            el.innerHTML = '';
        }
    });

    const styleKey = cornerStyle || 'classic-scroll';
    const svgCode = CORNER_DESIGNS[styleKey] !== undefined ? CORNER_DESIGNS[styleKey] : CORNER_DESIGNS['classic-scroll'];

    document.querySelectorAll('.corner-ornament').forEach(el => {
        if (styleKey === 'none' || !svgCode) {
            el.style.display = 'none';
            el.innerHTML = '';
        } else {
            el.style.display = 'block';
            el.innerHTML = svgCode;
            el.style.color = (cornerColor && cornerColor !== 'auto') ? cornerColor : '';
        }
    });
};

window.fitCardToMobile = function () {
    const container = document.querySelector('.container');
    if (!container) return;

    const screenWidth = document.documentElement.clientWidth || window.innerWidth;
    if (screenWidth <= 620) {
        const scale = (screenWidth - 16) / 600;
        container.style.zoom = scale;
    } else {
        container.style.zoom = '';
    }

    if (mySwiper && typeof mySwiper.update === 'function') {
        mySwiper.update();
    }
};

window.initWeddingSwiper = function () {
    if (mySwiper && typeof mySwiper.destroy === 'function') {
        mySwiper.destroy(true, true);
    }
    mySwiper = new Swiper('.swiper-container', {
        loop: true,
        slidesPerView: 1,
        spaceBetween: 20,
        autoplay: { delay: 4500, disableOnInteraction: false },
        pagination: { el: '.swiper-pagination', clickable: true },
        speed: 800,
    });
    window.fitCardToMobile();
};

window.startWeddingCountdown = function (targetDateStr) {
    if (countdownInterval) clearInterval(countdownInterval);
    if (!targetDateStr) return;

    const targetTime = new Date(targetDateStr).getTime();
    if (isNaN(targetTime)) return;

    const updateTimer = () => {
        const now = Date.now();
        const diff = targetTime - now;

        const dEl = document.getElementById('cdDays');
        const hEl = document.getElementById('cdHours');
        const mEl = document.getElementById('cdMins');
        const sEl = document.getElementById('cdSecs');
        if (!dEl) return;

        if (diff <= 0) {
            dEl.textContent = '00';
            hEl.textContent = '00';
            mEl.textContent = '00';
            sEl.textContent = '00';
            clearInterval(countdownInterval);
            return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const mins = Math.floor((diff / (1000 * 60)) % 60);
        const secs = Math.floor((diff / 1000) % 60);

        dEl.textContent = String(days).padStart(2, '0');
        hEl.textContent = String(hours).padStart(2, '0');
        mEl.textContent = String(mins).padStart(2, '0');
        sEl.textContent = String(secs).padStart(2, '0');

    };

    updateTimer();
    countdownInterval = setInterval(updateTimer, 1000);
};

// Admin Live Editor မှ စာအိတ်ကို ပြန်ပိတ်/ပြန်ဖွင့် ကြည့်နိုင်ရန် Function
window.resetEnvelopeOverlay = function () {
    const overlay = document.getElementById('envelopeOverlay');
    const envelope = document.getElementById('weddingEnvelope');
    if (!overlay || !envelope) return;

    envelopeOpened = false;
    envelope.classList.remove('open');
    overlay.classList.remove('fade-out');
    overlay.style.display = 'flex';
    document.body.classList.add('envelope-locked');
};
window.skipEnvelopeOverlay = function () {
    const overlay = document.getElementById('envelopeOverlay');
    const envelope = document.getElementById('weddingEnvelope');
    envelopeOpened = true;
    if (envelope) envelope.classList.add('open');
    if (overlay) {
        overlay.classList.remove('fade-out');
        overlay.style.display = 'none';
    }
    document.body.classList.remove('envelope-locked');
    window.fitCardToMobile();
    if (mySwiper && typeof mySwiper.update === 'function') mySwiper.update();
};

document.addEventListener('DOMContentLoaded', () => {
    window.updateThemeDecorations(document.body.getAttribute('data-theme') || 'classic', '', 'classic-scroll', 'auto');
    window.fitCardToMobile();
    window.addEventListener('resize', window.fitCardToMobile);
    window.addEventListener('orientationchange', window.fitCardToMobile);

    // 1. BACKGROUND MUSIC & ENVELOPE OPENING
    const bgm = document.getElementById('bgm');
    const bgmToggle = document.getElementById('bgmToggle');
    const overlay = document.getElementById('envelopeOverlay');
    const envelope = document.getElementById('weddingEnvelope');
    let fadeRafId = null;

    function setToggleIcon() {
        if (!bgmToggle || !bgm) return;
        bgmToggle.textContent = !bgm.paused ? '🔊' : '🔇';
    }

    function fadeInVolume(audio, targetVolume = 0.55, durationMs = 2500) {
        if (fadeRafId) cancelAnimationFrame(fadeRafId);
        const start = performance.now();
        const tick = (now) => {
            const t = Math.min(1, (now - start) / durationMs);
            audio.volume = targetVolume * (1 - (1 - t) * (1 - t));
            if (t < 1 && !audio.paused) fadeRafId = requestAnimationFrame(tick);
        };
        fadeRafId = requestAnimationFrame(tick);
    }

    async function startBgm() {
        if (!bgm) return;
        bgm.volume = 0;
        try {
            await bgm.play();
            fadeInVolume(bgm, 0.55, 2500);
            if (bgmToggle) bgmToggle.hidden = false;
            setToggleIcon();

            // ဖုန်း Notification / Lock Screen တွင် Default အမည်အစား Customer အမည် ပေါ်စေရန်
            if ('mediaSession' in navigator) {
                const weddingData = window.WEDDING_DATA || {};
                const customTitle = weddingData.pageTitle || document.title || 'မင်္ဂလာဧည့်ခံပွဲ ဖိတ်ကြားလွှာ';
                const headerImgEl = document.getElementById('headerImg');
                const artworkSrc = (headerImgEl && headerImgEl.src) ? headerImgEl.src : '';

                navigator.mediaSession.metadata = new MediaMetadata({
                    title: customTitle,
                    artist: 'မင်္ဂလာတေးသံသာ',
                    album: 'Wedding Invitation',
                    artwork: artworkSrc ? [{ src: artworkSrc }] : []
                });
            }
        } catch (e) {
            if (bgmToggle) {
                bgmToggle.hidden = false;
                setToggleIcon();
            }
        }
    }

    function openWeddingEnvelope() {
        if (envelopeOpened) return;
        envelopeOpened = true;

        // 1. စာအိတ်ထိလိုက်သည်နှင့် သီချင်းစဖွင့်မည်
        startBgm();

        // 2. စာအိတ်အဖုံး လှန်ပွင့်ပြီး ကတ်လေး ကြွတက်လာမည်
        if (envelope) envelope.classList.add('open');

        // 3. 1.25 စက္ကန့်အကြာတွင် စာအိတ်ပျောက်ပြီး ဖိတ်စာစာမျက်နှာအပြည့် ပေါ်လာမည်
        setTimeout(() => {
            if (overlay) overlay.classList.add('fade-out');
            document.body.classList.remove('envelope-locked');
            window.fitCardToMobile();
            if (mySwiper && typeof mySwiper.update === 'function') mySwiper.update();
        }, 1250);

        setTimeout(() => {
            if (overlay) overlay.style.display = 'none';
        }, 1900);
    }

    if (overlay) {
        overlay.addEventListener('click', openWeddingEnvelope);
        overlay.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openWeddingEnvelope();
            }
        });
    }

    if (bgmToggle && bgm) {
        bgmToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            if (bgm.paused) startBgm();
            else { bgm.pause(); setToggleIcon(); }
        });
    }

    // 2. SCROLL FADE-IN
    const faders = document.querySelectorAll('.scroll-fade');
    const appearOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0, rootMargin: "0px 0px -40px 0px" });
    faders.forEach(fader => appearOnScroll.observe(fader));
    // 3. FALLING HEARTS & PETALS (စာအိတ်ဖွင့်ပြီးမှသာ အသည်းပုံလေးများ ကျဆင်းမည်)
    const colors = ['#ff4d6d', '#ff758f', '#ffb3c1', '#fb6f92', '#c9184a', '#f59e0b', '#54fd70', '#1463f7', '#097a2b'];
    const maxHeartsOnScreen = 90; // ဖုန်းမှာ lag မဖြစ်စေရန် အများဆုံး ကန့်သတ်ချက်

    function spawnHeartOrPetal() {
        const currentCount = document.querySelectorAll('.heart').length;
        if (currentCount >= maxHeartsOnScreen) return;

        const heart = document.createElement('div');
        heart.classList.add('heart');
        heart.textContent = Math.random() > 0.35 ? '❤' : '🌸';
        heart.style.left = Math.random() * 100 + 'vw';
        heart.style.fontSize = (Math.random() * 16 + 12) + 'px';
        heart.style.color = colors[Math.floor(Math.random() * colors.length)];
        const duration = Math.random() * 4 + 5;
        heart.style.animationDuration = duration + 's';
        heart.style.opacity = Math.random() * 0.65 + 0.3;
        document.body.appendChild(heart);
        setTimeout(() => heart.remove(), duration * 1000);
    }

    setInterval(() => {
        if (document.hidden || !envelopeOpened) return;
        const batchCount = 2; // တစ်ကြိမ်မှာ ၃ ခုစီ ကျစေရန် (လိုရင် ၂-၅ ပြောင်းနိုင်သည်)
        for (let i = 0; i < batchCount; i++) {
            spawnHeartOrPetal();
        }
    }, 300); // 650ms အစား 260ms သို့ လျှော့ထားသည်
});

function notifyParentHeight() {
    if (window.parent && window.parent !== window) {
        const h = Math.max(
            document.documentElement ? document.documentElement.scrollHeight : 0,
            document.body ? document.body.scrollHeight : 0
        );
        window.parent.postMessage({ type: 'FRAME_HEIGHT', height: h }, '*');
    }
}
window.notifyParentHeight = notifyParentHeight;
window.addEventListener('load', () => setTimeout(notifyParentHeight, 300));
window.addEventListener('resize', () => setTimeout(notifyParentHeight, 150));
