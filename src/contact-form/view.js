document.querySelectorAll( '.sunflower-contact-form' ).forEach( ( form ) => {
	form.addEventListener( 'submit', disableButton );
} );

/**
 * Disable the submit button of the sent form after the first submit.
 *
 * @param {SubmitEvent} event
 */
function disableButton( event ) {
	const button = event.currentTarget.querySelector( '.submit' );
	if ( ! button ) {
		return;
	}
	button.disabled = true;
	button.style.opacity = 0.5;
}
