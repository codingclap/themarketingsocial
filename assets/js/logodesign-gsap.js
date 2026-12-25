/************************************** Logo Hero Owl Slider (Seamless Loop + Synced BG & Logo) *******************************/
jQuery(function ($) {
    const $section = $('#logoHero');
    if (!$section.length) return;

    const $carousel = $section.find('.logo-hero__carousel');
    const $bgImages = $section.find('.logo-hero__bg-img');
    const $activeLogo = $('#logoHeroActiveLogo');
    let logoTimer = null;
    let currentIndex = -1;

    function updateHero(bgIndex, logoSrc, logoAlt) {
        if (bgIndex === currentIndex) return;
        currentIndex = bgIndex;

        // 1. Highlight ALL matching thumbs (including Owl's clones)
        $section.find('.logo-hero__thumb').removeClass('is-active');
        $section.find(`.logo-hero__thumb[data-bg="${bgIndex}"]`).addClass('is-active');

        // 2. Smoothly crossfade full-bleed background image
        $bgImages.removeClass('is-active');
        $bgImages.eq(bgIndex).addClass('is-active');

        // 3. Smoothly fade & swap the right-side logo
        if (logoSrc) {
            clearTimeout(logoTimer);
            $activeLogo.addClass('is-switching');

            logoTimer = setTimeout(() => {
                $activeLogo.attr('src', logoSrc).attr('alt', logoAlt || '');

                if ($activeLogo[0].complete) {
                    $activeLogo.removeClass('is-switching');
                } else {
                    $activeLogo.one('load error', () => {
                        $activeLogo.removeClass('is-switching');
                    });
                }
            }, 240);
        }
    }

    // Whole numbers + stagePadding = zero gaps, proper instant cloning
    $carousel.owlCarousel({
        loop: true,
        items: 5,
        margin: 16,
        nav: false,
        dots: false,
        mouseDrag: true,
        touchDrag: true,
        smartSpeed: 550,
        autoplay: false,
        responsive: {
            0: {
                items: 2,
                stagePadding: 28,
                margin: 10
            },
            576: {
                items: 3,
                stagePadding: 36,
                margin: 12
            },
            992: {
                items: 4,
                stagePadding: 40,
                margin: 14
            },
            1200: {
                items: 5,
                stagePadding: 0,
                margin: 18,
                loop: false,      // all 5 visible on desktop — no cloning needed
                mouseDrag: false
            }
        }
    });

    // Click any thumbnail (works on original AND cloned items)
    $section.on('click', '.logo-hero__thumb', function (e) {
        e.preventDefault();
        this.blur();
        $carousel.find('.owl-stage-outer').scrollLeft(0);

        const $thumb = $(this);
        const bgIndex = Number($thumb.data('bg'));
        const logoSrc = $thumb.data('logo');
        const logoAlt = $thumb.data('alt') || '';

        updateHero(bgIndex, logoSrc, logoAlt);

        // On mobile/tablet, smoothly slide clicked item into view
        if (window.innerWidth < 1200) {
            const $item = $thumb.closest('.owl-item');
            const $stageOuter = $carousel.find('.owl-stage-outer');
            const outerRect = $stageOuter[0].getBoundingClientRect();
            const itemRect = $item[0].getBoundingClientRect();

            if (itemRect.left < outerRect.left + 8 || itemRect.right > outerRect.right - 8) {
                $carousel.trigger('to.owl.carousel', [bgIndex, 450, true]);
            }
        }
    });

    // Sync when dragging/swiping on mobile/tablet
    $carousel.on('translated.owl.carousel', function () {
        const $firstActive = $carousel.find('.owl-item.active').first().find('.logo-hero__thumb');
        if ($firstActive.length && window.innerWidth < 1200) {
            updateHero(
                Number($firstActive.data('bg')),
                $firstActive.data('logo'),
                $firstActive.data('alt') || ''
            );
        }
    });

    // Set initial active state
    const $initial = $section.find('.logo-hero__thumb.is-active').first();
    if ($initial.length) {
        updateHero(
            Number($initial.data('bg')),
            $initial.data('logo'),
            $initial.data('alt') || ''
        );
    }
});
/************************************** Logo Hero Owl Slider - END *******************************/