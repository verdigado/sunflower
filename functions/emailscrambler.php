<?php
/**
 * Scramble emails in content.
 *
 * @package Sunflower 26
 */

/**
 * Replace the href of mailto links with "#" and store the reversed address
 * in data-unscramble, which frontend.js turns back into a mailto link on click.
 *
 * Only the href attribute of real links is touched. The tag processor decodes
 * and escapes the attribute values, so text outside of links stays unchanged.
 *
 * @param string $content The content which may contain email address links.
 */
function sunflower_email_scrambler( $content ) {
	$content = (string) $content;

	if ( false === stripos( $content, 'mailto:' ) ) {
		return $content;
	}

	$tags = new WP_HTML_Tag_Processor( $content );

	while ( $tags->next_tag( 'a' ) ) {
		$href = $tags->get_attribute( 'href' );
		if ( ! is_string( $href ) ) {
			continue;
		}

		$href = trim( $href );
		if ( 0 !== stripos( $href, 'mailto:' ) ) {
			continue;
		}

		// Reverse by characters, not bytes, so non-ASCII text in the address survives.
		$chars = preg_split( '//u', substr( $href, strlen( 'mailto:' ) ), -1, PREG_SPLIT_NO_EMPTY );
		if ( false === $chars ) {
			continue;
		}

		$tags->set_attribute( 'href', '#' );
		$tags->set_attribute( 'data-unscramble', implode( '', array_reverse( $chars ) ) );
	}

	return $tags->get_updated_html();
}

if ( ! sunflower_get_constant( 'SUNFLOWER_EMAIL_SCRAMBLE_NO' ) ) {
	add_filter( 'the_content', 'sunflower_email_scrambler' );
}
