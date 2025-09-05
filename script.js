// JavaScript code for the portfolio site

// Function to toggle the visibility of UI elements
function elementToggleFunc(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.classList.toggle('active');
    }
}

// Function to manage the opening and closing of testimonial modals
function testimonialsModalFunc(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        // keep class name consistent with CSS (.active)
        modal.classList.toggle('active');
        modal.setAttribute('aria-hidden', modal.classList.contains('active') ? 'false' : 'true');
    }
}

// Function to filter portfolio items based on category
function filterFunc(category) {
    const items = document.querySelectorAll('.portfolio-item');
    items.forEach(item => {
        if (category === 'all' || item.classList.contains(category)) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

// Set the clicked filter button as active (visual state)
function setActiveFilter(button) {
    const all = document.querySelectorAll('.filter-btn');
    all.forEach(b => b.classList.remove('active'));
    if (button) button.classList.add('active');
}

// Close modals (testimonial or sidebar) on Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        // close any open testimonial modal
        document.querySelectorAll('.testimonial-modal.active').forEach(m => {
            m.classList.remove('active');
            m.setAttribute('aria-hidden', 'true');
        });
        // close sidebar if open
        const sidebar = document.getElementById('sidebar');
        if (sidebar && sidebar.classList.contains('active')) sidebar.classList.remove('active');
    }
});

// Small convenience: set current year in footer
document.addEventListener('DOMContentLoaded', () => {
    const y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
    initTestimonialSlider();
    enhanceContactForm();
    enableSmoothScroll();
});

// Smooth scroll for same-page anchors
function enableSmoothScroll(){
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', (e) => {
            const href = a.getAttribute('href');
            if (href.length > 1) {
                e.preventDefault();
                const el = document.querySelector(href);
                if (el) el.scrollIntoView({behavior:'smooth', block:'start'});
            }
        });
    });
}

/* Simple testimonial slider (autoplay, arrows, dots) */
function initTestimonialSlider() {
    const slider = document.querySelector('.testimonials-slider');
    if (!slider) return;

    const slidesWrap = slider.querySelector('.slides');
    const slides = Array.from(slidesWrap.children);
    const prevBtn = slider.querySelector('.prev');
    const nextBtn = slider.querySelector('.next');
    const dotsWrap = slider.querySelector('.slider-dots');
    let current = 0;
    let interval = null;

    function goTo(i) {
        current = (i + slides.length) % slides.length;
        slidesWrap.style.transform = `translateX(-${current * 100}%)`;
        updateDots();
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    function updateDots() {
        if (!dotsWrap) return;
        dotsWrap.innerHTML = '';
        slides.forEach((_, idx) => {
            const d = document.createElement('button');
            d.className = 'dot' + (idx === current ? ' active' : '');
            d.setAttribute('aria-label', `Go to slide ${idx+1}`);
            d.addEventListener('click', () => goTo(idx));
            dotsWrap.appendChild(d);
        });
    }

    prevBtn.addEventListener('click', () => { prev(); resetInterval(); });
    nextBtn.addEventListener('click', () => { next(); resetInterval(); });

    slider.addEventListener('mouseenter', () => clearInterval(interval));
    slider.addEventListener('mouseleave', () => startInterval());

    function startInterval() {
        clearInterval(interval);
        interval = setInterval(next, 4500);
    }

    function resetInterval() { startInterval(); }

    // setup
    slidesWrap.style.width = `${slides.length * 100}%`;
    slides.forEach(s => s.style.width = `${100 / slides.length}%`);
    goTo(0);
    startInterval();

    // Pause autoplay when user clicks outside the slider; resume when clicking inside
    document.addEventListener('click', (e) => {
        if (!slider.contains(e.target)) {
            clearInterval(interval);
            slider.classList.add('paused-outside');
        } else {
            if (slider.classList.contains('paused-outside')) {
                slider.classList.remove('paused-outside');
                startInterval();
            }
        }
    });
}

/* Contact form UX: disable submit, show toast on success (FormSubmit will still process) */
function enhanceContactForm() {
    const form = document.querySelector('#contact form');
    if (!form) return;
    const submit = form.querySelector('button[type="submit"]');

    function showToast(msg, ok = true) {
        let t = document.createElement('div');
        t.className = 'site-toast' + (ok ? ' ok' : ' err');
        t.textContent = msg;
        document.body.appendChild(t);
        setTimeout(() => t.classList.add('visible'), 20);
        setTimeout(() => t.classList.remove('visible'), 3500);
        setTimeout(() => t.remove(), 4200);
    }

    form.addEventListener('submit', (e) => {
        // allow default FormSubmit to proceed but give immediate UX feedback
        submit.disabled = true;
        submit.textContent = 'Sending...';
        setTimeout(() => {
            submit.disabled = false;
            submit.textContent = 'Send';
            showToast('Message queued — check your email for confirmation.');
            form.reset();
        }, 1200);
    });
}