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
                margin: 72
            }
        }
    });
});
/************************************** Web Design Hero Slider - END *******************************/