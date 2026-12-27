<?php
/**
 * Sunflower functions and definitions
 *
 * @link https://developer.wordpress.org/themes/basics/theme-functions/
 *
 * @package Sunflower 26
 */

if ( ! defined( 'SUNFLOWER_VERSION' ) ) {
	$sunflower_theme_data    = wp_get_theme( get_option( 'template' ) );
	$sunflower_theme_version = $sunflower_theme_data->version;
	define( 'SUNFLOWER_VERSION', $sunflower_theme_version );
}

if ( ! function_exists( 'sunflower_setup' ) ) :
	/**
	 * Sets up theme defaults and registers support for various WordPress features.
	 *
	 * Note that this function is hooked into the after_setup_theme hook, which
	 * runs before the init hook. The init hook is too late for some features, such
	 * as indicating support for post thumbnails.
	 */
	function sunflower_setup() {
		/*
		* Make theme available for translation.
		* Translations can be filed in the /languages/ directory.
		* If you're building a theme based on sunflower, use a find and replace
		* to change 'sunflower' to the name of your theme in all the template files.
		*/
		load_theme_textdomain( 'sunflower', get_template_directory() . '/languages' );

		// Add default posts and comments RSS feed links to head.
		add_theme_support( 'automatic-feed-links' );

		/*
		* Let WordPress manage the document title.
		* By adding theme support, we declare that this theme does not use a
		* hard-coded <title> tag in the document head, and expect WordPress to
		* provide it for us.
		*/
		add_theme_support( 'title-tag' );

		/*
		* Enable support for Post Thumbnails on posts and pages.
		*
		* @link https://developer.wordpress.org/themes/functionality/featured-images-post-thumbnails/
		*/
		add_theme_support( 'post-thumbnails' );

		// This theme uses wp_nav_menu() in one location.
		register_nav_menus(
			array(
				'mainmenu' => esc_html__( 'Mainmenu', 'sunflower' ),
				'topmenu'  => esc_html__( 'Topmenu', 'sunflower' ),
				'footer1'  => esc_html__( 'Footer Menu 1', 'sunflower' ),
				'footer2'  => esc_html__( 'Footer Menu 2', 'sunflower' ),
			)
		);

		/*
		* Switch default core markup for search form, comment form, and comments
		* to output valid HTML5.
		*/
		add_theme_support(
			'html5',
			array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script' )
		);

		// Add theme support for selective refresh for widgets.
		add_theme_support( 'customize-selective-refresh-widgets' );

		add_theme_support( 'align-wide' );

		/**
		 * Add Responsive embedded content
		 * https://developer.wordpress.org/block-editor/how-to-guides/themes/theme-support/#responsive-embedded-content
		 */
		add_theme_support( 'responsive-embeds' );

		add_theme_support( 'editor-styles' );
		// Kompiliertes Editor-Stylesheet mit allen relevanten Frontend-Styles.
		add_editor_style( '/assets/css/editor-style-compiled.css' );
	}
endif;

add_action( 'after_setup_theme', 'sunflower_setup' );

/**
 * Set the content width in pixels, based on the theme's design and stylesheet.
 *
 * Priority 0 to make it available to lower priority callbacks.
 *
 * @global int $content_width
 */
function sunflower_content_width() {
	$GLOBALS['content_width'] = apply_filters( 'sunflower_content_width', 876 );
}

add_action( 'after_setup_theme', 'sunflower_content_width', 0 );



/**
 * Enqueue scripts and styles.
 */
function sunflower_scripts() {
	wp_enqueue_style( 'sunflower-style', get_template_directory_uri() . '/style.css', array(), SUNFLOWER_VERSION );
	wp_style_add_data( 'sunflower-style', 'rtl', 'replace' );

	if ( is_singular() && comments_open() && get_option( 'thread_comments' ) ) {
		wp_enqueue_script( 'comment-reply' );
	}

	wp_enqueue_script(
		'bootstrap',
		get_template_directory_uri() . '/assets/vndr/bootstrap/dist/js/bootstrap.bundle.min.js',
		array( 'jquery' ),
		SUNFLOWER_VERSION,
		true
	);

	wp_enqueue_script(
		'frontend',
		get_template_directory_uri() . '/assets/js/frontend.js',
		array( 'jquery', 'masonry' ),
		SUNFLOWER_VERSION,
		true
	);

	$sunflower_options          = get_option( 'sunflower_options' );
	$sunflower_switcher_enabled = ! empty( $sunflower_options['sunflower_design_switcher'] );
	$sunflower_switcher_panel   = ! empty( $sunflower_options['sunflower_design_switcher_panel'] );
	if ( $sunflower_switcher_enabled ) {
		wp_enqueue_script(
			'design-switcher',
			get_template_directory_uri() . '/assets/js/design-switcher.js',
			null,
			SUNFLOWER_VERSION,
			true
		);
	} else {
		wp_add_inline_script( 'frontend', "localStorage.removeItem('sunflower_design');" );
	}

	if ( 'auto' === ( $sunflower_options['sunflower_color_scheme'] ?? '' ) || $sunflower_switcher_panel ) {
		wp_enqueue_script(
			'auto-dark-switcher',
			get_template_directory_uri() . '/assets/js/auto-dark-switcher.js',
			null,
			SUNFLOWER_VERSION,
			true
		);
	}

	wp_localize_script(
		'sunflower-admin-media',
		'texts',
		array(
			'select_image' => __( 'Select Open Graph Fallback Image', 'sunflower' ),
		)
	);

	wp_localize_script(
		'frontend',
		'sunflower',
		array(
			'ajaxurl'            => admin_url( 'admin-ajax.php' ),
			'privacy_policy_url' => get_privacy_policy_url(),
			'theme_url'          => get_template_directory_uri(),
			'maps_marker'        => sunflower_parent_or_child( 'assets/img/marker.png' ),
			'texts'              => array(
				'readmore'    => __( 'Continue reading', 'sunflower' ),
				'icscalendar' => __( 'calendar in ics-format', 'sunflower' ),
				'lightbox2'   => array(
					'imageOneOf'    => __( 'Image %1 of %2', 'sunflower' ),
					'nextImage'     => __( 'Next Image', 'sunflower' ),
					'previousImage' => __( 'Previous Image', 'sunflower' ),
					'cancelLoading' => __( 'Cancel Loading Image', 'sunflower' ),
					'closeLightbox' => __( 'Close Lightbox', 'sunflower' ),
				),
			),
		)
	);

	/* Inline‑Script ganz an den Anfang des Heads */
	add_action(
		'wp_head',
		fn() => print(
		"<script>document.documentElement.classList.add('preload');</script>"
		),
		0
	);

	/* JS – im Head mit defer */
	wp_enqueue_script(
		'fade',
		get_template_directory_uri() . '/assets/js/fade.js',
		array(),
		SUNFLOWER_VERSION,
		false
	);
	wp_script_add_data( 'fade', 'strategy', 'defer' );

	if ( 'sunflower_event' === get_post_type() ) {
		wp_enqueue_script(
			'sunflower-leaflet',
			get_template_directory_uri() . '/assets/vndr/leaflet/dist/leaflet.js',
			null,
			SUNFLOWER_VERSION,
			true
		);

		wp_enqueue_style(
			'sunflower-leaflet',
			get_template_directory_uri() . '/assets/vndr/leaflet/dist/leaflet.css',
			array(),
			SUNFLOWER_VERSION
		);
	}

	wp_enqueue_style( 'lightbox', get_template_directory_uri() . '/assets/vndr/lightbox2/dist/css/lightbox.min.css', array(), '4.3.0' );
	wp_enqueue_script( 'lightbox', get_template_directory_uri() . '/assets/vndr/lightbox2/dist/js/lightbox.min.js', array( 'jquery' ), '3.3.0', true );
	wp_enqueue_script( 'masonry', get_template_directory_uri() . '/assets/vndr/masonry-layout/dist/masonry.pkgd.min.js', array(), '4.2.2', true );
	if ( sunflower_get_setting( 'sunflower_sharer_mastodon' ) ) {
		wp_enqueue_script(
			'mastodon',
			get_template_directory_uri() . '/assets/js/mastodon.js',
			null,
			SUNFLOWER_VERSION,
			true
		);
	}
}

add_action( 'wp_enqueue_scripts', 'sunflower_scripts' );

/**
 * Editor-Styles werden über add_editor_style() in sunflower_setup() geladen.
 * Dies stellt sicher, dass sie NUR im Editor-Canvas (iframe) wirken,
 * nicht in der Admin-UI (Sidebar, List-View, etc.).
 */

/**
 * Custom template tags for this theme.
 */
require get_template_directory() . '/inc/template-tags.php';

/**
 * Functions which enhance the theme by hooking into WordPress.
 */
require get_template_directory() . '/inc/template-functions.php';

/**
 * Customizer additions.
 */
require get_template_directory() . '/inc/customizer.php';

/**
 * Load Jetpack compatibility file.
 */
if ( defined( 'JETPACK__VERSION' ) ) {
	include get_template_directory() . '/inc/jetpack.php';
}

/**
 * Register Custom Navigation Walker
 */
function sunflower_register_navwalker() {
	include_once get_template_directory() . '/inc/class-wp-bootstrap-navwalker.php';
}

add_action( 'after_setup_theme', 'sunflower_register_navwalker' );

/**
 * Return constant if defined
 *
 * @param string $constant The constant to check.
 */
function sunflower_get_constant( $constant ) {
	if ( ! defined( $constant ) ) {
		return false;
	}

	return constant( $constant );
}

add_filter(
	'wp_kses_allowed_html',
	static function ( $allowed_tags, $context ) { // phpcs:ignore
		if ( 'post' !== $context ) {
			return $allowed_tags;
		}

		$allowed_tags['form']     = array(
			'action' => 1,
			'method' => 1,
			'id'     => 1,
			'class'  => 1,
		);
		$allowed_tags['input']    = array(
			'id'        => 1,
			'class'     => 1,
			'name'      => 1,
			'type'      => 1,
			'value'     => 1,
			'size'      => 1,
			'maxlength' => 1,
			'required'  => 1,
		);
		$allowed_tags['textarea'] = array(
			'action'    => 1,
			'method'    => 1,
			'id'        => 1,
			'class'     => 1,
			'name'      => 1,
			'cols'      => 1,
			'rows'      => 1,
			'maxlength' => 1,
			'required'  => 1,
		);
		return $allowed_tags;
	},
	10,
	2
);
