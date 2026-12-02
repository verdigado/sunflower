<?php
/**
 * Functions for backend admins.
 *
 * @package Sunflower 26
 */

/**
 * Replace the WordPress logo and replace with link to sunflower settings.
 *
 * @param \WP_Admin_Bar $wp_admin_bar The WP Admin Bar object.
 */
function sunflower_admin_bar( $wp_admin_bar ) {

	// Remove WP Logo on the left.
	$wp_admin_bar->remove_node( 'wp-logo' );

	$args = array(
		'id'    => 'sunflower',
		'title' => 'Sunflower',
		'href'  => home_url() . '/wp-admin/admin.php?page=sunflower_admin',
		'meta'  => array(
			'class' => 'sunflower-icon',
			'title' => esc_attr__( 'Sunflower Settings Page', 'sunflower' ),
		),
	);

	// Add the link to Sunflower settings to the admin bar.
	$wp_admin_bar->add_node( $args );
}

add_action( 'admin_bar_menu', 'sunflower_admin_bar', 999 );

/**
 * Show sunflower note.
 */
function sunflower_notice() {
	global $pagenow;

	// Everybody sees the notice, but only administrators can dismiss it (site-wide).
	$sunflower_dismissible = current_user_can( 'manage_options' ) ? 'is-dismissible' : '';

	if ( ! in_array( $pagenow, array( 'themes.php', 'index.php', 'admin.php' ), true ) ) {
		return;
	}
	?>
	<div id="sunflower-plugins" class="notice notice-info notice-large sunflower-plugins <?php echo esc_attr( $sunflower_dismissible ); ?>">
		<?php wp_nonce_field( 'sunflower_update_notice', '_sunflower_nonce' ); ?>
		<p>
		<?php
			$linkgithub    = "<a href='https://github.com/verdigado/sunflower' target='_blank'>open source</a>";
			$linkverdigado = "<a href='https://www.verdigado.com/' target='_blank' title='verdigado eG'>
                <img src='" . get_template_directory_uri() . "/assets/img/verdigado-logo.png' alt='Logo of verdigado eG' /></a>";
		printf(
		/* translators: %1$s and %2$s are replaced with links */
			esc_attr__( 'Thank you for using sunflower theme. Sunflower is %1$s and maintained by %2$s.', 'sunflower' ),
			wp_kses_post( $linkgithub ),
			wp_kses_post( $linkverdigado )
		);
		printf(
			'<br /><a href="admin.php?page=sunflower_admin">%s</a>.',
			esc_attr__( 'More information can be found on the sunflower theme settings page', 'sunflower' )
		);
		?>
		</p>
	</div>
	<?php
}

if ( empty( get_option( 'sunflower-plugins-dismissed' ) ) ) {
	add_action( 'admin_notices', 'sunflower_notice' );
}

/**
 * Show sunflower note about deprecated PHP version.
 */
function sunflower_notice_php() {
	global $pagenow;

	// Everybody sees the notice, but only administrators can dismiss it (site-wide).
	$sunflower_dismissible = current_user_can( 'manage_options' ) ? 'is-dismissible' : '';

	if ( ! in_array( $pagenow, array( 'themes.php', 'index.php', 'admin.php' ), true ) ) {
		return;
	}
	?>
	<div id="sunflower-plugins-php-82" class="notice notice-error update-nag sunflower-plugins <?php echo esc_attr( $sunflower_dismissible ); ?>">
		<?php wp_nonce_field( 'sunflower_update_notice', '_sunflower_nonce' ); ?>
		<p class="h3"><?php esc_attr_e( 'PHP Version End of Life', 'sunflower' ); ?></p>
		<p>
		<?php
			$phpversion    = 'Current PHP version: ' . phpversion();
			$linkverdigado = "<a href='https://www.verdigado.com/' target='_blank' title='verdigado eG'>
                <img src='" . get_template_directory_uri() . "/assets/img/verdigado-logo.png' alt='Logo of verdigado eG' /></a>";

		printf(
			wp_kses_post(
			/* translators: %1$s is replace with current PHP version and %2$s is replaced with link */
				__(
					'<p>You are using PHP <strong>%1$s</strong> which <a href="https://www.php.net/supported-versions.php">is not supported</a> anymore!</p>
                <p>Please note, that Sunflower theme <strong>will require at least PHP 8.2+</strong> as of release 2.1.0. <br />
                If you want to continue receiving updates, you must update your server or contact your
                web hosting service.</p>
                <p>If you are looking for a web hosting service with attitute, have look at %2$s.</p>',
					'sunflower'
				)
			),
			esc_attr( phpversion() ),
			esc_url( $linkverdigado )
		);
		?>
		</p>
	</div>
	<?php
}

if ( empty( get_option( 'sunflower-plugins-php-82-dismissed' ) ) && version_compare( phpversion(), '8.2', '<' ) ) {
	add_action( 'admin_notices', 'sunflower_notice_php' );
}

/**
 * Sunflower note about the new terms of use setting.
 */
function sunflower_notice_terms() {
	global $pagenow;

	// Everybody sees the notice, but only administrators can dismiss it (site-wide).
	$sunflower_dismissible = current_user_can( 'manage_options' ) ? 'is-dismissible' : '';

	if ( ! in_array( $pagenow, array( 'themes.php', 'index.php', 'admin.php' ), true ) ) {
		return;
	}
	?>
	<div id="sunflower-notice-terms" class="notice notice-error update-nag sunflower-plugins <?php echo esc_attr( $sunflower_dismissible ); ?>">
		<?php wp_nonce_field( 'sunflower_update_notice', '_sunflower_nonce' ); ?>
		<p class="h3"><?php esc_attr_e( 'New Terms and Use Settings', 'sunflower' ); ?></p>
		<p>
			<?php
			echo wp_kses_post(
				__(
					"There is a new option on the <a href='admin.php?page=sunflower_admin'>Sunflower->First Steps</a> page.<br />
            If you continue to use the sunflower icons in menue, footer and as favicon, please read and accept the terms of use.",
					'sunflower'
				)
			);
			?>
		</p>
	</div>
	<?php
}

$sunflower_first_steps_options = get_option( 'sunflower_first_steps_options' ) ?? array();
if ( empty( get_option( 'sunflower-notice-terms-dismissed' ) ) && ( $sunflower_first_steps_options['sunflower_terms_of_use'] ?? false ) !== 'checked' ) {
	add_action( 'admin_notices', 'sunflower_notice_terms' );
}

/**
 * Load admin scripts.
 */
function sunflower_load_admin_scripts() {
	wp_enqueue_script(
		'sunflower-admin',
		get_template_directory_uri() . '/assets/js/admin.js',
		array( 'jquery' ),
		SUNFLOWER_VERSION,
		true
	);

	wp_localize_script(
		'sunflower-admin',
		'sunflower',
		array(
			'ajaxurl' => admin_url( 'admin-ajax.php' ),
			'title'   => get_the_title(),
		)
	);
}

add_action( 'admin_enqueue_scripts', 'sunflower_load_admin_scripts' );

/**
 * Update Dismissed option of the given option.
 *
 * The option id is send via ajax-call from admin.js
 */
function sunflower_update_notice() {
	// Do not save, if nonce is invalid.
	if ( ! isset( $_POST['_sunflower_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['_sunflower_nonce'] ) ), 'sunflower_update_notice' ) ) {
		wp_send_json_error( null, 403 );
	}

	// The notices are site-wide, so only administrators may dismiss them.
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_send_json_error( null, 403 );
	}

	// Only the known notices: the id must never become an arbitrary option name.
	$id = isset( $_POST['id'] ) ? sanitize_key( wp_unslash( $_POST['id'] ) ) : '';
	if ( '' === $id ) {
		$id = 'sunflower-plugins';
	}

	if ( ! in_array( $id, array( 'sunflower-plugins', 'sunflower-plugins-php-82', 'sunflower-notice-terms' ), true ) ) {
		wp_send_json_error( null, 400 );
	}

	update_option( $id . '-dismissed', 1 );
	wp_send_json_success();
}

add_action( 'wp_ajax_sunflower_plugins_dismiss', 'sunflower_update_notice' );

/**
 * Delete dissmissed option for admins.
 */
function sunflower_admin() {
	// phpcs:ignore
	// delete_option( 'sunflower-plugins-dismissed' );
}

add_action( 'admin_init', 'sunflower_admin' );

/**
 * Add CSS file for sunflower admin style.
 */
function sunflower_admin_style() {
	wp_enqueue_style(
		'sunflower-admin-fontawesome',
		get_template_directory_uri() . '/assets/css/admin-fontawesome.css',
		null,
		SUNFLOWER_VERSION
	);

	wp_enqueue_style(
		'sunflower-admin-styles',
		get_template_directory_uri() . '/assets/css/admin.css',
		array( 'sunflower-admin-fontawesome' ),
		SUNFLOWER_VERSION
	);
}

add_action( 'admin_enqueue_scripts', 'sunflower_admin_style' );

/**
 * Add the last modified column to post, page and event list tables.
 *
 * @param array<string, string> $columns Existing list table columns.
 * @return array<string, string> List table columns including last modified.
 */
function sunflower_add_modified_by_column( $columns ) {
	$columns['last_modified_by'] = __( 'Last modified', 'sunflower' );

	return $columns;
}

// Also applies to non-hierarchical custom post types such as sunflower_event.
add_filter( 'manage_posts_columns', 'sunflower_add_modified_by_column' );
add_filter( 'manage_pages_columns', 'sunflower_add_modified_by_column' );

/**
 * Make the last modified column sortable.
 *
 * The column header links with orderby=post_modified, which WP_Query
 * resolves directly against the posts table column, so the sort needs
 * no pre_get_posts rewrite.
 *
 * @param array<string, string|list<mixed>> $columns Sortable list table columns.
 * @return array<string, string|list<mixed>> Sortable list table columns including last modified.
 */
function sunflower_make_modified_by_sortable( $columns ) {
	$columns['last_modified_by'] = 'post_modified';

	return $columns;
}

// Same screens as the column above: pages get their own filter, everything
// else - posts and non-hierarchical custom post types such as sunflower_event
// - shares the posts one.
add_filter( 'manage_edit-page_sortable_columns', 'sunflower_make_modified_by_sortable' );
add_filter( 'manage_edit-post_sortable_columns', 'sunflower_make_modified_by_sortable' );
add_filter( 'manage_edit-sunflower_event_sortable_columns', 'sunflower_make_modified_by_sortable' );

/**
 * Show the last editor and modification timestamp in the custom list table column.
 *
 * @param string $column  Current column name.
 * @param int    $post_id Current post ID.
 */
function sunflower_fill_modified_by_column( $column, $post_id ) {
	if ( 'last_modified_by' !== $column ) {
		return;
	}

	$last_user_id = (int) get_post_meta( $post_id, '_edit_last', true );
	if ( ! $last_user_id ) {
		$last_user_id = (int) get_post_field( 'post_author', $post_id );
	}

	$user      = get_userdata( $last_user_id );
	$user_name = $user ? $user->user_login : __( 'Unknown', 'sunflower' );

	$modified_date = get_the_modified_date( 'd.m.Y', $post_id );
	$modified_time = get_the_modified_time( 'H:i', $post_id );
	$modified_at   = sprintf(
		/* translators: %1$s is the modification date, %2$s is the modification time. */
		__( '%1$s at %2$s', 'sunflower' ),
		$modified_date,
		$modified_time
	);

	printf(
		'<strong>%1$s</strong><br><small>%2$s</small>',
		esc_html( $user_name ),
		esc_html( $modified_at )
	);
}

// Also applies to non-hierarchical custom post types such as sunflower_event.
add_action( 'manage_posts_custom_column', 'sunflower_fill_modified_by_column', 10, 2 );
add_action( 'manage_pages_custom_column', 'sunflower_fill_modified_by_column', 10, 2 );

/**
 * Add footer note to all backend pages.
 */
function sunflower_change_admin_footer() {
	wp_kses_post(
		sprintf(
			'<span id="footer-note"><a href="https://sunflower-theme.de/" target="_blank">Sunflower</a> – %s <a href="https://www.verdigado.com/" target="_blank">
    <img src="' . get_template_directory_uri() . '/assets/img/verdigado-logo.png" alt="Logo of verdigado eG" /></a></span>',
			__( 'a free WordPress theme by', 'sunflower' )
		)
	);
}

add_filter( 'admin_footer_text', 'sunflower_change_admin_footer' );

/**
 * Add sunflower widget to dashboard.
 */
function sunflower_add_custom_dashboard_widgets() {
	wp_add_dashboard_widget(
		'sunflower_dashboard_widget', // Widget slug.
		__( 'Sunflower', 'sunflower' ), // Title.
		'sunflower_dashboard_widget_content', // Display function.
		null,
		null,
		'column-4'
	);
}

add_action( 'wp_dashboard_setup', 'sunflower_add_custom_dashboard_widgets' );

/**
 * Create the function to output the contents of your Dashboard Widget.
 */
function sunflower_dashboard_widget_content() {
	echo 'Schön, dass Du Sunflower benutzt. Eine ausführliche Hilfe gibt es unter <a href="https://sunflower-theme.de/documentation" target="_blank">https://sunflower-theme.de/documentation</a>.';
}

/**
 * Add help to sunflower menus.
 */
function sunflower_setup_help_tab() {
	$screen = get_current_screen();

	if ( 'sunflower_event' === $screen->post_type ) {
		get_current_screen()->add_help_tab(
			array(
				'id'      => 'sunflower-event',
				'title'   => __( 'Help for sunflowers events', 'sunflower' ),
				'content' => '<strong>Sunflower-Termine.</strong>
        <p>Du kannst Termine hier anlegen oder einen iCal-Kalender importieren. Mehr Infos dazu gibt es auf
        <a href="https://sunflower-theme.de/documentation/events/" target="_blank">https://sunflower-theme.de/documentation/events/</a></p>
    ',
			)
		);
	}
}

add_action( 'admin_head', 'sunflower_setup_help_tab' );

/**
 * Show sunflower icon on login screen.
 */
function sunflower_login_logo() {
	?>
	<style type="text/css">
		#login h1 a, .login h1 a {
			background-image: url(<?php echo esc_url( get_template_directory_uri() ); ?>/assets/img/logo-theme.svg);
			padding-bottom: 30px;
		}

		.login {
			background-color: #002216;
		}

		#login > p a, .privacy-policy-link {
			color: #8abd24 !important;
		}

		.language-switcher label span {
			color: #fff !important;
		}
	</style>
	<?php
}

add_action( 'login_enqueue_scripts', 'sunflower_login_logo' );

/**
 * Fix event location.
 *
 * Stores (or deletes) a manually corrected geo position in the geocode cache,
 * which sunflower_geocode() consults before asking the geocoding service.
 */
function sunflower_fix_event_location() {
	if ( ! isset( $_POST['_wpnonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['_wpnonce'] ) ), 'sunflower_location' ) ) {
		wp_send_json_error( null, 403 );
	}

	// The nonce is printed for everybody who can edit events; this is the
	// actual permission check.
	if ( ! current_user_can( 'edit_posts' ) ) {
		wp_send_json_error( null, 403 );
	}

	// Same key derivation as in sunflower_geocode().
	$location = isset( $_POST['transient'] ) ? sanitize_title( sanitize_text_field( wp_unslash( $_POST['transient'] ) ) ) : '';
	if ( '' === $location ) {
		wp_send_json_error( null, 400 );
	}
	$transient = sprintf( 'sunflower_geocache_%s', $location );

	if ( isset( $_POST['do'] ) && 'delete' === $_POST['do'] ) {
		delete_transient( $transient );
		wp_send_json_success();
	}

	// Coordinates end up in page output, so accept plain numbers in range only.
	$lon = isset( $_POST['lon'] ) && is_scalar( $_POST['lon'] ) ? sanitize_text_field( wp_unslash( $_POST['lon'] ) ) : '';
	$lat = isset( $_POST['lat'] ) && is_scalar( $_POST['lat'] ) ? sanitize_text_field( wp_unslash( $_POST['lat'] ) ) : '';
	if ( ! is_numeric( $lon ) || ! is_numeric( $lat ) || abs( (float) $lon ) > 180 || abs( (float) $lat ) > 90 ) {
		wp_send_json_error( null, 400 );
	}

	set_transient( $transient, array( (float) $lon, (float) $lat ) );
	wp_send_json_success();
}

add_action( 'wp_ajax_sunflower_fix_event_location', 'sunflower_fix_event_location' );
