/* eslint-disable no-undef */

( function () {
	if ( typeof Masonry === 'undefined' ) {
		return;
	}

	const pendingRelayout = new WeakSet();

	/**
	 * Layout eines Masonry-Containers gebündelt im nächsten Frame ausführen,
	 * damit mehrere schnell hintereinander einlaufende Trigger (lazyloaded,
	 * transitionend, load) nicht jedes Mal einen vollen Relayout erzwingen.
	 *
	 * @param {Element} el Masonry-Container.
	 */
	function scheduleLayout( el ) {
		if ( ! el || pendingRelayout.has( el ) ) {
			return;
		}
		const msnry = Masonry.data( el );
		if ( ! msnry ) {
			return;
		}
		pendingRelayout.add( el );
		requestAnimationFrame( function () {
			pendingRelayout.delete( el );
			msnry.layout();
		} );
	}

	/**
	 * Relayout aller Masonry-Container, die das übergebene Element enthalten.
	 *
	 * @param {Element} target Auslösendes Element (z. B. ein <img>).
	 */
	function relayoutContainersOf( target ) {
		if ( ! target || ! target.closest ) {
			return;
		}
		document.querySelectorAll( '[data-masonry]' ).forEach( function ( el ) {
			if ( el.contains( target ) ) {
				scheduleLayout( el );
			}
		} );
	}

	/**
	 * Masonry initialisieren und via imagesLoaded nach jedem lazy-Bild relayouten.
	 *
	 * @param {Element} el        Masonry-Container.
	 * @param {Object}  extraOpts Zusätzliche Masonry-Optionen.
	 */
	function initAndRelayout( el, extraOpts ) {
		const opts = Object.assign(
			{ percentPosition: true },
			extraOpts || {}
		);
		const msnry = Masonry.data( el ) || new Masonry( el, opts );
		if ( typeof imagesLoaded !== 'undefined' ) {
			imagesLoaded( el ).on( 'progress', function () {
				msnry.layout();
			} );
		}
	}

	// lazysizes feuert `lazyloaded` auf jedem <img>, wenn der echte src
	// reingeswappt wurde. imagesLoaded greift hier nicht, weil der
	// data:image/svg+xml-Placeholder bereits als `complete` gilt.
	document.addEventListener(
		'lazyloaded',
		function ( e ) {
			relayoutContainersOf( e.target );
		},
		true
	);

	// Fallback für nativ lazy-geladene <img loading="lazy"> ohne lazysizes:
	// das normale `load`-Event auf <img> wird hier per Capture abgefangen.
	document.addEventListener(
		'load',
		function ( e ) {
			const target = e.target;
			if ( target && target.tagName === 'IMG' ) {
				relayoutContainersOf( target );
			}
		},
		true
	);

	window.addEventListener( 'load', function () {
		document.querySelectorAll( '[data-masonry]' ).forEach( function ( el ) {
			const msnry = Masonry.data( el );
			if ( msnry ) {
				msnry.layout();
				if ( typeof imagesLoaded !== 'undefined' ) {
					imagesLoaded( el ).on( 'progress', function () {
						msnry.layout();
					} );
				}
			}
		} );

		if ( ! document.body.classList.contains( 'post-image-flexible' ) ) {
			return;
		}

		document
			.querySelectorAll( '.latest-posts--grid .row:not(.posts-slider)' )
			.forEach( function ( el ) {
				initAndRelayout( el );
			} );

		const wpCoreGutter =
			parseInt(
				getComputedStyle( document.documentElement ).getPropertyValue(
					'--grid-margin'
				),
				10
			) || 20;
		document
			.querySelectorAll( '.wp-block-latest-posts.is-grid' )
			.forEach( function ( el ) {
				initAndRelayout( el, {
					itemSelector: 'li',
					columnWidth: 'li',
					gutter: wpCoreGutter,
				} );
			} );
	} );
} )();

/**
 * Positive tabindex-Werte brechen die natürliche Tab-Reihenfolge.
 * WordPress-Core oder Plugins können diese auf Blöcke setzen.
 */
function removePositiveTabindex() {
	document.querySelectorAll( '[tabindex]' ).forEach( ( el ) => {
		const val = parseInt( el.getAttribute( 'tabindex' ), 10 );
		if ( val > 0 ) {
			el.removeAttribute( 'tabindex' );
		}
	} );
}
removePositiveTabindex();
document.addEventListener( 'DOMContentLoaded', removePositiveTabindex );

// get the sticky element
const stickyElement = document.querySelector( '.top-bar' );

let ticking = false;
const scrollThreshold = 40;

function updateStuckState() {
	if ( stickyElement ) {
		const shouldBeStuck = window.scrollY > scrollThreshold;
		const isCurrentlyStuck = stickyElement.classList.contains( 'stuck' );

		if ( shouldBeStuck && ! isCurrentlyStuck ) {
			stickyElement.classList.add( 'stuck' );
		} else if ( ! shouldBeStuck && isCurrentlyStuck ) {
			stickyElement.classList.remove( 'stuck' );
		}
	}
	ticking = false;
}

function onScroll() {
	if ( ! ticking ) {
		requestAnimationFrame( updateStuckState );
		ticking = true;
	}
}

if ( stickyElement ) {
	window.addEventListener( 'scroll', onScroll, { passive: true } );
	// Initialer Check
	updateStuckState();
}

jQuery( function () {
	jQuery( '.show-leaflet' ).on( 'click', function () {
		const lat = jQuery( '.show-leaflet' ).data( 'lat' );
		const lon = jQuery( '.show-leaflet' ).data( 'lon' );
		const zoom = jQuery( '.show-leaflet' ).data( 'zoom' );

		showLeaflet( lat, lon, zoom );
	} );

	jQuery( '.show-search' ).on( 'click', function () {
		jQuery( '.topmenu .search input' ).toggleClass( 'active' );
		jQuery( '.topmenu .search input' ).trigger( 'focus' );
	} );

	// Ohne Hover deckt der Button das eingeklappte Suchwidget komplett ab,
	// deshalb klappt der erste Tipp es nur auf, statt zu suchen.
	jQuery( document ).on(
		'click',
		'.header-widget-area .widget_search .search-submit',
		function ( event ) {
			const $widget = jQuery( this ).closest( '.widget_search' );

			if (
				window.matchMedia( '(hover: hover)' ).matches ||
				$widget.hasClass( 'widget_search--open' )
			) {
				return;
			}

			event.preventDefault();
			$widget.addClass( 'widget_search--open' );
			jQuery( '.search-field', $widget ).trigger( 'focus' );
		}
	);

	jQuery( document ).on( 'click', function ( event ) {
		if ( ! jQuery( event.target ).closest( '.widget_search' ).length ) {
			jQuery( '.widget_search' ).removeClass( 'widget_search--open' );
		}
	} );

	jQuery( document ).on( 'submit', '.search-form', function ( event ) {
		const $field = jQuery( '.search-field', this );

		if ( '' === $field.val().trim() ) {
			event.preventDefault();
			$field.trigger( 'focus' );
		}
	} );

	jQuery( '.show-contrast' ).on( 'click', function () {
		jQuery( 'html' ).toggleClass( 'theme--contrast' );
		jQuery( 'html' ).toggleClass( 'theme--default' );
		localStorage.setItem(
			'theme--contrast',
			jQuery( 'html' ).hasClass( 'theme--contrast' )
		);
	} );

	if ( localStorage.getItem( 'theme--contrast' ) === 'true' ) {
		jQuery( 'html' ).addClass( 'theme--contrast' );
		jQuery( 'html' ).removeClass( 'theme--default' );
	}

	addRssReadMore();

	// mailto unscrambler
	jQuery( '[data-unscramble]' ).on( 'click', function () {
		const text = jQuery( this )
			.data( 'unscramble' )
			.split( '' )
			.reverse()
			.join( '' );
		window.location.href = 'MAILTO:' + text;

		return false;
	} );

	const IMG_EXT = /\.(jpe?g|png|gif|webp|svg)$/i;

	// add lightbox2 attributes to gallery blocks and remove them from linked images
	jQuery( '.wp-block-gallery figure' ).each( function () {
		// Fetch caption text, if available
		const $caption = jQuery( 'figcaption', this );
		const caption = $caption.length ? $caption.text().trim() : '';

		// Find first <a> in the figure, if it exists
		const $link = jQuery( 'a', this ).first();

		// If there's no link, this is a plain image without a lightbox, so we can skip it
		if ( ! $link.length ) {
			return;
		}

		// Fetch href attribute of the link to check if it points to an image file
		const href = $link.attr( 'href' );
		const isImage = href && IMG_EXT.test( href );

		// Skip lightbox setup if the link doesn't point to an image
		const hasExternalTarget =
			$link.attr( 'target' ) === '_blank' ||
			$link.attr( 'rel' )?.includes( 'external' );

		if ( isImage && ! hasExternalTarget ) {
			$link.attr( 'data-lightbox', 'sunflower-gallery' );

			if ( caption ) {
				$link.attr( 'data-title', caption );
			}
		} else {
			// Do not apply lightbox attributes to non-image links, but also remove them if they were added by mistake
			$link.removeAttr( 'data-lightbox' ).removeAttr( 'data-title' );
		}
	} );

	lightbox.option( {
		albumLabel: sunflower.texts.lightbox2.imageOneOf,
		// Captions are plain text. Without this, lightbox2 inserts them as
		// HTML, so a caption like "<img onerror=…>" would be executed.
		sanitizeTitle: true,
	} );
} );

function getIcon() {
	return L.icon( {
		iconUrl: sunflower.maps_marker,
		iconSize: [ 25, 41 ], // size of the icon
		shadowSize: [ 0, 0 ], // size of the shadow
		iconAnchor: [ 12, 41 ], // point of the icon which will correspond to marker's location
		shadowAnchor: [ 0, 0 ], // the same for the shadow
		popupAnchor: [ 0, -41 ], // point from which the popup should open relative to the iconAnchor
	} );
}

function showLeaflet( lat, lon, zoom ) {
	const leaflet = L.map( 'leaflet' ).setView( [ lat, lon ], zoom );
	L.tileLayer( 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
		maxZoom: 19,
		attribution:
			'&copy; <a href="https://openstreetmap.org/copyright">OpenStreetMap contributors</a>',
	} ).addTo( leaflet );

	L.marker( [ lat, lon ], { icon: getIcon() } ).addTo( leaflet );
}

jQuery( '.show-leaflet-all' ).on( 'click', function showLeafletAll() {
	const leaflet = L.map( 'leaflet' ).setView(
		[ map.center.lat, map.center.lon ],
		map.center.zoom
	);
	L.tileLayer( 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
		maxZoom: 19,
		attribution:
			'&copy; <a href="https://openstreetmap.org/copyright">OpenStreetMap contributors</a>',
	} ).addTo( leaflet );

	map.marker.forEach( ( marker ) =>
		L.marker( [ marker.lat, marker.lon ], { icon: getIcon() } )
			.addTo( leaflet )
			.bindPopup( marker.content )
	);
} );

// Several contact forms may share a page, so everything is looked up inside
// the form that was sent.
jQuery( '.sunflower-contact-form' ).on( 'submit', function ( e ) {
	e.preventDefault();

	const form = jQuery( this );
	const field = ( name ) => form.find( '[name="' + name + '"]' ).val();

	jQuery
		.ajax( {
			url: sunflower.ajaxurl,
			method: 'POST',
			data: {
				action: 'sunflower_contact_form',
				_wpnonce: field( '_wpnonce' ),
				form_key: field( 'form_key' ),
				message: field( 'message' ),
				name: field( 'name' ),
				mail: field( 'mail' ),
				phone: field( 'phone' ),
				captcha: field( 'captcha' ),
				captcha_token: field( 'captcha_token' ),
				postId: field( 'postId' ),
				website: field( 'website' ),
				form_ts: field( 'form_ts' ),
				form_ts_sig: field( 'form_ts_sig' ),
			},
		} )
		.done( function ( response ) {
			response = JSON.parse( response );

			if ( response.code === 500 ) {
				const errorbox = form.find( '.form-error' );
				errorbox.html( response.text );
				errorbox.show();

				const button = form.find( '.submit' );
				button.hide();

				// show some progress
				const interval = setInterval( function () {
					errorbox.append( ' . ' );
				}, 500 );

				// show submit button after 5 seconds again and hide error message
				setTimeout( function () {
					clearInterval( interval );
					button.prop( 'disabled', false );
					button.css( 'opacity', 1 );
					button.show();
					errorbox.hide();
				}, 5000 );
				return;
			}

			form.addClass( 'is-feedback' ).html( response.text );
		} );

	return false;
} );

/* add read more link to rss block items */
function addRssReadMore() {
	// loop over every title with link and add it as "read more" link
	jQuery( '.wp-block-rss .wp-block-rss__item' ).each( function () {
		const titlelink = jQuery( '.wp-block-rss__item-title a', this );
		const mydiv = jQuery(
			'<div class="d-flex justify-content-between align-items-center rss-item-footer">'
		);
		const rssIcon = jQuery( '<i />', {
			class: 'fa-solid fa-rss rss-icon',
			'aria-hidden': 'true',
		} );
		const moreLink = jQuery( '<a />', {
			href: titlelink.attr( 'href' ),
			class: 'continue-reading',
			rel: 'bookmark',
			text: sunflower.texts.readmore,
		} );
		jQuery( this ).append( mydiv.append( rssIcon ).append( moreLink ) );

		// convert excerpt into link to have same behaviour as latest-posts
		const excerpt = jQuery( '.wp-block-rss__item-excerpt', this ).text();
		const newExcerpt = jQuery( '<div>', {
			class: 'wp-block-rss__item-excerpt entry-content',
		} );
		jQuery( '.wp-block-rss__item-excerpt', this ).replaceWith(
			newExcerpt.append( titlelink.clone().text( excerpt ) )
		);
	} );
}

jQuery( function () {
	jQuery( '.navbar-toggler' ).click( function () {
		if ( jQuery( '.navbar-toggler' ).hasClass( 'collapsed' ) ) {
			window.setTimeout( () => {
				jQuery( 'body' ).removeClass( 'navbar-open' );
			}, 100 );
		} else {
			jQuery( 'body' ).addClass( 'navbar-open' );
		}
	} );
} );

document.addEventListener( 'DOMContentLoaded', function () {
	// Add aria-labels to make lightbox2 WCAG2AA compliant.
	const observerLightbox = new MutationObserver( () => {
		const closeBtn = document.querySelector( ".lb-close[role='button']" );
		const cancelBtn = document.querySelector( ".lb-cancel[role='button']" );
		const nextBtn = document.querySelector( ".lb-next[role='button']" );
		const prevBtn = document.querySelector( ".lb-prev[role='button']" );

		if ( closeBtn ) {
			closeBtn.setAttribute(
				'aria-label',
				sunflower.texts.lightbox2.closeLightbox
			);
		}

		if ( cancelBtn ) {
			cancelBtn.setAttribute(
				'aria-label',
				sunflower.texts.lightbox2.cancelLoading
			);
		}

		if ( nextBtn ) {
			nextBtn.setAttribute(
				'aria-label',
				sunflower.texts.lightbox2.nextImage
			);
		}

		if ( prevBtn ) {
			prevBtn.setAttribute(
				'aria-label',
				sunflower.texts.lightbox2.previousImage
			);
		}
	} );

	observerLightbox.observe( document.body, {
		childList: true,
		subtree: true,
	} );
} );
/* eslint-enable no-undef */

document.querySelectorAll( '.wp-block-columns' ).forEach( ( columns ) => {
	const allColumns = columns.querySelectorAll( ':scope > .wp-block-column' );

	// Prüfen, ob jede Spalte mit einem Bild‑Block startet
	const allStartWithImage = Array.from( allColumns ).every( ( col ) => {
		const firstChild = col.firstElementChild;
		return firstChild && firstChild.classList.contains( 'wp-block-image' );
	} );

	if ( allColumns.length > 1 && allStartWithImage ) {
		columns.classList.add( 'all-columns-start-with-image' );
	}
} );

document.querySelectorAll( '.wp-block-group' ).forEach( ( group ) => {
	const cols = group.querySelectorAll(
		':scope > .wp-block-columns > .wp-block-column'
	);
	const numCols = cols.length;

	if ( numCols === 2 ) {
		const headlineOnly = ( col ) =>
			Array.from( col.children ).every( ( el ) =>
				/^H[1-6]$/.test( el.tagName )
			);

		if ( headlineOnly( cols[ 0 ] ) || headlineOnly( cols[ 1 ] ) ) {
			group.classList.add( 'two-cols-headline-only' );
		}
	}
} );

/**
 * Menu-Collapse
 *
 * Synchronous measurement: removing the body class and reading scrollWidth
 * in the same JS task forces a reflow but never paints the intermediate
 * state, so the menu cannot flicker.
 */

( () => {
	const BODY_CLASS = 'hamburger-menu';
	const MEASURE_CLASS = 'menu-measuring';
	const rightBar = document.querySelector( '.right-bar' );
	const content = rightBar?.querySelector( '.right-bar__content' );
	if ( ! rightBar || ! content ) {
		return;
	}

	let resizeTimer;

	const stickyEl = document.querySelector( '.top-bar' );

	function update() {
		const wasHamburger = document.body.classList.contains( BODY_CLASS );
		const wasStuck = stickyEl?.classList.contains( 'stuck' );

		if ( wasHamburger ) {
			document.body.classList.remove( BODY_CLASS );
		}
		if ( wasStuck ) {
			stickyEl.classList.remove( 'stuck' );
		}

		// Hide open dropdown submenus during measurement: they are absolutely
		// positioned but still count towards scrollWidth/scrollHeight and
		// would falsely trigger the hamburger collapse (e.g. when the mouse
		// hovers a parent item right after a page load).
		document.body.classList.add( MEASURE_CLASS );

		// scrollWidth read forces synchronous reflow — no paint until JS yields
		const overflow =
			content.scrollWidth > content.clientWidth + 1 ||
			content.scrollHeight > content.clientHeight + 1;

		document.body.classList.remove( MEASURE_CLASS );

		if ( wasStuck ) {
			stickyEl.classList.add( 'stuck' );
		}
		document.body.classList.toggle( BODY_CLASS, overflow );
	}

	function debouncedUpdate() {
		clearTimeout( resizeTimer );
		resizeTimer = setTimeout( update, 100 );
	}

	update();
	document.addEventListener( 'DOMContentLoaded', update );
	window.addEventListener( 'load', update );
	document.fonts.ready.then( update );
	window.addEventListener( 'resize', debouncedUpdate, { passive: true } );

	new MutationObserver( debouncedUpdate ).observe( rightBar, {
		childList: true,
		subtree: true,
	} );
} )();

document.addEventListener( 'DOMContentLoaded', () => {
	const brandLeft = document.querySelector( '.brand-left' );
	if ( ! brandLeft ) {
		return;
	}

	const setWidthVar = () => {
		const rect = brandLeft.getBoundingClientRect();
		const style = window.getComputedStyle( brandLeft );
		const total =
			rect.width +
			parseFloat( style.marginLeft || 0 ) +
			parseFloat( style.marginRight || 0 );

		document.documentElement.style.setProperty(
			'--width-brand-left',
			total + 'px'
		);
	};

	setWidthVar();

	window.addEventListener( 'resize', setWidthVar, { passive: true } );

	new ResizeObserver( setWidthVar ).observe( brandLeft );
} );

/**
 * Hamburger ausklappen
 */

document.addEventListener( 'DOMContentLoaded', () => {
	const burger = document.querySelector( '.hamburger' );
	const rightBar = document.querySelector( '.right-bar' );

	if ( ! burger || ! rightBar ) {
		return;
	}

	function toggleMenu() {
		rightBar.classList.toggle( 'unfold' );
		const expanded = rightBar.classList.contains( 'unfold' );
		burger.setAttribute( 'aria-expanded', String( expanded ) );
	}

	function closeMenu() {
		if ( ! rightBar.classList.contains( 'unfold' ) ) {
			return;
		}
		rightBar.classList.remove( 'unfold' );
		burger.setAttribute( 'aria-expanded', 'false' );
		burger.focus();
	}

	burger.addEventListener( 'click', toggleMenu );

	document.addEventListener( 'keydown', ( e ) => {
		if ( e.key === 'Escape' ) {
			closeMenu();
		}
	} );
} );

/**
 * Escape schließt offene Untermenüs und gibt Fokus an Elternelement zurück
 */

document.addEventListener( 'keydown', ( e ) => {
	if ( e.key !== 'Escape' ) {
		return;
	}
	const focused = e.target;
	const submenu = focused?.closest( '.main-menu .dropdown-menu' );
	if ( ! submenu ) {
		return;
	}
	const parentItem = submenu.closest( '.menu-item-has-children' );
	const parentLink = parentItem?.querySelector( ':scope > a' );
	if ( parentLink ) {
		parentLink.focus();
	}
} );

/**
 * Untermenü nach innen rücken, falls es aus Viewport herausragt
 */

document.addEventListener( 'DOMContentLoaded', () => {
	const ITEM_SELECTOR = '.main-menu .nav > li.menu-item-has-children';
	const VIEWPORT_MARGIN = 8;
	const items = document.querySelectorAll( ITEM_SELECTOR );
	const repositioners = [];

	items.forEach( ( item ) => {
		// Der Navwalker rendert das Untermenü als <div class="dropdown-menu">.
		const submenu = item.querySelector( ':scope > div.dropdown-menu' );
		if ( ! submenu ) {
			return;
		}

		const reposition = () => {
			submenu.style.transform = '';

			// Nur im Desktop-Layout verschieben; im Hamburger-Menü ist das
			// Untermenü Teil des normalen Flusses.
			if (
				document.body.classList.contains( 'hamburger-menu' ) ||
				getComputedStyle( submenu ).display === 'none'
			) {
				return;
			}

			const rect = submenu.getBoundingClientRect();
			let shift = 0;

			if ( rect.right > window.innerWidth - VIEWPORT_MARGIN ) {
				shift = window.innerWidth - VIEWPORT_MARGIN - rect.right;
			}
			// Nie über den linken Rand hinaus schieben.
			if ( rect.left + shift < VIEWPORT_MARGIN ) {
				shift = VIEWPORT_MARGIN - rect.left;
			}

			if ( shift !== 0 ) {
				submenu.style.transform = `translateX(${ shift }px)`;
			}
		};

		repositioners.push( reposition );

		const openHandler = () => requestAnimationFrame( reposition );
		const closeHandler = () => {
			// Per Klick (Bootstrap) geöffnete Dropdowns bleiben trotz
			// mouseleave/focusout offen. Dann das Clamp-Transform behalten,
			// sonst springt ein am rechten Rand geclamptes Menü aus dem
			// Viewport. Nur zurücksetzen, wenn das Menü wirklich zu ist.
			if ( getComputedStyle( submenu ).display === 'none' ) {
				submenu.style.transform = '';
			}
		};

		item.addEventListener( 'mouseenter', openHandler );
		item.addEventListener( 'focusin', openHandler );
		item.addEventListener( 'mouseleave', closeHandler );
		item.addEventListener( 'focusout', ( e ) => {
			if ( ! item.contains( e.relatedTarget ) ) {
				closeHandler();
			}
		} );
	} );

	window.addEventListener( 'resize', () => {
		requestAnimationFrame( () =>
			repositioners.forEach( ( reposition ) => reposition() )
		);
	} );
} );

/**
 * mark before & after bekommen die selbe linienfarbe wie mark background / border
 * Im Cover-Block: Hintergrund von inner-container oder wp-block-cover__background
 */

function coverHasBackgroundImage( el ) {
	const inner = el.closest( '.wp-block-cover__inner-container' );
	if ( ! inner ) {
		return false;
	}
	const cover = inner.closest( '.wp-block-cover' );
	if ( ! cover ) {
		return false;
	}

	if ( cover.classList.contains( 'is-style-sunflower-hero' ) ) {
		return false;
	}
	return !! cover.querySelector(
		'img.wp-block-cover__image-background, video.wp-block-cover__video-background'
	);
}

/**
 * @param {HTMLElement} mark
 * @param {boolean}     useContainerColor – true nur bei Zeilenumbruch im Cover (::before soll mit Container verschmelzen)
 */
function getContainerBackgroundForMark( mark, useContainerColor ) {
	const heading = mark.closest( 'h1, h2, h3, h4, h5, h6' );
	const innerContainer = heading
		? heading.closest( '.wp-block-cover__inner-container' )
		: null;

	if ( useContainerColor && heading && coverHasBackgroundImage( heading ) ) {
		return 'transparent';
	}

	// Nur bei Zeilenumbruch im Cover: Container-Farbe (::before verschmilzt mit Hintergrund)
	if ( useContainerColor && innerContainer ) {
		const innerBg = getComputedStyle( innerContainer ).backgroundColor;
		if (
			innerBg &&
			innerBg !== 'transparent' &&
			innerBg !== 'rgba(0, 0, 0, 0)'
		) {
			return innerBg;
		}
		const cover = innerContainer.closest( '.wp-block-cover' );
		if ( cover ) {
			if ( cover.classList.contains( 'is-style-sunflower-hero' ) ) {
				return 'transparent';
			}
			const overlayEl = cover.querySelector(
				'.wp-block-cover__background'
			);
			if ( overlayEl ) {
				const overlayBg = getComputedStyle( overlayEl ).backgroundColor;
				if (
					overlayBg &&
					overlayBg !== 'transparent' &&
					overlayBg !== 'rgba(0, 0, 0, 0)'
				) {
					return overlayBg;
				}
			}
			const coverComputedBg = getComputedStyle( cover ).backgroundColor;
			if (
				coverComputedBg &&
				coverComputedBg !== 'transparent' &&
				coverComputedBg !== 'rgba(0, 0, 0, 0)'
			) {
				return coverComputedBg;
			}
		}
	}

	// Standard: Mark-Hintergrund (::before sichtbar in Mark-Farbe)
	const bg = getComputedStyle( mark ).backgroundColor;
	if ( bg && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)' ) {
		return bg;
	}
	return bg;
}

document.addEventListener( 'DOMContentLoaded', () => {
	// Erst alle Farben lesen, dann setzen – sonst rechnet der Browser nach
	// jedem gesetzten --bg die Stile der ganzen Seite neu.
	const marks = Array.from(
		document.querySelectorAll( 'h1 mark, h2 mark, h3 mark' )
	);
	const backgrounds = marks.map( ( mark ) =>
		getContainerBackgroundForMark( mark, false )
	);
	marks.forEach( ( mark, index ) =>
		mark.style.setProperty( '--bg', backgrounds[ index ] )
	);
} );

/*
 * Slider
 */

( () => {
	'use strict';

	const breakpoint = 950; // px (z. B. .tarife)
	const dragThreshold = 35; // px
	const verticalScrollThreshold = 5; // px

	const instances = [];

	const prevent = ( e ) => e.preventDefault();

	// Bewusst nur das Mausrad. Touch-Scrolling wird über `touch-action: pan-y`
	// am Track und preventDefault im track-eigenen touchmove geregelt.
	// Ein document-weiter touchmove-Listener, der mitten in der Gesture an- und
	// abgemeldet wird, wirkt in WebKit nicht mehr (die Scroll-Entscheidung fällt
	// beim touchstart) und lässt iOS die Gesture per touchcancel abbrechen.
	const disableScroll = () => {
		document.addEventListener( 'wheel', prevent, { passive: false } );
	};

	const enableScroll = () => {
		document.removeEventListener( 'wheel', prevent, { passive: false } );
	};

	function bootstrap() {
		const viewportWidth = window.innerWidth;

		document
			.querySelectorAll( '.latest-posts .row.posts-slider, .tarife' )
			.forEach( ( trackEl ) => {
				const isActive =
					trackEl.classList.contains( 'js-column-slider' );

				const isLatestPostsTrack =
					trackEl.classList.contains( 'posts-slider' ) ||
					( trackEl.classList.contains( 'row' ) &&
						trackEl.closest( '.latest-posts' ) );

				if ( isLatestPostsTrack ) {
					if ( ! isActive ) {
						initSlider( trackEl );
					} else {
						const inst = instances.find(
							( ins ) => ins.track === trackEl
						);
						if ( inst ) {
							inst.recalc();
						}
					}
				} else if ( viewportWidth <= breakpoint && ! isActive ) {
					initSlider( trackEl );
				} else if ( viewportWidth > breakpoint && isActive ) {
					destroySlider( trackEl );
				} else if ( isActive ) {
					const inst = instances.find(
						( ins ) => ins.track === trackEl
					);
					if ( inst ) {
						inst.recalc();
					}
				}
			} );
	}

	function initSlider( track ) {
		track.classList.add( 'column-slider', 'js-column-slider' );
		// Vertikales Scrollen dem Browser überlassen, horizontales dem JS.
		// Per Inline-Style, damit kein SCSS-Rebuild nötig ist.
		track.style.touchAction = 'pan-y';
		track.style.flexWrap = 'nowrap';
		track.style.transition = 'transform .5s ease-in-out';

		const nav = document.createElement( 'div' );
		nav.className = 'navbuttons';
		nav.innerHTML = `
			<button class="slider__button slider__button--prev" aria-label="Vorherige Folie">
				<div class="button__direction">
					<svg class="button--direction" width="22" height="20" viewBox="0 0 22 20" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
						<path d="M9.66585 19.7617L11.0408 18.4284L3.87418 11.2617L21.9575 11.2617L21.9575 9.38672L3.87419 9.38671L11.0825 2.17838L9.70752 0.886716L0.249183 10.3034L9.66585 19.7617Z"/>
					</svg>
				</div>
			</button>
			<button class="slider__button slider__button--next" aria-label="Nächste Folie">
				<div class="button__direction">
					<svg width="22" height="20" viewBox="0 0 22 20" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
						<path d="M9.66585 19.7617L11.0408 18.4284L3.87418 11.2617L21.9575 11.2617L21.9575 9.38672L3.87419 9.38671L11.0825 2.17838L9.70752 0.886716L0.249183 10.3034L9.66585 19.7617Z"/>
					</svg>
				</div>
			</button>
		`;
		track.parentNode.insertBefore( nav, track.nextSibling );

		const isLatestPosts =
			track.classList.contains( 'posts-slider' ) ||
			( track.classList.contains( 'row' ) &&
				track.closest( '.latest-posts' ) );

		const slides = Array.from( track.children ).filter( ( el ) => {
			if ( isLatestPosts ) {
				return el.matches( '.col-12, .col-md-6, .col-md-4' );
			}
			return el.classList.contains( 'wp-block-column' );
		} );

		const state = {
			track,
			slides,
			nav,
			prevBtn: nav.querySelector( '.slider__button--prev' ),
			nextBtn: nav.querySelector( '.slider__button--next' ),
			index: 0,
			total: slides.length,
			slideWidth: 0,
			gap: 0,
			isDragging: false,
			startX: 0,
			startY: 0,
			axis: null, // 'x' | 'y', einmal pro Gesture festgelegt
			currentTranslate: 0,
			previousTranslate: 0,
			rafId: 0,
			slidesPerView: 1,
			isLatestPosts,
		};

		function step() {
			return state.slideWidth + state.gap;
		}

		function computeGap() {
			const trackStyle = getComputedStyle( state.track );
			let g = parseFloat( trackStyle.columnGap );
			if ( Number.isNaN( g ) ) {
				const gapStr = trackStyle.gap || '';
				const parts = gapStr.trim().split( /\s+/ );
				const last = parts[ parts.length - 1 ];
				const val = parseFloat( last );
				g = Number.isNaN( val ) ? 0 : val;
			}
			if ( g > 0 ) {
				return g;
			}

			// Fallback: Abstand messen (funktioniert auch mit margin-/padding-basiertem „Gap“)
			if ( state.slides.length > 1 ) {
				const a = state.slides[ 0 ].getBoundingClientRect();
				const b = state.slides[ 1 ].getBoundingClientRect();
				return Math.max( 0, Math.round( b.left - a.right ) );
			}
			return 0;
		}

		function updateSlideVisibility() {
			state.slides.forEach( ( slide, i ) => {
				const isVisible =
					i >= state.index && i < state.index + state.slidesPerView;
				slide.inert = ! isVisible;
			} );
		}

		function setByIndex( skipAnim = false ) {
			const x = -( state.index * step() );
			state.currentTranslate = x;
			state.previousTranslate = x;
			if ( skipAnim ) {
				state.track.style.transition = 'none';
			}
			state.track.style.transform = `translateX(${ x }px)`;
			if ( skipAnim ) {
				requestAnimationFrame( () => {
					state.track.style.transition = 'transform .5s ease-in-out';
				} );
			}
			updateSlideVisibility();
		}

		function recalc() {
			// Inhaltsbreite des Containers (clientWidth inkl. Padding -> Padding abziehen)
			const style = getComputedStyle( state.track );
			const padLeft = parseFloat( style.paddingLeft ) || 0;
			const padRight = parseFloat( style.paddingRight ) || 0;
			const contentWidth = Math.max(
				0,
				Math.round( state.track.clientWidth - padLeft - padRight )
			);

			// Gap zuerst ermitteln
			state.gap = computeGap();

			if ( state.isLatestPosts ) {
				/* <<< NEU: 3/2/1 Karten je nach Breite >>> */
				const vw = window.innerWidth;
				let spv = 3;
				if ( vw < 800 ) {
					spv = 1;
				} else if ( vw < 1200 ) {
					spv = 2;
				}
				state.slidesPerView = spv;

				const totalGap = state.gap * ( spv - 1 );
				state.slideWidth = Math.max(
					0,
					Math.floor( ( contentWidth - totalGap ) / spv )
				);

				state.slides.forEach( ( el ) => {
					el.style.flex = `0 0 ${ state.slideWidth }px`;
					el.style.width = `${ state.slideWidth }px`;
					el.style.minWidth = `${ state.slideWidth }px`;
					el.style.maxWidth = `${ state.slideWidth }px`;
				} );
			} else {
				state.slidesPerView = 1;
				state.slideWidth = contentWidth;
				state.slides.forEach( ( el ) => {
					el.style.flex = `0 0 ${ state.slideWidth }px`;
					el.style.width = `${ state.slideWidth }px`;
					el.style.minWidth = `${ state.slideWidth }px`;
					el.style.maxWidth = `${ state.slideWidth }px`;
				} );
			}

			// Index einklammern
			const maxIndex = Math.max( 0, state.total - state.slidesPerView );
			if ( state.index > maxIndex ) {
				state.index = maxIndex;
			}

			setByIndex( true );
		}

		function onStart( x, y ) {
			state.isDragging = true;
			state.startX = x;
			state.startY = y;
			state.axis = null;
			state.track.style.transition = 'none';
			state.rafId = requestAnimationFrame( onAnim );
			disableScroll();
		}

		function onMove( x, y ) {
			if ( ! state.isDragging ) {
				return;
			}
			const dx = x - state.startX;
			const dy = y - state.startY;

			// Achse einmal pro Gesture festlegen und danach nicht revidieren.
			if ( ! state.axis ) {
				if (
					Math.abs( dx ) < verticalScrollThreshold &&
					Math.abs( dy ) < verticalScrollThreshold
				) {
					return; // Richtung noch nicht erkennbar
				}
				state.axis = Math.abs( dx ) > Math.abs( dy ) ? 'x' : 'y';
			}

			// Vertikale Gesture gehört dem Browser.
			if ( state.axis === 'y' ) {
				return;
			}

			const maxTranslate = -(
				step() * Math.max( 0, state.total - state.slidesPerView )
			);
			state.currentTranslate = state.previousTranslate + dx;

			// Sanftes Einklammern
			const overshoot = 60;
			if ( state.currentTranslate > overshoot ) {
				state.currentTranslate = overshoot;
			}
			if ( state.currentTranslate < maxTranslate - overshoot ) {
				state.currentTranslate = maxTranslate - overshoot;
			}
		}

		function onEnd() {
			cancelAnimationFrame( state.rafId );
			// Vor dem Early Return: sonst bleibt der wheel-Blocker hängen,
			// wenn onEnd ohne laufendes Dragging kommt (z. B. touchcancel
			// direkt gefolgt von touchend).
			enableScroll();
			state.axis = null;
			if ( ! state.isDragging ) {
				return;
			}
			state.isDragging = false;

			const moved = state.currentTranslate - state.previousTranslate;
			const inc = state.isLatestPosts ? state.slidesPerView : 1;

			const maxIndex = Math.max( 0, state.total - state.slidesPerView );

			if ( moved < -dragThreshold ) {
				state.index = Math.min( maxIndex, state.index + inc );
			} else if ( moved > dragThreshold ) {
				state.index = Math.max( 0, state.index - inc );
			}

			setByIndex();
			state.track.style.transition = 'transform .5s ease-in-out';
		}

		function onAnim() {
			state.track.style.transform = `translateX(${ state.currentTranslate }px)`;
			if ( state.isDragging ) {
				state.rafId = requestAnimationFrame( onAnim );
			}
		}

		// Buttons
		const onNext = () => {
			const inc = state.isLatestPosts ? state.slidesPerView : 1;
			const maxIndex = Math.max( 0, state.total - state.slidesPerView );
			if ( state.index < maxIndex ) {
				state.index = Math.min( maxIndex, state.index + inc );
				setByIndex();
			}
		};
		const onPrev = () => {
			const inc = state.isLatestPosts ? state.slidesPerView : 1;
			if ( state.index > 0 ) {
				state.index = Math.max( 0, state.index - inc );
				setByIndex();
			}
		};

		// Touch-Events
		const onTouchStart = ( e ) =>
			onStart( e.touches[ 0 ].clientX, e.touches[ 0 ].clientY );
		const onTouchMove = ( e ) => {
			onMove( e.touches[ 0 ].clientX, e.touches[ 0 ].clientY );
			// Nur die horizontale Gesture abfangen. `e.cancelable` ist false,
			// sobald der Browser die Gesture schon übernommen hat.
			if ( state.axis === 'x' && e.cancelable ) {
				e.preventDefault();
			}
		};
		const onTouchEnd = () => onEnd();

		// Mouse-Events
		const onMouseDown = ( e ) => onStart( e.clientX, e.clientY );
		const onMouseMove = ( e ) => onMove( e.clientX, e.clientY );
		const onMouseUp = () => onEnd();
		const onMouseLeave = () => onEnd();

		track.addEventListener( 'touchstart', onTouchStart, { passive: true } );
		track.addEventListener( 'touchmove', onTouchMove, { passive: false } );
		track.addEventListener( 'touchend', onTouchEnd );
		track.addEventListener( 'touchcancel', onTouchEnd );

		track.addEventListener( 'mousedown', onMouseDown );
		track.addEventListener( 'mousemove', onMouseMove );
		track.addEventListener( 'mouseup', onMouseUp );
		track.addEventListener( 'mouseleave', onMouseLeave );

		state.prevBtn.addEventListener( 'click', onPrev );
		state.nextBtn.addEventListener( 'click', onNext );

		window.addEventListener( 'resize', recalc );

		recalc();

		instances.push( {
			track,
			nav,
			recalc,
			remove: () => {
				track.removeEventListener( 'touchstart', onTouchStart );
				track.removeEventListener( 'touchmove', onTouchMove );
				track.removeEventListener( 'touchend', onTouchEnd );
				track.removeEventListener( 'touchcancel', onTouchEnd );

				track.removeEventListener( 'mousedown', onMouseDown );
				track.removeEventListener( 'mousemove', onMouseMove );
				track.removeEventListener( 'mouseup', onMouseUp );
				track.removeEventListener( 'mouseleave', onMouseLeave );

				state.prevBtn.removeEventListener( 'click', onPrev );
				state.nextBtn.removeEventListener( 'click', onNext );

				window.removeEventListener( 'resize', recalc );

				// Inline-Styles und inert zurücksetzen
				state.slides.forEach( ( el ) => {
					el.style.flex = '';
					el.style.width = '';
					el.style.minWidth = '';
					el.style.maxWidth = '';
					el.inert = false;
				} );

				track.style.transform = '';
				track.style.flexWrap = '';
				track.style.transition = '';

				nav.remove();
			},
		} );
	}

	function destroySlider( track ) {
		const i = instances.findIndex( ( ins ) => ins.track === track );
		if ( i === -1 ) {
			return;
		}

		instances[ i ].remove();
		track.classList.remove( 'column-slider', 'js-column-slider' );
		track.style.touchAction = '';
		instances.splice( i, 1 );
	}

	// iOS feuert resize beim Ein-/Ausfahren der Adressleiste – dabei ändert sich
	// nur die Höhe. bootstrap() räumt aber über destroySlider() alle Listener ab,
	// deshalb nur bei echter Breitenänderung und entprellt neu aufbauen.
	let resizeTimer = null;
	let lastViewportWidth = window.innerWidth;

	const onResize = () => {
		if ( window.innerWidth === lastViewportWidth ) {
			return;
		}
		lastViewportWidth = window.innerWidth;
		window.clearTimeout( resizeTimer );
		resizeTimer = window.setTimeout( bootstrap, 150 );
	};

	document.addEventListener( 'DOMContentLoaded', bootstrap );
	window.addEventListener( 'resize', onResize );
} )();

// Accordion: immer nur EIN Panel geöffnet
document.addEventListener( 'click', function ( e ) {
	const btn = e.target.closest( '.accordion-button' );
	if ( ! btn ) {
		return;
	}

	const targetSel =
		btn.getAttribute( 'data-bs-target' ) ||
		btn.getAttribute( 'data-target' );

	if ( ! targetSel ) {
		return;
	}

	const panel = document.querySelector( targetSel );
	if ( ! panel ) {
		return;
	}

	// Bootstrap-Collapse ausbremsen
	e.preventDefault();
	e.stopPropagation();

	const isOpen = panel.classList.contains( 'show' );

	// 1. Scope bestimmen: wenn es einen .accordion-Wrapper gibt → innerhalb,
	//    sonst global über die ganze Seite
	const accordion = btn.closest( '.accordion' );
	const allPanels = accordion
		? accordion.querySelectorAll( '.accordion-collapse' )
		: document.querySelectorAll( '.accordion-collapse' );

	// 2. Alle anderen Panels schließen
	allPanels.forEach( ( el ) => {
		if ( el === panel ) {
			return;
		}

		el.classList.remove( 'show' );

		const otherBtn = el
			.closest( '.accordion-item' )
			?.querySelector( '.accordion-button' );

		if ( otherBtn ) {
			otherBtn.classList.add( 'collapsed' );
			otherBtn.setAttribute( 'aria-expanded', 'false' );
		}
	} );

	// 3. Geklicktes Panel toggeln
	if ( isOpen ) {
		// war offen → schließen, dann ist ggf. gar kein Panel offen
		panel.classList.remove( 'show' );
		btn.classList.add( 'collapsed' );
		btn.setAttribute( 'aria-expanded', 'false' );
	} else {
		// war zu → öffnen
		panel.classList.add( 'show' );
		btn.classList.remove( 'collapsed' );
		btn.setAttribute( 'aria-expanded', 'true' );
	}
} );

// Bootstrap-Collapse an den Buttons deaktivieren, damit nichts doppelt toggelt
document.addEventListener( 'DOMContentLoaded', function () {
	document
		.querySelectorAll( '.accordion-button[data-bs-toggle="collapse"]' )
		.forEach( function ( btn ) {
			btn.removeAttribute( 'data-bs-toggle' );
		} );
} );

/**
 * Run a layout check as soon as the HTML is parsed, and again when the
 * result may have changed.
 *
 * Waiting for the load event alone left headings and the menu in their
 * unadjusted state until every image, iframe and font had arrived - seconds
 * on a slow connection or a busy machine. Web fonts change where lines
 * break, so the check runs again once they are in - but only if they were
 * still loading, as fonts.ready is often settled already and would just run
 * the check a second time straight away - and a last time on load.
 * The callbacks start from the original state each time, so running them
 * more than once is safe.
 *
 * @param {() => void} callback The check to run.
 */
function runEarlyAndAgain( callback ) {
	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', callback );
	} else {
		callback();
	}

	if ( document.fonts && document.fonts.status === 'loading' ) {
		document.fonts.ready.then( callback );
	}

	window.addEventListener( 'load', callback );
}

// Headline mit Hinterlegung bei Umbruch: Hinterlegung raus – nur, wenn der
// schräge Balken dabei zerbricht, siehe isBrokenWrappedMark().

( function () {
	let resizeTimeout;

	function isMultilineMark( mark ) {
		if ( ! mark || ! mark.firstChild ) {
			return false;
		}

		const range = document.createRange();
		range.selectNodeContents( mark );

		const rects = range.getClientRects();

		if ( typeof range.detach === 'function' ) {
			range.detach();
		}

		return rects.length > 1;
	}

	/**
	 * Whether a wrapped mark breaks its skewed bar.
	 *
	 * With one or two marks in a heading each mark is an inline-block (see
	 * _headings.scss). When it wraps, the box simply grows and the ::before
	 * bar grows with it, so the mark keeps its bar and its white text, as on
	 * the desktop. From three marks on they are display: inline, and an
	 * absolutely positioned ::before on a wrapped inline no longer sits behind
	 * the text. Only that case is flattened below.
	 *
	 * @param {HTMLElement} mark
	 * @return {boolean} True if the mark wraps and its bar would break.
	 */
	function isBrokenWrappedMark( mark ) {
		return (
			getComputedStyle( mark ).display === 'inline' &&
			isMultilineMark( mark )
		);
	}

	function getHeadlineColor( heading ) {
		if ( coverHasBackgroundImage( heading ) ) {
			return '#ffffff';
		}

		const lightBgClasses = [
			'has-weiss-background-color',
			'has-sonne-background-color',
			'has-sand-background-color',
			'has-kalk-background-color',
			'has-white-background-color',
			'has-gruener-sand-background-color',
		];

		const darkBgClasses = [
			'has-gray-background-color',
			'has-tanne-background-color',
			'has-klee-background-color',
			'has-klee-700-background-color',
			'has-himmel-background-color',
		];

		const schwarzwaldClasses = [ 'has-schwarzwald-background-color' ];

		// Grashalm belongs with the dark backgrounds above and is only kept
		// apart to stay close to the stylesheet, which lists it next to klee
		// and gray in _typography.scss.
		const grashalmClasses = [ 'has-grashalm-background-color' ];

		function findContextWithClasses( classNames ) {
			let el = heading;

			while ( el && el !== document.body ) {
				if (
					classNames.some( ( cls ) => el.classList.contains( cls ) )
				) {
					return el;
				}

				const bg = el.querySelector( '.wp-block-cover__background' );
				if (
					bg &&
					classNames.some( ( cls ) => bg.classList.contains( cls ) )
				) {
					return bg;
				}

				el = el.parentElement;
			}

			return null;
		}

		if ( findContextWithClasses( lightBgClasses ) ) {
			return '#005538';
		}
		if ( findContextWithClasses( darkBgClasses ) ) {
			return '#ffffff';
		}
		if ( findContextWithClasses( schwarzwaldClasses ) ) {
			return '#8abd24';
		}
		if ( findContextWithClasses( grashalmClasses ) ) {
			// White, because that is what the heading shows everywhere else on
			// this background. _typography.scss sets
			// .wp-block-group.has-background:is(…, .has-grashalm-background-color) h2
			// to white !important, and this function exists to reproduce the
			// colour a heading would have had if its mark had not been
			// flattened. Returning schwarzwald here turned the headline black
			// the moment a mark wrapped onto a second line, which is what
			// happens on narrow screens.
			return '#ffffff';
		}

		// Cover-Block: Hintergrund von inner-container oder wp-block-cover__background
		const innerContainer = heading.closest(
			'.wp-block-cover__inner-container'
		);
		if ( innerContainer ) {
			let bgColor = getComputedStyle( innerContainer ).backgroundColor;
			if (
				! bgColor ||
				bgColor === 'transparent' ||
				bgColor === 'rgba(0, 0, 0, 0)'
			) {
				const cover = innerContainer.closest( '.wp-block-cover' );
				if ( cover ) {
					const coverBg = cover.querySelector(
						'.wp-block-cover__background'
					);
					if ( coverBg ) {
						bgColor = getComputedStyle( coverBg ).backgroundColor;
					}
					if (
						! bgColor ||
						bgColor === 'transparent' ||
						bgColor === 'rgba(0, 0, 0, 0)'
					) {
						bgColor = getComputedStyle( cover ).backgroundColor;
					}
				}
			}
			if (
				bgColor &&
				bgColor !== 'transparent' &&
				bgColor !== 'rgba(0, 0, 0, 0)'
			) {
				const isLight = isColorLight( bgColor );
				return isLight ? '#005538' : '#ffffff';
			}
		}

		const body = document.body;

		if ( body.classList.contains( 'colorscheme-light' ) ) {
			return '#005538';
		}
		if ( body.classList.contains( 'colorscheme-green' ) ) {
			return '#8abd24';
		}

		return null;
	}

	function isColorLight( color ) {
		const m = color.match(
			/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*[\d.]+)?\)$/
		);
		if ( m ) {
			const r = parseInt( m[ 1 ], 10 ) / 255;
			const g = parseInt( m[ 2 ], 10 ) / 255;
			const b = parseInt( m[ 3 ], 10 ) / 255;
			const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
			return luminance > 0.5;
		}
		if ( color.startsWith( '#' ) ) {
			const hex = color
				.slice( 1 )
				.replace( /^(.)(.)(.)$/, '$1$1$2$2$3$3' );
			const r = parseInt( hex.slice( 0, 2 ), 16 ) / 255;
			const g = parseInt( hex.slice( 2, 4 ), 16 ) / 255;
			const b = parseInt( hex.slice( 4, 6 ), 16 ) / 255;
			const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
			return luminance > 0.5;
		}
		return true;
	}

	/**
	 * Restore every marked heading, then measure them all, then adjust them.
	 *
	 * Reading a style or a position right after changing the page makes the
	 * browser recompute the styles of the whole page. Done heading by heading
	 * that happened once per heading - seconds on a page with many marked
	 * headings. In three passes it happens once. Measuring all headings before
	 * changing any is safe: whether a heading wraps depends on its own width,
	 * which does not change when another heading is flattened.
	 */
	function processHeadings() {
		const firstCoverInner = document.querySelector(
			'body .entry-content > .wp-block-cover:first-child .wp-block-cover__inner-container'
		);
		const headings = [];

		// 1. Zurück auf das Original-Markup
		document
			.querySelectorAll( 'h1, h2, h3, h4, h5, h6' )
			.forEach( function ( heading ) {
				if ( ! heading.dataset.markOriginalHtml ) {
					if ( ! heading.querySelector( 'mark' ) ) {
						return;
					}
					heading.dataset.markOriginalHtml = heading.innerHTML;
					heading.dataset.markOriginalStyle =
						heading.getAttribute( 'style' ) || '';
				}

				if ( heading.innerHTML !== heading.dataset.markOriginalHtml ) {
					heading.innerHTML = heading.dataset.markOriginalHtml;
				}

				const originalStyle = heading.dataset.markOriginalStyle || '';
				if ( originalStyle ) {
					heading.setAttribute( 'style', originalStyle );
				} else {
					heading.removeAttribute( 'style' );
				}

				// 2b. Sonderregel für erstes Cover → left:0 + margin-top:0
				if ( firstCoverInner && firstCoverInner.contains( heading ) ) {
					heading.style.left = '0';
					heading.style.marginTop = '0';
				}

				if ( heading.querySelector( 'mark' ) ) {
					headings.push( heading );
				}
			} );

		// 2. Messen – nur lesen, nichts ändern
		const plans = headings.map( function ( heading ) {
			const marks = Array.from( heading.querySelectorAll( 'mark' ) );
			const hasMultiline = marks.some( isBrokenWrappedMark );

			return {
				heading,
				marks,
				hasMultiline,
				// --bg: bei Zeilenumbruch im Cover = Container-Farbe, sonst = Mark-Farbe
				backgrounds: marks.map( ( mark ) =>
					getContainerBackgroundForMark( mark, hasMultiline )
				),
				newColor: hasMultiline ? getHeadlineColor( heading ) : null,
				// Foto-Hintergrund (normaler Cover-Block mit Bild, kein HeroCover)?
				// → Text bleibt weiß, bekommt aber einen Schatten für Lesbarkeit.
				needsShadow: hasMultiline && coverHasBackgroundImage( heading ),
			};
		} );

		// 3. Anwenden
		plans.forEach( function ( plan ) {
			const { heading, marks, newColor, needsShadow } = plan;

			marks.forEach( function ( mark, index ) {
				mark.style.setProperty( '--bg', plan.backgrounds[ index ] );
			} );

			if ( ! plan.hasMultiline ) {
				return;
			}

			// Marks behalten, nur Farbe anpassen – angeschrägter Effekt bleibt
			// background-color, padding und margin am mark entfernen (nur ::before bleibt)
			marks.forEach( function ( m ) {
				m.style.setProperty(
					'background-color',
					'transparent',
					'important'
				);
				m.style.setProperty( 'padding', '0', 'important' );
				m.style.setProperty( 'margin-left', '0', 'important' );
				m.style.setProperty( 'margin-right', '0', 'important' );
				if ( newColor ) {
					m.style.setProperty( 'color', newColor, 'important' );
					// The text now has the heading colour of the background,
					// so the bar has to go as well - left in the mark colour
					// it would put, say, tanne text on a klee bar.
					m.style.setProperty( '--bg', 'transparent' );
				}
				if ( needsShadow ) {
					m.style.setProperty(
						'text-shadow',
						'rgba(0, 0, 0, 1) 1px 2px 10px',
						'important'
					);
				}
			} );
			if ( newColor ) {
				heading.style.setProperty( 'color', newColor, 'important' );
			}
			if ( needsShadow ) {
				heading.style.setProperty(
					'text-shadow',
					'rgba(0, 0, 0, 1) 1px 2px 10px',
					'important'
				);
			}
		} );
	}

	function processLabels() {
		const brandLeft = document.querySelector( '.brand-left' );
		if ( ! brandLeft ) {
			return;
		}

		const labelTop = brandLeft.querySelector( '.label-top' );
		const labelBottom = brandLeft.querySelector( '.label-bottom' );
		const labels = [ labelTop, labelBottom ].filter( Boolean );

		if ( labels.length === 0 ) {
			return;
		}

		// Original-Styles sichern und wiederherstellen
		labels.forEach( function ( label ) {
			if (
				! label.dataset.labelOriginalStyle &&
				label.getAttribute( 'style' )
			) {
				label.dataset.labelOriginalStyle =
					label.getAttribute( 'style' );
			}
			const originalStyle = label.dataset.labelOriginalStyle || '';
			if ( originalStyle ) {
				label.setAttribute( 'style', originalStyle );
			} else {
				label.removeAttribute( 'style' );
			}
		} );

		// Wenn EINES der beiden Labels umbricht, verlieren BEIDE die Hinterlegung
		const anyMultiline = labels.some( function ( label ) {
			return isMultilineMark( label );
		} );

		if ( ! anyMultiline ) {
			return;
		}

		const firstContentChild = document.querySelector(
			'.entry-content > :first-child'
		);
		const hasCoverFirst =
			firstContentChild &&
			firstContentChild.classList.contains( 'wp-block-cover' );

		// Foto-Hintergrund: erstes Cover-Element hat ein Hintergrundbild?
		const coverHasPhoto =
			hasCoverFirst &&
			!! firstContentChild.querySelector(
				'img.wp-block-cover__image-background, video.wp-block-cover__video-background'
			);

		const brandRect = brandLeft.getBoundingClientRect();
		const coverRect = hasCoverFirst
			? firstContentChild.getBoundingClientRect()
			: null;
		const overlapsWithCover =
			coverRect &&
			brandRect.bottom > coverRect.top &&
			brandRect.top < coverRect.bottom;

		labels.forEach( function ( label ) {
			label.style.setProperty( '--bg', 'transparent' );
			label.style.setProperty(
				'background-color',
				'transparent',
				'important'
			);
			label.style.setProperty( 'height', 'fit-content', 'important' );
			label.style.setProperty( 'text-align', 'left', 'important' );
			label.style.setProperty( 'left', '0', 'important' );

			if ( overlapsWithCover ) {
				label.style.setProperty( 'color', '#ffffff', 'important' );
				if ( coverHasPhoto ) {
					label.style.setProperty(
						'text-shadow',
						'rgba(0, 0, 0, 1) 1px 2px 10px',
						'important'
					);
				}
			} else {
				const newColor = getHeadlineColor( label );
				if ( newColor ) {
					label.style.setProperty( 'color', newColor, 'important' );
				}
			}
		} );
	}

	function processAll() {
		processHeadings();
		processLabels();
	}

	function debouncedProcess() {
		clearTimeout( resizeTimeout );
		resizeTimeout = setTimeout( processAll, 150 );
	}

	runEarlyAndAgain( processAll );
	window.addEventListener( 'resize', debouncedProcess );
} )();

( function () {
	const menu = document.querySelector( '.topmenu .navbar-nav' );
	if ( ! menu ) {
		return;
	}

	let resizeTimeout;

	function checkMenuWrap() {
		const items = menu.children;
		if ( items.length === 0 ) {
			return;
		}

		const firstTop = items[ 0 ].offsetTop;
		let isWrapped = false;

		for ( let i = 1; i < items.length; i++ ) {
			if ( items[ i ].offsetTop > firstTop ) {
				isWrapped = true;
				break;
			}
		}

		document.body.classList.toggle( 'topmenu-large', isWrapped );
	}

	function debouncedCheck() {
		clearTimeout( resizeTimeout );
		resizeTimeout = setTimeout( checkMenuWrap, 150 );
	}

	runEarlyAndAgain( checkMenuWrap );
	window.addEventListener( 'resize', debouncedCheck );
} )();
