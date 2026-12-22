/************************************** Web Design Hero Slider *******************************/
jQuery(function ($) {
    const $section = $('.web-hero');
    if (!$section.length) return;

    const $carousel = $section.find('.web-hero__carousel');

    // Duplicate slides once if fewer than 6 so wide monitors always show left & right peeks
    const $originals = $carousel.children('.web-hero__slide');
    if ($originals.length < 6) {
        $carousel.append($originals.clone(false).attr('aria-hidden', 'true'));
    }

    $carousel.owlCarousel({
        center: true,
        loop: true,
        autoWidth: true,
        slideBy: 1,
        nav: false,
        dots: false,
        mouseDrag: true,
        touchDrag: true,
        autoplay: true,
        autoplayTimeout: 3500,
        autoplaySpeed: 850,
        smartSpeed: 850,
        dragEndSpeed: 750,
        fluidSpeed: 850,
        slideTransition: 'cubic-bezier(0.25, 1, 0.5, 1)',
        autoplayHoverPause: true,
        responsive: {
            0: {
                margin: 24
            },
            768: {
                margin: 48
            },
            1200: {
                margin: 50
            }
        }
    });
});
/************************************** Web Design Hero Slider - END *******************************/


/************************************** Web Showcase Slider *******************************/
jQuery(function ($) {
    const $section = $('.web-showcase');
    if (!$section.length) return;

    const $carousel = $section.find('.web-showcase__carousel');
    const $prevBtn = $section.find('.web-showcase__arrow--prev');
    const $nextBtn = $section.find('.web-showcase__arrow--next');
    const $info = $section.find('.web-showcase__info');
    const $title = $section.find('.web-showcase__title');
    const $desc = $section.find('.web-showcase__desc');
    const $bgImgs = $section.find('.web-showcase__bg-img');

    let swapTimer;

    function syncActiveShowcase(owlInstance) {
        const owl = owlInstance || $carousel.data('owl.carousel');
        if (!owl) return;

        const $activeCard = owl.$stage.children().eq(owl.current()).find('.web-showcase__card');
        if (!$activeCard.length) return;

        const newTitle = $activeCard.data('title');
        const newDesc = $activeCard.data('desc');
        const bgIndex = Number($activeCard.data('bg')) || 0;

        // Cross-fade background image
        $bgImgs.removeClass('is-active').eq(bgIndex).addClass('is-active');

        // Fade-up swap for left title and description
        $info.addClass('is-switching');
        clearTimeout(swapTimer);
        swapTimer = setTimeout(function () {
            $title.html(newTitle);
            $desc.text(newDesc);
            $info.removeClass('is-switching');
        }, 180);
    }

    $carousel.owlCarousel({
        loop: true,
        items: 3,
        margin: 24,
        autoWidth: true,
        slideBy: 1,
        nav: false,
        dots: false,
        mouseDrag: true,
        touchDrag: true,
        smartSpeed: 750,
        dragEndSpeed: 650,
        fluidSpeed: 750,
        onInitialized: function (e) {
            syncActiveShowcase(e.relatedTarget);
        },
        onChanged: function (e) {
            if (e.property && e.property.name === 'position') {
                syncActiveShowcase(e.relatedTarget);
            }
        }
    });

    // Arrow controls
    $prevBtn.on('click', function () {
        $carousel.trigger('prev.owl.carousel', [750]);
    });

    $nextBtn.on('click', function () {
        $carousel.trigger('next.owl.carousel', [750]);
    });
});
/************************************** Web Showcase Slider - END *******************************/


/************************************** Section 1: Web Portfolio *******************************/
(() => {
    const stage = document.getElementById('portfolioDeckStage');
    if (!stage) return;

    const cards = Array.from(stage.querySelectorAll('.web-portfolio-deck__card'));
    const total = cards.length;
    if (!total) return;

    let order = cards.map((_, i) => i);
    let dragging = false;
    let startX = 0;
    let currentX = 0;

    function renderStack() {
        order.forEach((cardIndex, pos) => {
            const card = cards[cardIndex];
            card.dataset.pos = pos < 3 ? String(pos) : 'hidden';
            card.style.transform = '';
            card.style.opacity = '';
        });
    }

    function sendTopToBack(direction) {
        const topCard = cards[order[0]];
        topCard.style.transition = 'transform 0.35s ease, opacity 0.35s ease';
        topCard.style.transform = `translate3d(${direction * 115}%, 20px, 0) rotate(${direction * 8}deg)`;
        topCard.style.opacity = '0';

        setTimeout(() => {
            topCard.style.transition = '';
            order.push(order.shift());
            renderStack();
        }, 280);
    }

    function onPointerDown(e) {
        const topCard = cards[order[0]];
        if (!topCard.contains(e.target)) return;
        dragging = true;
        startX = e.clientX;
        currentX = 0;
        topCard.classList.add('is-dragging');
        topCard.setPointerCapture(e.pointerId);
    }

    function onPointerMove(e) {
        if (!dragging) return;
        currentX = e.clientX - startX;
        const topCard = cards[order[0]];
        const rotate = currentX * 0.04;
        topCard.style.transform = `translate3d(${currentX}px, 0, 0) rotate(${rotate}deg)`;
    }

    function onPointerUp(e) {
        if (!dragging) return;
        dragging = false;
        const topCard = cards[order[0]];
        topCard.classList.remove('is-dragging');
        if (topCard.hasPointerCapture(e.pointerId)) {
            topCard.releasePointerCapture(e.pointerId);
        }

        if (Math.abs(currentX) > 95) {
            sendTopToBack(currentX > 0 ? 1 : -1);
        } else {
            topCard.style.transform = '';
        }
    }

    stage.addEventListener('pointerdown', onPointerDown);
    stage.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('pointerup', onPointerUp);
    stage.addEventListener('pointercancel', onPointerUp);

    renderStack();
})();
/************************************** Section 1: Web Portfolio - END *******************************/


/************************************** Section 2: Web Industry *******************************/
jQuery(function ($) {
    const $section = $('.web-industry-slider');
    if (!$section.length) return;

    const $carousel = $section.find('.web-industry-slider__carousel');
    const $prevBtn = $section.find('.web-industry-slider__arrow--prev');
    const $nextBtn = $section.find('.web-industry-slider__arrow--next');

    // Smooth Cloning Buffer: duplicate original cards once if fewer than 6
    // Prevents gaps on wide monitors when autoWidth: true + loop: true
    const $originals = $carousel.children('.web-industry-slider__card');
    if ($originals.length && $originals.length < 6) {
        $carousel.append($originals.clone(false).attr('aria-hidden', 'true'));
    }

    // Re-sync CSS staircase classes cleanly on every move/init
    function syncStaircaseClasses(owl) {
        if (!owl || !owl.$stage) return;
        const $items = owl.$stage.children('.owl-item');
        $items.removeClass('is-step-1 is-step-2 is-step-3');

        const start = owl.current();
        $items.eq(start).addClass('is-step-1');
        $items.eq(start + 1).addClass('is-step-2');
        $items.eq(start + 2).addClass('is-step-3');
    }

    $carousel.owlCarousel({
        loop: true,
        autoWidth: true,
        margin: 26,
        slideBy: 1,
        nav: false,
        dots: false,
        mouseDrag: true,
        touchDrag: true,
        pullDrag: true,
        smartSpeed: 700,
        fluidSpeed: 700,
        dragEndSpeed: 600,
        slideTransition: 'cubic-bezier(0.25, 1, 0.5, 1)',
        responsive: {
            0: {
                margin: 16
            },
            768: {
                margin: 22
            },
            1200: {
                margin: 26
            }
        },
        onInitialized: function (e) {
            syncStaircaseClasses(e.relatedTarget);
        },
        onTranslate: function (e) {
            syncStaircaseClasses(e.relatedTarget);
        },
        onTranslated: function (e) {
            syncStaircaseClasses(e.relatedTarget);
        },
        onResized: function (e) {
            syncStaircaseClasses(e.relatedTarget);
        }
    });

    // Manual Arrow Controls
    $prevBtn.on('click', function () {
        $carousel.trigger('prev.owl.carousel', [700]);
    });

    $nextBtn.on('click', function () {
        $carousel.trigger('next.owl.carousel', [700]);
    });

    // Debounced resize refresh so autoWidth recalculates cleanly across breakpoints
    let resizeTimer;
    $(window).on('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
            $carousel.trigger('refresh.owl.carousel');
        }, 180);
    });
});
/************************************** Section 2: Web Industry - END *******************************/


/************************************** Web Process Slider *******************************/
jQuery(function ($) {
    const $section = $('.web-process');
    if (!$section.length) return;

    const $carousel = $section.find('.web-process__carousel');
    const $prevBtn = $section.find('.web-process__arrow--prev');
    const $nextBtn = $section.find('.web-process__arrow--next');

    $carousel.owlCarousel({
        items: 1,
        loop: true,
        margin: 0,
        nav: false,
        dots: false,
        mouseDrag: true,
        touchDrag: true,
        smartSpeed: 750,
        fluidSpeed: 750,
        slideTransition: 'cubic-bezier(0.25, 1, 0.5, 1)'
    });

    $prevBtn.on('click', function () {
        $carousel.trigger('prev.owl.carousel', [750]);
    });

    $nextBtn.on('click', function () {
        $carousel.trigger('next.owl.carousel', [750]);
    });
});
/************************************** Web Process Slider - END *******************************/