/* eslint-disable no-undef */

function sunflowerRelayoutEventList() {
	const eventList = document.querySelector( '.event-list' );

	if ( ! eventList || typeof Masonry === 'undefined' ) {
		return;
	}

	const masonry = Masonry.data( eventList );

	if ( masonry ) {
		masonry.options.itemSelector = '.event-list > .col-12:not(.d-none)';
		masonry.reloadItems();
		masonry.layout();
	}
}

function sunflowerFilterButton( tag ) {
	return jQuery( '.filter-button-group button.filter' ).filter( function () {
		return jQuery( this ).attr( 'data-filter' ) === '.' + tag;
	} );
}

/**
 * Show the events carrying any of the given tags, or all events for an empty
 * list. "map" is the map pseudo-filter and works the same way.
 *
 * @param {string[]} tags Tag slugs.
 */
function sunflowerApplyEventFilter( tags ) {
	jQuery( '.filter-active' ).removeClass( 'filter-active' );

	if ( tags.length === 0 ) {
		jQuery( '.event-list>*' ).removeClass( 'd-none' );
		jQuery( '#leaflet' ).parent().addClass( 'd-none' );
		jQuery( 'button.filter[data-filter="*"]' ).addClass( 'filter-active' );
	} else {
		jQuery( '.event-list>*' ).addClass( 'd-none' );
		tags.forEach( function ( tag ) {
			jQuery( '.' + CSS.escape( tag ), '.event-list' )
				.parent()
				.removeClass( 'd-none' );
			sunflowerFilterButton( tag ).addClass( 'filter-active' );
		} );
	}

	// Narrow the ics download to the same tags; ical.php takes a comma list.
	const calendarTags = tags.filter( ( tag ) => tag !== 'map' );
	jQuery( '.calendar-download' )
		.attr( 'href', function ( index, href ) {
			const params = new URLSearchParams( href.split( '?' )[ 1 ] );
			if ( calendarTags.length ) {
				params.set( 'sunflower_tag', calendarTags.join( ',' ) );
			} else {
				params.delete( 'sunflower_tag' );
			}
			return href.split( '?' )[ 0 ] + '?' + params.toString();
		} )
		.text( function () {
			if ( calendarTags.length ) {
				return (
					sunflower.texts.icscalendar +
					' (' +
					calendarTags.join( ', ' ).toUpperCase() +
					')'
				);
			}
			return sunflower.texts.icscalendar;
		} );

	window.location.hash = '#' + tags.join( ',' );

	window.requestAnimationFrame( sunflowerRelayoutEventList );
}

// Filter events by tags.
jQuery( '.filter-button-group' ).on( 'click', 'button', function () {
	const filterValue = jQuery( this ).attr( 'data-filter' );

	sunflowerApplyEventFilter(
		filterValue === '*' ? [] : [ filterValue.substring( 1 ) ]
	);
} );

// Open the filter given in the URL on initial page load. Several tags are
// separated by commas, as the next events block links them: #tag1,tag2.
// Tags without a filter button - no upcoming event carries them - are
// ignored, as a single unknown tag always was.
jQuery( function () {
	const tags = window.location.hash
		.substring( 1 )
		.toLowerCase()
		.split( ',' )
		.filter( ( tag ) => tag && sunflowerFilterButton( tag ).length );

	if ( tags.length ) {
		sunflowerApplyEventFilter( tags );
	}
} );

/* eslint-enable no-undef */
