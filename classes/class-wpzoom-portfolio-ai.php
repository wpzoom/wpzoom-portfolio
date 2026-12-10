<?php
/**
 * The "AI" tab of Portfolio > Settings: what Claude or ChatGPT can do with portfolio items through the free WPZOOM AI
 * Connect plugin, a one-click button to set it up, and the write-access switch the plugin's abilities read (off by
 * default).
 *
 * @package WPZOOM_Portfolio
 * @since   1.4.39
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class WPZOOM_Portfolio_AI {

	/** Slug recorded by AI Connect as the install source. */
	const SOURCE = 'wpzoom-portfolio';

	/** Key in the wpzoom-portfolio-settings option. */
	const WRITE_KEY = 'wpzoom_portfolio_ai_write';

	/** Settings group and tab of the AI tab. */
	const GROUP = 'wpzoom-portfolio-settings-ai';
	const TAB   = 'tab-ai';

	public static function init() {
		add_filter( 'wpzoom_pb_before_register_settings', array( __CLASS__, 'add_tab' ) );
		add_action( 'admin_enqueue_scripts', array( __CLASS__, 'styles' ), 20 );
	}

	/** Whether AI assistants may change portfolio items (the "Let AI change portfolio items" switch). */
	public static function write_enabled() {
		$options = get_option( 'wpzoom-portfolio-settings' );
		return is_array( $options ) && isset( $options[ self::WRITE_KEY ] ) && '1' === (string) $options[ self::WRITE_KEY ];
	}

	/**
	 * The button labels for WPZOOM_AI_Connect_Installer::button(), in this plugin's text domain.
	 *
	 * @return string[]
	 */
	public static function labels() {
		return array(
			'install'           => __( 'Install AI Connect', 'wpzoom-portfolio' ),
			'activate'          => __( 'Activate AI Connect', 'wpzoom-portfolio' ),
			'open'              => __( 'Connect your AI', 'wpzoom-portfolio' ),
			'installing'        => __( 'Installing AI Connect…', 'wpzoom-portfolio' ),
			'activating'        => __( 'Activating…', 'wpzoom-portfolio' ),
			'done'              => __( 'Done. Opening AI Connect…', 'wpzoom-portfolio' ),
			'failed'            => __( 'That did not work:', 'wpzoom-portfolio' ),
			'fallback'          => __( 'Install it from WordPress instead', 'wpzoom-portfolio' ),
			'error_unsupported' => __( 'WPZOOM AI Connect needs WordPress 6.9 or newer.', 'wpzoom-portfolio' ),
			'error_install'     => __( 'You are not allowed to install plugins on this site.', 'wpzoom-portfolio' ),
			'error_activate'    => __( 'You are not allowed to activate plugins on this site.', 'wpzoom-portfolio' ),
			'error_files'       => __( 'WordPress could not write the plugin files here.', 'wpzoom-portfolio' ),
		);
	}

	/**
	 * Prints the install / activate / "Connect your AI" button, or nothing when the user can't take that step.
	 *
	 * @param string $class CSS classes of the button.
	 * @return bool Whether a button was printed.
	 */
	public static function button( $class = 'button button-primary' ) {
		if ( ! class_exists( 'WPZOOM_AI_Connect_Installer' ) ) {
			return false;
		}
		return WPZOOM_AI_Connect_Installer::button(
			array(
				'source' => self::SOURCE,
				'class'  => $class,
				'labels' => self::labels(),
			)
		);
	}

	/** Whether AI Connect can run on this WordPress (6.9+). */
	public static function supported() {
		return class_exists( 'WPZOOM_AI_Connect_Installer' )
			? 'unsupported' !== WPZOOM_AI_Connect_Installer::state()
			: function_exists( 'wp_register_ability' );
	}

	/**
	 * Adds the AI tab after the other Settings tabs.
	 *
	 * @param array $settings Tabs of the Settings screen.
	 * @return array
	 */
	public static function add_tab( $settings ) {
		if ( ! is_array( $settings ) ) {
			$settings = array();
		}
		$settings['ai'] = array(
			'tab_id'       => self::TAB,
			'tab_title'    => __( 'AI', 'wpzoom-portfolio' ),
			'option_group' => self::GROUP,
			'option_name'  => 'wpzoom-portfolio-settings',
			'sections'     => array(
				array(
					'id'       => 'wpzoom_section_ai',
					'title'    => __( 'Manage your portfolio with AI', 'wpzoom-portfolio' ),
					'page'     => self::GROUP,
					'callback' => array( __CLASS__, 'section_cb' ),
					'fields'   => array(
						array(
							'id'    => self::WRITE_KEY,
							'title' => esc_html__( 'Let AI change portfolio items', 'wpzoom-portfolio' ),
							'type'  => 'checkbox',
							'args'  => array(
								'label_for'   => self::WRITE_KEY,
								'class'       => 'wpzoom-pb-field',
								'description' => esc_html__( 'Allow AI assistants to change the categories of your portfolio items.', 'wpzoom-portfolio' ),
								'default'     => false,
							),
						),
					),
				),
				// No title and no fields: only the "Learn more" link, under the switch.
				array(
					'id'       => 'wpzoom_section_ai_more',
					'title'    => '',
					'page'     => self::GROUP,
					'callback' => array( __CLASS__, 'section_more_cb' ),
				),
			),
		);
		return $settings;
	}

	/** Intro, example prompts and the AI Connect button. */
	public static function section_cb( $args ) {
		$prompts = array(
			__( 'Add a portfolio project called Riverside House with this photo, in the Architecture category.', 'wpzoom-portfolio' ),
			__( 'Which of my portfolio projects are still drafts? List them with their categories.', 'wpzoom-portfolio' ),
			__( 'Move the Riverside House and Lakeside Cabin projects into a new Residential category.', 'wpzoom-portfolio' ),
		);
		?>
		<p id="<?php echo esc_attr( $args['id'] ); ?>"><?php esc_html_e( 'Connect Claude or ChatGPT to this site with the free WPZOOM AI Connect plugin, then ask in plain words. It asks you before it changes anything.', 'wpzoom-portfolio' ); ?></p>
		<p><strong><?php esc_html_e( 'Try asking:', 'wpzoom-portfolio' ); ?></strong></p>
		<ul class="wpzoom-portfolio-ai-prompts">
			<?php foreach ( $prompts as $prompt ) : ?>
				<li><?php echo esc_html( $prompt ); ?></li>
			<?php endforeach; ?>
		</ul>
		<?php if ( ! self::supported() ) : ?>
			<p class="wpzoom-portfolio-ai-unsupported"><?php esc_html_e( 'AI features need WordPress 6.9 or newer.', 'wpzoom-portfolio' ); ?></p>
		<?php else : ?>
			<p class="wpzoom-portfolio-ai-action"><?php self::button(); ?></p>
		<?php endif; ?>
		<?php
	}

	/** The "Learn more" link under the switch. */
	public static function section_more_cb() {
		?>
		<p class="wpzoom-portfolio-ai-learn-more">
			<a href="https://www.wpzoom.com/plugins/ai-connect/" target="_blank" rel="noopener"><?php esc_html_e( 'Learn more about WPZOOM AI Connect', 'wpzoom-portfolio' ); ?></a>
		</p>
		<?php
	}

	/** A few lines of CSS for the AI tab, on the Settings screen only. */
	public static function styles( $hook ) {
		if ( false === strpos( (string) $hook, WPZOOM_PORTFOLIO_SETTINGS_PAGE ) || ! wp_style_is( 'wpzoom-portfolio-admin-style', 'enqueued' ) ) {
			return;
		}
		wp_add_inline_style(
			'wpzoom-portfolio-admin-style',
			'.wpzoom-portfolio-ai-prompts{list-style:disc;margin:0 0 16px 20px}.wpzoom-portfolio-ai-prompts li{margin-bottom:6px}'
			. '.wpzoom-portfolio-ai-action .wpzoom-aic-status{margin-left:10px}.wpzoom-portfolio-ai-action .wpzoom-aic-status.is-error{color:#d63638}'
		);
	}
}

WPZOOM_Portfolio_AI::init();
