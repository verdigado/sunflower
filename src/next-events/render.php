<?php
/**
 * Render the Sunflower next events block.
 *
 * @package Sunflower 26
 */

$sunflower_tag                = $attributes['tag'] ?? '';
$sunflower_count              = isset( $attributes['count'] ) ? (int) $attributes['count'] : 3;
$sunflower_title              = array_key_exists( 'title', $attributes ) ? (string) $attributes['title'] : __( 'Next events', 'sunflower-next-events' );
$sunflower_title_markup       = ! empty( $sunflower_title ) ? sprintf( '<h2 class="wp-block-heading has-text-align-left">%s</h2>', esc_html( $sunflower_title ) ) : '';
$sunflower_classes            = $attributes['className'] ?? '';
$sunflower_event_title_filter = $attributes['eventTitleFilter'] ?? '';
$sunflower_archive_url        = get_post_type_archive_link( 'sunflower_event' );
$sunflower_show_all_link      = (bool) ( $attributes['showAllEventsLink'] ?? true );
$sunflower_show_selection     = (bool) ( $attributes['showSelectionLink'] ?? false );
$sunflower_selection_text     = trim( (string) ( $attributes['selectionLinkText'] ?? '' ) );

$sunflower_next_events = sunflower_get_next_events( $sunflower_count, $sunflower_tag, $sunflower_event_title_filter );

// The events page filters by tag slugs given in the URL fragment, so the
// selection link carries the block's tags there, comma separated. Blocks
// saved before 2.1.0 store term IDs instead of slugs.
$sunflower_tag_slugs = array();
foreach ( (array) $sunflower_tag as $sunflower_tag_value ) {
	$sunflower_term = is_numeric( $sunflower_tag_value )
		? get_term( (int) $sunflower_tag_value, 'sunflower_event_tag' )
		: get_term_by( 'slug', (string) $sunflower_tag_value, 'sunflower_event_tag' );

	if ( $sunflower_term instanceof WP_Term ) {
		$sunflower_tag_slugs[] = $sunflower_term->slug;
	}
}

$sunflower_links = array();
if ( $sunflower_show_all_link ) {
	$sunflower_links[] = array( $sunflower_archive_url, __( 'all events', 'sunflower' ) );
}
if ( $sunflower_show_selection && $sunflower_tag_slugs ) {
	$sunflower_links[] = array(
		$sunflower_archive_url . '#' . implode( ',', $sunflower_tag_slugs ),
		'' !== $sunflower_selection_text ? $sunflower_selection_text : __( 'all events', 'sunflower' ),
	);
}


$sunflower_return = sprintf(
	'<div class="wp-block-group has-text-color has-white-color has-background is-vertical is-content-justification-center is-layout-flex wp-block-group-is-layout-flex next-events %s">
		<div class="wp-block-group__inner-container">
			%s
			<div class="row">',
	esc_attr( $sunflower_classes ),
	$sunflower_title_markup
);

ob_start();

$sunflower_cols = match ( (int) $sunflower_next_events->post_count ) {
	1 => '',
	2 => 'col-md-6',
	default => 'col-md-6 col-lg-4',
};

while ( $sunflower_next_events->have_posts() ) {
	$sunflower_next_events->the_post();

	printf( '<div class="col-12 %s mb-4">', esc_attr( $sunflower_cols ) );
	get_template_part( 'template-parts/archive', 'event', array( 'show_excerpt' => false ) );
	echo '</div>';
}
wp_reset_postdata();

if ( 0 === (int) $sunflower_next_events->post_count ) {
	printf(
		'<div class="col-12 h4">%s</div>',
		esc_html__( 'Currently there are no coming events.', 'sunflower' )
	);
}

$sunflower_return .= ob_get_clean();


$sunflower_return .= '</div>';

if ( $sunflower_links ) {
	$sunflower_return .= '<div class="d-flex flex-wrap justify-content-center gap-3">';
	foreach ( $sunflower_links as [ $sunflower_link_url, $sunflower_link_text ] ) {
		$sunflower_return .= sprintf(
			'<div class="wp-block-button text-center">
				<a class="wp-block-button__link" href="%s" rel="">%s</a>
			</div>',
			esc_url( $sunflower_link_url ),
			esc_html( $sunflower_link_text )
		);
	}
	$sunflower_return .= '</div>';
}

$sunflower_return .= '
		</div>
	</div>';

echo wp_kses_post( $sunflower_return );
