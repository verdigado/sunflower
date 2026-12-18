<?php
/**
 * Render the Sunflower contact form.
 *
 * @package Sunflower 26
 */

$sunflower_title         = $attributes['title'] ?? __( 'Contact Form', 'sunflower-contact-form' );
$sunflower_display_phone = $attributes['displayPhone'] ?? false;
$sunflower_require_phone = $attributes['requirePhone'] ?? false;
$sunflower_require_mail  = $attributes['requireMail'] ?? true;
$sunflower_show_captcha  = $attributes['showCaptcha'] ?? true;

/*
 * Privacy notice. Deliberately not editable per block: the wording carries legal
 * weight, so it stays one translatable string that a correction reaches
 * everywhere at once. See mkdocs/docs/privacy.md for the background.
 */
$sunflower_privacy_notice = __( 'Note on data processing: When you submit this form, your data will be processed in order to handle your request. Further information, including how to withdraw your consent, can be found in our [privacy policy].', 'sunflower-contact-form' );

/*
 * [Any label] turns into a link to the privacy policy page, which keeps markup
 * out of the translatable string. Without a privacy page configured, the label
 * stays plain text. Rendered here rather than in JavaScript: the URL is available
 * server-side, and the former jQuery hook addressed an id, which only ever
 * matched the first form on a page.
 */
$sunflower_privacy_url    = get_privacy_policy_url();
$sunflower_privacy_notice = preg_replace_callback(
	'/\[([^\]]+)\]/',
	static function ( $sunflower_matches ) use ( $sunflower_privacy_url ) {
		if ( ! $sunflower_privacy_url ) {
			return $sunflower_matches[1];
		}

		return sprintf(
			'<a href="%1$s">%2$s</a>',
			esc_url( $sunflower_privacy_url ),
			esc_html( $sunflower_matches[1] )
		);
	},
	$sunflower_privacy_notice
);

// Placeholder with '*' appended if required.
$sunflower_placeholder_message = __( 'Your Message', 'sunflower-contact-form' ) . '*';
$sunflower_placeholder_name    = __( 'Name', 'sunflower-contact-form' ) . '*';
$sunflower_placeholder_email   = __( 'E-Mail', 'sunflower-contact-form' ) . ( $sunflower_require_mail ? '*' : '' );
$sunflower_placeholder_phone   = __( 'Phone', 'sunflower-contact-form' ) . ( $sunflower_require_phone ? '*' : '' );
// Spam protection: signed render timestamp (time-trap). The captcha token is
// bound to it, so both expire together.
$sunflower_form_ts     = time();
$sunflower_form_ts_sig = sunflower_contact_form_ts_signature( $sunflower_form_ts );

// Dynamic Captcha generation.
$sunflower_captcha_num1  = wp_rand( 1, 9 );
$sunflower_captcha_num2  = wp_rand( 1, 9 );
$sunflower_captcha_sum   = $sunflower_captcha_num1 + $sunflower_captcha_num2;
$sunflower_captcha_token = sunflower_contact_form_captcha_token( $sunflower_captcha_sum, $sunflower_form_ts );

// Several forms may share a page, so every id is unique per form, and the
// form key tells the handler which block's settings apply.
$sunflower_uid      = wp_unique_id( 'sunflower-contact-form-' );
$sunflower_form_key = sunflower_contact_form_key( $attributes );

$sunflower_captcha_expr = sprintf( '%1$d + %2$d', $sunflower_captcha_num1, $sunflower_captcha_num2 );
// translators: %s is the arithmetic expression (e.g., "3 + 5").
$sunflower_placeholder_captcha = sprintf( __( 'How much is %s?', 'sunflower-contact-form' ), $sunflower_captcha_expr ) . '*';
?>

<div class="wp-block-sunflower-contact-form">
	<?php if ( ! empty( $sunflower_title ) ) : ?>
		<h2 class="contact-form-title text-center h1">
			<?php echo esc_html( $sunflower_title ); ?>
		</h2>
	<?php endif; ?>

	<form id="<?php echo esc_attr( $sunflower_uid ); ?>" method="post" class="row sunflower-contact-form">
		<input type="hidden" name="_wpnonce" value="<?php echo esc_attr( wp_create_nonce( 'sunflower_contact_form' ) ); ?>" />
		<input type="hidden" name="form_key" value="<?php echo esc_attr( $sunflower_form_key ); ?>" />
		<?php // Captcha state is not a client field - the handler reads showCaptcha from the block. ?>
		<input type="hidden" name="form_ts" value="<?php echo esc_attr( $sunflower_form_ts ); ?>" />
		<input type="hidden" name="form_ts_sig" value="<?php echo esc_attr( $sunflower_form_ts_sig ); ?>" />

		<?php // Honeypot: hidden from humans; bots that fill it are rejected. ?>
		<div class="comment-form-website" aria-hidden="true" style="position:absolute;left:-5000px;top:auto;width:1px;height:1px;overflow:hidden;">
			<label for="<?php echo esc_attr( $sunflower_uid ); ?>-website"><?php esc_html_e( 'Leave this field empty', 'sunflower-contact-form' ); ?></label>
			<input id="<?php echo esc_attr( $sunflower_uid ); ?>-website" name="website" type="text" tabindex="-1" autocomplete="off" value="" />
		</div>

		<div class="col-12 col-md-6">
			<div class="comment-form-comment">
				<label for="<?php echo esc_attr( $sunflower_uid ); ?>-message">
					<?php esc_html_e( 'Message', 'sunflower-contact-form' ); ?> <span class="required">*</span></label>
				<textarea
					id="<?php echo esc_attr( $sunflower_uid ); ?>-message"
					name="message"
					cols="45"
					rows="8"
					maxlength="2000"
					required
					placeholder="<?php echo esc_attr( $sunflower_placeholder_message ); ?>"
				></textarea>
			</div>
		</div>

		<div class="col-12 col-md-6">
			<div class="comment-form-author">
				<label for="<?php echo esc_attr( $sunflower_uid ); ?>-name">
					<?php esc_html_e( 'Name', 'sunflower-contact-form' ); ?></label>

				<div class="input-with-icon">
					<i class="fa-solid fa-user"></i>
					<input
						id="<?php echo esc_attr( $sunflower_uid ); ?>-name"
						name="name"
						type="text"
						value=""
						size="30"
						maxlength="245"
						required
						placeholder="<?php echo esc_attr( $sunflower_placeholder_name ); ?>"
					/>
				</div>
			</div>

			<div class="comment-form-email">
				<label for="<?php echo esc_attr( $sunflower_uid ); ?>-mail"><?php esc_html_e( 'E-Mail', 'sunflower-contact-form' ); ?></label>
				<div class="input-with-icon">
					<i class="fa-solid fa-envelope"></i>
					<input
						id="<?php echo esc_attr( $sunflower_uid ); ?>-mail"
						name="mail"
						type="email"
						value=""
						size="30"
						minlength="5"
						maxlength="100"
						<?php echo $sunflower_require_mail ? 'required' : ''; ?>
						placeholder="<?php echo esc_attr( $sunflower_placeholder_email ); ?>"
					/>
				</div>
			</div>

			<?php if ( $sunflower_display_phone ) : ?>
			<div class="comment-form-email">
				<label for="<?php echo esc_attr( $sunflower_uid ); ?>-phone"><?php esc_html_e( 'Phone', 'sunflower-contact-form' ); ?></label>

				<div class="input-with-icon">
					<i class="fa-solid fa-phone"></i>
						<input
							id="<?php echo esc_attr( $sunflower_uid ); ?>-phone"
							name="phone"
							type="tel"
							value=""
							size="30"
							pattern="[0-9\-\+\s]*"
							<?php echo $sunflower_require_phone ? 'required' : ''; ?>
							placeholder="<?php echo esc_attr( $sunflower_placeholder_phone ); ?>"
						/>
				</div>
			</div>
			<?php endif; ?>

			<?php if ( $sunflower_show_captcha ) : ?>
			<div class="comment-form-email">
				<label for="<?php echo esc_attr( $sunflower_uid ); ?>-captcha">
				<?php
					/* translators: %s is the arithmetic expression (e.g., "3 + 5") */
					echo esc_html( sprintf( __( 'How much is %s?', 'sunflower-contact-form' ), $sunflower_captcha_expr ) );
				?>
				<span class="required">*</span></label>
				<div class="input-with-icon">
					<i class="fa-solid fa-calculator"></i>

					<input
						id="<?php echo esc_attr( $sunflower_uid ); ?>-captcha"
						name="captcha"
						type="text"
						value=""
						size="30"
						maxlength="100"
						required
						placeholder="<?php echo esc_attr( $sunflower_placeholder_captcha ); ?>"
					/>
					<input type="hidden" name="captcha_token" value="<?php echo esc_attr( $sunflower_captcha_token ); ?>" />
				</div>

			</div>
			<?php endif; ?>

			<div>
				<p class="small">
					<?php echo wp_kses_post( __( 'Please fill in all required (<span class="required">*</span>) fields.', 'sunflower-contact-form' ) ); ?>
				</p>

				<p class="small">
					<?php echo wp_kses_post( $sunflower_privacy_notice ); ?>
				</p>
			</div>

	<?php
	// Always emit the post ID so the handler can look up this block's trusted
	// server-side attributes via $_POST['postId'].
	echo '<input name="postId" type="hidden" value="' . esc_attr( get_the_ID() ) . '" />';
	?>

		</div>
		<p class="form-submit">
			<input
				name="submit"
				type="submit"
				class="submit"
				value="<?php echo esc_attr__( 'submit', 'sunflower-contact-form' ); ?>"
			/>
		</p>
		<div class="form-error bg-danger p-4 text-white" style="display:none;"></div>
	</form>
</div>
