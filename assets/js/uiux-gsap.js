/************************************** UI/UX Services *******************************/
jQuery(function ($) {
    const $section = $('.uiux-services');
    if (!$section.length) return;

    const $carousel = $section.find('.uiux-services__carousel');
    const $prevBtn = $section.find('.uiux-services__arrow--prev');
    const $nextBtn = $section.find('.uiux-services__arrow--next');
    const CARD = '.uiux-services__card';
    const isDesktop = () => window.innerWidth >= 768;

    /* ---------- Reveal on scroll ---------- */
    $section.addClass('js-anim');
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries, io) {
            if (entries[0].isIntersecting) {
                $section.addClass('is-visible');
                io.disconnect();
            }
        }, { threshold: 0.15 }).observe($section[0]);
    } else {
        $section.addClass('is-visible');
    }

    /* ---------- Duplicate cards BEFORE Owl initializes ----------
       Originals stay focusable; duplicates are hidden from assistive tech. */
    const $originals = $carousel.children(CARD);
    $originals.attr('tabindex', 0);

    const $copy = $originals.clone(false).removeClass('is-active')
        .attr({ 'aria-hidden': 'true', tabindex: -1 });
    $carousel.append($copy.clone(false)).append($copy.clone(false));

    /* ---------- Helpers ---------- */
    function expandCard($target) {
        if (!$target || !$target.length) return;
        $carousel.find(CARD).removeClass('is-active');
        $target.addClass('is-active');
    }


    function activateCurrent(position, owlInstance) {   // <- owlInstance must be here
        const owl = owlInstance || $carousel.data('owl.carousel');
        if (!owl) return;
        const pos = position === undefined ? owl.current() : position;
        expandCard(owl.$stage.children().eq(pos).find(CARD));
    }

    // Owl's own clones: hide from screen readers / tab order
    function hideClonesFromAT() {
        $carousel.find('.owl-item.cloned')
            .attr('aria-hidden', 'true')
            .find(CARD).attr('tabindex', -1);
    }

    /* ---------- Owl init ---------- */
    let isDragging = false;

    $carousel.owlCarousel({
        loop: true,
        items: 1,            // irrelevant with autoWidth; keeps clone count sane
        margin: 18,
        autoWidth: true,
        slideBy: 1,
        nav: false,
        dots: false,
        mouseDrag: true,
        touchDrag: true,
        smartSpeed: 800,
        dragEndSpeed: 800,
        fluidSpeed: 800,
        slideTransition: 'cubic-bezier(0.25, 1, 0.5, 1)',
        center: false,
        responsive: {
            // Mobile (below tablet): centered tile with neighbours peeking
            0: { center: true, margin: 12 },
            // Tablet and up: left-aligned, bleeding to the right
            768: { center: false, margin: 18 }
        },

        onInitialized: function (e) {
            hideClonesFromAT();
            activateCurrent(undefined, e.relatedTarget);
            requestAnimationFrame(function () { activateCurrent(); });
        },

        // Owl measures card widths during a refresh. Measure with every card
        // collapsed and with transitions off, otherwise the active card's
        // expanded width corrupts Owl's coordinates.
        onRefresh: function () {
            $section.addClass('is-measuring');
            $carousel.find(CARD).removeClass('is-active');
        },
        onRefreshed: function (e) {
            hideClonesFromAT();
            activateCurrent(undefined, e.relatedTarget);
            requestAnimationFrame(function () {
                $section.removeClass('is-measuring');
            });
        },

        // Fires the moment the target position changes (arrow, drag, loop)
        onChanged: function (e) {
            if (e.property && e.property.name === 'position') {
                activateCurrent(e.property.value);
            }
        }
    });

    /* ---------- Arrows ---------- */
    $prevBtn.on('click', function () {
        $carousel.trigger('prev.owl.carousel', [750]);
    });

    $nextBtn.on('click', function () {
        $carousel.trigger('next.owl.carousel', [750]);
    });

    /* ---------- Drag guard (don't treat a drag-end as a click) ---------- */
    $carousel.on('drag.owl.carousel', function () {
        isDragging = true;
    });
    $carousel.on('dragged.owl.carousel', function () {
        setTimeout(function () { isDragging = false; }, 50);
    });

    /* ---------- Hover (with intent delay), click, keyboard ---------- */
    let hoverTimer;

    $carousel.on('mouseenter', CARD, function () {
        if (!isDesktop() || isDragging) return;
        const $card = $(this);
        clearTimeout(hoverTimer);
        if ($card.hasClass('is-active')) return;
        hoverTimer = setTimeout(function () { expandCard($card); }, 120);
    });

    $carousel.on('mouseleave', function () {
        clearTimeout(hoverTimer);
        if (isDesktop() && !isDragging) activateCurrent();
    });

    $carousel.on('click', CARD, function () {
        if (!isDesktop() || isDragging) return;
        clearTimeout(hoverTimer);
        expandCard($(this));
    });

    $carousel.on('focusin', CARD, function () {
        if (isDesktop()) expandCard($(this));
    });
});
/************************************** UI/UX Services *******************************/


/************************************** UI/UX Capabilities *******************************/
jQuery(function ($) {
    const $section = $('.uiux-capabilities');
    if (!$section.length) return;

    const $carousel = $section.find('.uiux-capabilities__carousel');
    const $prevBtn = $section.find('.uiux-capabilities__arrow--prev');
    const $nextBtn = $section.find('.uiux-capabilities__arrow--next');

    // Pre-clone cards so wide screens always have full loop coverage on the right
    const $originalCards = $carousel.children('.uiux-capabilities__card').clone(false);
    $carousel.append($originalCards.clone(false));
    $carousel.append($originalCards.clone(false));

    $carousel.owlCarousel({
        loop: true,
        items: 12,
        margin: 22,
        autoWidth: true,
        slideBy: 1,
        nav: false,
        dots: false,
        mouseDrag: true,
        touchDrag: true,
        autoplay: true,
        autoplayTimeout: 3500,
        autoplaySpeed: 750,
        smartSpeed: 750,
        dragEndSpeed: 650,
        fluidSpeed: 750,
        slideTransition: 'cubic-bezier(0.25, 1, 0.5, 1)',
        autoplayHoverPause: true,
        responsive: {
            0: {
                margin: 16
            },
            768: {
                margin: 22
            }
        }
    });

    // Manual Arrow Controls
    $prevBtn.on('click', function () {
        $carousel.trigger('prev.owl.carousel', [750]);
    });

    $nextBtn.on('click', function () {
        $carousel.trigger('next.owl.carousel', [750]);
    });
});

/************************************** UI/UX Capabilities *******************************/


/************************************** UI/UX Portfolio *******************************/
jQuery(function ($) {
    const $section = $('.uiux-portfolio');
    if (!$section.length) return;

    const $carousel = $section.find('.uiux-portfolio__carousel');
    const $filters = $section.find('.uiux-portfolio__filter');

    // Keep one clean copy of the original 5 cards
    const $masterCards = $carousel.children('.uiux-portfolio__card').clone(false);

    function initPortfolioCarousel(filterCategory) {
        if ($carousel.hasClass('owl-loaded')) {
            $carousel.trigger('destroy.owl.carousel');
            $carousel.removeClass('owl-loaded owl-drag');
        }

        const $filtered = filterCategory === 'all'
            ? $masterCards.clone(false)
            : $masterCards.filter('[data-category="' + filterCategory + '"]').clone(false);

        const count = $filtered.length;
        const canLoop = count > 2; // Only loop/autoplay when there are 3+ unique cards

        $carousel.empty().append($filtered);

        $carousel.owlCarousel({
            loop: canLoop,
            items: count,
            margin: 24,
            autoWidth: true,
            slideBy: 1,
            nav: false,
            dots: false,
            mouseDrag: count > 1,
            touchDrag: count > 1,
            autoplay: canLoop,
            autoplayTimeout: 4000,
            autoplaySpeed: 750,
            smartSpeed: 750,
            dragEndSpeed: 650,
            fluidSpeed: 750,
            slideTransition: 'cubic-bezier(0.25, 1, 0.5, 1)',
            autoplayHoverPause: true,
            responsive: {
                0: {
                    margin: 16
                },
                768: {
                    margin: 24
                }
            }
        });
    }

    // Initial render ("All" - shows all 5 unique projects)
    initPortfolioCarousel('all');

    // Category filter click handler
    $filters.on('click', function () {
        const $btn = $(this);
        if ($btn.hasClass('is-active')) return;

        $filters.removeClass('is-active').attr('aria-selected', 'false');
        $btn.addClass('is-active').attr('aria-selected', 'true');

        initPortfolioCarousel($btn.data('filter'));
    });
});

/************************************** UI/UX Portfolio *******************************/

/************************************** UI/UX Design-Solutions *******************************/
jQuery(function ($) {
    var $section = $('.uiux-design-solutions');
    if (!$section.length) return;

    var $owl = $section.find('.uiux-design-solutions__owl');
    var $listItems = $section.find('.uiux-design-solutions__list > li');
    var $buttons = $section.find('.uiux-design-solutions__item');

    $owl.owlCarousel({
        items: 1,
        loop: false,
        mouseDrag: false,
        touchDrag: true,
        dots: false,
        nav: false,
        smartSpeed: 900,
        animateIn: 'uiux-ds-in',
        animateOut: 'uiux-ds-out'
    });

    function setActiveItem(index) {
        var $activeBtn = $buttons.filter('[data-index="' + index + '"]');

        $listItems.removeClass('is-active');
        $buttons.removeClass('is-active').removeAttr('aria-current');

        $activeBtn.addClass('is-active').attr('aria-current', 'true');
        $activeBtn.closest('li').addClass('is-active');
    }

    // Set initial active state on the first <li>
    setActiveItem(0);

    $buttons.on('click', function () {
        var index = $(this).data('index');
        $owl.trigger('to.owl.carousel', [index, 750]);
        setActiveItem(index);

        if (window.innerWidth < 992) {
            var top = $owl[0].getBoundingClientRect().top;
            if (top < 0 || top > window.innerHeight * 0.4) {
                $owl[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    });

    $owl.on('changed.owl.carousel', function (event) {
        if (event.item) setActiveItem(event.item.index);
    });
});
/************************************** UI/UX Design-Solutions *******************************/


/************************************** UI/UX Re-design *******************************/
jQuery(function ($) {
    const $section = $('.uiux-redesign');
    if (!$section.length) return;

    const $compare = $section.find('.uiux-redesign__compare');
    const $range = $section.find('.uiux-redesign__range');

    function updatePosition(value) {
        const clamped = Math.max(0, Math.min(100, Number(value)));
        $compare[0].style.setProperty('--pos', clamped + '%');
    }

    // Set initial split position from data-initial (76%)
    updatePosition($compare.data('initial') || 76);

    $range.on('input change', function () {
        updatePosition(this.value);
    });

    $range.on('mousedown touchstart', function () {
        $compare.addClass('is-dragging');
    });

    $(window).on('mouseup touchend touchcancel', function () {
        $compare.removeClass('is-dragging');
    });
});

/************************************** UI/UX Re-design *******************************/


/************************************** UI/UX Responsive *******************************/
 jQuery(function ($) {
    const $section = $('.uiux-responsive');
    if (!$section.length) return;

    const $title = $section.find('.uiux-responsive__title');
    const $tabs = $section.find('.uiux-responsive__tab');
    const $track = $section.find('.uiux-responsive__track');
    const $device = $section.find('.uiux-responsive__device');
    const $screens = $section.find('.uiux-responsive__screen-img');

    const modes = ['desktop', 'tablet', 'mobile'];

    let activeIndex = 0;
    let manualOverrideUntil = 0;
    let isDraggingTrack = false;

    // Dynamically calculate the exact horizontal center % of each pill relative to the full-width track
    function getTabCenters() {
        const trackRect = $track[0].getBoundingClientRect();
        if (!trackRect.width) return [27, 50, 73];

        return modes.map(function (modeName) {
            const $tab = $tabs.filter('[data-device="' + modeName + '"]');
            if (!$tab.length) return 50;
            const tabRect = $tab[0].getBoundingClientRect();
            const tabCenter = tabRect.left + (tabRect.width / 2);
            const percent = ((tabCenter - trackRect.left) / trackRect.width) * 100;
            return Math.max(0, Math.min(100, percent));
        });
    }

    function setDeviceByIndex(index, customProgress) {
        const clampedIndex = Math.max(0, Math.min(modes.length - 1, index));
        const modeName = modes[clampedIndex];
        const centers = getTabCenters();
        const progress = typeof customProgress === 'number' ? customProgress : centers[clampedIndex];

        $section[0].style.setProperty('--progress', progress + '%');

        if (activeIndex === clampedIndex) return;
        activeIndex = clampedIndex;

        $tabs.removeClass('is-active').attr('aria-selected', 'false');
        $tabs.filter('[data-device="' + modeName + '"]')
            .addClass('is-active')
            .attr('aria-selected', 'true');

        $device.attr('data-mode', modeName);

        $screens.removeClass('is-active');
        $screens.filter('[data-screen="' + modeName + '"]').addClass('is-active');
    }

    // 1. Tab Click Handler
    $tabs.on('click', function () {
        const device = $(this).data('device');
        const targetIndex = modes.indexOf(device);

        manualOverrideUntil = Date.now() + 1600;
        setDeviceByIndex(targetIndex);
    });

    // 2. Draggable Track Dot & Track Click (Mouse + Touch)
    function getPercentFromClientX(clientX) {
        const centers = getTabCenters();
        const rect = $track[0].getBoundingClientRect();
        const raw = ((clientX - rect.left) / rect.width) * 100;
        return Math.max(centers[0], Math.min(centers[centers.length - 1], raw));
    }

    function getNearestModeIndex(percent) {
        const centers = getTabCenters();
        let nearestIndex = 0;
        let minDistance = Math.abs(percent - centers[0]);

        for (let i = 1; i < centers.length; i++) {
            const dist = Math.abs(percent - centers[i]);
            if (dist < minDistance) {
                minDistance = dist;
                nearestIndex = i;
            }
        }
        return nearestIndex;
    }

    function handleTrackMove(clientX) {
        const percent = getPercentFromClientX(clientX);
        const nearestIndex = getNearestModeIndex(percent);
        manualOverrideUntil = Date.now() + 1600;
        setDeviceByIndex(nearestIndex, percent);
    }

    function handleTrackRelease(clientX) {
        if (!isDraggingTrack) return;
        isDraggingTrack = false;
        $track.removeClass('is-dragging');

        const percent = getPercentFromClientX(clientX);
        const nearestIndex = getNearestModeIndex(percent);
        manualOverrideUntil = Date.now() + 1600;
        setDeviceByIndex(nearestIndex);
    }

    $track.on('mousedown', function (e) {
        if (e.button !== 0) return;
        e.preventDefault();
        isDraggingTrack = true;
        $track.addClass('is-dragging');
        handleTrackMove(e.clientX);
    });

    $(window).on('mousemove', function (e) {
        if (!isDraggingTrack) return;
        handleTrackMove(e.clientX);
    });

    $(window).on('mouseup', function (e) {
        if (!isDraggingTrack) return;
        handleTrackRelease(e.clientX);
    });

    $track.on('touchstart', function (e) {
        const touch = e.originalEvent.touches[0];
        if (!touch) return;
        isDraggingTrack = true;
        $track.addClass('is-dragging');
        handleTrackMove(touch.clientX);
    });

    $(window).on('touchmove', function (e) {
        if (!isDraggingTrack) return;
        const touch = e.originalEvent.touches[0];
        if (touch) handleTrackMove(touch.clientX);
    });

    $(window).on('touchend touchcancel', function (e) {
        if (!isDraggingTrack) return;
        const touch = e.originalEvent.changedTouches[0];
        handleTrackRelease(touch ? touch.clientX : 0);
    });

    // 3. Scroll-Linked Progression
    let ticking = false;
    function onScroll() {
        if (window.innerWidth < 768 || isDraggingTrack || Date.now() < manualOverrideUntil) return;

        const rect = $section[0].getBoundingClientRect();
        const titleOffset = $title.length ? $title[0].offsetHeight : 0;
        const scrollableDistance = $section[0].offsetHeight - window.innerHeight - titleOffset;
        if (scrollableDistance <= 0) return;

        const rawProgress = (-rect.top - titleOffset) / scrollableDistance;
        const clamped = Math.max(0, Math.min(1, rawProgress));

        if (clamped < 0.34) {
            setDeviceByIndex(0);
        } else if (clamped < 0.68) {
            setDeviceByIndex(1);
        } else {
            setDeviceByIndex(2);
        }
    }

    function syncAlignment() {
        const centers = getTabCenters();
        $section[0].style.setProperty('--progress', centers[activeIndex] + '%');
    }

    $(window).on('scroll', function () {
        if (!ticking) {
            window.requestAnimationFrame(function () {
                onScroll();
                ticking = false;
            });
            ticking = true;
        }
    });

    $(window).on('resize load', syncAlignment);
    syncAlignment();
});
/************************************** UI/UX Responsive *******************************/

/************************************** UI/UX PROCESS *******************************/
 (() => {
    const showcase = document.getElementById('uiuxProcess');
    const stage = document.getElementById('uiuxProcessStage');
    if (!showcase || !stage) return;

    const band = showcase.querySelector('.uiux-process__band');
    const panels = Array.from(showcase.querySelectorAll('.uiux-process__slide'));
    const steps = Array.from(showcase.querySelectorAll('.uiux-process__step'));
    const prevBtn = showcase.querySelector('.uiux-process__arrow--prev');
    const nextBtn = showcase.querySelector('.uiux-process__arrow--next');
    const total = panels.length;
    if (!total) return;

    // Pre-decode all SVGs/images up front so first mobile swipe never stalls
    panels.forEach(p => {
        p.querySelectorAll('img').forEach(img => {
            if (img.decode) img.decode().catch(() => { });
        });
    });

    const mqMobile = window.matchMedia('(max-width: 991.98px)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    // ---- TUNE THESE ----
    const SEGMENT_SVH = { desktop: 55, mobile: 50 };
    const SPEED = { desktop: 1.15 };
    // --------------------

    // Cached layout metrics (avoids layout thrashing during scroll)
    let stickyTop = 0;
    let totalDistance = 1;
    let isTicking = false;
    let activeStep = -1;

    function syncStep(active) {
        if (prevBtn) prevBtn.disabled = active === 0;
        if (nextBtn) nextBtn.disabled = active === total - 1;

        if (activeStep === active) return;
        activeStep = active;

        if (band) {
            band.classList.toggle('is-even', active % 2 === 1);
        }

        if (mqMobile.matches) {
            panels.forEach((panel, i) => {
                const isMatch = i === active;
                panel.style.clipPath = '';
                panel.style.zIndex = isMatch ? '2' : '1';
                panel.classList.toggle('is-active', isMatch);
                panel.inert = !isMatch;
            });
        }

        steps.forEach((step, idx) => {
            const isMatch = idx === active;
            step.classList.toggle('is-active', isMatch);
            step.inert = !isMatch;
        });
    }

    function setup() {
        const key = mqMobile.matches ? 'mobile' : 'desktop';
        showcase.style.height = ((total - 1) * SEGMENT_SVH[key] + 100) + 'svh';
        stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
        totalDistance = Math.max(1, showcase.offsetHeight - stage.offsetHeight);

        if (window.AOS) {
            AOS.refresh();
        }
    }

    function updateStack() {
        isTicking = false;

        const rect = showcase.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, (stickyTop - rect.top) / totalDistance));
        const phase = progress * (total - 1);

        // Hysteresis buffer (0.12) prevents iOS momentum bounce from flickering between steps
        let active = activeStep;
        if (active === -1) {
            active = Math.min(total - 1, Math.floor(phase + 0.5));
        } else if (phase > active + 0.62) {
            active = Math.min(total - 1, Math.floor(phase + 0.38));
        } else if (phase < active - 0.62) {
            active = Math.max(0, Math.ceil(phase - 0.38));
        }

        if (!mqMobile.matches) {
            const speed = SPEED.desktop;
            const reduced = mqReduced.matches;

            panels.forEach((panel, i) => {
                let cover = i === 0 ? 1 : Math.max(0, Math.min(1, (phase - (i - 1)) * speed));
                if (reduced) cover = i <= active ? 1 : 0;

                panel.classList.toggle('is-active', i === active);
                panel.style.zIndex = String(i + 1);
                panel.style.clipPath = `inset(${((1 - cover) * 100).toFixed(2)}% 0px 0px 0px)`;
                panel.inert = i !== active;
            });
        }

        syncStep(active);
    }

    function goToStep(targetIndex) {
        const clamped = Math.max(0, Math.min(total - 1, targetIndex));
        const showcaseTop = window.scrollY + showcase.getBoundingClientRect().top;
        const targetScroll = (showcaseTop - stickyTop) + totalDistance * (clamped / (total - 1));

        window.scrollTo({
            top: targetScroll,
            behavior: 'smooth'
        });
    }

    if (prevBtn) prevBtn.addEventListener('click', () => goToStep(activeStep - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goToStep(activeStep + 1));

    function onScroll() {
        if (!isTicking) {
            isTicking = true;
            requestAnimationFrame(updateStack);
        }
    }

    let lastW = window.innerWidth;
    window.addEventListener('resize', () => {
        if (window.innerWidth !== lastW) {
            lastW = window.innerWidth;
            activeStep = -1;
            setup();
        }
        onScroll();
    });

    window.addEventListener('scroll', onScroll, { passive: true });

    setup();
    updateStack();
})();
/************************************** UI/UX PROCESS - END*******************************/



/************************************** UI/UX WORK *******************************/
jQuery(function ($) {
    const $section = $('.uiux-work');
    if (!$section.length) return;

    const $track = $section.find('.uiux-work__track');
    const $nav = $section.find('.uiux-work__nav');
    const $prevBtn = $section.find('.uiux-work__arrow--prev');
    const $nextBtn = $section.find('.uiux-work__arrow--next');

    const minDesktopCards = Number($track.data('desktop-min')) || 2;
    const totalCards = $track.find('.uiux-work__card').length;
    let isOwlActive = false;

    function syncOwlSlider() {
        const isMobile = window.innerWidth < 768;
        const shouldSlide = isMobile ? totalCards > 1 : totalCards > minDesktopCards;

        if (shouldSlide && !isOwlActive && typeof $.fn.owlCarousel === 'function') {
            $nav.removeAttr('hidden').show();

            $track.addClass('owl-carousel').owlCarousel({
                items: minDesktopCards,
                loop: true,
                margin: 24,
                nav: false,
                dots: false,
                mouseDrag: true,
                touchDrag: true,
                smartSpeed: 650,
                slideTransition: 'cubic-bezier(0.25, 1, 0.5, 1)',
                responsive: {
                    0: {
                        items: 1,
                        margin: 16
                    },
                    768: {
                        items: minDesktopCards,
                        margin: 24
                    }
                }
            });

            isOwlActive = true;
        } else if (!shouldSlide && isOwlActive) {
            $track.trigger('destroy.owl.carousel');
            $track.removeClass('owl-carousel owl-loaded owl-drag owl-grab');
            $nav.attr('hidden', true).hide();
            isOwlActive = false;
        } else if (!shouldSlide) {
            $nav.attr('hidden', true).hide();
        }
    }

    // Top-right manual arrow controls
    $prevBtn.on('click', function () {
        if (isOwlActive) {
            $track.trigger('prev.owl.carousel', [650]);
        }
    });

    $nextBtn.on('click', function () {
        if (isOwlActive) {
            $track.trigger('next.owl.carousel', [650]);
        }
    });

    // Tap-to-reveal overlay on touch devices (works on cloned Owl items too)
    $section.on('click', '.uiux-work__card', function () {
        if (window.matchMedia('(hover: none)').matches) {
            const $card = $(this);
            $section.find('.uiux-work__card').not($card).removeClass('is-active');
            $card.toggleClass('is-active');
        }
    });

    syncOwlSlider();

    let resizeTimer;
    $(window).on('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(syncOwlSlider, 150);
    });
});
/************************************** UI/UX WORK -END*******************************/ 