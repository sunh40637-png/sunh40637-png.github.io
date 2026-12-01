/**
 * EP.03《诱饵效应》（商业心理 · 店长实战）
 * Upgraded Style A: Kinetic Vintage Paper-Cut Collage Deterministic Engine (1920x1080, 60fps)
 *
 * Director upgrades per user feedback:
 * 1. Returns to warm fibrous kraft paper + cream torn-paper cutouts + crimson/mustard editorial print palette.
 * 2. 13 high-frequency story-matched shots (~4-6s per cut), strictly 1 clear focal idea per screen.
 * 3. Rich 10fps stop-motion paper wiggle, elastic squash-and-stretch drops, camera micro-shakes,
 *    articulated 2-blade engraving scissors cutting ¥35 -> ¥28, cascading -¥7 coins, zipping tape,
 *    bursting vintage lightbulb sunbeams, scrolling receipt, and paper-swipe transitions.
 * 4. Authentic Chinese halftone cutouts (对门老王 / 机智的你 / 笑呵呵抱大桶顾客) + woodcut engraving hand.
 * 5. Typography upgrade: Tall editorial Source Han Serif CN (挑高思源宋体) for kinetic keywords & headlines
 *    + crisp 46px MiSans Semibold single-language Chinese subtitles (zero em-dashes).
 */
(function (global) {
  const W = 1920;
  const H = 1080;

  const FONT_SERIF = '"Source Han Serif CN", "Songti SC", "Noto Serif SC", serif';
  const FONT_SANS = '"MiSans", "Alibaba PuHuiTi 3.0", "PingFang SC", sans-serif';
  const FONT_NUM = '"DIN Condensed", "MiSans", sans-serif';

  const C = {
    ink: '#1C1917',
    inkSoft: '#443B32',
    cream: '#FAF5E8',
    paper: '#F3EBDC',
    paperEdge: '#D8CCB5',
    kraft: '#9A846B',
    red: '#C83425',
    redDeep: '#991B1B',
    gold: '#EAB308',
    mustard: '#F4C44E',
    green: '#1D7A46',
    greenSoft: '#DCFCE7',
    navy: '#1E3A5F',
    blueSoft: '#E0F2FE',
  };

  // ---------- MATH, EASING & STOP-MOTION UTILITIES ----------
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const invLerp = (a, b, v) => (b === a ? 1 : clamp((v - a) / (b - a), 0, 1));
  const easeOutCubic = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const easeInOutCubic = (x) => {
    x = clamp(x);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };
  const easeOutBack = (x, s = 1.55) => {
    x = clamp(x);
    return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
  };
  const springPop = (t, t0, dur = 0.36, s = 1.55) => {
    const u = invLerp(t0, t0 + dur, t);
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    return easeOutBack(u, s);
  };
  const stepTime = (t, fps = 10) => Math.floor(t * fps) / fps;
  const wiggle = (t, seed = 1, amp = 0.018, fps = 10) => {
    const st = stepTime(t, fps);
    return Math.sin(st * 13.7 + seed * 5.3) * amp;
  };
  const wigglePx = (t, seed = 1, amp = 2.6, fps = 10) => {
    const st = stepTime(t, fps);
    return {
      x: Math.sin(st * 15.1 + seed * 3.9) * amp,
      y: Math.cos(st * 11.9 + seed * 7.1) * amp,
    };
  };
  const shakeAt = (t, t0, dur = 0.26, amp = 10) => {
    if (t < t0 || t > t0 + dur) return { x: 0, y: 0 };
    const u = (t - t0) / dur;
    const d = Math.exp(-u * 7.2);
    return { x: Math.sin(u * 52) * amp * d, y: Math.cos(u * 61) * amp * 0.7 * d };
  };

  // ---------- CORE VINTAGE PAPER-CUT PRIMITIVES ----------
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /** Draw tall editorial Source Han Serif CN (挑高优雅宋体) */
  function drawTallSerif(ctx, text, x, y, size, opts = {}) {
    const {
      color = C.ink,
      weight = 900,
      align = 'center',
      scaleX = 0.87,
      scaleY = 1.13,
      rot = 0,
      strokeColor = null,
      strokeWidth = 0,
      shadow = false,
      highlight = null, // { color, progress, padX, padY }
    } = opts;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scaleX, scaleY);
    ctx.font = `${weight} ${size}px ${FONT_SERIF}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';

    if (highlight && highlight.progress > 0.01) {
      const tw = ctx.measureText(text).width;
      const px = highlight.padX ?? 24;
      const py = highlight.padY ?? size * 0.14;
      const left = align === 'center' ? -tw / 2 - px : align === 'left' ? -px : -tw - px;
      const fullW = tw + px * 2;
      const curW = fullW * easeOutCubic(highlight.progress);
      ctx.save();
      ctx.fillStyle = highlight.color || C.mustard;
      ctx.globalAlpha *= (highlight.alpha ?? 0.88);
      ctx.beginPath();
      ctx.moveTo(left, -size * 0.44 - py * 0.2);
      ctx.lineTo(left + curW, -size * 0.48);
      ctx.lineTo(left + curW - 8, size * 0.48 + py * 0.3);
      ctx.lineTo(left + 6, size * 0.44 + py * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    if (shadow) {
      ctx.shadowColor = 'rgba(26, 16, 8, 0.28)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 6;
    }
    if (strokeColor && strokeWidth > 0) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = strokeWidth;
      ctx.lineJoin = 'round';
      ctx.strokeText(text, 0, 0);
    }
    ctx.fillStyle = color;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  /** Masking tape strip with animated zip-on progress (0..1) */
  function drawTape(ctx, x, y, w, h, rot = 0, progress = 1, alpha = 0.76) {
    const p = clamp(progress);
    if (p <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha *= alpha;
    const curW = w * easeOutCubic(p);
    const x0 = -w / 2;
    const grad = ctx.createLinearGradient(x0, 0, x0 + curW, 0);
    grad.addColorStop(0, 'rgba(232, 220, 190, 0.82)');
    grad.addColorStop(0.5, 'rgba(248, 240, 218, 0.96)');
    grad.addColorStop(1, 'rgba(228, 215, 184, 0.80)');
    ctx.shadowColor = 'rgba(20, 12, 5, 0.24)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = grad;
    ctx.fillRect(x0, -h / 2, curW, h);
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(168, 150, 120, 0.5)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(x0, -h / 2); ctx.lineTo(x0, h / 2);
    ctx.moveTo(x0 + curW, -h / 2); ctx.lineTo(x0 + curW, h / 2);
    ctx.stroke();
    ctx.restore();
  }

  /** Organic hand-torn cream paper card */
  function drawTornCard(ctx, x, y, w, h, opts = {}) {
    const {
      rot = 0,
      fill = C.cream,
      border = C.paperEdge,
      borderW = 3,
      seed = 1,
      tapes = false,
      tapeProg = 1,
      shadowBlur = 26,
      shadowY = 14,
      scale = 1,
    } = opts;
    if (scale <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);

    ctx.shadowColor = 'rgba(24, 15, 7, 0.36)';
    ctx.shadowBlur = shadowBlur;
    ctx.shadowOffsetY = shadowY;

    // Subtle hand-torn perimeter path
    ctx.beginPath();
    const stepsX = 18;
    const stepsY = 14;
    const jitter = (k) => Math.sin(k * 7.3 + seed * 11.1) * 2.4 + Math.cos(k * 13.7 + seed * 3.7) * 1.4;
    ctx.moveTo(-w / 2, -h / 2);
    for (let i = 1; i <= stepsX; i++) ctx.lineTo(-w / 2 + (w * i) / stepsX, -h / 2 + jitter(i));
    for (let i = 1; i <= stepsY; i++) ctx.lineTo(w / 2 + jitter(i + 20), -h / 2 + (h * i) / stepsY);
    for (let i = 1; i <= stepsX; i++) ctx.lineTo(w / 2 - (w * i) / stepsX, h / 2 + jitter(i + 40));
    for (let i = 1; i <= stepsY; i++) ctx.lineTo(-w / 2 + jitter(i + 60), h / 2 - (h * i) / stepsY);
    ctx.closePath();

    ctx.fillStyle = fill;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    if (borderW > 0) {
      ctx.strokeStyle = border;
      ctx.lineWidth = borderW;
      ctx.stroke();
    }

    if (tapes === 'top2') {
      drawTape(ctx, -w / 2 + 54, -h / 2 + 2, 86, 24, -0.26, tapeProg);
      drawTape(ctx, w / 2 - 54, -h / 2 + 2, 86, 24, 0.24, tapeProg);
    } else if (tapes === 'top1') {
      drawTape(ctx, 0, -h / 2 + 2, 108, 26, -0.04, tapeProg);
    } else if (tapes === 'corners4') {
      drawTape(ctx, -w / 2 + 24, -h / 2 + 10, 96, 24, -0.58, tapeProg);
      drawTape(ctx, w / 2 - 24, -h / 2 + 10, 96, 24, 0.58, tapeProg);
      drawTape(ctx, -w / 2 + 24, h / 2 - 10, 96, 24, 0.58, tapeProg);
      drawTape(ctx, w / 2 - 24, h / 2 - 10, 96, 24, -0.58, tapeProg);
    }
    ctx.restore();
  }

  /** Rubber ink stamp with crisp vintage double border */
  function drawStamp(ctx, x, y, text, opts = {}) {
    const {
      bg = C.red,
      fg = C.cream,
      border = C.cream,
      rot = -0.1,
      scale = 1,
      fontSize = 36,
      padX = 28,
      padY = 14,
      hollow = false,
    } = opts;
    if (scale <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    ctx.font = `900 ${fontSize}px ${FONT_SERIF}`;
    const tw = ctx.measureText(text).width;
    const bw = tw + padX * 2;
    const bh = fontSize + padY * 2;

    if (!hollow) {
      ctx.shadowColor = 'rgba(20, 10, 5, 0.40)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 9;
      ctx.fillStyle = bg;
      roundRect(ctx, -bw / 2, -bh / 2, bw, bh, 6);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = border;
      ctx.lineWidth = 4;
      roundRect(ctx, -bw / 2 + 4, -bh / 2 + 4, bw - 8, bh - 8, 4);
      ctx.stroke();
      ctx.fillStyle = fg;
    } else {
      ctx.fillStyle = 'rgba(250, 245, 232, 0.88)';
      roundRect(ctx, -bw / 2, -bh / 2, bw, bh, 6);
      ctx.fill();
      ctx.strokeStyle = bg;
      ctx.lineWidth = 5;
      roundRect(ctx, -bw / 2, -bh / 2, bw, bh, 6);
      ctx.stroke();
      ctx.lineWidth = 2;
      roundRect(ctx, -bw / 2 + 7, -bh / 2 + 7, bw - 14, bh - 14, 3);
      ctx.stroke();
      ctx.fillStyle = bg;
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 2);
    ctx.restore();
  }

  /** Draw real cutout PNG with stop-motion shadow */
  function drawCutout(ctx, img, x, y, targetH, opts = {}) {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const { rot = 0, scale = 1, scaleX = 1, scaleY = 1, flipX = false, alpha = 1, shadowY = 18 } = opts;
    if (scale <= 0.01 || alpha <= 0.01) return;
    const aspect = img.naturalWidth / img.naturalHeight;
    const h = targetH;
    const w = h * aspect;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale((flipX ? -1 : 1) * scale * scaleX, scale * scaleY);
    ctx.shadowColor = 'rgba(22, 13, 6, 0.42)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = shadowY;
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
  }

  /** Landing dust puffs when heavy paper card / bucket slaps onto desk */
  function drawImpactPuffs(ctx, x, y, t, t0, spread = 90) {
    const dt = t - t0;
    if (dt < 0 || dt > 0.42) return;
    const u = dt / 0.42;
    ctx.save();
    ctx.globalAlpha = (1 - u) * 0.65;
    for (let i = 0; i < 6; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const dist = (0.35 + (i % 3) * 0.28) * spread * easeOutCubic(u);
      const px = x + side * dist;
      const py = y - Math.sin(u * Math.PI) * (16 + (i % 3) * 10);
      const r = (1 - u * 0.6) * (9 + (i % 2) * 5);
      ctx.fillStyle = C.cream;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /** Tactile torn-paper horizontal swipe transition between story cuts */
  function drawPaperSwipe(ctx, t, tCut, dur = 0.34, color = '#EFE5D1') {
    const u = (t - (tCut - dur * 0.5)) / dur;
    if (u <= 0 || u >= 1) return;
    const prog = easeInOutCubic(u);
    const bandW = 540;
    const cx = lerp(-bandW, W + bandW, prog);
    ctx.save();
    ctx.fillStyle = color;
    ctx.shadowColor = 'rgba(20, 12, 5, 0.38)';
    ctx.shadowBlur = 32;
    ctx.beginPath();
    ctx.moveTo(cx - bandW / 2, 0);
    for (let y = 0; y <= H; y += 36) {
      ctx.lineTo(cx + bandW / 2 + Math.sin(y * 0.09) * 18, y);
    }
    ctx.lineTo(cx - bandW / 2, H);
    for (let y = H; y >= 0; y -= 36) {
      ctx.lineTo(cx - bandW / 2 + Math.cos(y * 0.08) * 18, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ---------- BESPOKE VINTAGE PAPER-CUT PROPS (WITH CREAM STICKER OUTLINES) ----------

  /** Hand-crafted vintage risograph & woodcut popcorn bucket with torn cream sticker outline + swinging price tag */
  function drawVintagePopcorn(ctx, x, y, scale, opts = {}) {
    const {
      rot = 0,
      stripeColor = C.red,
      tagPrice = null,
      tagSub = null,
      tagBg = C.cream,
      tagColor = C.ink,
      tagBorder = C.ink,
      tagSwing = 0,
      tagCut = 0, // 0..1 scissor cut-off fall progress
      glow = 0,
      dim = 0,
      badge = null,
    } = opts;
    if (scale <= 0.01) return;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    if (dim > 0) ctx.globalAlpha *= (1 - dim * 0.45);

    if (glow > 0.01) {
      const g = ctx.createRadialGradient(0, -20, 20, 0, -20, 195);
      g.addColorStop(0, `rgba(244, 196, 78, ${0.55 * glow})`);
      g.addColorStop(0.6, `rgba(244, 196, 78, ${0.18 * glow})`);
      g.addColorStop(1, 'rgba(244, 196, 78, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -20, 195, 0, Math.PI * 2);
      ctx.fill();
    }

    // 1. Cream paper-cut sticker silhouette behind the whole bucket + popcorn cloud
    ctx.save();
    ctx.shadowColor = 'rgba(22, 13, 6, 0.40)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 14;
    ctx.fillStyle = '#F4EDE0';
    ctx.strokeStyle = '#D2C5AE';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-78, -68);
    ctx.quadraticCurveTo(-82, -138, -32, -142);
    ctx.quadraticCurveTo(0, -166, 36, -142);
    ctx.quadraticCurveTo(84, -136, 78, -68);
    ctx.lineTo(62, 118);
    ctx.lineTo(-62, 118);
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.stroke();
    ctx.restore();

    // 2. Overflowing vintage illustrated popcorn kernels
    const puffs = [
      [-46, -78, 22], [-18, -94, 26], [16, -96, 25], [46, -78, 22],
      [-32, -112, 22], [2, -124, 26], [34, -108, 21],
      [-54, -64, 18], [54, -64, 18], [0, -76, 24],
    ];
    puffs.forEach(([px, py, r], i) => {
      ctx.fillStyle = i % 3 === 0 ? '#FCE7A2' : i % 3 === 1 ? '#F7D269' : '#FFF4CC';
      ctx.strokeStyle = '#3B2F23';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Subtle woodcut shading arc inside kernel
      ctx.strokeStyle = 'rgba(138, 92, 22, 0.45)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(px + 2, py + 2, r * 0.52, 0.3, 2.2);
      ctx.stroke();
    });

    // 3. Tapered striped vintage cinema bucket
    const tw = 64, bw = 46, topY = -64, botY = 104;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-tw, topY); ctx.lineTo(tw, topY);
    ctx.lineTo(bw, botY); ctx.lineTo(-bw, botY);
    ctx.closePath();
    ctx.fillStyle = '#FAF3E3';
    ctx.fill();
    ctx.clip();

    // Vertical vintage risograph stripes
    const nStripes = 7;
    for (let i = 0; i < nStripes; i++) {
      if (i % 2 === 1) continue;
      const u0 = i / nStripes, u1 = (i + 1) / nStripes;
      ctx.fillStyle = stripeColor;
      ctx.beginPath();
      ctx.moveTo(lerp(-tw, tw, u0), topY);
      ctx.lineTo(lerp(-tw, tw, u1), topY);
      ctx.lineTo(lerp(-bw, bw, u1), botY);
      ctx.lineTo(lerp(-bw, bw, u0), botY);
      ctx.closePath();
      ctx.fill();
    }
    // Subtle woodcut diagonal hatching on right side for volume
    ctx.strokeStyle = 'rgba(28, 22, 16, 0.16)';
    ctx.lineWidth = 2;
    for (let hy = topY; hy < botY + 60; hy += 9) {
      ctx.beginPath();
      ctx.moveTo(12, hy);
      ctx.lineTo(76, hy - 36);
      ctx.stroke();
    }
    ctx.restore();

    // Crisp charcoal ink border + vintage rim
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-tw, topY); ctx.lineTo(tw, topY);
    ctx.lineTo(bw, botY); ctx.lineTo(-bw, botY);
    ctx.closePath();
    ctx.stroke();

    // Rolled cream rim bar
    ctx.fillStyle = '#FFF8EA';
    roundRect(ctx, -tw - 5, topY - 11, (tw + 5) * 2, 16, 6);
    ctx.fill();
    ctx.stroke();

    // Center vintage cream emblem band (auto-widths cleanly for 2-4 chars!)
    if (badge) {
      ctx.font = `900 22px ${FONT_SERIF}`;
      const bwTag = Math.max(80, ctx.measureText(badge).width + 24);
      ctx.fillStyle = '#FAF5E8';
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2.8;
      roundRect(ctx, -bwTag / 2, 2, bwTag, 38, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = C.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badge, 0, 22);
    }

    // 4. Swinging string-tied kraft price tag (supports scissor cut-off fall!)
    if (tagPrice) {
      ctx.save();
      const fallY = tagCut > 0 ? easeInOutCubic(tagCut) * 260 : 0;
      const fallRot = tagCut > 0 ? tagCut * 1.4 : tagSwing;
      const fallAlpha = tagCut > 0 ? clamp(1 - tagCut * 1.15) : 1;
      ctx.globalAlpha *= fallAlpha;
      ctx.translate(54, -44 + fallY);
      ctx.rotate(fallRot);
      // String
      if (tagCut <= 0.02) {
        ctx.strokeStyle = '#6B5A45';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(14, 24);
        ctx.stroke();
      }
      ctx.translate(14, 24);
      ctx.shadowColor = 'rgba(20, 12, 5, 0.34)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = tagBg;
      ctx.strokeStyle = tagBorder;
      ctx.lineWidth = 3;
      roundRect(ctx, -18, 0, 110, tagSub ? 76 : 56, 8);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.stroke();
      // Tag eyelet hole
      ctx.fillStyle = C.kraft;
      ctx.beginPath();
      ctx.arc(0, 12, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = tagColor;
      ctx.font = `900 40px ${FONT_NUM}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tagPrice, 37, tagSub ? 30 : 30);
      if (tagSub) {
        ctx.font = `700 17px ${FONT_SANS}`;
        ctx.fillStyle = tagColor === C.cream ? '#FDE68A' : C.inkSoft;
        ctx.fillText(tagSub, 37, 60);
      }
      ctx.restore();
    }

    ctx.restore();
  }

  /** Hand-crafted vintage cinema theater storefront paper cutout */
  function drawVintageCinema(ctx, x, y, scale, opts = {}) {
    const {
      name = '你的影院',
      awningColor = C.red,
      rot = 0,
      t = 0,
      badgeColor = C.red,
    } = opts;
    if (scale <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);

    // Cream sticker backing
    ctx.shadowColor = 'rgba(22, 13, 6, 0.38)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 14;
    ctx.fillStyle = '#F5EFE2';
    ctx.strokeStyle = '#D5C7AF';
    ctx.lineWidth = 3;
    roundRect(ctx, -196, -188, 392, 344, 14);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.stroke();

    // Main brick/cream building body
    ctx.fillStyle = '#EAE0CC';
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 3.5;
    ctx.fillRect(-168, -110, 336, 248);
    ctx.strokeRect(-168, -110, 336, 248);

    // Art-deco crown roof
    ctx.fillStyle = '#D8C9AE';
    ctx.beginPath();
    ctx.moveTo(-176, -110);
    ctx.lineTo(-148, -162);
    ctx.lineTo(148, -162);
    ctx.lineTo(176, -110);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Vintage illuminated marquee signboard
    ctx.fillStyle = '#231D18';
    roundRect(ctx, -158, -148, 316, 76, 8);
    ctx.fill();
    ctx.strokeStyle = C.mustard;
    ctx.lineWidth = 3;
    roundRect(ctx, -152, -142, 304, 64, 5);
    ctx.stroke();

    // Chasing marquee bulbs at 8fps!
    const bulbPhase = Math.floor(t * 8);
    for (let i = 0; i < 12; i++) {
      const bx = -138 + i * 25;
      const lit = (i + bulbPhase) % 2 === 0;
      ctx.fillStyle = lit ? '#FDE047' : '#78613A';
      ctx.beginPath(); ctx.arc(bx, -146, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(bx, -74, 3.6, 0, Math.PI * 2); ctx.fill();
    }

    // Marquee title in crisp tall serif
    ctx.fillStyle = C.cream;
    ctx.font = `900 40px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, 0, -108);

    // Striped vintage awning
    const stripes = 8;
    const awW = 348;
    for (let i = 0; i < stripes; i++) {
      const sx = -awW / 2 + (awW / stripes) * i;
      ctx.fillStyle = i % 2 === 0 ? awningColor : '#FAF5E8';
      ctx.beginPath();
      ctx.moveTo(sx, -64);
      ctx.lineTo(sx + awW / stripes, -64);
      ctx.lineTo(sx + awW / stripes, -26);
      ctx.arc(sx + awW / (stripes * 2), -26, awW / (stripes * 2), 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    // Ticket booth & double cinema doors
    ctx.fillStyle = '#312922';
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 3;
    roundRect(ctx, -124, 16, 86, 122, 4); ctx.fill(); ctx.stroke();
    roundRect(ctx, 38, 16, 86, 122, 4); ctx.fill(); ctx.stroke();
    // Glass panes
    ctx.fillStyle = '#F2E5C6';
    ctx.fillRect(-110, 30, 58, 52);
    ctx.fillRect(52, 30, 58, 52);

    // Center vintage ticket window
    ctx.fillStyle = badgeColor;
    roundRect(ctx, -30, 12, 60, 126, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath();
    ctx.arc(0, 48, 22, Math.PI, 0);
    ctx.lineTo(22, 76); ctx.lineTo(-22, 76);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Little ticket slot
    ctx.fillStyle = C.ink;
    ctx.fillRect(-14, 70, 28, 4);

    ctx.restore();
  }

  /** Articulated 2-blade vintage woodcut engraving scissors (openAngle: 0 = shut, 1 = wide open) */
  function drawEngravingScissors(ctx, x, y, scale, rot, openAmt = 0.7) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);

    const a = lerp(0.05, 0.44, clamp(openAmt));

    const drawBlade = (dir) => {
      ctx.save();
      ctx.rotate(dir * a);
      ctx.shadowColor = 'rgba(20, 12, 5, 0.34)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 6;
      // Cream paper backing
      ctx.fillStyle = '#F3EBDC';
      ctx.beginPath();
      ctx.moveTo(-26, -12);
      ctx.lineTo(138, dir > 0 ? 4 : -4);
      ctx.lineTo(132, dir > 0 ? 22 : -22);
      ctx.lineTo(-34, dir > 0 ? 18 : -18);
      ctx.closePath();
      ctx.fill();
      ctx.shadowColor = 'transparent';

      // Steel blade with crosshatch ink
      ctx.fillStyle = dir > 0 ? '#E5DDD0' : '#D5CBB9';
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.lineTo(130, dir > 0 ? 3 : -3);
      ctx.lineTo(124, dir > 0 ? 17 : -17);
      ctx.lineTo(-22, dir > 0 ? 12 : -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Handle & finger ring
      ctx.lineWidth = 10;
      ctx.strokeStyle = C.ink;
      ctx.beginPath();
      ctx.moveTo(-18, dir * 4);
      ctx.lineTo(-74, dir * 24);
      ctx.stroke();

      ctx.fillStyle = '#FAF5E8';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.ellipse(-98, dir * 32, 28, 19, dir * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    drawBlade(-1);
    drawBlade(1);

    // Brass pivot rivet
    ctx.fillStyle = C.mustard;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  /** Vintage engraving lightbulb + 10fps rotating golden sunbeams */
  function drawVintageLightbulb(ctx, x, y, scale, t, lit = 1) {
    if (scale <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // 10fps rotating comic ink & gold sunbeams
    if (lit > 0.05) {
      const stepRot = stepTime(t, 10) * 0.7;
      ctx.save();
      ctx.rotate(stepRot);
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const r0 = 64;
        const r1 = i % 2 === 0 ? 128 : 102;
        ctx.strokeStyle = i % 2 === 0 ? C.gold : C.red;
        ctx.lineWidth = i % 2 === 0 ? 6.5 : 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
        ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Cream sticker backing
    ctx.shadowColor = 'rgba(20, 12, 5, 0.34)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#F5EFE2';
    ctx.beginPath();
    ctx.arc(0, -10, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // Glass bulb
    const grad = ctx.createRadialGradient(-10, -22, 6, 0, -10, 44);
    grad.addColorStop(0, '#FFFBEB');
    grad.addColorStop(0.65, '#FDE047');
    grad.addColorStop(1, '#EAB308');
    ctx.fillStyle = grad;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, -12, 40, Math.PI * 0.78, Math.PI * 0.22, false);
    ctx.lineTo(18, 36);
    ctx.lineTo(-18, 36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Filament squiggle
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, 26);
    ctx.lineTo(-10, -4);
    ctx.lineTo(-4, -14);
    ctx.lineTo(4, -4);
    ctx.lineTo(10, -14);
    ctx.lineTo(10, 26);
    ctx.stroke();

    // Screw base
    ctx.fillStyle = '#57534E';
    roundRect(ctx, -18, 34, 36, 22, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  /** Vintage boba milk tea cutout (Shot 12 Card 1) */
  function drawVintageMilkTea(ctx, x, y, scale, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);

    // Sticker backing
    ctx.fillStyle = '#F4EDE0';
    ctx.strokeStyle = '#D5C7AF';
    ctx.lineWidth = 3;
    roundRect(ctx, -64, -112, 128, 212, 24);
    ctx.fill();
    ctx.stroke();

    // Fat red straw
    ctx.fillStyle = C.red;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 3;
    ctx.save();
    ctx.rotate(0.14);
    ctx.fillRect(-10, -104, 16, 80);
    ctx.strokeRect(-10, -104, 16, 80);
    ctx.restore();

    // Dome lid
    ctx.fillStyle = 'rgba(255, 252, 245, 0.92)';
    ctx.beginPath();
    ctx.arc(0, -34, 46, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tapered cup filled with warm caramel tea
    ctx.beginPath();
    ctx.moveTo(-46, -34); ctx.lineTo(46, -34);
    ctx.lineTo(34, 84); ctx.lineTo(-34, 84);
    ctx.closePath();
    ctx.fillStyle = '#D6A46E';
    ctx.fill();
    ctx.stroke();

    // Cream foam top layer
    ctx.fillStyle = '#FAF5E8';
    ctx.fillRect(-43, -32, 86, 18);

    // Boba pearls at bottom
    ctx.fillStyle = '#261D17';
    [[-20, 70], [-6, 72], [8, 70], [21, 71], [-14, 58], [2, 58], [16, 59]].forEach(([bx, by]) => {
      ctx.beginPath(); ctx.arc(bx, by, 6.2, 0, Math.PI * 2); ctx.fill();
    });

    // Paper cup sleeve
    ctx.fillStyle = '#FAF5E8';
    ctx.fillRect(-41, 0, 82, 34);
    ctx.strokeRect(-41, 0, 82, 34);
    ctx.fillStyle = C.ink;
    ctx.font = `900 18px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BOBA', 0, 18);

    ctx.restore();
  }

  /** Vintage woodcut smartphone cutout (Shot 12 Card 2) */
  function drawVintagePhone(ctx, x, y, scale, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);

    ctx.fillStyle = '#F4EDE0';
    ctx.strokeStyle = '#D5C7AF';
    ctx.lineWidth = 3;
    roundRect(ctx, -64, -104, 128, 208, 22);
    ctx.fill();
    ctx.stroke();

    // Body
    ctx.fillStyle = '#292524';
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 3.5;
    roundRect(ctx, -50, -90, 100, 180, 16);
    ctx.fill();
    ctx.stroke();

    // Cream paper screen
    ctx.fillStyle = '#FAF5E8';
    roundRect(ctx, -41, -78, 82, 152, 8);
    ctx.fill();
    ctx.stroke();

    // Storage tier bars inside screen
    const tiers = [
      { y: -54, lbl: '128G', fill: '#E5DDD0', fg: C.ink },
      { y: -12, lbl: '256G', fill: '#FECACA', fg: C.red },
      { y: 30,  lbl: '512G', fill: '#BBF7D0', fg: C.green },
    ];
    tiers.forEach((tr) => {
      ctx.fillStyle = tr.fill;
      roundRect(ctx, -33, tr.y, 66, 32, 5);
      ctx.fill();
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = tr.fg;
      ctx.font = `900 18px ${FONT_NUM}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tr.lbl, 0, tr.y + 17);
    });
    ctx.restore();
  }

  /** Vintage perforated VIP membership ticket cutout (Shot 12 Card 3) */
  function drawVintageVipTicket(ctx, x, y, scale, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);

    ctx.fillStyle = '#F4EDE0';
    ctx.strokeStyle = '#D5C7AF';
    ctx.lineWidth = 3;
    roundRect(ctx, -98, -68, 196, 136, 14);
    ctx.fill();
    ctx.stroke();

    // Crimson & gold vintage ticket stub
    ctx.fillStyle = C.red;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 3.5;
    roundRect(ctx, -86, -54, 172, 108, 8);
    ctx.fill();
    ctx.stroke();

    // Ticket notches
    ctx.fillStyle = '#F4EDE0';
    ctx.beginPath(); ctx.arc(-86, 0, 12, -Math.PI / 2, Math.PI / 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(86, 0, 12, Math.PI / 2, -Math.PI / 2); ctx.fill(); ctx.stroke();

    // Inner gold frame
    ctx.strokeStyle = C.mustard;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 4]);
    roundRect(ctx, -70, -40, 140, 80, 4);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = C.mustard;
    ctx.font = `900 44px ${FONT_NUM}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('VIP', 0, -10);
    ctx.fillStyle = C.cream;
    ctx.font = `900 22px ${FONT_SERIF}`;
    ctx.fillText('包年特惠卡', 0, 24);
    ctx.restore();
  }

  /** Cute hand-cut paper person silhouette for the 80% queue */
  function drawPaperSilhouette(ctx, x, y, scale, rot, fill = '#2C2520') {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    // White torn sticker border
    ctx.fillStyle = '#F4EDE0';
    ctx.strokeStyle = '#C9BC9E';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -42, 24, 0, Math.PI * 2);
    ctx.fill();
    roundRect(ctx, -32, -16, 64, 68, 22);
    ctx.fill();

    // Ink figure
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(0, -42, 18, 0, Math.PI * 2);
    ctx.fill();
    roundRect(ctx, -25, -12, 50, 58, 18);
    ctx.fill();
    ctx.restore();
  }

  /** Hand-drawn dashed gaze arrow with moving dashes */
  function drawGazeArrow(ctx, x0, y0, x1, y1, prog, color = C.red, t = 0) {
    const p = easeOutCubic(clamp(prog));
    if (p <= 0.01) return;
    const cx = lerp(x0, x1, 0.5);
    const cy = Math.min(y0, y1) - 68;
    const ex = (1 - p) * (1 - p) * x0 + 2 * (1 - p) * p * cx + p * p * x1;
    const ey = (1 - p) * (1 - p) * y0 + 2 * (1 - p) * p * cy + p * p * y1;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.setLineDash([16, 12]);
    ctx.lineDashOffset = -stepTime(t, 12) * 52;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    // Approximate partial quadratic curve cleanly
    const steps = 24;
    for (let i = 1; i <= steps; i++) {
      const u = (i / steps) * p;
      const px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1;
      const py = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Arrowhead
    const tx = 2 * (1 - p) * (cx - x0) + 2 * p * (x1 - cx);
    const ty = 2 * (1 - p) * (cy - y0) + 2 * p * (y1 - cy);
    const ang = Math.atan2(ty, tx);
    ctx.fillStyle = color;
    ctx.translate(ex, ey);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-14, -12);
    ctx.lineTo(-8, 0);
    ctx.lineTo(-14, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ---------- TOP SERIES HEADER & 46px MISANS SUBTITLE BAR ----------
  function drawChrome(ctx, t, data) {
    // Subtle vintage top editorial masthead
    ctx.save();
    // Left pill
    drawTornCard(ctx, 212, 46, 332, 46, {
      fill: '#FAF5E8', border: '#D4C6AD', borderW: 2, shadowBlur: 10, shadowY: 4, seed: 91,
    });
    ctx.fillStyle = C.red;
    ctx.fillRect(62, 31, 8, 30);
    ctx.fillStyle = C.ink;
    ctx.font = `700 22px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('商业心理 · 店长实战', 82, 47);

    // Right issue badge (generous width so NO.03 诱饵效应 breathes cleanly!)
    drawTornCard(ctx, W - 156, 46, 224, 46, {
      fill: '#1C1917', border: '#EAB308', borderW: 2.2, shadowBlur: 10, shadowY: 4, seed: 92,
    });
    ctx.fillStyle = C.mustard;
    ctx.font = `900 26px ${FONT_NUM}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NO.03  诱饵效应', W - 156, 47);

    // Subtle bottom timeline progress thread
    const prog = clamp(t / (data.total_duration || 70.294));
    ctx.fillStyle = 'rgba(28, 25, 23, 0.18)';
    ctx.fillRect(0, H - 6, W, 6);
    ctx.fillStyle = C.red;
    ctx.fillRect(0, H - 6, W * prog, 6);
    ctx.restore();
  }

  /** Crisp 46px MiSans Semibold Chinese subtitle strip with warm charcoal torn-paper pill */
  function drawSubtitle(ctx, t, data) {
    const subs = data.subtitles || [];
    let cur = null;
    for (let i = 0; i < subs.length; i++) {
      if (t >= subs[i].start - 0.03 && t <= subs[i].end + 0.08) {
        cur = subs[i];
        break;
      }
    }
    if (!cur) return;

    const fadeIn = invLerp(cur.start - 0.03, cur.start + 0.09, t);
    const fadeOut = 1 - invLerp(cur.end - 0.04, cur.end + 0.08, t);
    const alpha = clamp(Math.min(fadeIn, fadeOut));
    if (alpha <= 0.01) return;

    const text = cur.zh;
    const hl = cur.hl || '';
    const fontSize = 46;
    const y = H - 86;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `600 ${fontSize}px ${FONT_SANS}`;
    const totalW = ctx.measureText(text).width;
    const padX = 44;
    const pillW = Math.min(W - 100, totalW + padX * 2);
    const pillH = 74;

    // Warm dark charcoal paper-strip backing for unbeatable mobile contrast
    ctx.shadowColor = 'rgba(18, 12, 6, 0.36)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 7;
    ctx.fillStyle = 'rgba(26, 22, 18, 0.90)';
    roundRect(ctx, W / 2 - pillW / 2, y - pillH / 2, pillW, pillH, 12);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(244, 196, 78, 0.42)';
    ctx.lineWidth = 2;
    roundRect(ctx, W / 2 - pillW / 2, y - pillH / 2, pillW, pillH, 12);
    ctx.stroke();

    // Render Chinese text with keyword in vibrant warm gold (#F4C44E) + MiSans Bold
    const hlIdx = hl ? text.indexOf(hl) : -1;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    if (hlIdx >= 0) {
      const pre = text.slice(0, hlIdx);
      const mid = text.slice(hlIdx, hlIdx + hl.length);
      const post = text.slice(hlIdx + hl.length);

      ctx.font = `600 ${fontSize}px ${FONT_SANS}`;
      const wPre = ctx.measureText(pre).width;
      const wPost = ctx.measureText(post).width;
      ctx.font = `800 ${fontSize}px ${FONT_SANS}`;
      const wMid = ctx.measureText(mid).width;
      const startX = W / 2 - (wPre + wMid + wPost) / 2;

      ctx.font = `600 ${fontSize}px ${FONT_SANS}`;
      ctx.fillStyle = '#FAF5E8';
      ctx.fillText(pre, startX, y + 2);

      ctx.font = `800 ${fontSize}px ${FONT_SANS}`;
      ctx.fillStyle = '#F7C948';
      ctx.fillText(mid, startX + wPre, y + 2);

      ctx.font = `600 ${fontSize}px ${FONT_SANS}`;
      ctx.fillStyle = '#FAF5E8';
      ctx.fillText(post, startX + wPre + wMid, y + 2);
    } else {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FAF5E8';
      ctx.fillText(text, W / 2, y + 2);
    }
    ctx.restore();
  }

  // ---------- 13 STORY-MATCHED KINETIC SHOTS ----------

  /** SHOT 1 (0.00 - 1.99s): Frame-0 LIVE — 你和对门老王各开一家影院 */
  function renderShot1(ctx, t, assets) {
    // Frame 0 already visible at 95% scale & springs cleanly!
    const popL = lerp(0.92, 1.0, easeOutBack(invLerp(0, 0.35, t), 1.3));
    const popR = lerp(0.92, 1.0, easeOutBack(invLerp(0.06, 0.42, t), 1.3));
    const wL = wiggle(t, 1, 0.015);
    const wR = wiggle(t, 2, 0.015);

    // Subtle vertical torn-paper split line
    ctx.save();
    ctx.strokeStyle = 'rgba(28, 25, 23, 0.24)';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 12]);
    ctx.beginPath(); ctx.moveTo(W / 2, 140); ctx.lineTo(W / 2, 880); ctx.stroke();
    ctx.restore();

    // Big tall editorial headline at top
    drawTallSerif(ctx, '你 vs 对门老王 · 各开一家影院', W / 2, 162, 68, {
      color: C.ink,
      rot: wiggle(t, 3, 0.006),
      highlight: { color: C.mustard, progress: clamp(0.65 + t * 1.4), padX: 30 },
    });

    // Left: Your Cinema + Clever You peeking
    drawVintageCinema(ctx, 510, 560, 1.08 * popL, {
      name: '你的影院', awningColor: C.red, rot: -0.025 + wL, t, badgeColor: C.red,
    });
    drawCutout(ctx, assets.boss_you, 252, 650, 355, {
      rot: -0.06 + wiggle(t, 4, 0.022), scale: popL,
    });
    drawStamp(ctx, 252, 845, '机智的你', {
      bg: C.ink, fg: C.mustard, border: C.mustard, fontSize: 28, rot: -0.05 + wL, scale: popL,
    });

    // Right: Lao Wang's Cinema + Lao Wang peeking!
    drawVintageCinema(ctx, 1410, 560, 1.08 * popR, {
      name: '老王影院', awningColor: C.navy, rot: 0.025 + wR, t, badgeColor: C.navy,
    });
    drawCutout(ctx, assets.wang, 1668, 650, 355, {
      rot: 0.05 + wiggle(t, 5, 0.024), scale: popR,
    });
    drawStamp(ctx, 1668, 845, '对门老王', {
      bg: C.navy, fg: C.cream, border: C.cream, fontSize: 28, rot: 0.04 + wR, scale: popR,
    });

    // Center crimson VS stamp pulsing
    const vsPop = lerp(0.88, 1.0, easeOutBack(invLerp(0.0, 0.30, t), 1.8));
    drawStamp(ctx, W / 2, 540, 'VS', {
      bg: C.red, fg: C.cream, border: C.cream, fontSize: 64, padX: 34, padY: 16,
      rot: -0.10 + wiggle(t, 6, 0.028), scale: vsPop,
    });
  }

  /** SHOT 2 (1.99 - 4.04s): 爆米花小桶 15，大桶 35 */
  function renderShot2(ctx, t) {
    const t0 = 1.99;
    const pSmall = springPop(t, t0 + 0.06, 0.38, 1.6);
    const pBig = springPop(t, 3.10, 0.40, 1.65);

    drawTallSerif(ctx, '两档爆米花定价', W / 2, 166, 72, {
      color: C.ink,
      rot: wiggle(t, 7, 0.008),
      highlight: { color: C.mustard, progress: invLerp(t0, t0 + 0.45, t), padX: 36 },
    });

    // Clean warm desk line
    drawTornCard(ctx, W / 2, 775, 1340, 16, {
      fill: '#D8C9AE', border: '#8D775C', borderW: 2, shadowBlur: 12, shadowY: 6, seed: 22,
    });

    // Small bucket (left)
    const sySmall = lerp(-180, 0, clamp(pSmall));
    drawVintagePopcorn(ctx, 640, 595 + sySmall, 1.18 * clamp(pSmall, 0, 1.15), {
      rot: -0.04 + wiggle(t, 8, 0.02),
      badge: '小桶',
      tagPrice: '¥15',
      tagSub: '常规款',
      tagSwing: Math.sin(t * 5.2) * 0.09,
    });
    drawImpactPuffs(ctx, 640, 745, t, t0 + 0.25, 100);

    // Big bucket (right)
    const syBig = lerp(-210, 0, clamp(pBig));
    drawVintagePopcorn(ctx, 1260, 540 + syBig, 1.62 * clamp(pBig, 0, 1.15), {
      rot: 0.03 + wiggle(t, 9, 0.02),
      badge: '大桶',
      tagPrice: '¥35',
      tagSub: '高利润',
      tagBg: C.red,
      tagColor: C.cream,
      tagBorder: C.cream,
      tagSwing: Math.sin(t * 4.8 + 1.2) * 0.11,
    });
    drawImpactPuffs(ctx, 1260, 745, t, 3.30, 130);
  }

  /** SHOT 3 (4.04 - 5.85s): 八成顾客死活只买小的 */
  function renderShot3(ctx, t) {
    const t0 = 4.042;
    const p80 = springPop(t, t0 + 0.02, 0.36, 1.7);
    const pStamp = springPop(t, 4.68, 0.26, 1.9);

    // Giant 80% editorial typography in upper left
    drawTallSerif(ctx, '80% 顾客', 540, 200, 118, {
      color: C.red,
      rot: -0.03 + wiggle(t, 10, 0.012),
      highlight: { color: '#FDE68A', progress: invLerp(t0, t0 + 0.35, t), padX: 34 },
      shadow: true,
    });

    // Small bucket crowded by 8 bobbing paper customers!
    drawVintagePopcorn(ctx, 355, 585, 1.15, {
      rot: -0.03 + wiggle(t, 11, 0.018),
      badge: '小桶',
      tagPrice: '¥15',
      tagSwing: Math.sin(t * 6) * 0.08,
    });

    for (let i = 0; i < 8; i++) {
      const enter = springPop(t, t0 + 0.05 + i * 0.05, 0.30, 1.4);
      const col = i % 4;
      const row = Math.floor(i / 4);
      const bob = Math.abs(Math.sin(stepTime(t, 10) * 9 + i * 1.1)) * 12;
      const px = 575 + col * 92;
      const py = 545 + row * 125 - bob;
      drawPaperSilhouette(ctx, px, py, 0.94 * enter, wiggle(t, 20 + i, 0.045));
    }

    // Lonely large bucket on right with hand-drawn cold wind swirls!
    drawVintagePopcorn(ctx, 1455, 550, 1.45, {
      rot: 0.04 + wiggle(t, 12, 0.014),
      badge: '大桶',
      tagPrice: '¥35',
      dim: 0.55,
      tagSwing: Math.sin(t * 2.5) * 0.04,
    });

    // Cold wind lines blowing past lonely large bucket
    ctx.save();
    ctx.strokeStyle = '#6B5E50';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    const windOff = (stepTime(t, 10) * 90) % 120;
    for (let k = 0; k < 3; k++) {
      const wy = 430 + k * 75;
      const wx = 1230 + windOff;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + 45, wy - 18, wx + 82, wy);
      ctx.stroke();
    }
    ctx.restore();

    drawStamp(ctx, 1455, 250, '死活只买小的！', {
      bg: C.red, fg: C.cream, border: C.cream, fontSize: 48, rot: 0.07 + wiggle(t, 13, 0.02), scale: pStamp,
    });
  }

  /** SHOT 4 (5.85 - 7.88s): 想把大桶卖爆，怎么办？ */
  function renderShot4(ctx, t) {
    const t0 = 5.85;
    const pMain = springPop(t, t0, 0.42, 1.5);
    const ringProg = easeOutCubic(invLerp(t0 + 0.12, t0 + 0.72, t));

    drawTallSerif(ctx, '想把大桶卖爆，怎么办？', W / 2, 178, 86, {
      color: C.ink,
      rot: wiggle(t, 14, 0.009),
      highlight: { color: C.mustard, progress: invLerp(t0 + 0.1, t0 + 0.55, t), padX: 38 },
      shadow: true,
    });

    // Center hero large bucket pulsing excitedly
    const pulse = 1 + Math.sin(stepTime(t, 10) * 14) * 0.025;
    drawVintagePopcorn(ctx, W / 2, 565, 1.85 * pMain * pulse, {
      rot: wiggle(t, 15, 0.032),
      badge: '大桶',
      tagPrice: '¥35',
      tagBg: C.red,
      tagColor: C.cream,
      tagBorder: C.cream,
      glow: 0.9,
      tagSwing: Math.sin(t * 7) * 0.12,
    });

    // Hand-drawn crimson grease-pencil loop circling the bucket
    ctx.save();
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(W / 2 + 8, 560, 275, 245, -0.06, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2.08 * ringProg);
    ctx.stroke();
    ctx.restore();

    // Floating stop-motion paper question marks around the bucket
    const qs = [
      { x: 540, y: 420, sz: 96, r: -0.22, d: 0.15 },
      { x: 1380, y: 400, sz: 108, r: 0.18, d: 0.25 },
      { x: 460, y: 690, sz: 82, r: 0.15, d: 0.35 },
      { x: 1445, y: 675, sz: 88, r: -0.16, d: 0.42 },
    ];
    qs.forEach((q, i) => {
      const sc = springPop(t, t0 + q.d, 0.32, 1.8);
      if (sc <= 0.01) return;
      const wp = wigglePx(t, 30 + i, 5);
      drawTornCard(ctx, q.x + wp.x, q.y + wp.y, q.sz + 24, q.sz + 24, {
        fill: i % 2 === 0 ? C.cream : '#FEF3C7', border: C.ink, borderW: 3,
        rot: q.r + wiggle(t, 35 + i, 0.05), scale: sc, seed: 40 + i,
      });
      drawTallSerif(ctx, '？', q.x + wp.x, q.y + wp.y + 4, q.sz * 0.72, {
        color: i % 2 === 0 ? C.red : C.ink, rot: q.r + wiggle(t, 35 + i, 0.05),
      });
    });
  }

  /** SHOT 5 (7.88 - 12.87s): 老王直接把大桶降价到 28 (with REAL Lao Wang + articulated engraving scissors!) */
  function renderShot5(ctx, t, assets) {
    const t0 = 7.878;
    const tSnip = 11.61;
    const pWang = springPop(t, t0 + 0.05, 0.40, 1.45);
    const cutProg = invLerp(tSnip, tSnip + 0.65, t);
    const p28 = springPop(t, tSnip + 0.18, 0.35, 1.8);

    // Top kinetic banner
    drawTallSerif(ctx, '对门老王的办法：直接降价', W / 2, 152, 74, {
      color: C.ink,
      rot: wiggle(t, 16, 0.008),
      highlight: { color: '#FED7AA', progress: invLerp(t0 + 0.1, t0 + 0.6, t), padX: 34 },
    });

    // Left: REAL Lao Wang cutout big on kraft card!
    drawTornCard(ctx, 515, 560, 460, 560, {
      fill: '#F7F1E3', border: C.navy, borderW: 4, rot: -0.025 + wiggle(t, 17, 0.012),
      tapes: 'top2', tapeProg: invLerp(t0, t0 + 0.4, t), scale: pWang, seed: 51,
    });
    drawCutout(ctx, assets.wang, 515, 540, 470, {
      rot: -0.02 + wiggle(t, 18, 0.022), scale: pWang,
    });
    drawStamp(ctx, 515, 815, '对门老王 · 影院老板', {
      bg: C.navy, fg: C.cream, border: C.cream, fontSize: 30, rot: -0.03 + wiggle(t, 19, 0.015), scale: pWang,
    });

    // Right: Large bucket getting its ¥35 tag SNIPPED OFF by articulated scissors!
    drawVintagePopcorn(ctx, 1290, 565, 1.65, {
      rot: 0.02 + wiggle(t, 20, 0.016),
      badge: '大桶',
      tagPrice: '¥35',
      tagSub: '原价',
      tagBg: C.cream,
      tagColor: C.ink,
      tagCut: cutProg,
      tagSwing: Math.sin(t * 5) * 0.07,
    });

    // Articulated 2-blade vintage engraving scissors swooping in at the tag string & SNAPPING SHUT!
    const scEnter = invLerp(10.60, 11.38, t);
    const scExit = invLerp(11.82, 12.16, t);
    if (scEnter > 0.01 && scExit < 0.99) {
      const sx = lerp(1780, 1475, easeOutCubic(scEnter)) + easeInOutCubic(scExit) * 440;
      const sy = lerp(260, 442, easeOutCubic(scEnter)) - easeInOutCubic(scExit) * 180;
      const openAmt = t < tSnip ? 0.85 : lerp(0.85, 0.02, invLerp(tSnip, tSnip + 0.14, t));
      drawEngravingScissors(ctx, sx, sy, 1.12, -2.28 + wiggle(t, 21, 0.025), openAmt);
    }

    // Slapped-on crooked green sale sticker ¥28 right after scissors clear!
    if (p28 > 0.01) {
      drawStamp(ctx, 1510, 535, '降价 ¥28', {
        bg: C.green, fg: '#FEF08A', border: C.cream, fontSize: 54, padX: 30, padY: 16,
        rot: 0.08 + wiggle(t, 22, 0.03), scale: p28,
      });
      drawImpactPuffs(ctx, 1510, 535, t, tSnip + 0.22, 85);
    }
  }

  /** SHOT 6 (12.87 - 19.99s): 贵了快一倍 -> 老王每桶白白少赚 7 块钱 (falling -¥7 coins!) */
  function renderShot6(ctx, t, assets) {
    const t0 = 12.866;
    const tFlip = 16.04;
    const tStamp = 18.778;

    if (t < tFlip) {
      // Sub-beat 6A: Clean comparison — 小桶 ¥15 vs 老王大桶 ¥28 = 还是贵了快一倍!
      const pL = springPop(t, t0, 0.35, 1.5);
      const pR = springPop(t, t0 + 0.18, 0.35, 1.5);
      const pWarn = springPop(t, 14.35, 0.34, 1.75);

      drawTallSerif(ctx, '顾客一对比：还是贵了快一倍！', W / 2, 168, 72, {
        color: C.red,
        rot: wiggle(t, 23, 0.01),
        highlight: { color: '#FEE2E2', progress: invLerp(13.8, 14.9, t), padX: 34 },
      });

      drawTornCard(ctx, 620, 565, 440, 430, {
        fill: C.cream, border: C.ink, borderW: 3, rot: -0.03 + wiggle(t, 24, 0.014),
        tapes: 'top1', scale: pL, seed: 61,
      });
      drawVintagePopcorn(ctx, 620, 555, 1.08 * pL, { badge: '小桶', tagPrice: '¥15', rot: wiggle(t, 25, 0.016) });

      drawTornCard(ctx, 1300, 565, 440, 430, {
        fill: C.cream, border: C.ink, borderW: 3, rot: 0.03 + wiggle(t, 26, 0.014),
        tapes: 'top1', scale: pR, seed: 62,
      });
      drawVintagePopcorn(ctx, 1300, 555, 1.32 * pR, {
        badge: '老王大桶', tagPrice: '¥28', tagBg: C.green, tagColor: C.cream, tagBorder: C.cream, rot: wiggle(t, 27, 0.016),
      });

      // Shaking red comparison callout between them
      if (pWarn > 0.01) {
        const wp = wigglePx(t, 28, 4);
        drawStamp(ctx, W / 2 + wp.x, 540 + wp.y, '贵了快一倍 ✕', {
          bg: C.red, fg: C.cream, border: C.cream, fontSize: 44, rot: -0.06 + wiggle(t, 29, 0.03), scale: pWarn,
        });
      }
    } else {
      // Sub-beat 6B: Dismayed Lao Wang losing -¥7 coins cascading out!
      const pW = springPop(t, tFlip, 0.36, 1.45);
      const pLoss = springPop(t, tStamp, 0.28, 1.9);

      drawTallSerif(ctx, '销量没涨，利润反亏！', W / 2, 152, 74, {
        color: C.ink,
        rot: wiggle(t, 30, 0.008),
        highlight: { color: '#FECACA', progress: invLerp(tFlip, tFlip + 0.5, t), padX: 32 },
      });

      // Lao Wang centered-left scratching his head under a wobbling hand-drawn scribble cloud
      drawCutout(ctx, assets.wang, 660, 585, 515, {
        rot: -0.03 + wiggle(t, 31, 0.024), scale: pW,
      });

      // Clean paper-cut dark storm cloud above Lao Wang (with cream sticker backing, zero messy inner arcs!)
      ctx.save();
      const cw = wigglePx(t, 32, 4);
      ctx.translate(650 + cw.x, 272 + cw.y);
      const drawCloudPuffs = (extraR) => {
        ctx.beginPath();
        ctx.arc(-52, 8, 30 + extraR, 0, Math.PI * 2);
        ctx.arc(-12, -12, 39 + extraR, 0, Math.PI * 2);
        ctx.arc(38, -4, 33 + extraR, 0, Math.PI * 2);
        ctx.arc(70, 10, 25 + extraR, 0, Math.PI * 2);
        ctx.fill();
      };
      ctx.fillStyle = '#F4EDE0';
      drawCloudPuffs(7);
      ctx.fillStyle = C.ink;
      drawCloudPuffs(2.5);
      ctx.fillStyle = '#3B342E';
      drawCloudPuffs(0);
      // Rain ticks
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      for (let r = 0; r < 5; r++) {
        const rx = -55 + r * 28;
        const ry = 42 + ((stepTime(t, 10) * 65 + r * 14) % 28);
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 16); ctx.stroke();
      }
      ctx.restore();

      // Right side: Cascading torn-paper -¥7 coins falling continuously!
      for (let c = 0; c < 6; c++) {
        const cycle = ((t - tFlip) * 0.85 + c * 0.22) % 1.25;
        if (cycle < 0 || cycle > 1) continue;
        const cx = 1130 + (c % 3) * 145 + Math.sin(c * 2.1 + cycle * 4) * 26;
        const cy = lerp(260, 810, cycle);
        const alpha = Math.sin(cycle * Math.PI);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(cx, cy);
        ctx.rotate(cycle * 2.2 + c);
        ctx.fillStyle = C.mustard;
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = C.red;
        ctx.font = `900 34px ${FONT_NUM}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('-¥7', 0, 2);
        ctx.restore();
      }

      // Giant crimson stamp THWACK!
      if (pLoss > 0.01) {
        drawStamp(ctx, 1300, 540, '每桶白白少赚 ¥7', {
          bg: C.red, fg: C.cream, border: C.cream, fontSize: 60, padX: 38, padY: 20,
          rot: -0.07 + wiggle(t, 33, 0.025), scale: pLoss,
        });
        drawImpactPuffs(ctx, 1300, 540, t, tStamp + 0.06, 140);
      }
    }
  }

  /** SHOT 7 (19.99 - 24.46s): 轮到你的店，一分钱没降，中间硬加 32 块中桶! */
  function renderShot7(ctx, t, assets, decoyP) {
    const t0 = 19.993;
    const tSlap = 22.341;
    const pBoss = springPop(t, t0 + 0.04, 0.38, 1.5);
    const slideSpread = easeInOutCubic(invLerp(21.65, 22.30, t));
    const pMid = springPop(t, tSlap, 0.38, 1.75);
    const tapeProg = invLerp(tSlap + 0.22, tSlap + 0.65, t);

    drawTallSerif(ctx, '轮到你的店：一分钱没降！', W / 2, 148, 72, {
      color: C.ink,
      rot: wiggle(t, 34, 0.008),
      highlight: { color: C.mustard, progress: invLerp(t0 + 0.1, t0 + 0.65, t), padX: 34 },
    });

    // Left: Clever YOU cutout!
    drawCutout(ctx, assets.boss_you, 305, 580, 495, {
      rot: -0.03 + wiggle(t, 35, 0.022), scale: pBoss,
    });
    drawStamp(ctx, 305, 835, '你的影院', {
      bg: C.red, fg: C.cream, border: C.cream, fontSize: 30, rot: -0.04 + wiggle(t, 36, 0.015), scale: pBoss,
    });

    // Right 3-bucket stage: ¥15 and ¥35 slide apart, then ¥32 SLAPS right into the middle!
    const x15 = lerp(960, 775, slideSpread);
    const x35 = lerp(1410, 1605, slideSpread);

    drawVintagePopcorn(ctx, x15, 620, 1.05, {
      badge: '小桶', tagPrice: '¥15', rot: -0.03 + wiggle(t, 37, 0.016), tagSwing: Math.sin(t * 5) * 0.06,
    });
    drawVintagePopcorn(ctx, x35, 555, 1.48, {
      badge: '大桶', tagPrice: '¥35', tagBg: C.red, tagColor: C.cream, tagBorder: C.cream,
      rot: 0.03 + wiggle(t, 38, 0.016), tagSwing: Math.sin(t * 5 + 1) * 0.07,
    });

    // Middle ¥32 DECOY CARD slaps down from above with zipping masking tapes!
    if (pMid > 0.01) {
      const dropY = lerp(-340, 0, clamp(pMid));
      drawTornCard(ctx, 1185, 570 + dropY, 332, 470, {
        fill: '#FFFBEB', border: C.red, borderW: 5, rot: -0.02 + wiggle(t, 39, 0.024),
        tapes: 'top2', tapeProg, scale: clamp(pMid, 0, 1.18), seed: 72,
      });
      drawVintagePopcorn(ctx, 1185, 590 + dropY, 1.24 * clamp(pMid, 0, 1.15), {
        stripeColor: '#B45309',
        badge: '中桶',
        tagPrice: `¥${decoyP}`,
        tagBg: C.mustard,
        tagColor: C.ink,
        tagBorder: C.ink,
        rot: wiggle(t, 40, 0.02),
      });
      drawStamp(ctx, 1185, 315 + dropY, `硬加 ¥${decoyP} 中桶！`, {
        bg: C.red, fg: C.cream, border: C.cream, fontSize: 38, rot: -0.05 + wiggle(t, 41, 0.025), scale: pMid,
      });
      drawImpactPuffs(ctx, 1185, 795, t, tSlap + 0.14, 130);
    }
  }

  /** SHOT 8 (24.46 - 32.85s): 顾客走进来只想花 15 -> 扫一眼看见中桶 32 心里立刻嫌贵! */
  function renderShot8(ctx, t, assets, decoyP) {
    const t0 = 24.458;
    const tSee32 = 29.192;
    const tDisgust = 30.187;

    if (t < tSee32) {
      // Beat 8A: Customer hops up to wooden cinema counter holding a ¥15 bill!
      const hopIn = easeOutCubic(invLerp(t0, t0 + 0.72, t));
      const walkBob = Math.abs(Math.sin(stepTime(t, 10) * 11)) * 14 * (1 - clamp((t - t0 - 1.1) / 0.4));
      const cx = lerp(-240, 440, hopIn);

      drawTallSerif(ctx, '顾客进店：本来只想花 ¥15', W / 2, 152, 72, {
        color: C.ink,
        rot: wiggle(t, 42, 0.008),
        highlight: { color: C.mustard, progress: invLerp(26.95, 27.6, t), padX: 34 },
      });

      // Draw customer clipped neatly ABOVE the wooden cinema counter (100% hides bucket below!)
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, 592);
      ctx.clip();
      drawCutout(ctx, assets.cust_happy, cx, 598 - walkBob, 520, {
        rot: wiggle(t, 43, 0.02),
      });
      ctx.restore();

      // Vintage wooden cinema counter foreground
      drawTornCard(ctx, 440, 700, 620, 218, {
        fill: '#785A3D', border: C.ink, borderW: 4, rot: -0.008, shadowY: 16, seed: 81,
      });
      ctx.fillStyle = '#5C432B';
      ctx.fillRect(140, 592, 600, 24);
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 3;
      ctx.strokeRect(140, 592, 600, 24);

      // Cute vintage ¥15 paper banknote held up on the counter!
      const pBill = springPop(t, 26.85, 0.35, 1.7);
      if (pBill > 0.01) {
        drawTornCard(ctx, 640, 535, 178, 92, {
          fill: '#DCFCE7', border: C.green, borderW: 4, rot: 0.12 + wiggle(t, 44, 0.04), scale: pBill, seed: 82,
        });
        ctx.save();
        ctx.translate(640, 535);
        ctx.rotate(0.12 + wiggle(t, 44, 0.04));
        ctx.scale(pBill, pBill);
        ctx.fillStyle = C.green;
        ctx.font = `900 48px ${FONT_NUM}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('¥15', 0, 2);
        ctx.restore();
      }

      // Counter menu card on right (wide enough so all 3 tags sit neatly inside!)
      drawTornCard(ctx, 1365, 545, 845, 440, {
        fill: C.cream, border: C.ink, borderW: 4, rot: 0.012 + wiggle(t, 45, 0.008), tapes: 'top2', seed: 83,
      });
      drawVintagePopcorn(ctx, 1085, 565, 0.88, { badge: '小', tagPrice: '¥15', glow: 0.85, rot: wiggle(t, 46, 0.015) });
      drawVintagePopcorn(ctx, 1325, 550, 1.00, { stripeColor: '#B45309', badge: '中', tagPrice: `¥${decoyP}`, dim: 0.35 });
      drawVintagePopcorn(ctx, 1565, 525, 1.16, { badge: '大', tagPrice: '¥35', dim: 0.35 });

      // Dashed gaze arrow from customer straight to ¥15!
      drawGazeArrow(ctx, 560, 415, 1060, 455, invLerp(27.05, 27.95, t), C.green, t);
    } else {
      // Beat 8B (29.19 - 32.85s): CLOSE-UP PUNCH-IN on the ¥32 middle bucket — 嫌贵!
      const zoom = lerp(0.92, 1.06, easeOutCubic(invLerp(tSee32, tSee32 + 0.45, t)));
      const pDisgust = springPop(t, tDisgust, 0.30, 1.9);
      const jitter = t >= tDisgust ? wigglePx(t, 47, 5.5) : { x: 0, y: 0 };

      drawTallSerif(ctx, `扫一眼价目表：中桶要 ¥${decoyP}？！`, W / 2, 152, 74, {
        color: C.ink,
        rot: wiggle(t, 48, 0.01),
        highlight: { color: '#FECACA', progress: invLerp(tSee32, tSee32 + 0.5, t), padX: 34 },
      });

      // Center huge zoomed-in ¥32 card shaking nervously!
      drawTornCard(ctx, W / 2 + jitter.x, 555 + jitter.y, 520, 500, {
        fill: '#FEF2F2', border: C.red, borderW: 6, rot: -0.02 + wiggle(t, 49, 0.03),
        tapes: 'corners4', scale: zoom, seed: 86,
      });
      drawVintagePopcorn(ctx, W / 2 - 40 + jitter.x, 575 + jitter.y, 1.55 * zoom, {
        stripeColor: '#B45309',
        badge: '中桶',
        tagPrice: `¥${decoyP}`,
        tagBg: C.mustard,
        tagColor: C.ink,
        rot: wiggle(t, 50, 0.032),
      });

      // Comic red scribble anger-mark + sweat drops flying off
      if (pDisgust > 0.01) {
        drawStamp(ctx, 520, 475, '心里立刻嫌贵！', {
          bg: C.red, fg: C.cream, border: C.cream, fontSize: 54, padX: 34, padY: 18,
          rot: -0.10 + wiggle(t, 51, 0.035), scale: pDisgust,
        });
        drawStamp(ctx, 1410, 620, '太不划算 ✕', {
          bg: C.ink, fg: '#FCA5A5', border: '#FCA5A5', fontSize: 44, padX: 28, padY: 14,
          rot: 0.08 + wiggle(t, 52, 0.035), scale: pDisgust,
        });
        drawImpactPuffs(ctx, W / 2, 555, t, tDisgust + 0.04, 170);
      }
    }
  }

  /** SHOT 9 (32.85 - 39.13s): 往右一瞄大桶才 35 -> 多花 3 块升大桶 -> 这不赚翻了吗?! */
  function renderShot9(ctx, t, decoyP) {
    const t0 = 32.85;
    const tMath = 35.40;
    const tSteal = 37.55;
    const diff = Math.max(1, 35 - decoyP);

    const pRight = springPop(t, t0, 0.36, 1.6);
    const pBulb = springPop(t, tMath, 0.34, 1.85);
    const pSteal = springPop(t, tSteal, 0.32, 1.95);

    // Top kinetic keyword flips from "大桶才 35！" to "多花 3 块直接升大桶！"
    const headline = t < tMath ? '往右一瞄：大桶才 ¥35！' : `只需 +¥${diff} 直接升大桶！`;
    drawTallSerif(ctx, headline, W / 2, 148, 78, {
      color: t < tMath ? C.ink : C.red,
      rot: wiggle(t, 53, 0.01),
      highlight: { color: C.mustard, progress: invLerp(t0, t0 + 0.45, t), padX: 38 },
      shadow: true,
    });

    // Left: Anchor ¥32 bucket (slightly dimmed/smaller)
    drawVintagePopcorn(ctx, 635, 610, 1.18, {
      stripeColor: '#B45309',
      badge: '中桶',
      tagPrice: `¥${decoyP}`,
      tagBg: '#E7E0D0',
      dim: 0.42,
      rot: -0.04 + wiggle(t, 54, 0.015),
    });

    // Right: GLOWING HERO ¥35 LARGE BUCKET!
    const heroPulse = 1 + Math.sin(stepTime(t, 10) * 14) * 0.03;
    drawVintagePopcorn(ctx, 1300, 565, 1.66 * pRight * heroPulse, {
      badge: '大桶',
      tagPrice: '¥35',
      tagBg: C.red,
      tagColor: '#FEF08A',
      tagBorder: '#FEF08A',
      glow: 1.15,
      rot: 0.03 + wiggle(t, 55, 0.028),
      tagSwing: Math.sin(t * 7.5) * 0.12,
    });

    // Dashed crimson gaze arrow shooting from ¥32 -> ¥35!
    drawGazeArrow(ctx, 745, 515, 1145, 455, invLerp(t0 + 0.1, t0 + 0.75, t), C.red, t);

    // Vintage engraving lightbulb + sunbeams popping above!
    if (pBulb > 0.01) {
      drawVintageLightbulb(ctx, 970, 345, 1.05 * pBulb, t, 1);
      // Giant "+¥3!" callout bridge pill right on the gaze arc
      drawStamp(ctx, 970, 535, `只需 +¥${diff} !`, {
        bg: C.green, fg: '#FEF08A', border: C.cream, fontSize: 50, padX: 32, padY: 16,
        rot: -0.05 + wiggle(t, 56, 0.03), scale: pBulb,
      });
    }

    // Explosive starburst badge "这不赚翻了吗！" (cleanly spaced upper-right of the large bucket!)
    if (pSteal > 0.01) {
      const wp = wigglePx(t, 57, 4.5);
      ctx.save();
      ctx.translate(1625 + wp.x, 305 + wp.y);
      ctx.rotate(0.08 + wiggle(t, 58, 0.04));
      ctx.scale(pSteal, pSteal);
      ctx.fillStyle = C.mustard;
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 5;
      ctx.beginPath();
      const spikes = 16;
      for (let i = 0; i < spikes * 2; i++) {
        const ang = (i / (spikes * 2)) * Math.PI * 2;
        const r = i % 2 === 0 ? 148 : 114;
        const sx = Math.cos(ang) * r;
        const sy = Math.sin(ang) * r * 0.62;
        if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawTallSerif(ctx, '赚翻了！', 0, 4, 62, { color: C.red });
      ctx.restore();
    }
  }

  /** SHOT 10 (39.13 - 45.20s): 笑呵呵掏了 35，拎着大桶走进去，还觉得自己挺精明! */
  function renderShot10(ctx, t, assets) {
    const t0 = 39.127;
    const tPay = 41.237;
    const tSmart = 43.45;

    const pCust = springPop(t, t0 + 0.06, 0.42, 1.5);
    const walkBob = Math.abs(Math.sin(stepTime(t, 10) * 9.5)) * 16;
    const receiptProg = easeOutCubic(invLerp(tPay - 0.2, tPay + 0.75, t));
    const pSmart = springPop(t, tSmart, 0.35, 1.85);

    drawTallSerif(ctx, '笑呵呵掏了 ¥35 · 满载而归', W / 2, 146, 72, {
      color: C.ink,
      rot: wiggle(t, 59, 0.008),
      highlight: { color: C.mustard, progress: invLerp(t0, t0 + 0.55, t), padX: 34 },
    });

    // Left-Center: FULL GLORY Happy Chinese Customer hugging the giant red-striped popcorn bucket!
    drawCutout(ctx, assets.cust_happy, 680, 565 - walkBob, 560, {
      rot: -0.02 + wiggle(t, 60, 0.026), scale: pCust,
    });

    // Twinkling vintage 4-point gold stars around him
    [[420, 360, 28], [940, 340, 32], [440, 680, 22]].forEach(([sx, sy, sz], i) => {
      const tw = 0.65 + 0.45 * Math.sin(stepTime(t, 10) * 12 + i * 2.1);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(tw, tw);
      ctx.fillStyle = C.mustard;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const r = k % 2 === 0 ? sz : sz * 0.34;
        if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Right: Vintage serrated cash-register paper receipt scrolling up!
    if (receiptProg > 0.02) {
      const rx = 1365;
      const rh = 440;
      const ry = lerp(840, 545, receiptProg);
      ctx.save();
      ctx.beginPath(); ctx.rect(1080, 240, 580, 595); ctx.clip();

      drawTornCard(ctx, rx, ry, 420, rh, {
        fill: '#FFFDF7', border: '#C9BFA9', borderW: 3, rot: 0.02 + wiggle(t, 61, 0.012),
        tapes: 'top1', seed: 101,
      });

      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(0.02 + wiggle(t, 61, 0.012));
      ctx.fillStyle = C.ink;
      ctx.font = `900 30px ${FONT_SERIF}`;
      ctx.textAlign = 'center';
      ctx.fillText('影院收银小票', 0, -155);
      ctx.strokeStyle = '#A89F91';
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-165, -122); ctx.lineTo(165, -122); ctx.stroke();
      ctx.setLineDash([]);

      // Budget ¥15 crossed out!
      ctx.fillStyle = '#78716C';
      ctx.font = `700 34px ${FONT_SANS}`;
      ctx.fillText('原预算：¥15', 0, -68);
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-115, -70); ctx.lineTo(115, -62); ctx.stroke();

      // Actual Paid ¥35!
      ctx.fillStyle = C.red;
      ctx.font = `900 72px ${FONT_NUM}`;
      ctx.fillText('实付 ¥35', 0, 26);

      ctx.fillStyle = C.green;
      ctx.font = `800 28px ${FONT_SANS}`;
      ctx.fillText('影院多赚 +¥20 ✓', 0, 108);
      ctx.restore();
      ctx.restore();
    }

    // Smug tilted cream sticker badge: "我可真精明 ★"
    if (pSmart > 0.01) {
      drawStamp(ctx, 975, 425, '我可真精明 ★', {
        bg: C.ink, fg: C.mustard, border: C.mustard, fontSize: 44, padX: 30, padY: 16,
        rot: 0.09 + wiggle(t, 62, 0.03), scale: pSmart,
      });
    }
  }

  /** SHOT 11 (45.20 - 53.13s): 杜克大学休伯教授「诱饵效应」+ 中桶纯诱饵不卖 -> 显得大桶划算 */
  function renderShot11(ctx, t, assets, decoyP) {
    const t0 = 45.197;
    const tReveal = 47.65;
    const tStamp = 49.064;
    const tHand = 50.85;

    const pCard = springPop(t, t0 + 0.05, 0.42, 1.35);
    const pTitle = springPop(t, tReveal, 0.36, 1.7);
    const pDecoyStamp = springPop(t, tStamp, 0.28, 1.9);
    const handSlide = easeOutBack(invLerp(tHand, tHand + 0.48, t), 1.25);

    // Big archival cream dossier sheet pinned with 4 tapes
    drawTornCard(ctx, W / 2, 510, 1460, 730, {
      fill: '#FAF5E8', border: '#C9B99B', borderW: 4, rot: -0.005,
      tapes: 'corners4', tapeProg: invLerp(t0, t0 + 0.5, t), scale: pCard, seed: 111,
    });

    // Academic citation masthead strip
    ctx.save();
    ctx.globalAlpha = clamp(pCard);
    ctx.fillStyle = '#6B5D4D';
    ctx.font = `700 26px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText('DUKE UNIVERSITY · 1982 · 杜克大学 休伯教授 (Joel Huber)', W / 2, 204);
    ctx.strokeStyle = '#D5C7AF';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(310, 234); ctx.lineTo(W - 310, 234); ctx.stroke();
    ctx.restore();

    // Giant editorial tall-Songti "诱饵效应"
    if (pTitle > 0.01) {
      drawTallSerif(ctx, '诱 饵 效 应', W / 2, 336, 128, {
        color: C.red,
        rot: wiggle(t, 63, 0.008),
        highlight: { color: '#FDE68A', progress: invLerp(tReveal, tReveal + 0.5, t), padX: 46, padY: 16 },
        shadow: true,
      });
      ctx.save();
      ctx.fillStyle = '#786D5F';
      ctx.font = `800 24px ${FONT_NUM}`;
      ctx.textAlign = 'center';
      ctx.letterSpacing = '4px';
      ctx.fillText('DECOY EFFECT  ·  ASYMMETRIC DOMINANCE', W / 2, 424);
      ctx.restore();
    }

    // Bottom visual proof inside dossier: ¥32 symmetrically labeled "纯诱饵 · 不卖" -> engraving hand points to ¥35!
    const dimMid = invLerp(tStamp, tStamp + 0.4, t);
    drawVintagePopcorn(ctx, 620, 645, 1.06 * pCard, {
      stripeColor: '#B45309',
      badge: '中桶',
      tagPrice: `¥${decoyP}`,
      dim: dimMid * 0.62,
      rot: -0.04 + wiggle(t, 64, 0.018),
    });
    if (pDecoyStamp > 0.01) {
      drawStamp(ctx, 640, 815, '纯诱饵 · 不卖', {
        bg: C.red, fg: C.cream, border: C.cream, fontSize: 34, rot: -0.04 + wiggle(t, 65, 0.022),
        scale: pDecoyStamp, hollow: true,
      });
    }

    // Engraving pointing hand sliding right toward glowing ¥35!
    if (handSlide > 0.02) {
      const hx = lerp(740, 995, handSlide);
      drawCutout(ctx, assets.hand, hx, 665, 140, {
        rot: wiggle(t, 66, 0.024),
      });
    }

    drawVintagePopcorn(ctx, 1320, 640, 1.32 * pCard, {
      badge: '大桶',
      tagPrice: '¥35',
      tagBg: C.red,
      tagColor: '#FEF08A',
      tagBorder: '#FEF08A',
      glow: handSlide > 0.2 ? 1.1 : 0.2,
      rot: 0.03 + wiggle(t, 67, 0.018),
    });
    if (handSlide > 0.3) {
      drawStamp(ctx, 1320, 815, '显得超划算 ✓', {
        bg: C.green, fg: '#FEF08A', border: C.cream, fontSize: 34,
        rot: 0.03 + wiggle(t, 68, 0.02), scale: springPop(t, tHand + 0.15, 0.34, 1.7),
      });
    }
  }

  /** SHOT 12 (53.13 - 62.67s): 日常三连照镜子 (奶茶 / 手机 / 会员年卡) */
  function renderShot12(ctx, t) {
    const t0 = 53.132;
    const tTea = 54.834;
    const tPhone = 56.939;
    const tVip = 59.629;

    drawTallSerif(ctx, '日常里随处可见的「诱饵套路」', W / 2, 150, 72, {
      color: C.ink,
      rot: wiggle(t, 69, 0.008),
      highlight: { color: C.mustard, progress: invLerp(t0, t0 + 0.55, t), padX: 36 },
    });

    const cards = [
      {
        tIn: tTea, tEnd: tPhone, x: 400, title: '买奶茶', sub: '中杯 ¥17  vs  大杯 ¥19',
        stamp: '只差 2 块', drawIcon: (cx, cy, s, r) => drawVintageMilkTea(ctx, cx, cy, s, r), rot: -0.025, seed: 121,
      },
      {
        tIn: tPhone, tEnd: tVip, x: 960, title: '挑手机', sub: '128G / 256G诱饵 / 512G',
        stamp: '中配最亏', drawIcon: (cx, cy, s, r) => drawVintagePhone(ctx, cx, cy, s, r), rot: 0.012, seed: 122,
      },
      {
        tIn: tVip, tEnd: 63.0, x: 1520, title: '开会员', sub: '单月 ¥30  vs  年卡 ¥198',
        stamp: '直冲年卡', drawIcon: (cx, cy, s, r) => drawVintageVipTicket(ctx, cx, cy, s, r), rot: 0.025, seed: 123,
      },
    ];

    cards.forEach((c, idx) => {
      const p = springPop(t, c.tIn, 0.38, 1.6);
      if (p <= 0.01) return;
      const isFocus = t >= c.tIn && t < c.tEnd;
      const focusScale = isFocus ? 1.055 : 0.97;
      const sc = p * focusScale;
      const wRot = c.rot + wiggle(t, 70 + idx, 0.018);

      drawTornCard(ctx, c.x, 555, 480, 560, {
        fill: isFocus ? '#FFFDF7' : '#F3EBDC',
        border: isFocus ? C.red : C.ink,
        borderW: isFocus ? 5 : 3,
        rot: wRot,
        tapes: 'top1',
        tapeProg: invLerp(c.tIn, c.tIn + 0.35, t),
        scale: sc,
        seed: c.seed,
      });

      ctx.save();
      ctx.translate(c.x, 555);
      ctx.rotate(wRot);
      ctx.scale(sc, sc);

      drawTallSerif(ctx, c.title, 0, -214, 52, { color: C.ink });
      c.drawIcon(0, -18, 1.08, wiggle(t, 75 + idx, 0.028));

      ctx.fillStyle = C.inkSoft;
      ctx.font = `700 28px ${FONT_SANS}`;
      ctx.textAlign = 'center';
      ctx.fillText(c.sub, 0, 146);

      drawStamp(ctx, 0, 218, c.stamp, {
        bg: C.red, fg: '#FEF08A', border: C.cream, fontSize: 34, padX: 28, padY: 12,
        rot: -0.04, scale: springPop(t, c.tIn + 0.16, 0.30, 1.8),
      });
      ctx.restore();
    });
  }

  /** SHOT 13 (62.67 - 70.29s): 下次碰见奇怪的中间价先停两秒 -> 精明的顾客 vs 看穿套路的老板 */
  function renderShot13(ctx, t, assets) {
    const t0 = 62.671;
    const tPause = 64.761;
    const tFinal = 65.807;

    if (t < tFinal) {
      // Beat 13A: Pendulum mysterious middle-tier price tag -> FREEZES on "先停两秒"
      const pTag = springPop(t, t0, 0.42, 1.4);
      const frozen = t >= tPause;
      const swing = frozen ? 0 : Math.sin((t - t0) * 5.2) * 0.16;
      const pStop = springPop(t, tPause, 0.28, 1.9);

      drawTallSerif(ctx, '下次碰见奇怪的中间价', W / 2, 178, 76, {
        color: C.ink,
        rot: wiggle(t, 80, 0.008),
        highlight: { color: C.mustard, progress: invLerp(t0, t0 + 0.5, t), padX: 34 },
      });

      // Swinging oversized kraft price tag hanging from top string (high enough so pause stamp sits cleanly below!)
      ctx.save();
      ctx.translate(W / 2, 232);
      ctx.rotate(swing);
      ctx.strokeStyle = '#5C4A36';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 84); ctx.stroke();

      drawTornCard(ctx, 0, 232, 330, 286, {
        fill: '#FFFBEB', border: C.ink, borderW: 5, scale: pTag, seed: 131,
      });
      ctx.fillStyle = C.kraft;
      ctx.beginPath(); ctx.arc(0, 114, 10, 0, Math.PI * 2); ctx.fill();
      drawTallSerif(ctx, '¥ ??', 0, 224, 106, { color: C.red });
      ctx.fillStyle = C.inkSoft;
      ctx.font = `700 30px ${FONT_SANS}`;
      ctx.textAlign = 'center';
      ctx.fillText('奇怪的中间价', 0, 318);
      ctx.restore();

      if (pStop > 0.01) {
        drawStamp(ctx, W / 2, 745, '⏸  先 停 两 秒', {
          bg: C.ink, fg: C.mustard, border: C.mustard, fontSize: 60, padX: 46, padY: 22,
          rot: -0.03, scale: pStop,
        });
      }
    } else {
      // Beat 13B (65.81 - 70.29s): Poetic clean dual-identity callback freeze!
      const pCard = springPop(t, tFinal, 0.45, 1.35);
      const pLeft = springPop(t, tFinal + 0.14, 0.42, 1.45);
      const pRight = springPop(t, tFinal + 0.45, 0.42, 1.45);

      // Left medallion: Smug Customer
      drawTornCard(ctx, 310, 520, 340, 410, {
        fill: C.cream, border: C.ink, borderW: 3, rot: -0.05 + wiggle(t, 81, 0.014),
        tapes: 'top1', scale: pLeft, seed: 135,
      });
      drawCutout(ctx, assets.cust_happy, 310, 495, 290, { rot: -0.04 + wiggle(t, 82, 0.016), scale: pLeft });
      drawStamp(ctx, 310, 685, '精明的顾客', {
        bg: C.navy, fg: C.cream, border: C.cream, fontSize: 28, rot: -0.04, scale: pLeft,
      });

      // Right medallion: Clever Boss (You!)
      drawTornCard(ctx, W - 310, 520, 340, 410, {
        fill: C.cream, border: C.red, borderW: 4, rot: 0.05 + wiggle(t, 83, 0.014),
        tapes: 'top1', scale: pRight, seed: 136,
      });
      drawCutout(ctx, assets.boss_you, W - 310, 495, 290, { rot: 0.04 + wiggle(t, 84, 0.016), scale: pRight });
      drawStamp(ctx, W - 310, 685, '看穿套路的老板', {
        bg: C.red, fg: '#FEF08A', border: C.cream, fontSize: 28, rot: 0.04, scale: pRight,
      });

      // Center hero editorial question card
      drawTornCard(ctx, W / 2, 515, 860, 430, {
        fill: '#FFFDF7', border: C.ink, borderW: 4, rot: wiggle(t, 85, 0.006),
        tapes: 'corners4', scale: pCard, seed: 137,
      });

      ctx.save();
      ctx.fillStyle = '#786D5F';
      ctx.font = `700 26px ${FONT_SANS}`;
      ctx.textAlign = 'center';
      ctx.fillText('这 一 回', W / 2, 378);
      ctx.restore();

      drawTallSerif(ctx, '你是精明的顾客，', W / 2, 476, 76, {
        color: C.ink,
        rot: wiggle(t, 86, 0.006),
      });
      drawTallSerif(ctx, '还是看穿套路的老板？', W / 2, 594, 78, {
        color: C.red,
        rot: wiggle(t, 87, 0.006),
        highlight: { color: '#FDE68A', progress: invLerp(tFinal + 0.35, tFinal + 1.05, t), padX: 30 },
        shadow: true,
      });
    }
  }

  // ---------- MAIN DETERMINISTIC RENDER FUNCTION ----------
  function renderFrame(ctx, t, data, assetsOrOpts = {}, maybeOpts = {}) {
    // Support both (ctx, t, data, assets, opts) and legacy (ctx, t, data, opts)
    const hasAssets = assetsOrOpts && (assetsOrOpts.bg_kraft || assetsOrOpts.wang);
    const assets = hasAssets ? assetsOrOpts : {};
    const opts = hasAssets ? (maybeOpts || {}) : (assetsOrOpts || {});
    const decoyP = opts.decoyPrice ?? 32;

    // Combine impact camera micro-shakes across the entire 70s episode
    const shakes = [
      shakeAt(t, 0.06, 0.20, 7),
      shakeAt(t, 4.68, 0.24, 11),
      shakeAt(t, 11.61, 0.24, 10),
      shakeAt(t, 18.778, 0.28, 13),
      shakeAt(t, 22.341, 0.28, 14),
      shakeAt(t, 30.187, 0.24, 11),
      shakeAt(t, 37.55, 0.24, 11),
      shakeAt(t, 41.237, 0.22, 9),
      shakeAt(t, 48.041, 0.26, 12),
      shakeAt(t, 49.064, 0.24, 10),
      shakeAt(t, 64.761, 0.22, 10),
    ];
    let sx = 0, sy = 0;
    for (const s of shakes) { sx += s.x; sy += s.y; }

    ctx.save();
    // 1. Warm fibrous vintage kraft paper backdrop (slightly scaled so shake never reveals edges)
    if (assets.bg_kraft && assets.bg_kraft.complete && assets.bg_kraft.naturalWidth > 0) {
      ctx.drawImage(assets.bg_kraft, -24 + sx * 0.4, -24 + sy * 0.4, W + 48, H + 48);
    } else {
      const bg = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 1200);
      bg.addColorStop(0, '#B5A085');
      bg.addColorStop(1, '#7D6951');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
    }

    // Subtle warm sunlit paper vignette brighten in center for editorial cleanliness
    const sun = ctx.createRadialGradient(W / 2, H * 0.46, 120, W / 2, H * 0.5, 980);
    sun.addColorStop(0, 'rgba(255, 249, 236, 0.26)');
    sun.addColorStop(0.7, 'rgba(255, 246, 226, 0.06)');
    sun.addColorStop(1, 'rgba(30, 18, 8, 0.22)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, W, H);

    // 2. Apply camera micro-shake to stage layer
    ctx.save();
    ctx.translate(sx, sy);

    if (t < 1.99)       renderShot1(ctx, t, assets);
    else if (t < 4.042) renderShot2(ctx, t);
    else if (t < 5.85)  renderShot3(ctx, t);
    else if (t < 7.878) renderShot4(ctx, t);
    else if (t < 12.866) renderShot5(ctx, t, assets);
    else if (t < 19.993) renderShot6(ctx, t, assets);
    else if (t < 24.458) renderShot7(ctx, t, assets, decoyP);
    else if (t < 32.85)  renderShot8(ctx, t, assets, decoyP);
    else if (t < 39.127) renderShot9(ctx, t, decoyP);
    else if (t < 45.197) renderShot10(ctx, t, assets);
    else if (t < 53.132) renderShot11(ctx, t, assets, decoyP);
    else if (t < 62.671) renderShot12(ctx, t);
    else                 renderShot13(ctx, t, assets);

    ctx.restore();

    // 3. Tactile torn-paper swipe transitions at major narrative shifts
    drawPaperSwipe(ctx, t, 1.99, 0.26, '#F2E8D5');
    drawPaperSwipe(ctx, t, 7.878, 0.30, '#E8DEC8');
    drawPaperSwipe(ctx, t, 19.993, 0.30, '#F5ECDA');
    drawPaperSwipe(ctx, t, 45.197, 0.32, '#EFE4CE');
    drawPaperSwipe(ctx, t, 53.132, 0.28, '#F2E8D5');
    drawPaperSwipe(ctx, t, 62.671, 0.30, '#EAE0CB');

    // 4. Subtle 12fps vintage film dust speckles
    const dustSeed = Math.floor(t * 12);
    ctx.fillStyle = 'rgba(255, 248, 232, 0.22)';
    for (let d = 0; d < 10; d++) {
      const dx = ((dustSeed * 197 + d * 431) % W);
      const dy = ((dustSeed * 313 + d * 257) % H);
      ctx.fillRect(dx, dy, 2.5, 2.5);
    }

    // 5. Series masthead chrome & 46px MiSans Chinese subtitles
    drawChrome(ctx, t, data);
    drawSubtitle(ctx, t, data);

    ctx.restore();
  }

  global.VibeEngine = { renderFrame, W, H };
})(window);
