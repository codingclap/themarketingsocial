/************************************** Logo Hero Owl Slider (Single 4.5s Clock) *******************************/
jQuery(function ($) {
    const $section = $('#logoHero');
    if (!$section.length) return;

    // Pass the real navbar height to CSS, so the hero fits in the space below it
    const nav = document.getElementById('navbar-shadow-fixed');
    if (nav) {
        const setNavHeight = () => {
            // Skip while the mobile menu is open, otherwise the hero would jump
            if (nav.querySelector('.navbar-collapse.show, .collapsing')) return;
            $section[0].style.setProperty('--nav-h', `${nav.offsetHeight}px`);
            $section.toggleClass('has-fixed-nav', getComputedStyle(nav).position === 'fixed');
        };
        setNavHeight();
        new ResizeObserver(setNavHeight).observe(nav);
    }

    const $carousel = $section.find('.logo-hero__carousel');
    const $bgImages = $section.find('.logo-hero__bg-img');
    const $brandDisplay = $section.find('.logo-hero__brand-display').addClass('is-manual');
    const $logos = $brandDisplay.find('.logo-hero__brand-logo');
    const $mist = $section.find('.logo-hero__mist');

    const SLIDE_MS = 4500; // Must match --slide-dur: 4.5s
    const totalSlides = $bgImages.length;

    let currentIndex = -1;
    let cycleTimer = null;

    function triggerMist() {
        if (!$mist.length) return;
        $mist.removeClass('is-pulsing');
        void $mist[0].offsetWidth;
        $mist.addClass('is-pulsing');
    }

    function restartProgressBar($activeThumbs) {
        const $bars = $section.find('.logo-hero__thumb-progress');
        $bars.css('animation', 'none');
        $activeThumbs.find('.logo-hero__thumb-progress').each(function () {
            void this.offsetWidth;
            this.style.animation = '';
        });
    }

    function syncLogos(nextIndex, prevIndex, isManual) {
        const next = $logos[nextIndex];

        $logos.each(function (i) {
            if (this === next) return;

            // Auto-advance: let the previous logo finish its own glide-out
            if (!isManual && i === prevIndex) return;

            // Manual jump: glide out from wherever the logo is right now
            if (isManual && this.classList.contains('is-active')) {
                const now = getComputedStyle(this);
                const from = { opacity: now.opacity, transform: now.transform };
                this.classList.remove('is-active');
                this.animate(
                    [from, { opacity: 0, transform: 'translate3d(-140px, 0, 0)' }],
                    { duration: 450, easing: 'ease' }
                );
                return;
            }

            this.classList.remove('is-active');
        });

        if (!next) return;

        next.getAnimations().forEach(animation => animation.cancel());
        next.classList.remove('is-active');
        void next.offsetWidth;
        next.classList.add('is-active');
    }

    function startCycle(nextIndex, isManual = false) {
        clearTimeout(cycleTimer);

        const prevIndex = currentIndex;
        currentIndex = nextIndex;

        // 1. Highlight active thumbnail + restart 4.5s progress bar
        $section.find('.logo-hero__thumb').removeClass('is-active');
        const $activeThumbs = $section.find(`.logo-hero__thumb[data-bg="${nextIndex}"]`).addClass('is-active');
        restartProgressBar($activeThumbs);

        // 2. Mist + layered background crossfade
        triggerMist();
        const $nextBg = $bgImages.eq(nextIndex);
        const $prevBg = $bgImages.eq(prevIndex >= 0 ? prevIndex : nextIndex).not($nextBg);
        $bgImages.removeClass('is-prev');
        $bgImages.not($nextBg).not($prevBg).removeClass('is-active');
        $prevBg.addClass('is-prev');

        if ($nextBg.length) {
            $nextBg.removeClass('is-active');
            void $nextBg[0].offsetWidth;
            $nextBg.addClass('is-active');
        }

        // 3. Logo synced to the same tick as BG
        syncLogos(nextIndex, prevIndex, isManual);

        // 4. Single source of truth for auto-advance
        cycleTimer = setTimeout(() => {
            const upcoming = (currentIndex + 1) % totalSlides;
            if (window.innerWidth < 1200) {
                $carousel.trigger('to.owl.carousel', [upcoming, 550, true]);
            }
            startCycle(upcoming);
        }, SLIDE_MS);
    }

    $carousel.owlCarousel({
        loop: true,
        items: 5,
        margin: 16,
        nav: false,
        dots: false,
        mouseDrag: true,
        touchDrag: true,
        smartSpeed: 650,
        autoplay: false,
        responsive: {
            0: { items: 5, stagePadding: 0, margin: 6, loop: false, mouseDrag: true },
            576: { items: 5, stagePadding: 0, margin: 8, loop: false, mouseDrag: true },
            992: { items: 4, stagePadding: 40, margin: 14 },
            1200: { items: 5, stagePadding: 0, margin: 18, loop: false, mouseDrag: false }
        }
    });

    // Manual click -> jump & reset single 4.5s clock
    $section.on('click', '.logo-hero__thumb', function (e) {
        e.preventDefault();
        this.blur();
        $carousel.find('.owl-stage-outer').scrollLeft(0);

        const bgIndex = Number($(this).data('bg'));
        // Re-clicking the live slide would flash it to black, so ignore it
        if (bgIndex === currentIndex) return;
        startCycle(bgIndex, true);

        if (window.innerWidth < 1200) {
            $carousel.trigger('to.owl.carousel', [bgIndex, 550, true]);
        }
    });

    // Mobile/tablet drag sync
    $carousel.on('translated.owl.carousel', function () {
        const $firstActive = $carousel.find('.owl-item.active').first().find('.logo-hero__thumb');
        if ($firstActive.length && window.innerWidth < 1200) {
            const bgIndex = Number($firstActive.data('bg'));
            if (bgIndex !== currentIndex) {
                startCycle(bgIndex, true);
            }
        }
    });

    // Initial load
    startCycle(0);
});
/************************************** Logo Hero Owl Slider - END *******************************/