document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons if available, with a safety fallback
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // Initialize all modular elements
    initCanvasParticles();
    initTypewriter();
    initMobileNav();
    initScrollAnimations();
    initActiveNavHighlight();
    initProjectFilter();
    initContactForm();
});

/* ==========================================
   CANVAS PARTICLE NETWORK
   ========================================== */
function initCanvasParticles() {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let particlesArray = [];
    let animationId;

    // Set canvas dimensions
    function resizeCanvas() {
        canvas.width = canvas.parentElement.offsetWidth;
        canvas.height = canvas.parentElement.offsetHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', () => {
        resizeCanvas();
        initParticles();
    });

    // Particle class
    class Particle {
        constructor(x, y, directionX, directionY, size, color) {
            this.x = x;
            this.y = y;
            this.directionX = directionX;
            this.directionY = directionY;
            this.size = size;
            this.color = color;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
            ctx.fillStyle = this.color;
            ctx.fill();
        }

        update() {
            // Check boundary collisions
            if (this.x > canvas.width || this.x < 0) {
                this.directionX = -this.directionX;
            }
            if (this.y > canvas.height || this.y < 0) {
                this.directionY = -this.directionY;
            }

            // Move particle
            this.x += this.directionX;
            this.y += this.directionY;

            this.draw();
        }
    }

    // Populate particles
    function initParticles() {
        particlesArray = [];
        // Scale particle density with screen width
        const numberOfParticles = Math.min(60, Math.floor((canvas.width * canvas.height) / 18000));
        
        for (let i = 0; i < numberOfParticles; i++) {
            const size = Math.random() * 2 + 1; // particle size 1px to 3px
            const x = Math.random() * (canvas.width - size * 2) + size;
            const y = Math.random() * (canvas.height - size * 2) + size;
            const directionX = (Math.random() * 0.4) - 0.2; // slow speeds
            const directionY = (Math.random() * 0.4) - 0.2;
            const color = 'hsla(180, 100%, 45%, 0.18)'; // transparent electric cyan

            particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
        }
    }

    // Connect particles with thin paths
    function connectParticles() {
        let opacityValue = 1;
        const maxDistance = 110;
        for (let a = 0; a < particlesArray.length; a++) {
            for (let b = a; b < particlesArray.length; b++) {
                const dx = particlesArray[a].x - particlesArray[b].x;
                const dy = particlesArray[a].y - particlesArray[b].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < maxDistance) {
                    opacityValue = 1 - (distance / maxDistance);
                    ctx.strokeStyle = `rgba(180, 100%, 45%, ${opacityValue * 0.08})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                    ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                    ctx.stroke();
                }
            }
        }
    }

    // Loop
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update();
        }
        connectParticles();
        animationId = requestAnimationFrame(animate);
    }

    initParticles();
    animate();
}

/* ==========================================
   HERO TYPING LOOP
   ========================================== */
function initTypewriter() {
    const target = document.getElementById('typing-text');
    if (!target) return;

    const words = JSON.parse(target.getAttribute('data-words') || '[]');
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeSpeed = 100;

    function type() {
        const currentWord = words[wordIndex];
        
        if (isDeleting) {
            target.textContent = currentWord.substring(0, charIndex - 1);
            charIndex--;
            typeSpeed = 40; // delete faster
        } else {
            target.textContent = currentWord.substring(0, charIndex + 1);
            charIndex++;
            typeSpeed = 100;
        }

        if (!isDeleting && charIndex === currentWord.length) {
            isDeleting = true;
            typeSpeed = 1600; // pause at full word
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            typeSpeed = 400; // pause before typing next
        }

        setTimeout(type, typeSpeed);
    }

    if (words.length > 0) {
        setTimeout(type, 1000);
    }
}

/* ==========================================
   MOBILE NAVIGATION DRAWER
   ========================================== */
function initMobileNav() {
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (!navToggle || !navMenu) return;

    function toggleMenu() {
        const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
        navToggle.setAttribute('aria-expanded', !isExpanded);
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
        document.body.classList.toggle('no-scroll');
    }

    navToggle.addEventListener('click', toggleMenu);

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu.classList.contains('active')) {
                toggleMenu();
            }
        });
    });
}

/* ==========================================
   SCROLL REVEAL (INTERSECTION OBSERVER)
   ========================================== */
function initScrollAnimations() {
    const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Trigger once
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });
}

/* ==========================================
   ACTIVE NAVIGATION HIGH LIGHTER
   ========================================== */
function initActiveNavHighlight() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    const header = document.getElementById('header');

    window.addEventListener('scroll', () => {
        // Sticky Header glass effect adding
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        let scrollY = window.pageYOffset;

        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - 120; // accounting for sticky header offset
            const sectionId = current.getAttribute('id');

            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    });
}

/* ==========================================
   PROJECT DISPLAY & DYNAMIC FILTERS
   ========================================== */
function initProjectFilter() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    if (filterButtons.length === 0 || projectCards.length === 0) return;

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Active button class toggle
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            projectCards.forEach(card => {
                const categories = card.getAttribute('data-category').split(' ');
                
                if (filterValue === 'all' || categories.includes(filterValue)) {
                    card.style.display = 'block';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0) scale(1)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(15px) scale(0.95)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 300); // match transition speed
                }
            });
        });
    });
}

/* ==========================================
   CONTACT FORM HANDLER & NETLIFY HOOKS
   ========================================== */
function initContactForm() {
    const form = document.getElementById('portfolio-contact-form');
    if (!form) return;

    const submitBtn = form.querySelector('.btn-submit');
    const submitText = form.querySelector('.btn-submit-text');
    const submitIcon = form.querySelector('.btn-submit-icon');
    const formFeedback = document.getElementById('form-feedback');

    form.addEventListener('submit', (e) => {
        // If local validation fails
        if (!form.checkValidity()) {
            return; // Let standard browser validation display errors
        }

        // Netlify forms are submitted via standard POST, but we can intercept it with AJAX
        // for an ultra-premium dynamic feedback experience without page reload!
        e.preventDefault();

        // Loading State
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.7';
        if (submitText) submitText.textContent = 'Sending Message...';
        if (submitIcon) {
            submitIcon.setAttribute('data-lucide', 'loader-2');
            submitIcon.classList.add('spin-animation');
            if (typeof lucide !== 'undefined') lucide.createIcons();
        }

        const formData = new FormData(form);

        fetch('/', {
            method: 'POST',
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams(formData).toString()
        })
        .then(() => {
            // Success Feedback State
            showFeedback('success', '✨ Thank you! Your message has been sent successfully. I will get back to you shortly.');
            form.reset();
        })
        .catch(error => {
            // Error Feedback State
            showFeedback('error', '⚠️ Network error! Please try again or reach out directly at prakashcodex@gmail.com.');
            console.error('Netlify Form Submit Error:', error);
        })
        .finally(() => {
            // Revert Button
            submitBtn.disabled = false;
            submitBtn.style.opacity = '1';
            if (submitText) submitText.textContent = 'Send Message';
            if (submitIcon) {
                submitIcon.setAttribute('data-lucide', 'send');
                submitIcon.classList.remove('spin-animation');
                if (typeof lucide !== 'undefined') lucide.createIcons();
            }
        });
    });

    function showFeedback(type, message) {
        if (!formFeedback) return;
        formFeedback.className = `form-feedback ${type}`;
        formFeedback.textContent = message;
        formFeedback.style.display = 'block';

        // Auto hide after 6 seconds
        setTimeout(() => {
            formFeedback.style.opacity = '0';
            setTimeout(() => {
                formFeedback.style.display = 'none';
                formFeedback.style.opacity = '1';
            }, 500);
        }, 6000);
    }
}
