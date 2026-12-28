<?php
/**
 * Security related methods.
 *
 * @package Sunflower 26
 */

// Remove generator meta-tag.
remove_action( 'wp_head', 'wp_generator' );

add_filter(
	'login_errors',
	static fn () => __( 'Login error. Did you mistype s.th.?', 'sunflower' )
);

/**
 * Sanitize HTML like post content, but without form elements.
 *
 * @param string $html The HTML to sanitize.
 */
function sunflower_kses_post_without_forms( $html ) {
	$allowed_html = wp_kses_allowed_html( 'post' );
	unset( $allowed_html['form'], $allowed_html['input'], $allowed_html['textarea'] );

	return wp_kses( $html, $allowed_html );
}
