<?php
/**
 * Plugin Name: Stephen Dodgson Composition Catalogue
 * Description: ACF-free composition catalogue content type and REST fields for the Stephen Dodgson site.
 * Version: 1.2.0
 * Author: Stephen Dodgson project
 * License: GPL-2.0-or-later
 */

if (!defined('ABSPATH')) { exit; }

final class SD_Composition_Catalogue {
	const POST_TYPE = 'composition';
	const TAXONOMY = 'composition_category';
	const META_BOX = 'sd_composition_details';

	private static function fields() {
		return array(
			'work_title' => array('label' => 'Catalogue display title', 'type' => 'string'),
			'catalogue_number' => array('label' => 'Catalogue number', 'type' => 'string'),
			'instrumentation' => array('label' => 'Instrumentation', 'type' => 'string'),
			'composition_date' => array('label' => 'Date / year', 'type' => 'string'),
			'duration' => array('label' => 'Duration', 'type' => 'string'),
			'publisher' => array('label' => 'Publisher', 'type' => 'string'),
			'publication_details' => array('label' => 'Publication details', 'type' => 'string'),
			'performance_details' => array('label' => 'Performance details', 'type' => 'string'),
			'preview_url' => array('label' => 'Score preview URL', 'type' => 'string'),
			'purchase_url' => array('label' => 'Purchase URL', 'type' => 'string'),
			'audio_url' => array('label' => 'Audio / recording URL', 'type' => 'string'),
			'buy_button' => array('label' => 'Legacy download / purchase code', 'type' => 'string'),
			'buy_print_button' => array('label' => 'Legacy print purchase code', 'type' => 'string'),
			'score_attachment_id' => array('label' => 'Score PDF attachment ID', 'type' => 'integer'),
			'legacy_score_attachment_id' => array('label' => 'Original catalogue score ID', 'type' => 'integer'),
			'source_wp_id' => array('label' => 'Source WordPress post ID', 'type' => 'integer'),
		);
	}

	public static function register_content() {
		register_post_type(self::POST_TYPE, array(
			'labels' => array(
				'name' => 'Compositions', 'singular_name' => 'Composition',
				'add_new_item' => 'Add Composition', 'edit_item' => 'Edit Composition',
				'new_item' => 'New Composition', 'view_item' => 'View Composition',
				'search_items' => 'Search Compositions', 'not_found' => 'No compositions found',
				'menu_name' => 'Compositions',
			),
			'public' => true,
			'show_in_rest' => true,
			'rest_base' => 'compositions',
			'rest_controller_class' => 'WP_REST_Posts_Controller',
			'has_archive' => false,
			'rewrite' => array('slug' => 'compositions', 'with_front' => false),
			'menu_icon' => 'dashicons-format-audio',
			'supports' => array('title', 'editor', 'excerpt', 'thumbnail', 'revisions', 'custom-fields'),
			'show_in_nav_menus' => false,
		));

		register_taxonomy(self::TAXONOMY, array(self::POST_TYPE), array(
			'labels' => array(
				'name' => 'Catalogue Categories', 'singular_name' => 'Catalogue Category',
				'parent_item' => 'Parent Category', 'parent_item_colon' => 'Parent Category:',
				'edit_item' => 'Edit Category', 'add_new_item' => 'Add Catalogue Category',
			'menu_name' => 'Categories',
			),
			'public' => true,
			'hierarchical' => true,
			'show_in_rest' => true,
			'rest_base' => 'composition-categories',
			'rewrite' => array('slug' => 'composition-category', 'with_front' => false),
		));

		foreach (self::fields() as $key => $field) {
			register_post_meta(self::POST_TYPE, $key, array(
				'single' => true,
				'type' => $field['type'],
				'show_in_rest' => true,
				'auth_callback' => function() { return current_user_can('edit_posts'); },
			));
		}
	}

	/**
	 * Restore the source Catalogue's parent-child term relationships once.
	 * The root "Catalogue" term was not imported into this custom taxonomy, so
	 * top-level instrument families remain roots here. Existing terms and work
	 * assignments are preserved; only parent IDs are updated by slug.
	 */
	public static function migrate_category_hierarchy() {
		if (!taxonomy_exists(self::TAXONOMY) || get_option('sd_composition_category_hierarchy_v1')) return;

		$parents = array(
			// Brass
			'brass-band' => 'brass',
			'brass-ensemble' => 'brass',
			'brass-in-mixed-ensemble' => 'brass',
			'horn' => 'brass',
			'trombone' => 'brass',
			'trumpet' => 'brass',
			'tuba' => 'brass',
			'brass-ensemble-arrangements' => 'brass-ensemble',
			// Choral
			'childrens-chorus' => 'choral',
			'choir-and-organ' => 'choral',
			'chorus-with-soloists-and-orchestra' => 'choral',
			'female-voices-with-instruments' => 'choral',
			'male-voice-choir' => 'choral',
			'mixed-chamber-choir-with-solo-instruments' => 'choral',
			'mixed-chorus-with-instruments' => 'choral',
			'treble-voices-with-organ' => 'choral',
			'unaccompanied-boys-choir-or-ssa' => 'choral',
			'unaccompanied-male-voice-consort' => 'choral',
			'unaccompanied-vocal-music' => 'choral',
			// Guitar
			'chamber-music' => 'guitar',
			'concertos' => 'guitar',
			'guitar-duet' => 'guitar',
			'guitar-ensemble-three-or-more-players' => 'guitar',
			'guitar-trio' => 'guitar',
			'lute' => 'guitar',
			'solo-guitar' => 'guitar',
			'songs-with-guitar' => 'guitar',
			'studies-teaching-material' => 'guitar',
			'two-guitars' => 'guitar',
			// Harp
			'harp_duo' => 'harp',
			'harp_septet' => 'harp',
			'harp_sextet' => 'harp',
			'harp_trio' => 'harp',
			'harp-with-chorus' => 'harp',
			'harp-with-string-orchestra' => 'harp',
			'solo-harp' => 'harp',
			// Harpsichord and clavichord
			'harpsichord-guitar' => 'harpsichord',
			'harpsichord-harp' => 'harpsichord',
			'harpsichord-concerto' => 'harpsichord',
			'harpsichord-in-ensemble' => 'harpsichord',
			'oboe-harpsichord' => 'harpsichord',
			'organ' => 'harpsichord',
			'piano-accordion' => 'harpsichord',
			'recorder-harpsichord' => 'harpsichord',
			'solo-clavichord' => 'harpsichord',
			'solo-harpsichord' => 'harpsichord',
			'solo-voices-harpsichord' => 'harpsichord',
			'two-harpsichords' => 'harpsichord',
			'violin-harpsichord' => 'harpsichord',
			// Orchestral
			'chamber-classical-string-orchestra' => 'orchestral',
			'concertos-etc-with-string-orchestra' => 'orchestral',
			'concertos-with-chamber-orchestra' => 'orchestral',
			'concertos-with-full-orchestra' => 'orchestral',
			'full-orchestra' => 'orchestral',
			// Piano
			'concertos-keyboard' => 'piano',
			'piano-duet' => 'piano',
			'piano-quintet' => 'piano',
			'piano-solo' => 'piano',
			'piano-trio' => 'piano',
			// Solo vocal
			'baritone' => 'solo-vocal',
			'bass' => 'solo-vocal',
			'narrator' => 'solo-vocal',
			'solo-voices-with-2-instruments' => 'solo-vocal',
			'solo-voices-with-single-instrument' => 'solo-vocal',
			'solo-voices-with3-or-more-instruments' => 'solo-vocal',
			'soprano' => 'solo-vocal',
			'voices-with-3-or-more-instruments' => 'solo-vocal',
			// Strings
			'baryton' => 'strings',
			'cello' => 'strings',
			'double-bass' => 'strings',
			'large-ensembles' => 'strings',
			'piano-violin' => 'strings',
			'piano-trios' => 'strings',
			'quintets-with-other-instruments' => 'strings',
			'string-orchestra' => 'strings',
			'string-quartets' => 'strings',
			'string-quintets' => 'strings',
			'string-sextets' => 'strings',
			'string-trios' => 'strings',
			'viola' => 'strings',
			'viola-da-gamba' => 'strings',
			'violin' => 'strings',
			// Woodwind
			'bassoon' => 'woodwind',
			'clarinet' => 'woodwind',
			'cor-anglais' => 'woodwind',
			'flute' => 'woodwind',
			'oboe' => 'woodwind',
			'recorder' => 'woodwind',
			'wind-ensemble' => 'woodwind',
			'wind-quintet' => 'woodwind',
			'woodwind-in-mixed-ensemble' => 'woodwind',
		);

		foreach ($parents as $child_slug => $parent_slug) {
			$child = get_term_by('slug', $child_slug, self::TAXONOMY);
			$parent = get_term_by('slug', $parent_slug, self::TAXONOMY);
			if (!$child || !$parent || (int) $child->parent === (int) $parent->term_id) continue;
			$result = wp_update_term((int) $child->term_id, self::TAXONOMY, array('parent' => (int) $parent->term_id));
			if (is_wp_error($result)) return;
		}

		update_option('sd_composition_category_hierarchy_v1', 1, false);
	}

	public static function register_meta_box() {
		add_meta_box(self::META_BOX, 'Composition details', array(__CLASS__, 'render_meta_box'), self::POST_TYPE, 'normal', 'high');
	}

	public static function admin_assets($hook) {
		if (!in_array($hook, array('post.php', 'post-new.php'), true)) return;
		$screen = get_current_screen();
		if (!$screen || $screen->post_type !== self::POST_TYPE) return;
		wp_enqueue_media();
		$picker_script = <<<'JS'
jQuery(function($){
	$(document).on('click','#sd_pick_score_pdf',function(e){
		e.preventDefault();
		var frame=wp.media({title:'Choose score PDF',button:{text:'Use this PDF'},library:{type:'application/pdf'},multiple:false});
		frame.on('select',function(){
			var item=frame.state().get('selection').first().toJSON();
			$('#sd_score_attachment_id').val(item.id);
			$('#sd_score_pdf_name').text(item.filename||item.title);
		});
		frame.open();
	});
	$(document).on('click','#sd_clear_score_pdf',function(e){
		e.preventDefault();
		$('#sd_score_attachment_id').val('');
		$('#sd_score_pdf_name').text('No PDF selected');
	});
});
JS;
		wp_add_inline_script('media-editor', $picker_script);
	}

	public static function render_meta_box($post) {
		wp_nonce_field('sd_composition_save', 'sd_composition_nonce');
		echo '<p>Enter one item per line for publication or performance details. The original catalogue body can also be preserved in the main content editor.</p>';
		foreach (self::fields() as $key => $field) {
			$value = get_post_meta($post->ID, $key, true);
			if ($key === 'score_attachment_id' && $value) {
				$attachment = get_post($value);
				$value = $attachment ? $attachment->ID : $value;
			}
			echo '<p><label for="sd_' . esc_attr($key) . '"><strong>' . esc_html($field['label']) . '</strong></label><br>';
			if ($key === 'publication_details' || $key === 'performance_details' || $key === 'work_title') {
				echo '<textarea class="widefat" rows="4" id="sd_' . esc_attr($key) . '" name="sd_' . esc_attr($key) . '">' . esc_textarea($value) . '</textarea>';
			} else {
				$type = in_array($key, array('score_attachment_id', 'legacy_score_attachment_id', 'source_wp_id'), true) ? 'number' : 'text';
				echo '<input class="widefat" type="' . esc_attr($type) . '" id="sd_' . esc_attr($key) . '" name="sd_' . esc_attr($key) . '" value="' . esc_attr($value) . '">';
				if ($key === 'score_attachment_id') {
					$file = $value ? get_attached_file((int) $value) : '';
					$name = $file ? basename($file) : ($value ? 'Attachment #' . (int) $value : 'No PDF selected');
					echo '<button type="button" class="button" id="sd_pick_score_pdf">Choose PDF</button> <button type="button" class="button" id="sd_clear_score_pdf">Clear</button> <span id="sd_score_pdf_name">' . esc_html($name) . '</span>';
				}
			}
			echo '</p>';
		}
	}

	public static function save_meta($post_id) {
		if (!isset($_POST['sd_composition_nonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['sd_composition_nonce'])), 'sd_composition_save')) return;
		if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) return;
		if (!current_user_can('edit_post', $post_id)) return;
		foreach (self::fields() as $key => $field) {
			if (!isset($_POST['sd_' . $key])) continue;
			$raw = wp_unslash($_POST['sd_' . $key]);
			if ($key === 'work_title') $value = wp_kses_post($raw);
			else $value = $field['type'] === 'integer' ? absint($raw) : sanitize_textarea_field($raw);
			if ($value === '' || $value === 0) delete_post_meta($post_id, $key);
			else update_post_meta($post_id, $key, $value);
		}
	}
}

add_action('init', array('SD_Composition_Catalogue', 'register_content'));
add_action('init', array('SD_Composition_Catalogue', 'migrate_category_hierarchy'), 99);
add_action('add_meta_boxes', array('SD_Composition_Catalogue', 'register_meta_box'));
add_action('admin_enqueue_scripts', array('SD_Composition_Catalogue', 'admin_assets'));
add_action('save_post_' . SD_Composition_Catalogue::POST_TYPE, array('SD_Composition_Catalogue', 'save_meta'));
