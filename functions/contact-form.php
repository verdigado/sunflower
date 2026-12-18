<?php
/**
 * Methods for the Sunflower contact form.
 *
 * @package Sunflower 26
 */

/**
 * Client IP for rate limiting.
 *
 * By default this is REMOTE_ADDR, the only address a client cannot make up.
 * Behind a reverse proxy REMOTE_ADDR is the proxy, so all visitors share one
 * rate limit. Sites in that situation can opt in to X-Forwarded-For:
 *
 *     define( 'SUNFLOWER_CONTACT_FORM_TRUST_PROXY', true );
 *
 * or with the filter 'sunflower_contact_form_trust_proxy'. Only do this when a
 * proxy you control really is in front - otherwise the header is whatever the
 * client sends. The right-most entry is used: it is the one appended by the
 * nearest proxy, while everything left of it comes from the request itself.
 * Setups with several proxies, or with a header such as CF-Connecting-IP, can
 * supply the address through the filter 'sunflower_contact_form_client_ip'.
 *
 * @return string Client IP, or '' if none could be determined.
 */
function sunflower_contact_form_client_ip() {
	$sunflower_ip = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';

	/**
	 * Whether to take the client IP from X-Forwarded-For.
	 *
	 * @param bool $trust_proxy Default: the constant SUNFLOWER_CONTACT_FORM_TRUST_PROXY, else false.
	 */
	$sunflower_trust_proxy = (bool) apply_filters( 'sunflower_contact_form_trust_proxy', (bool) sunflower_get_constant( 'SUNFLOWER_CONTACT_FORM_TRUST_PROXY' ) );

	if ( $sunflower_trust_proxy && ! empty( $_SERVER['HTTP_X_FORWARDED_FOR'] ) ) {
		$sunflower_xff       = explode( ',', sanitize_text_field( wp_unslash( $_SERVER['HTTP_X_FORWARDED_FOR'] ) ) );
		$sunflower_forwarded = trim( (string) end( $sunflower_xff ) );
		if ( filter_var( $sunflower_forwarded, FILTER_VALIDATE_IP ) ) {
			$sunflower_ip = $sunflower_forwarded;
		}
	}

	/**
	 * The client IP used for the contact form rate limit.
	 *
	 * @param string $sunflower_ip The detected address.
	 */
	$sunflower_ip = (string) apply_filters( 'sunflower_contact_form_client_ip', $sunflower_ip );

	return filter_var( $sunflower_ip, FILTER_VALIDATE_IP ) ? $sunflower_ip : '';
}

/**
 * Secret for signing the form timestamp and the captcha token.
 *
 * @return string The site's nonce salt.
 */
function sunflower_contact_form_secret() {
	return wp_salt( 'nonce' );
}

/**
 * Signature of the render timestamp (time-trap).
 *
 * @param int $form_ts Unix time at which the form was rendered.
 * @return string The signature.
 */
function sunflower_contact_form_ts_signature( $form_ts ) {
	return hash_hmac( 'sha256', 'ts|' . (int) $form_ts, sunflower_contact_form_secret() );
}

/**
 * Captcha token for a given result.
 *
 * The token is bound to the render timestamp, so a solved captcha is only
 * worth something together with the form it was rendered in - and that form
 * expires after an hour.
 *
 * @param int $sum     The expected result of the arithmetic question.
 * @param int $form_ts Unix time at which the form was rendered.
 * @return string The token.
 */
function sunflower_contact_form_captcha_token( $sum, $form_ts ) {
	return hash_hmac( 'sha256', 'captcha|' . (int) $sum . '|' . (int) $form_ts, sunflower_contact_form_secret() );
}

/**
 * Recursively collect all sunflower/contact-form blocks, in document order.
 *
 * Blocks may be nested inside layout blocks (columns, group, cover, …), so a
 * flat scan of the top-level blocks is not enough.
 *
 * @param array $blocks Parsed blocks (from parse_blocks()).
 * @return array[] The matching block arrays.
 */
function sunflower_contact_form_find_blocks( $blocks ) {
	$found = array();

	foreach ( $blocks as $block ) {
		if ( isset( $block['blockName'] ) && 'sunflower/contact-form' === $block['blockName'] ) {
			$found[] = $block;
		}

		if ( ! empty( $block['innerBlocks'] ) ) {
			$found = array_merge( $found, sunflower_contact_form_find_blocks( $block['innerBlocks'] ) );
		}
	}

	return $found;
}

/**
 * The settings of a contact form block, completed with the defaults from
 * block.json.
 *
 * Saved blocks only store attributes that differ from the default, while the
 * render callback receives them completed. Normalising both the same way lets
 * the form key computed at render time be recomputed from the saved block.
 * Only attributes with a default are kept, which leaves out the ones WordPress
 * adds to every block (lock, metadata, className).
 *
 * @param array $attrs Block attributes, saved or prepared for render.
 * @return array Settings keyed by attribute name, sorted by key.
 */
function sunflower_contact_form_settings( $attrs ) {
	$block_type = WP_Block_Type_Registry::get_instance()->get_registered( 'sunflower/contact-form' );
	$settings   = array();

	foreach ( $block_type ? $block_type->attributes : array() as $name => $schema ) {
		if ( ! array_key_exists( 'default', $schema ) ) {
			continue;
		}

		$value = $attrs[ $name ] ?? $schema['default'];

		$settings[ $name ] = match ( $schema['type'] ?? '' ) {
			'boolean' => (bool) $value,
			'string'  => (string) $value,
			default   => $value,
		};
	}

	ksort( $settings );

	return $settings;
}

/**
 * Identify a contact form by its settings.
 *
 * Several forms may sit on one page. Each one carries this key in a hidden
 * field, so the handler can pick the matching block and apply its settings.
 * It is an HMAC rather than a plain hash so the page does not give away the
 * recipient address to anyone guessing it. Two forms with the same settings
 * share a key, which is fine: either block gives the same result.
 *
 * @param array $attrs Block attributes.
 * @return string The form key.
 */
function sunflower_contact_form_key( $attrs ) {
	return substr(
		hash_hmac( 'sha256', 'form|' . wp_json_encode( sunflower_contact_form_settings( $attrs ) ), sunflower_contact_form_secret() ),
		0,
		32
	);
}

/**
 * Answer the request with a JSON message and stop.
 *
 * @param int    $code 200 for success, 500 for an error the form shows.
 * @param string $text Message to show.
 */
function sunflower_contact_form_respond( $code, $text ) {
	echo wp_json_encode(
		array(
			'code' => $code,
			'text' => $text,
		)
	);
	die();
}

/**
 * Render the Sunflower contact form.
 */
function sunflower_contact_form() {

	// Do not send, if nonce is invalid.
	if ( ! isset( $_POST['_wpnonce'] ) || ! wp_verify_nonce( $_POST['_wpnonce'], 'sunflower_contact_form' ) ) {
		return;
	}

	$sunflower_thanks = __( 'Thank you. The form has been sent.', 'sunflower-contact-form' );

	// Honeypot: a hidden field humans never see. If filled, silently accept and drop
	// (fake success so bots get no signal to adapt).
	if ( ! empty( $_POST['website'] ) ) {
		sunflower_contact_form_respond( 200, $sunflower_thanks );
	}

	// A line break cannot be typed into a single-line field, so one in name,
	// e-mail or phone means the request was crafted - typically to smuggle
	// mail headers such as "Bcc:" in. sanitize_text_field() would strip it and
	// keep the mail harmless, but there is no reason to deliver it at all.
	foreach ( array( 'name', 'mail', 'phone' ) as $sunflower_field ) {
		if ( preg_match( '/[\r\n]/', (string) wp_unslash( $_POST[ $sunflower_field ] ?? '' ) ) ) {
			sunflower_contact_form_respond( 200, $sunflower_thanks );
		}
	}

	// Resolve the hosting contact-form block from its trusted server-side
	// attributes. All settings - captcha, fields, send-copy, title and
	// recipient - are read from here, never from the request, so the client
	// cannot forge them. A page may hold several forms; form_key names the one
	// that was sent. Without a matching key - pages cached before the key
	// existed or before the form was edited - the first form applies, as it
	// always did.
	$found_block = null;
	if ( ! empty( $_POST['postId'] ) ) {
		$sunflower_post = get_post( (int) $_POST['postId'] );

		// Only a post the sender can actually see may supply the form settings.
		// Otherwise any post ID could be named to borrow, say, a draft's
		// recipient or a form with the captcha switched off.
		if ( $sunflower_post && ( 'publish' === $sunflower_post->post_status || current_user_can( 'read_post', $sunflower_post->ID ) ) ) {
			$sunflower_blocks   = sunflower_contact_form_find_blocks( parse_blocks( $sunflower_post->post_content ) );
			$sunflower_form_key = sanitize_key( wp_unslash( $_POST['form_key'] ?? '' ) );

			foreach ( $sunflower_blocks as $sunflower_block ) {
				if ( hash_equals( sunflower_contact_form_key( $sunflower_block['attrs'] ), $sunflower_form_key ) ) {
					$found_block = $sunflower_block;
					break;
				}
			}

			// No key, or one from a cached page whose form has changed since.
			$found_block = $found_block ?? ( $sunflower_blocks[0] ?? null );
		}
	}

	// Without a matching block the defaults from block.json apply: captcha on,
	// no phone field, the site-wide recipient.
	$sunflower_settings = sunflower_contact_form_settings( $found_block['attrs'] ?? array() );

	$sunflower_show_captcha = $sunflower_settings['showCaptcha'];

	// Time-trap: reject forms submitted implausibly fast or long stale. The render
	// timestamp is HMAC-signed, so it cannot be forged or replayed with a new value.
	$sunflower_form_ts     = isset( $_POST['form_ts'] ) ? (int) $_POST['form_ts'] : 0;
	$sunflower_form_ts_sig = isset( $_POST['form_ts_sig'] ) ? sanitize_text_field( wp_unslash( $_POST['form_ts_sig'] ) ) : '';
	$sunflower_expected_ts = sunflower_contact_form_ts_signature( $sunflower_form_ts );

	if ( ! $sunflower_form_ts || ! hash_equals( $sunflower_expected_ts, $sunflower_form_ts_sig ) ) {
		echo wp_json_encode(
			array(
				'code' => 500,
				'text' => __( 'Form not sent. Please reload the page and try again.', 'sunflower-contact-form' ),
			)
		);
		die();
	}

	$sunflower_elapsed = time() - $sunflower_form_ts;
	if ( $sunflower_elapsed < 3 || $sunflower_elapsed > HOUR_IN_SECONDS ) {
		echo wp_json_encode(
			array(
				'code' => 500,
				'text' => __( 'Form not sent. Please take a moment and try again.', 'sunflower-contact-form' ),
			)
		);
		die();
	}

	// Rate limiting: cap submissions per client per short, fixed window to throttle
	// scripted floods. The window is anchored on the first hit so it truly resets
	// (the old code re-extended a 1h TTL on every hit and effectively never expired).
	$sunflower_ip = sunflower_contact_form_client_ip();
	if ( $sunflower_ip ) {
		$sunflower_rl_window = MINUTE_IN_SECONDS;
		$sunflower_rl_max    = 5;
		$sunflower_rl_key    = 'sunflower_cf_rl_' . md5( $sunflower_ip );
		$sunflower_rl_bucket = get_transient( $sunflower_rl_key );

		// Old int format or missing -> start a fresh bucket (also self-heals the
		// previous hour-long integer transient).
		if ( ! is_array( $sunflower_rl_bucket ) || ! isset( $sunflower_rl_bucket['count'], $sunflower_rl_bucket['start'] ) ) {
			$sunflower_rl_bucket = array(
				'count' => 0,
				'start' => time(),
			);
		}

		// Window elapsed -> reset counter.
		if ( ( time() - (int) $sunflower_rl_bucket['start'] ) >= $sunflower_rl_window ) {
			$sunflower_rl_bucket = array(
				'count' => 0,
				'start' => time(),
			);
		}

		if ( $sunflower_rl_bucket['count'] >= $sunflower_rl_max ) {
			echo wp_json_encode(
				array(
					'code' => 500,
					'text' => __( 'Too many messages from your address. Please try again later.', 'sunflower-contact-form' ),
				)
			);
			die();
		}

		++$sunflower_rl_bucket['count'];
		// TTL = remaining window, so the transient self-expires with the window and
		// blocked requests (which return above) never extend it.
		$sunflower_rl_ttl = $sunflower_rl_window - ( time() - (int) $sunflower_rl_bucket['start'] );
		set_transient( $sunflower_rl_key, $sunflower_rl_bucket, max( 1, $sunflower_rl_ttl ) );
	}

	// Captcha only when the block enables it (read from trusted block attributes).
	if ( $sunflower_show_captcha ) {
		$captcha_user_input = isset( $_POST['captcha'] ) ? (int) sanitize_text_field( wp_unslash( $_POST['captcha'] ) ) : 0;
		$captcha_token      = isset( $_POST['captcha_token'] ) ? sanitize_text_field( wp_unslash( $_POST['captcha_token'] ) ) : '';

		// The token must be the one issued for this answer and this form's
		// (already verified) timestamp. Answers range from 2 to 18.
		$captcha_valid = $captcha_user_input >= 2
			&& $captcha_user_input <= 18
			&& hash_equals( sunflower_contact_form_captcha_token( $captcha_user_input, $sunflower_form_ts ), $captcha_token );

		if ( ! $captcha_valid ) {
			echo wp_json_encode(
				array(
					'code' => 500,
					'text' => __(
						'Form not sent. Captcha wrong. Please try again.',
						'sunflower-contact-form'
					),
				)
			);
			die();
		}
	}

	// The block decides which fields exist and which are required; the browser
	// only enforces that for visitors who use the form. A phone number is taken
	// only from a form that shows the field, and only in the shape the field's
	// pattern allows.
	$name         = sanitize_text_field( wp_unslash( $_POST['name'] ?? '' ) );
	$mail         = sanitize_email( wp_unslash( $_POST['mail'] ?? '' ) );
	$phone        = $sunflower_settings['displayPhone'] ? sanitize_text_field( wp_unslash( $_POST['phone'] ?? '' ) ) : '';
	$message_text = sanitize_textarea_field( wp_unslash( $_POST['message'] ?? '' ) );

	if ( ! preg_match( '/^[0-9+\-\s]*$/', $phone ) ) {
		$phone = '';
	}

	$sunflower_missing = '' === trim( $message_text )
		|| '' === $name
		|| ( $sunflower_settings['requireMail'] && '' === $mail )
		|| ( $sunflower_settings['displayPhone'] && $sunflower_settings['requirePhone'] && '' === $phone );

	if ( $sunflower_missing ) {
		sunflower_contact_form_respond(
			500,
			__( 'Please fill in all required (<span class="required">*</span>) fields.', 'sunflower-contact-form' )
		);
	}

	$message   = array();
	$message[] = sprintf( __( 'Name', 'sunflower-contact-form' ) . ': %s', $name );

	if ( $mail ) {
		$message[] = sprintf( __( 'E-Mail', 'sunflower-contact-form' ) . ': %s', $mail );
	}

	if ( $phone ) {
		$message[] = sprintf( __( 'Phone', 'sunflower-contact-form' ) . ': %s', $phone );
	}

	$message[] = "\n" . __( 'Message', 'sunflower-contact-form' ) . ': ' . $message_text;

	// Title and recipient come from the block resolved above.
	$title   = sanitize_text_field( $sunflower_settings['title'] );
	$mail_to = $sunflower_settings['mailTo'];

	$response = $sunflower_thanks;

	if ( ! empty( $mail_to ) ) {
		$to = sanitize_email( $mail_to );
	}

	if ( empty( $to ) ) {
		$to = sunflower_get_setting( 'sunflower_contact_form_to' ) ? sunflower_get_setting( 'sunflower_contact_form_to' ) : get_option( 'admin_email' );
	}

	$subject     = __( 'New Message from', 'sunflower-contact-form' ) . ' ' . ( $title ? $title : __( 'Contact Form', 'sunflower-contact-form' ) );
	$message_str = implode( "\n", $message );

	if ( ! empty( $mail ) ) {
		$headers = 'Reply-To: ' . $mail;
	}

	if ( empty( $headers ) ) {
		wp_mail( $to, $subject, $message_str );
	} else {
		wp_mail( $to, $subject, $message_str, $headers );
	}

	// Send mail to sender if selected and email address is available.
	if ( ! empty( $mail ) && $sunflower_settings['sendCopy'] ) {
		$headers = 'Reply-To: ' . $to;
		$subject = __( 'Your Message on', 'sunflower-contact-form' ) . ' ' . ( $title ? $title : __( 'Contact Form', 'sunflower-contact-form' ) );
		wp_mail( $mail, $subject, $response, $headers );
	}

	echo wp_json_encode(
		array(
			'code' => 200,
			'text' => $response,
		)
	);
	die();
}

add_action( 'wp_ajax_sunflower_contact_form', 'sunflower_contact_form' );
add_action( 'wp_ajax_nopriv_sunflower_contact_form', 'sunflower_contact_form' );
