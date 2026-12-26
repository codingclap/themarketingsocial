/************************************** Logo Hero Owl Slider (Smooth Stylesheet-Matched Logo Glide) *******************************/
jQuery(function ($) {
    const $section = $('#logoHero');
    if (!$section.length) return;

    const $carousel = $section.find('.logo-hero__carousel');
    const $bgImages = $section.find('.logo-hero__bg-img');
    const $activeLogo = $('#logoHeroActiveLogo');
    const $mist = $section.find('.logo-hero__mist');

    const SLIDE_DURATION = 7000;
    const totalSlides = $bgImages.length;
    let currentIndex = -1;
    let logoTimer = null;
    let autoTimer = null;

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

    function animateBgIn(bgEl) {
        bgEl.classList.remove('is-active');
        bgEl.classList.add('is-entering');
        void bgEl.offsetWidth;
        requestAnimationFrame(() => {
            bgEl.classList.remove('is-entering');
            bgEl.classList.add('is-active');
        });
    }

    function showLogoFromRight(logoEl, logoSrc, logoAlt) {
        logoEl.classList.remove('is-visible', 'is-exit');
        logoEl.classList.add('is-prep');
        logoEl.setAttribute('src', logoSrc);
        logoEl.setAttribute('alt', logoAlt || '');

        const start = () => {
            void logoEl.offsetWidth;
            requestAnimationFrame(() => {
                logoEl.classList.remove('is-prep');
                logoEl.classList.add('is-visible');
            });
        };

        if (logoEl.complete && logoEl.naturalWidth > 0) {
            start();
        } else {
            logoEl.onload = logoEl.onerror = () => {
                logoEl.onload = logoEl.onerror = null;
                start();
            };
        }
    }

    function updateHero(bgIndex, logoSrc, logoAlt, isInitialLoad) {
        if (bgIndex === currentIndex) return;
        currentIndex = bgIndex;

        // 1. Highlight active thumbnail + restart 7s progress bar
        $section.find('.logo-hero__thumb').removeClass('is-active');
        const $activeThumbs = $section.find(`.logo-hero__thumb[data-bg="${bgIndex}"]`).addClass('is-active');
        restartProgressBar($activeThumbs);

        // 2. Mist + background zoom/blur-in
        triggerMist();
        const $nextBg = $bgImages.eq(bgIndex);
        $bgImages.not($nextBg).removeClass('is-active is-entering');
        if ($nextBg.length) {
            if (isInitialLoad) {
                animateBgIn($nextBg[0]);
            } else {
                $nextBg.addClass('is-active');
            }
        }

        // 3. Logo: 1s delay on initial load, then smooth fade+glide from right; exit left with fade on switch
        if (logoSrc && $activeLogo.length) {
            clearTimeout(logoTimer);
            const logoEl = $activeLogo[0];

            if (isInitialLoad) {
                logoEl.classList.remove('is-visible', 'is-exit');
                logoEl.classList.add('is-prep');
                logoTimer = setTimeout(() => {
                    showLogoFromRight(logoEl, logoSrc, logoAlt);
                }, 1000);
            } else {
                logoEl.classList.remove('is-visible', 'is-prep');
                logoEl.classList.add('is-exit');

                logoTimer = setTimeout(() => {
                    showLogoFromRight(logoEl, logoSrc, logoAlt);
                }, 1050);
            }
        }
    }

    function scheduleAutoNext() {
        clearTimeout(autoTimer);
        autoTimer = setTimeout(() => {
            const nextIndex = (currentIndex + 1) % totalSlides;
            const $nextThumb = $section.find(`.logo-hero__thumb[data-bg="${nextIndex}"]`).first();
            if ($nextThumb.length) {
                updateHero(
                    nextIndex,
                    $nextThumb.data('logo'),
                    $nextThumb.data('alt') || ''
                );
                if (window.innerWidth < 1200) {
                    $carousel.trigger('to.owl.carousel', [nextIndex, 550, true]);
                }
            }
            scheduleAutoNext();
        }, SLIDE_DURATION);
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

    $section.on('click', '.logo-hero__thumb', function (e) {
        e.preventDefault();
        this.blur();
        $carousel.find('.owl-stage-outer').scrollLeft(0);

        const $thumb = $(this);
        const bgIndex = Number($thumb.data('bg'));
        updateHero(bgIndex, $thumb.data('logo'), $thumb.data('alt') || '');
        scheduleAutoNext();

        if (window.innerWidth < 1200) {
            const $item = $thumb.closest('.owl-item');
            const $stageOuter = $carousel.find('.owl-stage-outer');
            const outerRect = $stageOuter[0].getBoundingClientRect();
            const itemRect = $item[0].getBoundingClientRect();

            if (itemRect.left < outerRect.left + 8 || itemRect.right > outerRect.right - 8) {
                $carousel.trigger('to.owl.carousel', [bgIndex, 550, true]);
            }
        }
    });

    $carousel.on('translated.owl.carousel', function () {
        const $firstActive = $carousel.find('.owl-item.active').first().find('.logo-hero__thumb');
        if ($firstActive.length && window.innerWidth < 1200) {
            updateHero(
                Number($firstActive.data('bg')),
                $firstActive.data('logo'),
                $firstActive.data('alt') || ''
            );
            scheduleAutoNext();
        }
    });

    const $initial = $section.find('.logo-hero__thumb.is-active').first();
    if ($initial.length) {
        updateHero(
            Number($initial.data('bg')),
            $initial.data('logo'),
            $initial.data('alt') || '',
            true
        );
    }
    scheduleAutoNext();
});
/************************************** Logo Hero Owl Slider - END *******************************/