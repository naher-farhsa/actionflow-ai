// ── Slide Animation Types ──────────────────────
const ANIM_TYPES = ['anim-fade-in','anim-zoom-in','anim-slide-right','anim-flip'];
const slides = document.querySelectorAll('.slide');
const totalSlides = slides.length;
let current = 0;
let isTransitioning = false;

const dotsContainer = document.getElementById('progressDots');
const counter = document.getElementById('slideCounter');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');

// Build progress dots
for (let i = 0; i < totalSlides; i++) {
    const dot = document.createElement('div');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.onclick = () => goToSlide(i);
    dotsContainer.appendChild(dot);
}

// Apply initial animation to slide 0
slides[0].classList.add(ANIM_TYPES[0]);

function goToSlide(n) {
    if (n < 0 || n >= totalSlides || n === current || isTransitioning) return;
    isTransitioning = true;

    // Exit current slide
    const prev = current;
    slides[prev].classList.add('exit-out');

    setTimeout(() => {
        slides[prev].classList.remove('active', 'exit-out');
        ANIM_TYPES.forEach(a => slides[prev].classList.remove(a));

        // Enter new slide
        current = n;
        const animType = ANIM_TYPES[n % ANIM_TYPES.length];
        slides[current].classList.add('active', animType);
        updateUI();

        // Trigger counter animations
        animateCounters(slides[current]);

        isTransitioning = false;
    }, 400);
}

function changeSlide(dir) { goToSlide(current + dir); }

function updateUI() {
    counter.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(totalSlides).padStart(2, '0');
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === totalSlides - 1;
    document.querySelectorAll('.progress-dots .dot').forEach((d, i) => {
        d.classList.toggle('active', i === current);
    });
}

// Counter animation for stats
function animateCounters(slide) {
    slide.querySelectorAll('.stat-value[data-count]').forEach(el => {
        const target = el.getAttribute('data-count');
        const suffix = el.getAttribute('data-suffix') || '';
        const prefix = el.getAttribute('data-prefix') || '';
        const isFloat = target.includes('.');
        const end = parseFloat(target);
        const duration = 1200;
        const start = performance.now();

        function step(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const val = isFloat ? (eased * end).toFixed(1) : Math.round(eased * end);
            el.textContent = prefix + val + suffix;
            if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    });
}

// Keyboard navigation
document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); changeSlide(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); changeSlide(-1); }
    if (e.key === 'Home') { e.preventDefault(); goToSlide(0); }
    if (e.key === 'End') { e.preventDefault(); goToSlide(totalSlides - 1); }
});

// Touch swipe
let touchStartX = 0;
document.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; });
document.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].screenX;
    if (Math.abs(diff) > 50) changeSlide(diff > 0 ? 1 : -1);
});

// ── Particles ───────────────────────────────────
const particlesEl = document.getElementById('particles');
for (let i = 0; i < 35; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.left = Math.random() * 100 + '%';
    p.style.animationDuration = (6 + Math.random() * 10) + 's';
    p.style.animationDelay = Math.random() * 8 + 's';
    const size = (2 + Math.random() * 3) + 'px';
    p.style.width = size;
    p.style.height = size;
    p.style.opacity = 0.1 + Math.random() * 0.3;
    particlesEl.appendChild(p);
}

// Trigger initial counters
animateCounters(slides[0]);
