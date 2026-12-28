<?php
/**
 * Get open graph image from
 * - featured image
 * - from sunflower settings
 *
 * @package Sunflower 26
 */

$sunflower_open_graph_image = get_the_post_thumbnail_url( null, 'medium' ) ? get_the_post_thumbnail_url( null, 'medium' ) : sunflower_get_setting( 'sunflower_open_graph_fallback_image' );

// If still empty, take the default image.
if ( ! $sunflower_open_graph_image ) {
	$sunflower_open_graph_image = sunflower_parent_or_child( 'assets/img/Duenen.jpg' );
}
?>

<!-- Facebook Meta Tags -->
<meta property="og:url" content="<?php the_permalink(); ?>">
<meta property="og:type" content="website">
<meta property="og:title" content="<?php echo esc_attr( get_the_title() ); ?>">
<meta property="og:description" content="<?php echo esc_attr( wp_strip_all_tags( (string) get_the_excerpt() ) ); ?>">
<meta property="og:image" content="<?php echo esc_url( $sunflower_open_graph_image ); ?>">

<!-- Twitter Meta Tags -->
<meta name="twitter:card" content="summary_large_image">
<meta property="twitter:domain" content="<?php echo esc_url( get_site_url() ); ?>">
<meta property="twitter:url" content="<?php the_permalink(); ?>">
<meta name="twitter:title" content="<?php echo esc_attr( get_the_title() ); ?>">
<meta name="twitter:description" content="<?php echo esc_attr( wp_strip_all_tags( (string) get_the_excerpt() ) ); ?>">
<meta name="twitter:image" content="<?php echo esc_url( $sunflower_open_graph_image ); ?>">

<?php
$sunflower_schema_org      = sunflower_get_setting( 'sunflower_schema_org' );
$sunflower_is_yoast_active = defined( 'WPSEO_FILE' );

// Add WebSite schema. See https://developers.google.com/search/docs/appearance/site-names?hl=de#website for details.
// schema.org metadata may be set already by other plugins as Yoast.
if ( 'checked' === $sunflower_schema_org && false === $sunflower_is_yoast_active ) {

	printf( '<meta property="og:site_name" content="%s">' . "\n", esc_attr( get_bloginfo( 'name' ) ) );

	// The @id lets other JSON-LD entries reference the site, e.g. via isPartOf.
	// wp_json_encode() does the quoting; the site name is stored with HTML entities.
	$sunflower_home_url = esc_url_raw( home_url( '/' ) );
	$sunflower_jsonld   = array(
		'@context' => 'https://schema.org',
		'@type'    => 'WebSite',
		'@id'      => $sunflower_home_url . '#website',
		'name'     => html_entity_decode( get_bloginfo( 'name' ), ENT_QUOTES | ENT_HTML5, 'UTF-8' ),
		'url'      => $sunflower_home_url,
	);

	// JSON_HEX_TAG keeps a literal "</script>" in the site name from closing the element.
	printf(
		'<script type="application/ld+json">%s</script>' . "\n",
		wp_json_encode( $sunflower_jsonld, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	);
}
?>
