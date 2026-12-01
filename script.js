document.addEventListener('DOMContentLoaded', () => {
    // 0. Initialize Lenis Smooth Scrolling Engine
    let lenis = null;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (typeof Lenis !== 'undefined' && !reducedMotion) {
        lenis = new Lenis({
            duration: 1.1,                       // Responsive, lag-free smooth deceleration
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Exponential deceleration curve
            orientation: 'vertical',
            gestureOrientation: 'vertical',
            smoothWheel: true,
            wheelMultiplier: 0.92,              // Natural responsive wheel travel without sluggish lag
            touchMultiplier: 1.15,
            infinite: false,
        });

        // Synchronize Lenis with GSAP ScrollTrigger & top scroll progress bar
        const progressBar = document.getElementById('scroll-progress-bar');
        if (progressBar) {
            lenis.on('scroll', ({ progress }) => {
                progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress || 0))})`;
            });
        }

        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
            lenis.on('scroll', ScrollTrigger.update);

            gsap.ticker.add((time) => {
                lenis.raf(time * 1000);
            });

            gsap.ticker.lagSmoothing(0);
        }

        // Pause Lenis while the welcome screen overlay is active
        if (document.body.classList.contains('welcome-active')) {
            lenis.stop();
            const welcomeObserver = new MutationObserver(() => {
                if (!document.body.classList.contains('welcome-active')) {
                    lenis.start();
                    if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
                    welcomeObserver.disconnect();
                }
            });
            welcomeObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
        }

        // Smooth scroll for in-page navigation anchors
        document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
            anchor.addEventListener('click', function (e) {
                const targetId = this.getAttribute('href');
                if (targetId && targetId !== '#') {
                    const targetEl = document.querySelector(targetId);
                    if (targetEl) {
                        e.preventDefault();
                        lenis.scrollTo(targetEl, {
                            offset: -20,
                            duration: 1.35,
                            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
                        });
                    }
                }
            });
        });
    }

    // 0b. Handwritten H1 "Thilakeswaran B" typing/writing effect (respects reduced motion)
    const sketchH1Text = document.getElementById('sketch-h1-text');
    if (sketchH1Text && !reducedMotion) {
        const fullText = "Thilakeswaran B";
        const startTyping = () => {
            sketchH1Text.textContent = '';
            let i = 0;
            const typeNext = () => {
                if (i <= fullText.length) {
                    sketchH1Text.textContent = fullText.slice(0, i);
                    i++;
                    setTimeout(typeNext, 60);
                }
            };
            typeNext();
        };
        if (document.body.classList.contains('welcome-active')) {
            const h1Observer = new MutationObserver(() => {
                if (!document.body.classList.contains('welcome-active')) {
                    startTyping();
                    h1Observer.disconnect();
                }
            });
            h1Observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
        } else {
            startTyping();
        }
    }

    // 1. Smart Smooth Motion Navbar Scroll Effect
    const navbar = document.getElementById('navbar');
    let lastScrollY = window.scrollY;

    if (navbar) {
        window.addEventListener('scroll', () => {
            const currentScrollY = window.scrollY;

            // Add scrolled background glass state
            if (currentScrollY > 40) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }

            // Smart motion: hide on scroll down, reveal on scroll up
            if (currentScrollY > 150 && currentScrollY > lastScrollY) {
                navbar.classList.add('nav-hidden');
            } else {
                navbar.classList.remove('nav-hidden');
            }

            lastScrollY = currentScrollY;
        });
    }

    // 2. Mobile Menu Toggle & Non-Navigational Dropdown Links
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenuBtn.classList.toggle('active');
            navLinks.classList.toggle('active');
        });

        // Reset styles on resize
        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) {
                navLinks.classList.remove('active');
                mobileMenuBtn.classList.remove('active');
            }
        });
    }

    document.querySelectorAll('.has-dropdown, .dropdown-menu a').forEach((el) => {
        el.addEventListener('click', (e) => e.preventDefault());
    });

    // CSP-safe fallback for cert badge images
    document.querySelectorAll('.hz-cert-badge-img').forEach((img) => {
        img.addEventListener('error', () => {
            img.style.display = 'none';
        });
    });

    // 3. GSAP Scrolling Animations
    if (typeof gsap !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        // Hero Content fade and slide up
        gsap.from('.hero-content > *', {
            opacity: 0,
            y: 40,
            duration: 1,
            stagger: 0.12,
            ease: 'power3.out'
        });

        // Hero Image slide in from right
        gsap.from('.hero-avatar', {
            opacity: 0,
            scale: 0.85,
            duration: 1.2,
            ease: 'back.out(1.2)',
            delay: 0.4
        });

        // 4. Horizontal Pinned-Scroll Timelines (Projects, Experience, Certifications)
        const timelineSections = document.querySelectorAll('.hz-timeline-section');

        timelineSections.forEach((section) => {
            const track = section.querySelector('.hz-timeline-track');
            const journeyLine = section.querySelector('.hz-journey-line');
            const items = section.querySelectorAll('.hz-item-card');
            const rail = section.querySelector('.hz-timeline-rail');
            const lead = section.querySelector('.hz-timeline-lead');

            if (!track || !rail || items.length === 0) return;

            const isMobile = window.innerWidth <= 900;

            if (isMobile) {
                // Mobile: clean vertical timeline with natural scrolling and scroll-reveals
                items.forEach((item) => {
                    item.classList.add('is-active');
                    const content = item.querySelector('.hz-item-content');
                    if (content) {
                        gsap.from(content, {
                            scrollTrigger: {
                                trigger: item,
                                start: 'top 88%',
                                toggleActions: 'play none none none'
                            },
                            opacity: 0,
                            y: 20,
                            duration: 0.5,
                            ease: 'power2.out'
                        });
                    }
                });
                return;
            }

            const isRTL = section.classList.contains('hz-timeline-rtl') || section.getAttribute('data-direction') === 'rtl';

            // Dynamically size rail and track tightly around actual cards so the center line ends right at the last card
            let maxCardSpan = 0;
            const rowTop = section.querySelector('.hz-row-top');
            const rowBottom = section.querySelector('.hz-row-bottom');
            if (rowTop) maxCardSpan = Math.max(maxCardSpan, rowTop.scrollWidth);
            if (rowBottom) maxCardSpan = Math.max(maxCardSpan, rowBottom.scrollWidth);

            items.forEach((item) => {
                const right = item.offsetLeft + item.offsetWidth;
                if (right > maxCardSpan) maxCardSpan = right;
            });

            // Generous end buffer so the arrow reaches comfortably past the last card to the end dot
            const endBuffer = 260;
            const totalRailWidth = Math.max(maxCardSpan + endBuffer, window.innerWidth * 0.85);
            rail.style.width = `${totalRailWidth}px`;
            rail.style.minWidth = `${totalRailWidth}px`;

            const leadWidth = lead ? lead.offsetWidth : 320;
            const totalTrackWidth = leadWidth + totalRailWidth + 160;
            track.style.width = `${totalTrackWidth}px`;
            track.style.minWidth = `${totalTrackWidth}px`;

            // Calculate precise travel distance so full track, last card, and end arrow slide completely into view
            const getTravelDistance = () => {
                const distance = track.scrollWidth - window.innerWidth + 80;
                return -Math.max(0, distance);
            };

            // Initial position for RTL: start shifted to right edge so lead & first role appear on arrival
            if (isRTL) {
                gsap.set(track, { x: () => getTravelDistance() });
            }

            // Master Timeline: scrub: 1 gives crisp, lag-free ScrollTrigger smoothing
            const masterTl = gsap.timeline({
                scrollTrigger: {
                    trigger: section,
                    start: 'top top',
                    end: 'bottom bottom',
                    scrub: 1,
                    invalidateOnRefresh: true,
                }
            });

            // -------------------------------------------------------------
            // PHASE 1: Gentle Entry Buffer (0.00 to 0.06)
            // When user arrives, section locks full-page smoothly.
            // -------------------------------------------------------------

            // -------------------------------------------------------------
            // PHASE 2: Active Motion (0.06 to 0.88)
            // Track slides and the center journey arrow moves leisurely across
            // the rail, giving ample, slow-paced time to absorb each card!
            // LTR tracks slide from 0 to -distance.
            // RTL tracks slide from -distance to 0 (Right to Left flow)!
            // -------------------------------------------------------------
            masterTl.fromTo(track, 
                { x: () => (isRTL ? getTravelDistance() : 0) }, 
                {
                    x: () => (isRTL ? 0 : getTravelDistance()),
                    ease: 'none',
                    force3D: true,
                    duration: 0.82,
                },
                0.06
            );

            if (journeyLine) {
                masterTl.fromTo(journeyLine,
                    { width: '0%' },
                    {
                        width: '100%',
                        ease: 'none',
                        duration: 0.82,
                    },
                    0.06
                );
            }

            // Milestone items activate progressively across the wider duration
            const count = items.length;
            items.forEach((item, index) => {
                const stem = item.querySelector('.hz-stem');
                const dot = item.querySelector('.hz-dot');
                const arrow = item.querySelector('.hz-arrow');
                const content = item.querySelector('.hz-item-content');

                if (reducedMotion) {
                    if (journeyLine) gsap.set(journeyLine, { width: '100%' });
                    if (stem) gsap.set(stem, { scaleY: 1 });
                    if (dot) gsap.set(dot, { scale: 1 });
                    if (arrow) gsap.set(arrow, { scale: 1 });
                    if (content) gsap.set(content, { opacity: 1, scale: 1 });
                    return;
                }

                if (stem) gsap.set(stem, { scaleY: 0 });
                if (dot) gsap.set(dot, { scale: 0 });
                if (arrow) gsap.set(arrow, { scale: 0 });
                if (content) gsap.set(content, { opacity: 0.75, scale: 0.98 });

                // Spreads milestones comfortably across the 0.08 to 0.84 progression
                const itemTime = count <= 1 ? 0.15 : 0.08 + (index / (count - 1)) * 0.74;

                if (dot) {
                    masterTl.to(dot, {
                        scale: 1,
                        duration: 0.1,
                        ease: 'power2.out'
                    }, itemTime);
                }

                if (stem) {
                    masterTl.to(stem, {
                        scaleY: 1,
                        duration: 0.11,
                        ease: 'power2.out'
                    }, itemTime + 0.01);
                }

                if (arrow) {
                    masterTl.to(arrow, {
                        scale: 1,
                        duration: 0.1,
                        ease: 'power2.out'
                    }, itemTime + 0.02);
                }

                if (content) {
                    masterTl.to(content, {
                        opacity: 1,
                        scale: 1,
                        duration: 0.12,
                        ease: 'power2.out',
                        onStart: () => item.classList.add('is-active'),
                        onReverseComplete: () => item.classList.remove('is-active')
                    }, itemTime + 0.02);
                }
            });

            // -------------------------------------------------------------
            // PHASE 3: Exit Hold / Dwell Buffer (0.88 to 1.00)
            // Holds the final completed state cleanly before unpinning.
            // -------------------------------------------------------------
            masterTl.to({}, { duration: 0.12 }, 0.88);
        });

        // 5. Smooth Scrubbed ScrollTrigger Reveals & Parallax (respects reduced motion)
        if (!reducedMotion) {
            gsap.timeline({
                scrollTrigger: {
                    scrub: 1,
                    trigger: '#hero-section',
                    start: 'top top',
                    end: 'bottom top',
                }
            }).to('.sketch-doodles', {
                y: 55,
                ease: 'none',
                force3D: true,
            });

            gsap.utils.toArray('.hz-timeline-lead, .thank-you-frame-wrap, .thankyou-cta-wrap').forEach((el) => {
                gsap.timeline({
                    scrollTrigger: {
                        scrub: 1,
                        trigger: el,
                        start: 'top 90%',
                        end: 'bottom 30%',
                    }
                }).fromTo(
                    el,
                    { opacity: 0.15, y: 24 },
                    { opacity: 1, y: 0, ease: 'power2.out', force3D: true, duration: 0.5 }
                );
            });
        }

        // Refresh triggers on resize and asset load
        window.addEventListener('resize', () => ScrollTrigger.refresh());
        window.addEventListener('load', () => ScrollTrigger.refresh());
    }
});

