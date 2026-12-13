/**
 * The Video panel in the block editor's sidebar, when WPZOOM Portfolio PRO isn't active: the two videos PRO adds to a
 * portfolio item, each with a small window that shows what it does. In the Classic Editor a side box does the same.
 *
 * Plain ES5 with wp.element.createElement, no build step.
 */
( function ( wp ) {
	'use strict';

	var cfg = window.wpzoomPortfolioVideoPreview;
	if ( ! cfg ) {
		return;
	}

	/** Hide it for good, for this person. */
	function hide() {
		var body = new window.FormData();
		body.append( 'action', cfg.action );
		body.append( '_ajax_nonce', cfg.nonce );
		window.fetch( cfg.ajaxUrl, { method: 'POST', credentials: 'same-origin', body: body } );
	}

	document.addEventListener( 'click', function ( e ) {
		var box = e.target.closest && e.target.closest( '#wpzoom_portfolio_video_preview' );
		if ( box && e.target.closest( '.wpzp-hide' ) ) {
			hide();
			box.remove();
		}
	} );

	if ( ! wp || ! wp.plugins || ! wp.element || ! wp.components ) {
		return;
	}

	var el = wp.element.createElement;
	var useState = wp.element.useState;
	var useEffect = wp.element.useEffect;
	var Button = wp.components.Button;
	// In wp.editor since WordPress 6.6.
	var Panel = ( wp.editor && wp.editor.PluginDocumentSettingPanel ) || ( wp.editPost && wp.editPost.PluginDocumentSettingPanel );
	if ( ! Panel ) {
		return;
	}

	/* ---------- drawings ---------- */

	var TONES = [ [ '#c9daf8', '#7c9bd6' ], [ '#d5ecd9', '#6fae82' ], [ '#f6dcc4', '#d18b5a' ], [ '#e4d7f5', '#9378c4' ] ];
	var clips = 0;

	/** A photo: hills and a sun. */
	function photo( x, y, w, h, tone, key ) {
		return el( 'g', { key: key || 'p' + x + y },
			el( 'rect', { x: x, y: y, width: w, height: h, fill: TONES[ tone ][ 0 ] } ),
			el( 'path', { d: 'M' + x + ' ' + ( y + h ) + 'V' + ( y + h * 0.8 ) + 'L' + ( x + w * 0.35 ) + ' ' + ( y + h * 0.45 ) + 'L' + ( x + w * 0.6 ) + ' ' + ( y + h * 0.75 ) + 'L' + ( x + w * 0.8 ) + ' ' + ( y + h * 0.55 ) + 'L' + ( x + w ) + ' ' + ( y + h * 0.8 ) + 'V' + ( y + h ) + 'Z', fill: TONES[ tone ][ 1 ] } ),
			el( 'circle', { cx: x + w * 0.75, cy: y + h * 0.28, r: h * 0.1, fill: '#fff', opacity: 0.85 } )
		);
	}

	function play( x, y, r ) {
		return el( 'g', { key: 'play' },
			el( 'circle', { cx: x, cy: y, r: r, fill: '#fff' } ),
			el( 'path', { d: 'M' + ( x - r * 0.28 ) + ' ' + ( y - r * 0.45 ) + 'v' + ( r * 0.9 ) + 'l' + ( r * 0.75 ) + ' ' + ( -r * 0.45 ) + 'z', fill: '#1e1e1e' } )
		);
	}

	function pointer() {
		return el( 'g', { key: 'pointer', className: 'wpzp-pointer' },
			el( 'path', { d: 'M0 0v26l7-6 5 11 5-2-5-11h9z', fill: '#1e1e1e', stroke: '#fff', strokeWidth: 2, strokeLinejoin: 'round' } )
		);
	}

	/** A portfolio of six items. The pointer goes to the one in the first row's middle. */
	function grid() {
		return [ [ 24, 24, 0 ], [ 172, 24, 2 ], [ 320, 24, 1 ], [ 24, 140, 3 ], [ 172, 140, 1 ], [ 320, 140, 0 ] ].map( function ( p ) {
			return photo( p[ 0 ], p[ 1 ], 136, 104, p[ 2 ] );
		} );
	}

	/** Hills that are wider than their frame, so they can move like a video. */
	function scene( x, y, w, h, id ) {
		var wide = w + 120;
		return el( 'g', { key: 'scene', clipPath: 'url(#' + id + ')' },
			el( 'rect', { x: x, y: y, width: w, height: h, fill: TONES[ 2 ][ 0 ] } ),
			el( 'circle', { cx: x + w * 0.75, cy: y + h * 0.28, r: h * 0.1, fill: '#fff', opacity: 0.85 } ),
			el( 'g', { className: 'wpzp-scene' },
				el( 'path', { d: 'M' + x + ' ' + ( y + h ) + 'V' + ( y + h * 0.8 ) + 'l' + [ [ 0.2, -0.35 ], [ 0.15, 0.3 ], [ 0.12, -0.2 ], [ 0.13, 0.25 ], [ 0.2, -0.4 ], [ 0.2, 0.4 ] ].map( function ( s ) {
					return wide * s[ 0 ] + ' ' + h * s[ 1 ];
				} ).join( 'l' ) + 'V' + ( y + h ) + 'Z', fill: TONES[ 2 ][ 1 ] } )
			)
		);
	}

	function frame( id, x, y, w, h, rx ) {
		return el( 'clipPath', { key: 'clip', id: id }, el( 'rect', { x: x, y: y, width: w, height: h, rx: rx || 0 } ) );
	}

	function Drawing( props ) {
		var id = useState( function () {
			return 'wpzp-clip-' + ( ++clips );
		} )[ 0 ];
		var children = 'lightbox' === props.video ? [
			frame( id, 72, 38, 336, 189, 4 ),
			grid(),
			play( 240, 76, 16 ),
			el( 'g', { key: 'player', className: 'wpzp-player' },
				el( 'rect', { x: -240, y: -135, width: 960, height: 540, fill: 'rgba(0,0,0,.72)' } ),
				scene( 72, 38, 336, 189, id ),
				el( 'rect', { x: 90, y: 208, width: 300, height: 4, rx: 2, fill: '#fff', opacity: 0.5 } ),
				el( 'rect', { className: 'wpzp-progress', x: 90, y: 208, width: 300, height: 4, rx: 2, fill: '#fff' } ),
				el( 'path', { d: 'M424 30l12 12M436 30l-12 12', stroke: '#fff', strokeWidth: 2, strokeLinecap: 'round' } )
			),
			pointer()
		] : [
			frame( id, 172, 24, 136, 104 ),
			grid(),
			el( 'g', { key: 'clipped', className: 'wpzp-clip' }, scene( 172, 24, 136, 104, id ) ),
			pointer()
		];
		return el( 'svg', { className: 'wpzp-anim', viewBox: '0 0 480 270', 'aria-hidden': true }, children );
	}

	/** The small picture of a row. */
	function thumb( name ) {
		return el( 'svg', { viewBox: '0 0 80 45', 'aria-hidden': true },
			photo( 0, 0, 80, 45, 'lightbox' === name ? 2 : 0 ),
			'lightbox' === name ? play( 40, 22, 10 ) : el( 'path', { d: 'M36 13v18l5-4 3.5 7.5 3.5-1.500-3.5-7.5h6.500z', fill: '#1e1e1e', stroke: '#fff', strokeWidth: 1.5, strokeLinejoin: 'round' } )
		);
	}

	/* ---------- the panel ---------- */

	var NAME = 'wpzoom-portfolio-video-preview';

	function VideoPreview() {
		var open = useState( '' );
		var hidden = useState( false );
		var video = cfg.videos[ open[ 0 ] ];

		// Open the first time, then as each person leaves it.
		useEffect( function () {
			var prefs = wp.data.select( 'core/preferences' );
			var panel = NAME + '/' + NAME;
			var editor = wp.data.select( 'core/editor' );
			if ( ! prefs || prefs.get( 'wpzoom-portfolio', 'videoPreviewSeen' ) ) {
				return;
			}
			wp.data.dispatch( 'core/preferences' ).set( 'wpzoom-portfolio', 'videoPreviewSeen', true );
			if ( editor.isEditorPanelOpened && ! editor.isEditorPanelOpened( panel ) ) {
				wp.data.dispatch( 'core/editor' ).toggleEditorPanelOpened( panel );
			}
		}, [] );

		if ( hidden[ 0 ] ) {
			return null;
		}

		var title = el( 'span', { className: 'wpzp-title' },
			el( 'svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, 'aria-hidden': true }, el( 'path', { d: 'M3 5h18v14H3zM10 9v6l5-3z' } ) ),
			cfg.labels.panel,
			el( 'span', { className: 'wpzp-badge' }, cfg.labels.badge )
		);

		return el( Panel, { name: NAME, title: title, className: 'wpzp-panel' },
			el( 'div', { className: 'wpzp-rows' }, Object.keys( cfg.videos ).map( function ( name ) {
				return el( 'button', { key: name, type: 'button', className: 'wpzp-row', 'aria-haspopup': 'dialog', onClick: function () {
					open[ 1 ]( name );
				} },
					el( 'span', { className: 'wpzp-row__pic' }, thumb( name ) ),
					el( 'span', { className: 'wpzp-row__text' }, el( 'strong', null, cfg.videos[ name ].title ), el( 'span', null, cfg.videos[ name ].short ) )
				);
			} ) ),
			el( Button, { className: 'wpzp-hide', variant: 'link', onClick: function () {
				hide();
				hidden[ 1 ]( true );
			} }, cfg.labels.hide ),
			video && el( wp.components.Modal, { title: video.title, className: 'wpzp-modal', onRequestClose: function () {
				open[ 1 ]( '' );
			} },
				el( 'div', { className: 'wpzp-modal__pic' }, el( Drawing, { video: open[ 0 ] } ) ),
				el( 'p', null, video.text ),
				el( Button, { variant: 'primary', href: cfg.url, target: '_blank', rel: 'noopener', __next40pxDefaultSize: true }, cfg.labels.button, el( wp.components.VisuallyHidden, null, ' ' + cfg.labels.newTab ) )
			)
		);
	}

	wp.plugins.registerPlugin( NAME, { render: VideoPreview, icon: null } );
}( window.wp ) );
