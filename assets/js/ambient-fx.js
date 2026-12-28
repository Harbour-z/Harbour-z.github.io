/**
 * Artisanal Seasonal & Starlight Ambient Canvas
 * --------------------------------------------------------------------------
 * - Daylight auto-detects the season by month (or `?season=winter|spring|summer|autumn`):
 *     * Winter: 3 distinct 6-fold crystalline snowflakes (dendrite, fern-branch, hex-star)
 *     * Spring: Sculpted notched sakura petals with 3D flutter
 *     * Autumn: Sculpted ginkgo fan leaves & palmate maple leaves with 3D flutter
 *     * Summer: Quiet pearl-gold atmospheric sun-motes
 * - Dark mode: Quiet starlit sky (pinpoints + delicate 4-point glints), plus soft
 *   moonlit crystalline snowflakes during winter.
 * - Pre-renders crisp HiDPI offscreen sprites for silky 60fps performance.
 * - Respects `prefers-reduced-motion`, pauses when tab is hidden, and toggles
 *   cleanly via `#ambient-fx-toggle` in the site footer.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'ambient-fx-enabled';
  var VALID_SEASONS = ['winter', 'spring', 'summer', 'autumn'];

  function detectSeason() {
    try {
      var params = new URLSearchParams(window.location.search);
      var forced = (params.get('season') || '').toLowerCase();
      if (VALID_SEASONS.indexOf(forced) !== -1) {
        return forced;
      }
    } catch (e) {}

    var month = new Date().getMonth() + 1; // 1..12
    if (month === 12 || month <= 2) return 'winter';
    if (month >= 3 && month <= 5) return 'spring';
    if (month >= 6 && month <= 8) return 'summer';
    return 'autumn';
  }

  function isDarkTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  function getInitialEnabled() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'true') return true;
      if (saved === 'false') return false;
    } catch (e) {}

    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return true;
  }

  function createOffscreen(size) {
    var c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    return c;
  }

  // =========================================================================
  // HiDPI Offscreen Sprite Generators (128x128 crisp vector art)
  // =========================================================================

  /**
   * 6-fold Crystalline Snowflake Sprites (variants 0, 1, 2)
   * Variant 0: Classic Stellar Dendrite (dual chevron herringbone branches + hex core)
   * Variant 1: Fern-Branch Crystal (3 cascading branch pairs + nodal facets)
   * Variant 2: Hexagonal Star Plate (crisp inner hex prism + spear rays + bevels)
   */
  function makeSnowflakeSprite(variant, dark) {
    var S = 128;
    var cx = S / 2;
    var cy = S / 2;
    var R = 50;
    var c = createOffscreen(S);
    var ctx = c.getContext('2d');

    // Subtle soft atmospheric halo behind crystal so it never looks harsh or flat
    var halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, R + 8);
    if (dark) {
      halo.addColorStop(0, 'rgba(204, 230, 255, 0.24)');
      halo.addColorStop(0.65, 'rgba(148, 196, 242, 0.08)');
      halo.addColorStop(1, 'rgba(148, 196, 242, 0)');
    } else {
      halo.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
      halo.addColorStop(0.6, 'rgba(142, 174, 206, 0.16)');
      halo.addColorStop(1, 'rgba(142, 174, 206, 0)');
    }
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, R + 8, 0, Math.PI * 2);
    ctx.fill();

    function traceGeometry(context) {
      context.lineCap = 'round';
      context.lineJoin = 'round';

      // Inner hexagonal crystal ring
      var hexR = variant === 2 ? 17 : 11;
      context.beginPath();
      for (var h = 0; h < 6; h++) {
        var ha = (h * Math.PI) / 3 - Math.PI / 2;
        var hx = cx + Math.cos(ha) * hexR;
        var hy = cy + Math.sin(ha) * hexR;
        if (h === 0) context.moveTo(hx, hy);
        else context.lineTo(hx, hy);
      }
      context.closePath();
      context.stroke();

      // 6 radial crystal arms
      for (var i = 0; i < 6; i++) {
        context.save();
        context.translate(cx, cy);
        context.rotate((i * Math.PI) / 3);

        context.beginPath();
        // Main spine
        context.moveTo(0, -4);
        context.lineTo(0, -R);

        if (variant === 0) {
          // Stellar dendrite: two crisp 60-degree branch pairs + tiny tip V
          var b1 = -20;
          context.moveTo(0, b1);
          context.lineTo(-14, b1 - 12);
          context.moveTo(0, b1);
          context.lineTo(14, b1 - 12);

          var b2 = -34;
          context.moveTo(0, b2);
          context.lineTo(-10, b2 - 9);
          context.moveTo(0, b2);
          context.lineTo(10, b2 - 9);

          // Tiny sub-twigs on outer pair
          context.moveTo(-7, b1 - 6);
          context.lineTo(-12, b1 - 4);
          context.moveTo(7, b1 - 6);
          context.lineTo(12, b1 - 4);
        } else if (variant === 1) {
          // Fern-branch crystal: three graceful cascading chevrons
          var levels = [
            { y: -16, dx: 11, dy: 9 },
            { y: -28, dx: 14, dy: 11 },
            { y: -40, dx: 7.5, dy: 6.5 }
          ];
          for (var l = 0; l < levels.length; l++) {
            var lv = levels[l];
            context.moveTo(0, lv.y);
            context.lineTo(-lv.dx, lv.y - lv.dy);
            context.moveTo(0, lv.y);
            context.lineTo(lv.dx, lv.y - lv.dy);
          }
        } else {
          // Hexagonal star plate: diamond shoulder facets + upper bevels
          context.moveTo(0, -17);
          context.lineTo(-11, -26);
          context.lineTo(0, -34);
          context.lineTo(11, -26);
          context.closePath();

          context.moveTo(0, -37);
          context.lineTo(-8, -44);
          context.moveTo(0, -37);
          context.lineTo(8, -44);
        }
        context.stroke();

        // Crisp crystalline facet dot at arm tip
        context.beginPath();
        context.arc(0, -R, 2.3, 0, Math.PI * 2);
        context.fill();

        context.restore();
      }

      // Delicate crystalline center point
      context.beginPath();
      context.arc(cx, cy, 3.2, 0, Math.PI * 2);
      context.fill();
    }

    // Pass 1: Cool glacier-slate outer rim (gives unmistakable clarity on misty light bg)
    ctx.strokeStyle = dark ? 'rgba(130, 185, 240, 0.50)' : 'rgba(66, 102, 138, 0.56)';
    ctx.fillStyle = dark ? 'rgba(130, 185, 240, 0.50)' : 'rgba(66, 102, 138, 0.52)';
    ctx.lineWidth = dark ? 5.0 : 5.4;
    traceGeometry(ctx);

    // Pass 2: Frosted pure ice-white inner crystal core
    ctx.strokeStyle = dark ? 'rgba(235, 246, 255, 0.96)' : 'rgba(255, 255, 255, 0.98)';
    ctx.fillStyle = dark ? 'rgba(235, 246, 255, 0.96)' : 'rgba(255, 255, 255, 0.98)';
    ctx.lineWidth = dark ? 2.4 : 2.6;
    traceGeometry(ctx);

    return c;
  }

  /**
   * Spring Sakura Blossom Petal Sprite (2 subtle pale-rose botanical tints)
   */
  function makePetalSprite(variant) {
    var S = 96;
    var c = createOffscreen(S);
    var ctx = c.getContext('2d');

    ctx.save();
    ctx.translate(S / 2, S / 2);

    var grad = ctx.createLinearGradient(0, -34, 0, 32);
    if (variant === 0) {
      grad.addColorStop(0, 'rgba(232, 152, 174, 0.94)');
      grad.addColorStop(0.55, 'rgba(248, 204, 216, 0.92)');
      grad.addColorStop(1, 'rgba(210, 124, 148, 0.90)');
    } else {
      grad.addColorStop(0, 'rgba(240, 178, 194, 0.92)');
      grad.addColorStop(0.55, 'rgba(252, 224, 232, 0.94)');
      grad.addColorStop(1, 'rgba(204, 130, 152, 0.88)');
    }

    // Organic curved petal with authentic sakura apical notch
    ctx.beginPath();
    ctx.moveTo(0, 30);
    ctx.bezierCurveTo(-24, 18, -30, -14, -12, -32);
    ctx.quadraticCurveTo(-4, -36, 0, -25); // signature sakura cleft
    ctx.quadraticCurveTo(4, -36, 12, -32);
    ctx.bezierCurveTo(30, -14, 24, 18, 0, 30);
    ctx.closePath();

    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = 'rgba(166, 90, 112, 0.48)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Subtle botanical veins
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.quadraticCurveTo(-1, 2, -3, -18);
    ctx.moveTo(0, 14);
    ctx.quadraticCurveTo(-9, 2, -13, -10);
    ctx.moveTo(0, 14);
    ctx.quadraticCurveTo(9, 2, 13, -10);
    ctx.strokeStyle = 'rgba(178, 102, 124, 0.36)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.restore();
    return c;
  }

  /**
   * Autumn Leaf Sprites:
   * Variant 0: Bilobed Ginkgo Fan Leaf (warm antique ochre-gold)
   * Variant 1: 5-Lobed Palmate Maple Leaf (muted russet-terracotta)
   */
  function makeAutumnLeafSprite(variant) {
    var S = 112;
    var c = createOffscreen(S);
    var ctx = c.getContext('2d');

    ctx.save();
    ctx.translate(S / 2, S / 2 + 4);

    if (variant === 0) {
      // Ginkgo fan leaf
      var gGrad = ctx.createRadialGradient(0, 16, 4, 0, -10, 46);
      gGrad.addColorStop(0, 'rgba(196, 145, 56, 0.90)');
      gGrad.addColorStop(0.6, 'rgba(222, 179, 86, 0.90)');
      gGrad.addColorStop(1, 'rgba(235, 200, 114, 0.86)');

      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.bezierCurveTo(-16, 12, -40, -6, -34, -24);
      ctx.bezierCurveTo(-24, -36, -8, -36, -2, -26);
      ctx.lineTo(0, -17); // bilobed ginkgo notch
      ctx.lineTo(2, -26);
      ctx.bezierCurveTo(8, -36, 24, -36, 34, -24);
      ctx.bezierCurveTo(40, -6, 16, 12, 0, 22);
      ctx.closePath();

      ctx.fillStyle = gGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(146, 102, 34, 0.44)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Slender stem + radiating fan veins
      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.quadraticCurveTo(2, 32, 5, 38);
      ctx.strokeStyle = 'rgba(140, 96, 34, 0.62)';
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      var angles = [-0.72, -0.44, -0.18, 0.18, 0.44, 0.72];
      for (var a = 0; a < angles.length; a++) {
        ctx.moveTo(0, 18);
        ctx.lineTo(Math.sin(angles[a]) * 30, 18 - Math.cos(angles[a]) * 42);
      }
      ctx.strokeStyle = 'rgba(154, 108, 38, 0.25)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    } else {
      // Stylized 5-lobed Maple leaf
      var mGrad = ctx.createLinearGradient(0, -38, 0, 28);
      mGrad.addColorStop(0, 'rgba(182, 86, 56, 0.90)');
      mGrad.addColorStop(0.6, 'rgba(208, 114, 72, 0.90)');
      mGrad.addColorStop(1, 'rgba(176, 94, 48, 0.88)');

      ctx.beginPath();
      ctx.moveTo(0, 20);
      // Lower-left lobe
      ctx.lineTo(-14, 18);
      ctx.lineTo(-24, 10);
      ctx.lineTo(-15, 4);
      // Mid-left lobe
      ctx.lineTo(-34, -6);
      ctx.lineTo(-18, -10);
      ctx.lineTo(-22, -22);
      ctx.lineTo(-10, -18);
      // Top central lobe
      ctx.lineTo(0, -40);
      ctx.lineTo(10, -18);
      ctx.lineTo(22, -22);
      ctx.lineTo(18, -10);
      // Mid-right lobe
      ctx.lineTo(34, -6);
      ctx.lineTo(15, 4);
      // Lower-right lobe
      ctx.lineTo(24, 10);
      ctx.lineTo(14, 18);
      ctx.closePath();

      ctx.fillStyle = mGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(130, 56, 34, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Petiole stem & main leaf ribs
      ctx.beginPath();
      ctx.moveTo(0, 20);
      ctx.quadraticCurveTo(-2, 30, -5, 38);
      ctx.strokeStyle = 'rgba(128, 60, 36, 0.65)';
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, 16);
      ctx.lineTo(0, -32);
      ctx.moveTo(0, 10);
      ctx.lineTo(-24, -4);
      ctx.moveTo(0, 10);
      ctx.lineTo(24, -4);
      ctx.strokeStyle = 'rgba(122, 52, 32, 0.28)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }

    ctx.restore();
    return c;
  }

  // =========================================================================
  // Main Ambient Engine
  // =========================================================================

  function startAmbientEngine() {
    var canvas = document.getElementById('ambient-canvas');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var toggleBtn = document.getElementById('ambient-fx-toggle');

    var season = detectSeason();
    var enabled = getInitialEnabled();
    var width = 0;
    var height = 0;
    var dpr = 1;
    var rafId = null;
    var lastTs = 0;
    var particles = [];
    var stars = [];

    // Sprite cache (lazily built once per theme)
    var sprites = {
      snowLight: [
        makeSnowflakeSprite(0, false),
        makeSnowflakeSprite(1, false),
        makeSnowflakeSprite(2, false)
      ],
      snowDark: [
        makeSnowflakeSprite(0, true),
        makeSnowflakeSprite(1, true),
        makeSnowflakeSprite(2, true)
      ],
      petals: [makePetalSprite(0), makePetalSprite(1)],
      leaves: [makeAutumnLeafSprite(0), makeAutumnLeafSprite(1)]
    };

    function updateToggleLabel() {
      if (!toggleBtn) return;
      toggleBtn.setAttribute('aria-pressed', enabled ? 'true' : 'false');

      var dark = isDarkTheme();
      var modeName;
      if (dark) {
        modeName = season === 'winter' ? 'Stars & Snow' : 'Night Stars';
      } else if (season === 'winter') {
        modeName = 'Winter Snow';
      } else if (season === 'spring') {
        modeName = 'Spring Petals';
      } else if (season === 'autumn') {
        modeName = 'Autumn Leaves';
      } else {
        modeName = 'Summer Motes';
      }

      toggleBtn.textContent = modeName + ': ' + (enabled ? 'On' : 'Off');
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnSeasonalParticle(randomY) {
      var dark = isDarkTheme();
      var depth = Math.random(); // 0 = distant/small, 1 = near/larger
      var x = Math.random() * width;
      var y = randomY ? Math.random() * height : -28 - Math.random() * 60;

      if (season === 'winter') {
        // Varied crystalline size (11px..25px) so 6-fold branches are clearly visible
        var size = 11 + depth * 14;
        return {
          kind: 'snow',
          variant: Math.floor(Math.random() * 3),
          x: x,
          y: y,
          size: size,
          vy: 14 + depth * 22,
          vx: -4 + Math.random() * 10,
          swayAmp: 12 + depth * 22,
          swayFreq: 0.35 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.42,
          alpha: dark ? (0.36 + depth * 0.44) : (0.50 + depth * 0.42)
        };
      }

      if (season === 'spring' || season === 'autumn') {
        var isAutumn = season === 'autumn';
        return {
          kind: isAutumn ? 'leaf' : 'petal',
          variant: Math.floor(Math.random() * 2),
          x: x,
          y: y,
          size: isAutumn ? (16 + depth * 14) : (15 + depth * 12),
          vy: isAutumn ? (18 + depth * 22) : (16 + depth * 20),
          vx: 8 + Math.random() * 14,
          swayAmp: 20 + depth * 26,
          swayFreq: 0.45 + Math.random() * 0.55,
          phase: Math.random() * Math.PI * 2,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.75,
          pitch: Math.random() * Math.PI * 2,
          pitchSpeed: 0.9 + Math.random() * 1.1,
          alpha: 0.54 + depth * 0.34
        };
      }

      // Summer: soft warm daylight sun-motes
      return {
        kind: 'mote',
        x: x,
        y: randomY ? Math.random() * height : height + 16,
        size: 3.2 + depth * 4.8,
        vy: -(7 + depth * 11),
        vx: (Math.random() - 0.5) * 7,
        swayAmp: 10 + depth * 14,
        swayFreq: 0.3 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.24 + depth * 0.30
      };
    }

    function buildScene() {
      particles = [];
      stars = [];
      var dark = isDarkTheme();
      var areaScale = Math.max(0.65, Math.min(1.25, (width * height) / (1280 * 800)));

      if (dark) {
        // Quiet astronomical starfield (~72 stars across viewport)
        var starCount = Math.round((season === 'winter' ? 68 : 78) * areaScale);
        for (var s = 0; s < starCount; s++) {
          var isGlint = s < Math.round(starCount * 0.14);
          stars.push({
            x: Math.random() * width,
            y: Math.random() * (height * 0.88),
            r: isGlint ? (1.45 + Math.random() * 0.9) : (0.65 + Math.random() * 1.05),
            glint: isGlint,
            baseAlpha: isGlint ? (0.44 + Math.random() * 0.32) : (0.24 + Math.random() * 0.44),
            twinkleSpeed: 0.5 + Math.random() * 1.2,
            phase: Math.random() * Math.PI * 2,
            cool: Math.random() > 0.42
          });
        }

        // In winter dark mode, also include gentle moonlit crystalline snowflakes
        if (season === 'winter') {
          var darkSnowCount = Math.round(24 * areaScale);
          for (var ds = 0; ds < darkSnowCount; ds++) {
            particles.push(spawnSeasonalParticle(true));
          }
        }
      } else {
        // Daylight seasonal sprites (doubled density vs v5 for unmistakable texture)
        var count;
        if (season === 'winter') count = Math.round(48 * areaScale);
        else if (season === 'spring' || season === 'autumn') count = Math.round(32 * areaScale);
        else count = Math.round(36 * areaScale);

        for (var i = 0; i < count; i++) {
          particles.push(spawnSeasonalParticle(true));
        }
      }
    }

    function drawStar(st, timeSec) {
      var pulse = 0.62 + 0.38 * Math.sin(timeSec * st.twinkleSpeed + st.phase);
      var a = st.baseAlpha * pulse;
      var rgb = st.cool ? '210, 232, 255' : '244, 248, 255';

      ctx.save();
      ctx.globalAlpha = a;

      if (st.glint) {
        // Slender 4-point astronomical glint + subtle halo
        var arm = st.r * 3.4;
        var grad = ctx.createRadialGradient(st.x, st.y, 0, st.x, st.y, arm);
        grad.addColorStop(0, 'rgba(' + rgb + ', 0.95)');
        grad.addColorStop(0.35, 'rgba(' + rgb + ', 0.25)');
        grad.addColorStop(1, 'rgba(' + rgb + ', 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(st.x, st.y, arm, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(' + rgb + ', 0.85)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(st.x - arm, st.y);
        ctx.lineTo(st.x + arm, st.y);
        ctx.moveTo(st.x, st.y - arm);
        ctx.lineTo(st.x, st.y + arm);
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(' + rgb + ', 1)';
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    function drawParticle(p, dt, timeSec, dark) {
      if (p.kind === 'mote') {
        p.y += p.vy * dt;
        p.x += (p.vx + Math.sin(timeSec * p.swayFreq + p.phase) * 5) * dt;
        if (p.y < -20) {
          p.y = height + 16;
          p.x = Math.random() * width;
        }
        if (p.x < -20) p.x = width + 16;
        if (p.x > width + 20) p.x = -16;

        var pulse = 0.72 + 0.28 * Math.sin(timeSec * 0.9 + p.phase);
        var rad = p.size;
        var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
        g.addColorStop(0, 'rgba(255, 250, 232, ' + (p.alpha * pulse).toFixed(3) + ')');
        g.addColorStop(0.55, 'rgba(232, 212, 162, ' + (p.alpha * 0.45 * pulse).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(232, 212, 162, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      p.y += p.vy * dt;
      p.x += (p.vx + Math.sin(timeSec * p.swayFreq + p.phase) * p.swayAmp * 0.55) * dt;
      p.rot += p.rotSpeed * dt;
      if (p.pitch !== undefined) {
        p.pitch += p.pitchSpeed * dt;
      }

      var margin = p.size + 24;
      if (p.y > height + margin) {
        p.y = -margin;
        p.x = Math.random() * width;
      }
      if (p.x > width + margin) p.x = -margin;
      if (p.x < -margin) p.x = width + margin;

      var sprite;
      if (p.kind === 'snow') {
        sprite = (dark ? sprites.snowDark : sprites.snowLight)[p.variant];
      } else if (p.kind === 'petal') {
        sprite = sprites.petals[p.variant];
      } else {
        sprite = sprites.leaves[p.variant];
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      if (p.pitch !== undefined) {
        // Graceful 3D flutter tilt for petals and autumn leaves
        var scaleY = 0.35 + 0.65 * Math.abs(Math.cos(p.pitch));
        ctx.scale(1, scaleY);
      }
      ctx.globalAlpha = p.alpha;
      ctx.drawImage(sprite, -p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    }

    function frame(ts) {
      if (!enabled) {
        rafId = null;
        return;
      }
      if (document.hidden) {
        lastTs = ts;
        rafId = window.requestAnimationFrame(frame);
        return;
      }

      var dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.05) : 0.016;
      lastTs = ts;
      var timeSec = ts / 1000;
      var dark = isDarkTheme();

      ctx.clearRect(0, 0, width, height);

      for (var s = 0; s < stars.length; s++) {
        drawStar(stars[s], timeSec);
      }

      for (var i = 0; i < particles.length; i++) {
        drawParticle(particles[i], dt, timeSec, dark);
      }

      rafId = window.requestAnimationFrame(frame);
    }

    function startLoop() {
      if (rafId !== null) return;
      lastTs = 0;
      rafId = window.requestAnimationFrame(frame);
    }

    function stopLoop() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      ctx.clearRect(0, 0, width, height);
    }

    function syncState() {
      updateToggleLabel();
      if (enabled) {
        buildScene();
        startLoop();
      } else {
        stopLoop();
      }
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        enabled = !enabled;
        try {
          localStorage.setItem(STORAGE_KEY, enabled ? 'true' : 'false');
        } catch (e) {}
        syncState();
      });
    }

    window.addEventListener('themechange', function () {
      syncState();
    });

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        resize();
        if (enabled) buildScene();
      }, 160);
    });

    resize();
    syncState();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startAmbientEngine);
  } else {
    startAmbientEngine();
  }
})();
