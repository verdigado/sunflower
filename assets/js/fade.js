( () => {
	'use strict';

	const SELECTORS = [
		'header',
		'main',
		'section',
		'article',
		'aside',
		'nav',
		'figure',
		'img',
		'video',
		'picture',
		'.wp-block-buttons',
		'.right-bar',
		'.logo-background',
		'p',
		'a',
		'.wp-block-group',
		'blockquote',
		'ul',
		'ol',
		'li',
		'table',
		'form',
		'h1',
		'h2',
		'h3',
		'h4',
		'h5',
		'h6',
	];
	const SELECTOR = SELECTORS.join( ', ' );

	// Doppelte rAF: Klasse 'preload' nach dem ersten Paint entfernen
	requestAnimationFrame( () =>
		requestAnimationFrame( () =>
			document.documentElement.classList.remove( 'preload' )
		)
	);

	// Respect reduced motion: sofort sichtbar, keine Beobachtung
	const REDUCED = window.matchMedia(
		'(prefers-reduced-motion: reduce)'
	).matches;
	if ( ! ( 'IntersectionObserver' in window ) || REDUCED ) {
		document.querySelectorAll( SELECTOR ).forEach( ( el ) => {
			el.classList.remove( 'u-fade', 'is-visible' );
		} );
		return;
	}

	const reveal = ( el ) => {
		el.classList.add( 'is-visible' );
		io.unobserve( el );
	};

	const io = new IntersectionObserver(
		( entries ) => {
			entries.forEach( ( entry ) => {
				if ( entry.isIntersecting ) {
					reveal( entry.target );
				}
			} );
		},
		{ rootMargin: '0px 0px -10% 0px' }
	);

	// Some elements like lightboxes must be excluded from the fade‑in effect,
	// otherwise they would be invisible until hovered or focused.
	const EXCLUDE = [
		'.jetpack-lightbox',
		'.fancybox-container',
		'[data-fancybox]',
		'[data-lightbox]',
		'.wp-block-gallery',
		'.lightbox-image-container',
		'.menu-item',
	];

	/**
	 * Checks if the element itself or any of its ancestors match the EXCLUDE selectors.
	 * If so, the element should be immediately visible and not faded in.
	 *
	 * @param {Element} el
	 * @return {boolean} True if the element should be excluded from fading, false otherwise.
	 */
	const isExcluded = ( el ) => {
		return EXCLUDE.some( ( selector ) => el.closest( selector ) !== null );
	};

	/**
	 * Fade in what is below the fold; show the rest right away.
	 *
	 * All positions are read first and all classes set afterwards. Measuring
	 * an element right after changing the class of the one before makes the
	 * browser redo the layout each time - hundreds of times on a long page,
	 * which held up everything else while the page was loading.
	 *
	 * @param {Element[]} elements
	 */
	const prepare = ( elements ) => {
		const fold = window.innerHeight;
		const belowFold = elements.map(
			( el ) =>
				! isExcluded( el ) && el.getBoundingClientRect().top > fold
		);

		elements.forEach( ( el, index ) => {
			if ( belowFold[ index ] ) {
				el.classList.add( 'u-fade' );
				el.classList.remove( 'is-visible' );
				io.observe( el );
			} else {
				el.classList.remove( 'u-fade' );
				el.classList.add( 'is-visible' );
			}
		} );
	};

	// Initial: Kandidaten sammeln
	prepare( Array.from( document.querySelectorAll( SELECTOR ) ) );

	// Tab-Wechsel: sauber aufräumen / reaktivieren
	document.addEventListener( 'visibilitychange', () => {
		if ( document.hidden ) {
			io.disconnect();
		} else {
			document.querySelectorAll( SELECTOR ).forEach( ( el ) => {
				if (
					el.classList.contains( 'u-fade' ) &&
					! el.classList.contains( 'is-visible' )
				) {
					io.observe( el );
				}
			} );
		}
	} );

	// Dynamisch hinzugefügte Nodes behandeln
	const mo = new MutationObserver( ( muts ) => {
		const added = new Set();

		muts.forEach( ( m ) => {
			m.addedNodes.forEach( ( node ) => {
				if ( ! ( node instanceof Element ) ) {
					return;
				}

				if ( node.matches( SELECTOR ) ) {
					added.add( node );
				}
				node.querySelectorAll( SELECTOR ).forEach( ( el ) =>
					added.add( el )
				);
			} );
		} );

		if ( added.size ) {
			prepare( Array.from( added ) );
		}
	} );
	mo.observe( document.body, { childList: true, subtree: true } );
} )();
