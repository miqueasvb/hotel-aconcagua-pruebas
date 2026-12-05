



var fancyboxInit = function() {
    $('.fancybox').fancybox({
        // --- OPCIONES DEFINITIVAS PARA BLOQUEAR TODO MOVIMIENTO ---
        
        // 1. Desactiva el arrastre principal del ratón (opción de v2/v3)
        drag: false, 
        mouse: false, 
        
        // 2. Desactiva el arrastre con el dedo en móviles (opción crítica de v3/v4)
        touch: false,
        
        // 3. Desactiva el arrastre para cerrar (opción de v3/v4)
        dragToClose: false,
        
        // 4. Bloquea el scroll interno y el reescalado del modal (opciones de v2)
        scrolling: 'no', 
        fitToView: false, 
        
        // 5. Configuración de cierre (solo si necesitas un botón de cerrar personalizado)
        closeExisting: true, 
        closeClick: false, // Desactiva el cierre al hacer clic fuera del modal
        
        // ----------------------------------------------------------------------

        // Dejamos las opciones de animación que ya tenías
        'padding': 0,
        'autoScale': true,
        'transitionIn': 'elastic',
        'transitionOut': 'elastic',
        'speedIn': 600,
        'speedOut': 200,
        'overlayShow': true
    });
};
fancyboxInit();



// REEMPLAZAR ESTE BLOQUE AL INICIO DE MAIN.JS
(function($) {

  'use strict';

$('.site-menu-toggle').click(function(e){ 
    e.stopImmediatePropagation(); // CLAVE: Detiene el evento inmediatamente para que ningún otro script lo vea
    e.preventDefault(); // Por si el botón está dentro de un <a href="#">
    
    var $this = $(this);
    if ( $('body').hasClass('menu-open') ) {
      $this.removeClass('open');
      $('.js-site-navbar').fadeOut(400);
      $('body').removeClass('menu-open');
    } else {
      $this.addClass('open');
      $('.js-site-navbar').fadeIn(400);
      $('body').addClass('menu-open');
    }

    return false; // Anulación total: Detiene la acción predeterminada y la propagación.
});

	
	$('nav .dropdown').hover(function(){
		var $this = $(this);
		$this.addClass('show');
		$this.find('> a').attr('aria-expanded', true);
		$this.find('.dropdown-menu').addClass('show');
	}, function(){
		var $this = $(this);
			$this.removeClass('show');
			$this.find('> a').attr('aria-expanded', false);
			$this.find('.dropdown-menu').removeClass('show');
	});



	$('#dropdown04').on('show.bs.dropdown', function () {
	  console.log('show');
	});

  // aos
  AOS.init({
    duration: 1000
  });

	// home slider
	$('.home-slider').owlCarousel({
    loop:true,
    autoplay: true,
    margin:10,
    animateOut: 'fadeOut',
    animateIn: 'fadeIn',
    nav:true,
    autoplayHoverPause: true,
    items: 1,
    autoheight: true,
    navText : ["<span class='ion-chevron-left'></span>","<span class='ion-chevron-right'></span>"],
    responsive:{
      0:{
        items:1,
        nav:false
      },
      600:{
        items:1,
        nav:false
      },
      1000:{
        items:1,
        nav:true
      }
    }
	});

	// owl carousel
	var majorCarousel = $('.js-carousel-1');
	majorCarousel.owlCarousel({
    loop:true,
    autoplay: true,
    stagePadding: 7,
    margin: 20,
    animateOut: 'fadeOut',
    animateIn: 'fadeIn',
    nav: true,
    autoplayHoverPause: true,
    items: 3,
    navText : ["<span class='ion-chevron-left'></span>","<span class='ion-chevron-right'></span>"],
    responsive:{
      0:{
        items:1,
        nav:false
      },
      600:{
        items:2,
        nav:false
      },
      1000:{
        items:3,
        nav:true,
        loop:false
      }
  	}
	});

	// owl carousel
	var major2Carousel = $('.js-carousel-2');
	major2Carousel.owlCarousel({
    loop:true,
    autoplay: true,
    stagePadding: 7,
    margin: 20,
    // animateOut: 'fadeOut',
    // animateIn: 'fadeIn',
    nav: true,
    autoplayHoverPause: true,
    autoHeight: true,
    items: 3,
    navText : ["<span class='ion-chevron-left'></span>","<span class='ion-chevron-right'></span>"],
    responsive:{
      0:{
        items:1,
        nav:false
      },
      600:{
        items:2,
        nav:false
      },
      1000:{
        items:3,
        dots: true,
        nav:true,
        loop:false
      }
  	}
	});

  var siteStellar = function() {
    $(window).stellar({
      responsive: false,
      parallaxBackgrounds: true,
      parallaxElements: true,
      horizontalScrolling: false,
      hideDistantElements: false,
      scrollProperty: 'scroll'
    });
  }
  siteStellar();

// REEMPLAZAR LA FUNCIÓN COMPLETA EN MAIN.JS (alrededor de la línea 80)

// REEMPLAZAR FUNCIÓN smoothScroll COMPLETA (~Línea 80)
var smoothScroll = function() {
    var $root = $('html, body');
    var headerHeight = $('.js-site-header').outerHeight() + 15;

    $('a.smoothscroll[href^="#"]').click(function (event) {
        event.preventDefault(); 
        event.stopImmediatePropagation(); 

        var targetHref = $(this).attr('href'); 
        var targetId = $(targetHref);
        var body = $('body');
        
        // CERRAR EL MENÚ MÓVIL
        var isMenuOpen = body.hasClass('menu-open');
        if (isMenuOpen) {
            $('.site-menu-toggle').trigger('click'); 
        }

        var delay = isMenuOpen ? 450 : 0; 
        
        // SCROLL DESPUÉS DEL RETRASO
        setTimeout(function() {
            if (targetId.length || targetHref === '#top') {
                
                var scrollDest = (targetHref === '#top') ? 0 : targetId.offset().top - headerHeight;

                $root.animate({
                    scrollTop: scrollDest
                }, 550, function() { 
                    
                    // LÓGICA DE CAMBIO DE LOGO PARA SCROLL AUTOMÁTICO (CLAVE)
                    if (targetHref === '#top') {
                        // Si vuelve al inicio (#top), quita la clase para mostrar el logo claro
                        $('.js-site-header').removeClass('scrolled');
                    } else {
                        // Si va a otra sección, añade la clase para mostrar el logo oscuro
                        $('.js-site-header').addClass('scrolled');
                    }
                    
                    window.history.pushState(null, null, targetHref);
                });
            }
        }, delay);
        
        return false;
    });
}
smoothScroll();


// REEMPLAZAR FUNCIÓN windowScroll COMPLETA (~Línea 108)
var windowScroll = function() {

    $(window).scroll(function(){
      var $win = $(window);
      
      // CLAVE: Si el scroll es mayor a 200px, añade la clase 'scrolled'
      if ($win.scrollTop() > 200) {
        $('.js-site-header').addClass('scrolled');
      } else {
        // Si vuelve a la parte superior, quita la clase 'scrolled'
        $('.js-site-header').removeClass('scrolled');
      }
    });

};
windowScroll();

  var dateAndTime = function() {
    $('#m_date').datepicker({
      'format': 'm/d/yyyy',
      'autoclose': true
    });
    $('#checkin_date, #checkout_date').datepicker({
      'format': 'd MM, yyyy',
      'autoclose': true
    });
    $('#m_time').timepicker();
  };
  dateAndTime();


  var windowScroll = function() {

    $(window).scroll(function(){
      var $win = $(window);
      if ($win.scrollTop() > 200) {
        $('.js-site-header').addClass('scrolled');
      } else {
        $('.js-site-header').removeClass('scrolled');
      }

    });

  };
  windowScroll();


  var goToTop = function() {

    $('.js-gotop').on('click', function(event){
      
      event.preventDefault();

      $('html, body').animate({
        scrollTop: $('html').offset().top
      }, 500, 'easeInOutExpo');
      
      return false;
    });

    $(window).scroll(function(){

      var $win = $(window);
      if ($win.scrollTop() > 200) {
        $('.js-top').addClass('active');
      } else {
        $('.js-top').removeClass('active');
      }

    });
  
  };


})(jQuery);