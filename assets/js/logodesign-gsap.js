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

/************************************** Logo Services Owl Slider *******************************/
/************************************** Logo Services Owl Slider *******************************/
jQuery(function ($) {
    const $section = $('#logoServices');
    if (!$section.length) return;

    const $carousel = $section.find('.logo-services__carousel');
    const $prevBtn = $section.find('.logo-services__arrow--prev');
    const $nextBtn = $section.find('.logo-services__arrow--next');
    const $dots = $section.find('.logo-services__dot');
    const totalSlides = $dots.length;

    function getRealIndex(event) {
        const owl = $carousel.data('owl.carousel');
        if (!owl) return 0;

        const rawIndex = event && event.item && typeof event.item.index === 'number'
            ? event.item.index
            : owl.current();

        if (typeof owl.relative === 'function') {
            return owl.relative(rawIndex);
        }
        return totalSlides ? ((rawIndex % totalSlides) + totalSlides) % totalSlides : 0;
    }

    function syncControls(event) {
        const realIndex = getRealIndex(event);

        $dots.removeClass('is-active').attr('aria-selected', 'false');
        $dots.eq(realIndex).addClass('is-active').attr('aria-selected', 'true');

        // Never lock out arrows when loop is enabled
        $prevBtn.removeClass('is-disabled').prop('disabled', false);
        $nextBtn.removeClass('is-disabled').prop('disabled', false);
    }

    // Bind BEFORE owlCarousel() so initialized.owl.carousel always fires
    $carousel.on('initialized.owl.carousel changed.owl.carousel translated.owl.carousel', syncControls);

    $carousel.owlCarousel({
        loop: true,
        items: 3,
        margin: 22,
        nav: false,
        dots: false,
        mouseDrag: true,
        touchDrag: true,
        smartSpeed: 650,
        slideTransition: 'cubic-bezier(0.22, 1, 0.36, 1)',
        autoplay: true,
        autoplayTimeout: 4500,
        autoplayHoverPause: true,
        responsive: {
            0: { items: 1.30, margin: 14 },
            320: { items: 1.30, margin: 14 },
            400: { items: 1.70, margin: 14 },
            425: { items: 1.70, margin: 14 },
            450: { items: 1.70, margin: 14 },
            500: { items: 1.90, margin: 14 },
            576: { items: 2.30, margin: 16 },
            768: { items: 2.50, margin: 18 },
            800: { items: 2.65, margin: 18 },
            992: { items: 3.30, margin: 18 },
            1100: { items: 3.35, margin: 18 },
            1200: { items: 3.50, margin: 18 },
            1300: { items: 3.50, margin: 18 },
            1400: { items: 4.30, margin: 18 },
            1600: { items: 4.30, margin: 18 },
            1920: { items: 4.50, margin: 18 }
        }
    });

    function goToSlide(action, targetIndex) {
        $carousel.trigger('stop.owl.autoplay');

        if (action === 'prev') {
            $carousel.trigger('prev.owl.carousel', [650]);
        } else if (action === 'next') {
            $carousel.trigger('next.owl.carousel', [650]);
        } else if (action === 'to') {
            const owl = $carousel.data('owl.carousel');
            const dest = owl && typeof owl.normalize === 'function'
                ? owl.normalize(targetIndex, true)
                : targetIndex;
            $carousel.trigger('to.owl.carousel', [dest, 650, true]);
        }

        $carousel.trigger('play.owl.autoplay', [4500]);
    }

    $prevBtn.on('click', function (e) {
        e.preventDefault();
        goToSlide('prev');
    });

    $nextBtn.on('click', function (e) {
        e.preventDefault();
        goToSlide('next');
    });

    $dots.on('click', function (e) {
        e.preventDefault();
        const target = Number($(this).data('index'));
        if (Number.isNaN(target)) return;
        goToSlide('to', target);
    });
});
/************************************** Logo Services Owl Slider - END *******************************/


/************************************** Logo Types Flex Accordion *******************************/
jQuery(function ($) {
    const $section = $('#logoTypes');
    if (!$section.length) return;

    $section.find('.logo-types__row').each(function () {
        const $row = $(this);
        const $cards = $row.find('.logo-types__card');
        const $defaultActive = $cards.first();

        function activate($target) {
            if (window.innerWidth < 992) return;
            $cards.removeClass('is-active');
            $target.addClass('is-active');
        }

        $cards.on('mouseenter focusin', function () {
            activate($(this));
        });

        // Reset back to Wordmark / Combination when mouse leaves the row
        $row.on('mouseleave', function () {
            activate($defaultActive);
        });
    });
});
/************************************** Logo Types Flex Accordion - END *******************************/


/************************************** Logo Portfolio Accordion Deck *******************************/

jQuery(function ($) {
    const $section = $('#logoPortfolio');
    if (!$section.length) return;

    const $panels = $section.find('.logo-portfolio__panel');
    const $prevBtn = $section.find('.logo-portfolio__arrow--prev');
    const $nextBtn = $section.find('.logo-portfolio__arrow--next');
    const total = $panels.length;
    const DECK_MS = 4500;

    let activeIndex = 0;
    let switchTimer = null;
    let autoTimer = null;

    function restartProgress($panel) {
        const $bar = $panel.find('.logo-portfolio__progress > span');
        if (!$bar.length) return;
        $bar.css('animation', 'none');
        void $bar[0].offsetWidth;
        $bar.css('animation', '');
    }

    function scheduleAuto() {
        clearTimeout(autoTimer);
        if (total <= 1) return;
        autoTimer = setTimeout(() => {
            activatePanel(activeIndex + 1, true);
        }, DECK_MS);
    }

    function activatePanel(nextIndex, withVeil = true) {
        if (!total) return;
        const normalized = ((nextIndex % total) + total) % total;
        const $prev = $panels.eq(activeIndex);
        const $next = $panels.eq(normalized);

        activeIndex = normalized;

        $panels
            .removeClass('is-active is-switching is-paused')
            .attr({ 'aria-selected': 'false', tabindex: '-1' });

        $next
            .addClass('is-active')
            .attr({ 'aria-selected': 'true', tabindex: '0' });

        restartProgress($next);

        if (withVeil && !$prev.is($next)) {
            void $next[0].offsetWidth;
            $next.addClass('is-switching');
            clearTimeout(switchTimer);
            switchTimer = setTimeout(() => {
                $next.removeClass('is-switching');
            }, 220);

            if (window.innerWidth < 992) {
                $next[0].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }

        scheduleAuto();
    }

    $panels.on('click', function () {
        activatePanel(Number($(this).data('index')), true);
    });

    $panels.on('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            activatePanel(Number($(this).data('index')), true);
        } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            activatePanel(activeIndex + 1, true);
            $panels.eq(activeIndex).trigger('focus');
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            activatePanel(activeIndex - 1, true);
            $panels.eq(activeIndex).trigger('focus');
        }
    });

    $prevBtn.on('click', function () {
        activatePanel(activeIndex - 1, true);
    });

    $nextBtn.on('click', function () {
        activatePanel(activeIndex + 1, true);
    });

    activatePanel(0, false);
});
/************************************** Logo Portfolio Accordion Deck - END *******************************/
