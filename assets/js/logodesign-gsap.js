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
    const $deck = $section.find('.logo-portfolio__deck');
    const $prevBtn = $section.find('.logo-portfolio__arrow--prev');
    const $nextBtn = $section.find('.logo-portfolio__arrow--next');
    const total = $panels.length;
    const DECK_MS = 4500;
    const MOBILE_MQ = window.matchMedia('(max-width: 991.98px)');

    let activeIndex = 0;
    let switchTimer = null;
    let autoTimer = null;
    let inView = !('IntersectionObserver' in window);

    function syncMobileDeckHeight() {
        if (!MOBILE_MQ.matches) {
            $deck.css('min-height', '');
            return;
        }
        // Reserve space so expanding/collapsing a panel doesn't push the page down
        const currentH = $deck.outerHeight();
        if (currentH) {
            $deck.css('min-height', currentH + 'px');
        }
    }

    function restartProgress($panel) {
        const $bar = $panel.find('.logo-portfolio__progress > span');
        if (!$bar.length) return;
        $bar.css('animation', 'none');
        void $bar[0].offsetWidth;
        $bar.css('animation', '');
    }

    function scheduleAuto() {
        clearTimeout(autoTimer);
        if (total <= 1 || !inView) return;
        autoTimer = setTimeout(() => {
            activatePanel(activeIndex + 1, true, false);
        }, DECK_MS);
    }

    // byUser is true only for a click, tap or key press
    function activatePanel(nextIndex, withVeil = true, byUser = false) {
        if (!total) return;
        const normalized = ((nextIndex % total) + total) % total;
        const $prev = $panels.eq(activeIndex);
        const $next = $panels.eq(normalized);
        const prevScrollY = MOBILE_MQ.matches ? window.scrollY : null;

        syncMobileDeckHeight();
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
        }

        // Preserve scroll position on mobile unless the user explicitly clicked a panel
        if (prevScrollY !== null && !byUser) {
            requestAnimationFrame(() => {
                window.scrollTo({ top: prevScrollY, behavior: 'instant' });
            });
        }

        scheduleAuto();
    }

    $panels.on('click', function () {
        activatePanel(Number($(this).data('index')), true, true);
    });

    $panels.on('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            activatePanel(Number($(this).data('index')), true, true);
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault();
            activatePanel(activeIndex + (e.key === 'ArrowRight' ? 1 : -1), true, true);
            const el = $panels.eq(activeIndex)[0];
            if (el && typeof el.focus === 'function') {
                el.focus({ preventScroll: true });
            }
        }
    });

    $prevBtn.on('click', function () {
        activatePanel(activeIndex - 1, true, true);
    });

    $nextBtn.on('click', function () {
        activatePanel(activeIndex + 1, true, true);
    });

    activatePanel(0, false);

    $(window).on('resize orientationchange', function () {
        if (!MOBILE_MQ.matches) {
            $deck.css('min-height', '');
        }
    });

    // Autoplay only while the slider is on screen
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            const $current = $panels.eq(activeIndex);

            $current.toggleClass('is-paused', !inView);
            if (inView) restartProgress($current);
            scheduleAuto();
        }, { threshold: 0.2 }).observe($section[0]);
    }
});
/************************************** Logo Portfolio Accordion Deck - END *******************************/


/************************************** Logo Design Slider   *******************************/
/* Logo Design by Industry: autoplay showcase (vanilla JS) */
document.querySelectorAll('.logo-design-industries').forEach(section => {
    const SLIDE_MS = 4500;

    const cards = [...section.querySelectorAll('.logo-design-industries__card')];
    const infos = [...section.querySelectorAll('.logo-design-industries__info')];

    let active = 0;
    let timer = null;

    function show(index) {
        active = index;

        cards.forEach((card, i) => {
            const slot = (i - active + cards.length) % cards.length;
            const oldSlot = Number(card.style.getPropertyValue('--ldi-slot'));

            card.classList.toggle('is-active', slot === 0);
            card.classList.toggle('is-leaving', slot > oldSlot);
            card.style.setProperty('--ldi-slot', slot);
            card.setAttribute('aria-current', slot === 0 ? 'true' : 'false');
        });

        infos.forEach((info, i) => info.classList.toggle('is-on', i === active));
    }

    function start() {
        clearInterval(timer);
        timer = setInterval(() => show((active + 1) % cards.length), SLIDE_MS);
    }

    // Clicking a card shows it and restarts the countdown
    cards.forEach((card, i) => card.addEventListener('click', () => {
        show(i);
        start();
    }));

    show(0);
    requestAnimationFrame(() => section.classList.add('is-ready'));
    start();
});

/************************************** Logo Design Slider - End *******************************/


/************************************** Logo Visual Identity   *******************************/
jQuery(function ($) {
    const $section = $('#logoVisualIdentity');
    if (!$section.length) return;

    const $stack = $section.find('.logo-visual-identity__stack');
    const $cards = $section.find('.logo-visual-identity__card');
    const $prevBtn = $section.find('.logo-visual-identity__btn--prev');
    const $nextBtn = $section.find('.logo-visual-identity__btn--next');
    const total = $cards.length;
    if (!total) return;

    let order = $cards.map((_, el) => Number($(el).data('index'))).get();
    let dragState = null;

    function renderStack() {
        $cards.each(function () {
            const idx = Number($(this).data('index'));
            const depth = order.indexOf(idx);
            $(this)
                .removeClass('is-depth-0 is-depth-1 is-depth-2 is-depth-3 is-depth-4 is-hidden is-dragging')
                .css('transform', '');

            if (depth >= 0 && depth <= 4) {
                $(this).addClass('is-depth-' + depth);
            } else {
                $(this).addClass('is-hidden');
            }
        });
    }

    function nextCard() {
        order.push(order.shift());
        renderStack();
    }

    function prevCard() {
        order.unshift(order.pop());
        renderStack();
    }

    $nextBtn.on('click', nextCard);
    $prevBtn.on('click', prevCard);

    $stack.on('pointerdown', '.logo-visual-identity__card.is-depth-0', function (e) {
        if ($(e.target).closest('button').length) return;
        dragState = {
            el: this,
            startX: e.clientX,
            deltaX: 0
        };
        this.setPointerCapture(e.pointerId);
        $(this).addClass('is-dragging');
    });

    $stack.on('pointermove', function (e) {
        if (!dragState) return;
        dragState.deltaX = e.clientX - dragState.startX;
        const rotate = dragState.deltaX * 0.04;
        dragState.el.style.transform = `translate3d(${dragState.deltaX}px, 0, 0) rotate(${rotate}deg)`;
    });

    function finishDrag() {
        if (!dragState) return;
        const { el, deltaX } = dragState;
        dragState = null;
        $(el).removeClass('is-dragging');

        if (Math.abs(deltaX) > 90) {
            el.style.transform = `translate3d(${deltaX > 0 ? 420 : -420}px, 0, 0) rotate(${deltaX > 0 ? 14 : -14}deg)`;
            setTimeout(deltaX > 0 ? prevCard : nextCard, 180);
        } else {
            el.style.transform = '';
        }
    }

    $stack.on('pointerup pointercancel', finishDrag);

    renderStack();
});
/************************************** Logo Visual Identity   *******************************/

/************************************** Logo Design Process  *******************************/
jQuery(function ($) {
    const $process = $('#logoDesignProcess');
    if (!$process.length) return;

    const $row = $process.find('.logo-design-process__row');
    const $steps = $process.find('.logo-design-process__step');
    const total = $steps.length;
    const STEP_MS = 4000;

    let activeIndex = 0;
    let timer = null;
    let cycleStart = 0;
    let remainingMs = STEP_MS;
    let isHovered = false;

    function resetBar($step) {
        const el = $step[0];
        if (!el) return;
        $step.removeClass('is-active is-paused');
        void el.offsetWidth;
    }

    function clearTimer() {
        clearTimeout(timer);
        timer = null;
    }

    function scheduleNext(durationMs) {
        clearTimer();
        if (total <= 1 || isHovered) return;
        cycleStart = Date.now();
        timer = setTimeout(() => {
            setStep((activeIndex + 1) % total);
        }, Math.max(50, durationMs));
    }

    function setStep(nextIndex) {
        if (!total) return;
        activeIndex = ((nextIndex % total) + total) % total;
        remainingMs = STEP_MS;

        $steps.each(function (i) {
            const $s = $(this);
            const isCurrent = i === activeIndex;
            $s.attr({
                'aria-selected': isCurrent ? 'true' : 'false',
                tabindex: isCurrent ? '0' : '-1'
            });
            resetBar($s);
        });

        const $current = $steps.eq(activeIndex);
        $current.addClass('is-active');
        if (isHovered) {
            $current.addClass('is-paused');
        } else {
            scheduleNext(STEP_MS);
        }
    }

    // Click to switch steps (hover does NOT switch)
    $steps.on('click', function () {
        const idx = Number($(this).data('step'));
        if (!Number.isNaN(idx)) {
            setStep(idx);
        }
    });

    // Keyboard support for tabs
    $steps.on('keydown', function (e) {
        if (e.key === 'ArrowRight') {
            e.preventDefault();
            setStep(activeIndex + 1);
            $steps.eq(activeIndex).trigger('focus');
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            setStep(activeIndex - 1);
            $steps.eq(activeIndex).trigger('focus');
        }
    });

    // Hover pause (preserves remaining progress without reversing)
    $row.on('mouseenter', function () {
        if (isHovered) return;
        isHovered = true;
        if (cycleStart) {
            remainingMs = Math.max(50, remainingMs - (Date.now() - cycleStart));
        }
        clearTimer();
        $steps.eq(activeIndex).addClass('is-paused');
    }).on('mouseleave', function () {
        if (!isHovered) return;
        isHovered = false;
        $steps.eq(activeIndex).removeClass('is-paused');
        scheduleNext(remainingMs);
    });

    // Always start from Step 1
    setStep(0);
});
/************************************** Logo Design Process  *******************************/


const ldiSection = document.querySelector(".logo-design-identity");
const ldiGroups = ldiSection?.querySelectorAll(".atrack .agroup");

if (ldiGroups && ldiGroups.length === 2 && ldiGroups[1].children.length === 0) {
  ldiGroups[1].innerHTML = ldiGroups[0].innerHTML;
}

/************************************** Why Choose Agency  *******************************/
document.querySelectorAll('.why-choose-agency .atrack').forEach((track) => {
  const groups = track.querySelectorAll('.agroup');
  if (groups.length === 2 && groups[1].children.length === 0) {
    groups[1].innerHTML = groups[0].innerHTML;
  }
});


