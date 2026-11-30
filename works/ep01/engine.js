/**
 * Style A — Vintage Paper-Cut Collage Deterministic Animation Engine (1920x1080, 60fps)
 * Shared by both vibe.html (interactive preview) and render.html (headless MP4 renderer).
 * Zero accumulated mutable state: renderFrame(ctx, t, assets, data, opts) is 100% pure in t.
 */
(function (global) {
  const W = 1920;
  const H = 1080;

  // ---------- EASING & MATH UTILITIES ----------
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
  const springPop = (t, t0, dur = 0.42) => {
    const u = invLerp(t0, t0 + dur, t);
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    return easeOutBack(u, 1.45);
  };
  // Authentic subtle stop-motion 10fps paper wiggle (Monty Python / Vox tactile feel!)
  const stopMotionStep = (t, fps = 10) => Math.floor(t * fps) / fps;
  const paperWiggle = (t, seed = 1, amp = 0.008) => {
    const st = stopMotionStep(t, 8);
    return Math.sin(st * 11.7 + seed * 4.3) * amp;
  };
  const screenShake = (t, t0, dur = 0.30, amp = 10) => {
    if (t < t0 || t > t0 + dur) return { x: 0, y: 0 };
    const u = (t - t0) / dur;
    const decay = Math.exp(-u * 6.5);
    return {
      x: Math.sin(u * 48) * amp * decay,
      y: Math.cos(u * 57) * amp * 0.7 * decay,
    };
  };

  // ---------- TACTILE DRAWING PRIMITIVES ----------
  function drawTape(ctx, x, y, w, h, rot = 0, alpha = 0.64) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha *= alpha;
    const grad = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
    grad.addColorStop(0, 'rgba(232, 220, 192, 0.75)');
    grad.addColorStop(0.5, 'rgba(246, 237, 214, 0.94)');
    grad.addColorStop(1, 'rgba(229, 216, 186, 0.72)');
    ctx.fillStyle = grad;
    ctx.shadowColor = 'rgba(20, 12, 5, 0.22)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = 'rgba(175, 160, 130, 0.45)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(-w / 2, h / 2);
    ctx.moveTo(w / 2, -h / 2); ctx.lineTo(w / 2, h / 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawPaperCard(ctx, x, y, w, h, opts = {}) {
    const {
      rot = 0,
      fill = '#FAF5E8',
      border = '#E2D6BE',
      borderW = 3,
      shadowBlur = 24,
      shadowY = 12,
      radius = 4,
      tapes = false,
    } = opts;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.shadowColor = 'rgba(24, 15, 7, 0.38)';
    ctx.shadowBlur = shadowBlur;
    ctx.shadowOffsetY = shadowY;
    ctx.fillStyle = fill;
    roundRect(ctx, -w / 2, -h / 2, w, h, radius);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    if (borderW > 0) {
      ctx.strokeStyle = border;
      ctx.lineWidth = borderW;
      roundRect(ctx, -w / 2, -h / 2, w, h, radius);
      ctx.stroke();
    }
    if (tapes === 'top2') {
      drawTape(ctx, -w / 2 + 52, -h / 2, 78, 22, -0.24);
      drawTape(ctx, w / 2 - 52, -h / 2, 78, 22, 0.24);
    } else if (tapes === 'corners4') {
      drawTape(ctx, -w / 2 + 26, -h / 2 + 6, 94, 26, -0.58);
      drawTape(ctx, w / 2 - 26, -h / 2 + 6, 94, 26, 0.58);
      drawTape(ctx, -w / 2 + 26, h / 2 - 6, 94, 26, 0.58);
      drawTape(ctx, w / 2 - 26, h / 2 - 6, 94, 26, -0.58);
    } else if (tapes === 'top1') {
      drawTape(ctx, 0, -h / 2, 92, 24, 0.05);
    }
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawStamp(ctx, x, y, text, opts = {}) {
    const {
      bg = '#B91C1C',
      fg = '#FAF5E8',
      border = '#FAF5E8',
      rot = -0.1,
      scale = 1,
      fontSize = 30,
      padX = 24,
      padY = 12,
    } = opts;
    if (scale <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    ctx.font = `900 ${fontSize}px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif`;
    const tw = ctx.measureText(text).width;
    const bw = tw + padX * 2;
    const bh = fontSize + padY * 2;
    ctx.shadowColor = 'rgba(20, 10, 5, 0.42)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = bg;
    roundRect(ctx, -bw / 2, -bh / 2, bw, bh, 5);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = border;
    ctx.lineWidth = 3.5;
    roundRect(ctx, -bw / 2, -bh / 2, bw, bh, 5);
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 2);
    ctx.restore();
  }

  function drawNamePlate(ctx, x, y, en, zh, borderColor = '#EFE5CF') {
    ctx.save();
    ctx.translate(x, y);
    ctx.font = '800 24px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
    const zw = ctx.measureText(zh).width;
    const bw = Math.max(190, zw + 48);
    const bh = 68;
    ctx.shadowColor = 'rgba(18, 12, 6, 0.40)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#1B1917';
    ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
    ctx.fillStyle = borderColor === '#EFE5CF' ? '#D4C7AE' : borderColor;
    ctx.font = '700 18px "DIN Condensed", "Montserrat", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(en, 0, -14);
    ctx.fillStyle = '#FAF5E8';
    ctx.font = '800 24px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
    ctx.fillText(zh, 0, 14);
    ctx.restore();
  }

  function drawGoldCoin(ctx, x, y, radius, t, opts = {}) {
    const {
      label = '¥100',
      subTop = 'SAME VALUE',
      subBot = 'SAME MONEY',
      showStarburst = true,
      spinSpeed = 0.25,
      scale = 1,
    } = opts;
    if (scale <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Optional spinning cream-bordered sunburst behind coin
    if (showStarburst) {
      ctx.save();
      ctx.rotate(t * spinSpeed);
      ctx.shadowColor = 'rgba(26, 15, 6, 0.44)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 8;
      const spikes = 16;
      const outerR = radius * 1.44;
      const innerR = radius * 1.06;
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = (i * Math.PI) / spikes;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = '#F2CF6E';
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = '#FAF2DC';
      ctx.lineWidth = Math.max(3, radius * 0.05);
      ctx.stroke();
      ctx.restore();
    }

    // Metallic embossed coin disc
    ctx.save();
    ctx.shadowColor = 'rgba(26, 15, 6, 0.48)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 9;
    const grad = ctx.createRadialGradient(-radius * 0.26, -radius * 0.3, radius * 0.08, 0, 0, radius);
    grad.addColorStop(0, '#FDE28E');
    grad.addColorStop(0.48, '#D49E35');
    grad.addColorStop(0.86, '#9B6B19');
    grad.addColorStop(1, '#734B0B');
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#FAF0C8';
    ctx.lineWidth = Math.max(3, radius * 0.062);
    ctx.stroke();

    // Inner milled dashed rim
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.84, 0, Math.PI * 2);
    ctx.strokeStyle = '#7A5210';
    ctx.lineWidth = Math.max(1.8, radius * 0.03);
    ctx.setLineDash([radius * 0.055, radius * 0.042]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Value embossing
    const fs = Math.round(radius * 0.80);
    ctx.font = `900 ${fs}px "DIN Condensed", "Impact", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(85, 50, 5, 0.48)';
    ctx.fillText(label, 2, 6);
    ctx.fillStyle = '#FFF3C4';
    ctx.fillText(label, 0, 3);

    if (radius >= 68) {
      ctx.font = `700 ${Math.round(radius * 0.16)}px "DIN Condensed", sans-serif`;
      ctx.fillStyle = '#5F3B07';
      ctx.fillText(subTop, 0, -radius * 0.52);
      ctx.fillText(subBot, 0, radius * 0.58);
    }
    ctx.restore();
    ctx.restore();
  }

  function drawCutoutImage(ctx, img, x, y, targetH, opts = {}) {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const { rot = 0, scale = 1, flipX = false, alpha = 1, shadowY = 16 } = opts;
    if (scale <= 0.01 || alpha <= 0.01) return;
    const aspect = img.naturalWidth / img.naturalHeight;
    const h = targetH;
    const w = h * aspect;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(flipX ? -scale : scale, scale);
    ctx.shadowColor = 'rgba(22, 13, 6, 0.44)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = shadowY;
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
  }

  function drawDashedArc(ctx, x0, y0, cx, cy, x1, y1, color, progress = 1, t = 0) {
    if (progress <= 0.01) return;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.setLineDash([13, 10]);
    ctx.lineDashOffset = -t * 42;
    ctx.beginPath();
    const steps = 36;
    const maxS = Math.max(1, Math.floor(steps * clamp(progress)));
    for (let i = 0; i <= maxS; i++) {
      const u = i / steps;
      const px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1;
      const py = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    if (progress > 0.88) {
      const u = maxS / steps;
      const uPrev = Math.max(0, (maxS - 2) / steps);
      const px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1;
      const py = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1;
      const px0 = (1 - uPrev) * (1 - uPrev) * x0 + 2 * (1 - uPrev) * uPrev * cx + uPrev * uPrev * x1;
      const py0 = (1 - uPrev) * (1 - uPrev) * y0 + 2 * (1 - uPrev) * uPrev * cy + uPrev * uPrev * y1;
      const ang = Math.atan2(py - py0, px - px0);
      ctx.setLineDash([]);
      ctx.translate(px, py);
      ctx.rotate(ang);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.lineTo(-10, -9);
      ctx.lineTo(-10, 9);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // ---------- ILLUSTRATED VINTAGE COLLAGE PROPS ----------
  function drawSplitRibbon(ctx, y, w, h, progress, leftEn, leftZh, rightZh, rightEn, rot = -0.018) {
    const p = easeOutCubic(progress);
    if (p <= 0.01) return;
    ctx.save();
    ctx.translate(W / 2, y);
    ctx.rotate(rot);
    const curW = w * p;
    ctx.shadowColor = 'rgba(24, 14, 6, 0.36)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 12;

    // Left emerald half
    const gL = ctx.createLinearGradient(-curW / 2, 0, 0, 0);
    gL.addColorStop(0, '#1C7846');
    gL.addColorStop(1, '#145D35');
    ctx.fillStyle = gL;
    ctx.fillRect(-curW / 2, -h / 2, curW / 2, h);

    // Right crimson half
    const gR = ctx.createLinearGradient(0, 0, curW / 2, 0);
    gR.addColorStop(0, '#BC1E24');
    gR.addColorStop(1, '#921318');
    ctx.fillStyle = gR;
    ctx.fillRect(0, -h / 2, curW / 2, h);

    ctx.shadowColor = 'transparent';
    ctx.globalAlpha = invLerp(0.45, 0.95, p);
    ctx.fillStyle = '#FAF4E6';
    ctx.textBaseline = 'middle';

    // Left text
    ctx.textAlign = 'left';
    ctx.font = '800 50px "DIN Condensed", "Impact", sans-serif';
    ctx.fillText(leftEn, -curW / 2 + 48, 3);
    const enLw = ctx.measureText(leftEn).width;
    ctx.font = '900 34px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
    ctx.fillText(leftZh, -curW / 2 + 64 + enLw, 1);

    // Right text
    ctx.textAlign = 'right';
    ctx.font = '800 50px "DIN Condensed", "Impact", sans-serif';
    ctx.fillText(rightEn, curW / 2 - 48, 3);
    const enRw = ctx.measureText(rightEn).width;
    ctx.font = '900 34px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
    ctx.fillText(rightZh, curW / 2 - 64 - enRw, 1);
    ctx.restore();
  }

  function drawVintageAlarmClock(ctx, x, y, r, t, ringing = true) {
    ctx.save();
    ctx.translate(x, y);
    const shake = ringing ? Math.sin(t * 58) * 0.10 : 0;
    ctx.rotate(shake);

    // Cream hand-cut paper sticker outline behind clock
    ctx.save();
    ctx.shadowColor = 'rgba(20, 10, 5, 0.42)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#F5EFE0';
    ctx.beginPath();
    ctx.arc(0, 8, r * 1.15, 0, Math.PI * 2);
    ctx.arc(-r * 0.72, -r * 0.72, r * 0.46, 0, Math.PI * 2);
    ctx.arc(r * 0.72, -r * 0.72, r * 0.46, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Brass legs
    ctx.strokeStyle = '#3B2810';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, r * 0.78); ctx.lineTo(-r * 0.78, r * 1.12);
    ctx.moveTo(r * 0.55, r * 0.78); ctx.lineTo(r * 0.78, r * 1.12);
    ctx.stroke();

    // Twin bells
    [-1, 1].forEach((dir) => {
      ctx.save();
      ctx.translate(dir * r * 0.68, -r * 0.68);
      ctx.rotate(dir * 0.65);
      ctx.fillStyle = '#C89432';
      ctx.strokeStyle = '#261C12';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.36, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Top hammer
    ctx.save();
    ctx.rotate(ringing ? Math.sin(t * 72) * 0.35 : 0);
    ctx.strokeStyle = '#261C12';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.85); ctx.lineTo(0, -r * 1.18);
    ctx.stroke();
    ctx.fillStyle = '#B91C1C';
    ctx.beginPath();
    ctx.arc(0, -r * 1.20, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Crimson casing
    ctx.fillStyle = '#B91C1C';
    ctx.strokeStyle = '#261C12';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 6, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cream dial
    ctx.fillStyle = '#FAF5E8';
    ctx.beginPath();
    ctx.arc(0, 6, r * 0.82, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#261C12';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // 12 tick marks
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.64, 6 + Math.sin(a) * r * 0.64);
      ctx.lineTo(Math.cos(a) * r * 0.76, 6 + Math.sin(a) * r * 0.76);
      ctx.lineWidth = i % 3 === 0 ? 4 : 2;
      ctx.stroke();
    }

    // Hands spinning urgently
    const secAng = t * 5.2 - Math.PI / 2;
    const minAng = -Math.PI / 2 + 0.4 + t * 0.25;
    ctx.strokeStyle = '#1B1917';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(Math.cos(minAng) * r * 0.45, 6 + Math.sin(minAng) * r * 0.45);
    ctx.stroke();
    ctx.strokeStyle = '#B91C1C';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(Math.cos(secAng) * r * 0.66, 6 + Math.sin(secAng) * r * 0.66);
    ctx.stroke();
    ctx.fillStyle = '#1B1917';
    ctx.beginPath();
    ctx.arc(0, 6, 7, 0, Math.PI * 2);
    ctx.fill();

    // Sound vibration arcs when ringing
    if (ringing) {
      ctx.strokeStyle = '#FAF5E8';
      ctx.lineWidth = 4;
      [-1, 1].forEach((dir) => {
        for (let k = 0; k < 2; k++) {
          const rad = r * (1.28 + k * 0.22);
          ctx.beginPath();
          ctx.arc(dir * r * 0.55, -r * 0.55, rad * 0.45, dir === -1 ? 2.6 : -0.6, dir === -1 ? 3.8 : 0.6);
          ctx.stroke();
        }
      });
    }
    ctx.restore();
  }

  function drawVintageHourglass(ctx, x, y, h, fillRatio) {
    ctx.save();
    ctx.translate(x, y);
    const w = h * 0.58;

    // Paper cutout backing
    ctx.save();
    ctx.shadowColor = 'rgba(20, 10, 5, 0.36)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#F5EFE0';
    roundRect(ctx, -w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 18);
    ctx.fill();
    ctx.restore();

    // Top & bottom mahogany/brass caps
    ctx.fillStyle = '#4A2E14';
    ctx.strokeStyle = '#1C1611';
    ctx.lineWidth = 3.5;
    roundRect(ctx, -w / 2, -h / 2, w, 22, 5); ctx.fill(); ctx.stroke();
    roundRect(ctx, -w / 2, h / 2 - 22, w, 22, 5); ctx.fill(); ctx.stroke();

    // Brass pillars
    ctx.fillStyle = '#C9963B';
    ctx.fillRect(-w / 2 + 12, -h / 2 + 22, 9, h - 44);
    ctx.fillRect(w / 2 - 21, -h / 2 + 22, 9, h - 44);

    // Glass bulbs path
    const topY = -h / 2 + 24;
    const botY = h / 2 - 24;
    const bulbW = w * 0.36;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-bulbW, topY);
    ctx.bezierCurveTo(-bulbW, topY + h * 0.24, -8, -8, -6, 0);
    ctx.bezierCurveTo(-8, 8, -bulbW, botY - h * 0.24, -bulbW, botY);
    ctx.lineTo(bulbW, botY);
    ctx.bezierCurveTo(bulbW, botY - h * 0.24, 8, 8, 6, 0);
    ctx.bezierCurveTo(8, -8, bulbW, topY + h * 0.24, bulbW, topY);
    ctx.closePath();
    ctx.fillStyle = 'rgba(245, 238, 224, 0.92)';
    ctx.fill();
    ctx.clip();

    // Upper sand (draining)
    const upperRem = clamp(1 - fillRatio, 0.08, 0.92);
    const upperTop = -upperRem * (h * 0.34);
    ctx.fillStyle = '#C99038';
    ctx.fillRect(-bulbW, upperTop, bulbW * 2, -upperTop + 2);

    // Falling sand stream
    ctx.strokeStyle = '#B87822';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, botY);
    ctx.stroke();

    // Lower sand mound (rising — representing sunk cost!)
    const moundH = clamp(fillRatio, 0.12, 0.92) * (h * 0.36);
    ctx.fillStyle = '#B91C1C';
    ctx.beginPath();
    ctx.moveTo(-bulbW, botY);
    ctx.quadraticCurveTo(0, botY - moundH * 1.45, bulbW, botY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Glass outline
    ctx.strokeStyle = '#2B231B';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-bulbW, topY);
    ctx.bezierCurveTo(-bulbW, topY + h * 0.24, -8, -8, -6, 0);
    ctx.bezierCurveTo(-8, 8, -bulbW, botY - h * 0.24, -bulbW, botY);
    ctx.lineTo(bulbW, botY);
    ctx.bezierCurveTo(bulbW, botY - h * 0.24, 8, 8, 6, 0);
    ctx.bezierCurveTo(8, -8, bulbW, topY + h * 0.24, bulbW, topY);
    ctx.closePath();
    ctx.stroke();

    ctx.restore();
  }

  function drawGrainSackIcon(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    // Vintage woodcut grain sack with wheat emblem
    ctx.fillStyle = '#D9B675';
    ctx.strokeStyle = '#2A1D0E';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-24, -52);
    ctx.lineTo(24, -52);
    ctx.lineTo(14, -30);
    ctx.bezierCurveTo(56, -12, 62, 42, 42, 62);
    ctx.quadraticCurveTo(0, 74, -42, 62);
    ctx.bezierCurveTo(-62, 42, -56, -12, -14, -30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Rope tie
    ctx.strokeStyle = '#7F1D1D';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-18, -30); ctx.lineTo(18, -30);
    ctx.stroke();
    // Woodcut hatching lines
    ctx.strokeStyle = 'rgba(42, 29, 14, 0.35)';
    ctx.lineWidth = 2;
    for (let i = -28; i <= 28; i += 10) {
      ctx.beginPath();
      ctx.moveTo(i, 36); ctx.lineTo(i + 4, 58);
      ctx.stroke();
    }
    // Label inside sack
    ctx.fillStyle = '#7F1D1D';
    ctx.font = '900 28px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('口粮', 0, 12);
    ctx.restore();
  }

  function drawStagPreyIcon(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    // Vintage woodcut circular badge with leaping deer silhouette & antlers
    ctx.fillStyle = '#14532D';
    ctx.strokeStyle = '#FAF5E8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Stylized cave-art / woodcut stag silhouette
    ctx.fillStyle = '#FAF5E8';
    ctx.strokeStyle = '#FAF5E8';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Body
    ctx.beginPath();
    ctx.ellipse(-4, 6, 26, 13, -0.15, 0, Math.PI * 2);
    ctx.fill();
    // Neck + head
    ctx.beginPath();
    ctx.moveTo(14, -2); ctx.lineTo(28, -24); ctx.lineTo(42, -20); ctx.lineTo(26, -12);
    ctx.closePath();
    ctx.fill();
    // Antlers
    ctx.beginPath();
    ctx.moveTo(26, -24); ctx.lineTo(22, -46); ctx.lineTo(32, -52);
    ctx.moveTo(24, -36); ctx.lineTo(14, -44);
    ctx.moveTo(29, -24); ctx.lineTo(38, -42);
    ctx.stroke();
    // Legs
    ctx.beginPath();
    ctx.moveTo(-20, 14); ctx.lineTo(-34, 40);
    ctx.moveTo(-12, 16); ctx.lineTo(-14, 42);
    ctx.moveTo(12, 12); ctx.lineTo(26, 36);
    ctx.moveTo(18, 8); ctx.lineTo(36, 24);
    ctx.stroke();
    ctx.restore();
  }

  function drawNobelMedallion(ctx, x, y, r) {
    ctx.save();
    ctx.translate(x, y);
    const grad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, 0, r);
    grad.addColorStop(0, '#FCE394');
    grad.addColorStop(0.6, '#CE962E');
    grad.addColorStop(1, '#825610');
    ctx.shadowColor = 'rgba(24, 14, 6, 0.40)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#FAF3DC';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.80, 0, Math.PI * 2);
    ctx.strokeStyle = '#6B4408';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#4E2F04';
    ctx.font = `900 ${Math.round(r * 0.34)}px "DIN Condensed", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NOBEL', 0, -r * 0.14);
    ctx.font = `700 ${Math.round(r * 0.24)}px "DIN Condensed", serif`;
    ctx.fillText('2002', 0, r * 0.22);
    ctx.restore();
  }

  // ---------- TOP ARCHIVAL HEADER & BOTTOM PAPER SUBTITLE ----------
  function drawIssueHeader(ctx, t, actLabel) {
    ctx.save();
    ctx.translate(216, 62);
    ctx.rotate(-0.022);
    ctx.shadowColor = 'rgba(24, 15, 7, 0.28)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 7;
    ctx.fillStyle = '#F4EFE2';
    ctx.fillRect(-165, -28, 330, 56);
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(-165, -28, 9, 56);
    ctx.font = '800 26px "DIN Condensed", sans-serif';
    ctx.fillStyle = '#B91C1C';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('EP.01', -142, 2);
    ctx.fillStyle = '#BFB39E';
    ctx.fillRect(-84, -12, 2, 24);
    ctx.font = '800 21px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
    ctx.fillStyle = '#201C18';
    ctx.fillText(actLabel, -70, 1);
    ctx.restore();
    drawTape(ctx, 210, 34, 80, 20, 0.06, 0.58);
  }

  function drawSubtitleStrip(ctx, t, data) {
    // Hide subtitle strip on final Quote Card where the exact sentence IS the hero poster!
    if (t >= data.beats.quote_line1 - 0.15) return;
    const sub = data.subtitles.find((s) => t >= s.start - 0.06 && t <= s.end + 0.08);
    if (!sub) return;

    const fadeIn = invLerp(sub.start - 0.06, sub.start + 0.12, t);
    const fadeOut = 1 - invLerp(sub.end - 0.05, sub.end + 0.08, t);
    const alpha = clamp(Math.min(fadeIn, fadeOut));
    if (alpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = alpha;
    const yOff = (1 - easeOutCubic(fadeIn)) * 12;
    ctx.translate(W / 2, 996 + yOff);
    ctx.rotate(-0.005);

    ctx.font = '900 32px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
    const zhW = ctx.measureText(sub.zh).width;
    ctx.font = 'italic 18px "Georgia", serif';
    const enW = ctx.measureText(sub.en).width;
    const boxW = Math.min(1680, Math.max(880, Math.max(zhW, enW) + 110));
    const boxH = 98;

    ctx.shadowColor = 'rgba(20, 12, 5, 0.42)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#FAF6EC';
    ctx.fillRect(-boxW / 2, -boxH / 2, boxW, boxH);
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#E0D5BE';
    ctx.lineWidth = 2;
    ctx.strokeRect(-boxW / 2, -boxH / 2, boxW, boxH);

    drawTape(ctx, -boxW / 2 + 56, -boxH / 2, 74, 20, -0.22, 0.62);
    drawTape(ctx, boxW / 2 - 56, -boxH / 2, 74, 20, 0.22, 0.62);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 32px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
    ctx.fillStyle = '#1C1917';
    ctx.fillText(sub.zh, 0, -14);

    ctx.font = '18px "Georgia", serif';
    ctx.fillStyle = '#6D6153';
    ctx.fillText(sub.en, 0, 22);
    ctx.restore();
  }

  // =========================================================================
  // ACT 1: 3-SECOND HOOK (Find ¥100 vs Lose ¥100)
  // =========================================================================
  function renderAct1(ctx, t, assets, b) {
    const tOut = b.act2_start - 0.15;
    const fadeOut = 1 - invLerp(tOut, b.act2_start + 0.10, t);
    if (fadeOut <= 0.01) return;

    ctx.save();
    const shake = screenShake(t, b.lose100, 0.34, 13);
    ctx.translate(shake.x, shake.y);
    ctx.globalAlpha = fadeOut;

    // Dramatic red/green split editorial ribbon pulls across top-middle
    const pRib = invLerp(0.05, 0.95, t);
    drawSplitRibbon(ctx, 248, 1680, 122, pRib, 'GAIN', '捡到 100 块', '丢掉 100 块', 'LOSS');

    // Center gold ¥100 starburst coin pops in right at opening!
    const coinScale = springPop(t, 0.35, 0.45);
    const coinBump = 1 + 0.08 * Math.sin(invLerp(b.find100, b.find100 + 0.35, t) * Math.PI);
    drawGoldCoin(ctx, W / 2, 248, 96, t, { scale: coinScale * coinBump, spinSpeed: 0.35 });

    // Left: Happy portrait slides up on "路上捡到一百块"
    const pHappy = springPop(t, b.find100 - 0.08, 0.48);
    if (pHappy > 0.01) {
      const hy = lerp(740, 560, clamp(pHappy));
      const wig = paperWiggle(t, 1, 0.016);
      // Fading joy effect when "最多开心五分钟就忘了" plays
      const fadeJoy = 1 - 0.30 * invLerp(b.happy5m + 1.0, b.happy5m + 2.2, t);
      drawDashedArc(ctx, W / 2 - 115, 295, 650, 325, 585, 455, '#1D7A46', invLerp(b.find100, b.find100 + 0.5, t), t);
      drawCutoutImage(ctx, assets.happy, 435, hy, 355, { rot: -0.04 + wig, scale: clamp(pHappy, 0, 1.08), alpha: fadeJoy });
      drawNamePlate(ctx, 435, hy + 185, 'FOUND ¥100', '捡到 100 块');

      const pPop = springPop(t, b.happy5m - 0.05, 0.4);
      if (pPop > 0.01) {
        drawStamp(ctx, 680, 488 - 10 * invLerp(b.happy5m + 0.6, b.happy5m + 1.8, t), '开心 5 分钟就忘了', {
          bg: '#1D7A46', fg: '#FAF5E8', rot: -0.06, scale: pPop, fontSize: 28,
        });
      }
    }

    // Right: Shocked portrait slams in on "可要是钱包里丢了一百块"
    const pShock = springPop(t, b.lose100 - 0.06, 0.42);
    if (pShock > 0.01) {
      const sy = lerp(310, 565, clamp(pShock));
      const wig = paperWiggle(t, 3, 0.022);
      drawDashedArc(ctx, W / 2 + 115, 295, 1270, 325, 1320, 465, '#B91C1C', invLerp(b.lose100, b.lose100 + 0.45, t), t);
      drawCutoutImage(ctx, assets.shocked, 1475, sy, 385, { rot: 0.05 + wig, scale: clamp(pShock, 0, 1.1) });
      drawNamePlate(ctx, 1475, sy + 195, 'LOST ¥100', '丢掉 100 块', '#FCA5A5');

      const pStamp = springPop(t, b.ache_day - 0.05, 0.34);
      if (pStamp > 0.01) {
        drawStamp(ctx, 1205, 555, '心疼一整天！', {
          bg: '#B91C1C', fg: '#FAF5E8', rot: 0.08, scale: pStamp * 1.12, fontSize: 40, padX: 30, padY: 16,
        });
      }
    }

    // VS badge in center once both appear
    const pVs = springPop(t, b.lose100 + 0.25, 0.35);
    if (pVs > 0.01) {
      drawPaperCard(ctx, W / 2, 575, 118, 118, { rot: -0.08, fill: '#1B1917', border: '#F4CE70', borderW: 4, radius: 60 });
      ctx.save();
      ctx.translate(W / 2, 575);
      ctx.scale(pVs, pVs);
      ctx.font = '900 54px "DIN Condensed", "Impact", sans-serif';
      ctx.fillStyle = '#F4CE70';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('VS', 0, 4);
      ctx.restore();
    }

    ctx.restore();
  }

  // =========================================================================
  // ACT 2: THE BIASED BRAIN SCALE (Kahneman 2.25x Experiment)
  // =========================================================================
  function renderAct2(ctx, t, assets, b, opts = {}) {
    const tIn = b.act2_start - 0.12;
    const tOut = b.act3_start - 0.18;
    if (t < tIn || t > tOut + 0.25) return;
    const alpha = Math.min(invLerp(tIn, tIn + 0.25, t), 1 - invLerp(tOut, tOut + 0.22, t));
    if (alpha <= 0.01) return;

    ctx.save();
    const shake = screenShake(t, b.pain100 + 0.08, 0.35, 12);
    ctx.translate(shake.x, shake.y);
    ctx.globalAlpha = alpha;

    // Top-center coin & ribbon header
    const pTop = springPop(t, tIn + 0.05, 0.45);
    drawSplitRibbon(ctx, 210, 1660, 108, invLerp(tIn, tIn + 0.55, t), 'GAIN', '得到', '失去', 'LOSS', -0.012);
    drawGoldCoin(ctx, W / 2, 210, 86, t, { scale: pTop, spinSpeed: 0.28 });

    // Kahneman Nobel archival badge appears cleanly top-left/center-top before scale rises
    const pKah = springPop(t, b.kahneman, 0.45);
    const kahExit = 1 - invLerp(b.scale - 0.1, b.scale + 0.28, t);
    if (pKah > 0.01 && kahExit > 0.01) {
      ctx.save();
      ctx.globalAlpha *= kahExit;
      drawPaperCard(ctx, W / 2, 565, 760, 260, { rot: -0.015, fill: '#FAF4E6', border: '#D7CBB2', borderW: 3, tapes: 'top2' });
      drawNobelMedallion(ctx, W / 2 - 255, 565, 76);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#B91C1C';
      ctx.font = '800 22px "DIN Condensed", sans-serif';
      ctx.fillText('NOBEL PRIZE IN ECONOMICS · 2002', W / 2 - 148, 496);
      ctx.fillStyle = '#1B1917';
      ctx.font = '900 44px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.fillText('丹尼尔·卡尼曼实验', W / 2 - 148, 554);
      ctx.fillStyle = '#574D42';
      ctx.font = '700 25px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.fillText('《前景理论》· 测出人脑里的隐形天平', W / 2 - 148, 616);
      ctx.restore();
    }

    // THE HERO BIASED BRAIN BALANCE SCALE!
    const pScale = springPop(t, b.scale - 0.1, 0.5);
    if (pScale > 0.01) {
      // Dynamic tilt physics:
      // 1. Starts level (0 deg)
      // 2. Right side slams sharply down (+13.5 deg) at b.pain100!
      // 3. When 2nd coin drops on left at b.gain200, slowly counter-balances back toward +1.5 deg!
      let tiltDeg = 0;
      const slamU = invLerp(b.pain100 + 0.05, b.pain100 + 0.48, t);
      const balanceU = invLerp(b.gain200 + 0.35, b.gain200 + 1.35, t);
      if (opts.manualTilt !== undefined && opts.manualTilt !== null) {
        tiltDeg = opts.manualTilt;
      } else {
        tiltDeg = 13.5 * easeOutBack(slamU, 1.35) - 12.0 * easeInOutCubic(balanceU);
      }
      const tiltRad = (tiltDeg * Math.PI) / 180;
      const pivX = W / 2;
      const pivY = 668;
      const halfL = 500;

      // Left & right pan endpoints
      const lx = pivX - Math.cos(tiltRad) * halfL;
      const ly = pivY - Math.sin(tiltRad) * halfL;
      const rx = pivX + Math.cos(tiltRad) * halfL;
      const ry = pivY + Math.sin(tiltRad) * halfL;

      // Dashed arcs from top coin to both sides
      drawDashedArc(ctx, W / 2 - 96, 275, 675, 310, lx + 110, ly - 175, '#1D7A46', invLerp(b.scale, b.scale + 0.5, t), t);
      drawDashedArc(ctx, W / 2 + 96, 275, 1245, 310, rx - 110, ry - 175, '#B91C1C', invLerp(b.pain100, b.pain100 + 0.4, t), t);

      // Center pill label
      drawNamePlate(ctx, W / 2, 370, 'SAME ¥100 · BIASED SCALE', '同一张 100 块 · 偏心天平');

      // Tilting Beam
      ctx.save();
      ctx.translate(pivX, pivY);
      ctx.scale(pScale, pScale);
      ctx.rotate(tiltRad);
      ctx.shadowColor = 'rgba(20, 12, 5, 0.44)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 14;
      const beamG = ctx.createLinearGradient(0, -14, 0, 14);
      beamG.addColorStop(0, '#3C332A');
      beamG.addColorStop(1, '#1C1712');
      ctx.fillStyle = beamG;
      roundRect(ctx, -halfL - 32, -14, (halfL + 32) * 2, 28, 6);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = '#DFB660';
      ctx.lineWidth = 3.5;
      roundRect(ctx, -halfL - 32, -14, (halfL + 32) * 2, 28, 6);
      ctx.stroke();
      // End rivets
      [-halfL, halfL].forEach((ex) => {
        ctx.fillStyle = '#F0CA72';
        ctx.beginPath(); ctx.arc(ex, 0, 8, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();

      // Brass Fulcrum Triangle
      ctx.save();
      ctx.translate(pivX, pivY + 8);
      ctx.scale(pScale, pScale);
      ctx.shadowColor = 'rgba(20, 12, 5, 0.42)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 10;
      const fGrad = ctx.createLinearGradient(-80, 0, 80, 145);
      fGrad.addColorStop(0, '#F3D078');
      fGrad.addColorStop(0.55, '#C8922D');
      fGrad.addColorStop(1, '#8A5D14');
      ctx.fillStyle = fGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(94, 144); ctx.lineTo(-94, 144); ctx.closePath();
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = '#F6EFE0';
      ctx.lineWidth = 5.5;
      ctx.lineJoin = 'round';
      ctx.stroke();
      // Pivot bolt
      ctx.fillStyle = '#231D17';
      ctx.beginPath(); ctx.arc(0, 4, 14, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#F6EFE0'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#2A1C08';
      ctx.font = '900 24px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('大脑天平', 0, 108);
      ctx.restore();

      // LEFT SIDE: Happy cutout + Green +1.0 card + Extra ¥100 coins dropping in!
      const wigL = paperWiggle(t, 4, 0.014);
      drawCutoutImage(ctx, assets.happy, lx - 38, ly - 155, 295, { rot: -0.03 + wigL, scale: pScale });

      const c2Drop = springPop(t, b.gain200 + 0.30, 0.38);
      const c3Drop = springPop(t, b.gain200 + 0.68, 0.38);
      // Score card updates dynamically from "+1.0 (¥100)" to "+2.25 (¥200+)" when coins drop!
      const leftVal = c3Drop > 0.5 ? '+¥225' : c2Drop > 0.5 ? '+¥150' : '+1.0';
      const leftSub = c2Drop > 0.5 ? '赚两百多才拉平' : '快乐情绪权重';
      ctx.save();
      ctx.translate(lx + 150, ly - 118);
      ctx.rotate(-0.05);
      ctx.scale(pScale, pScale);
      drawPaperCard(ctx, 0, 0, 224, 126, { fill: '#1B7A46', border: '#F6EFE0', borderW: 4, shadowBlur: 18 });
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FAF6EC';
      ctx.font = '900 54px "DIN Condensed", "Montserrat", sans-serif';
      ctx.fillText(leftVal, 0, -18);
      ctx.fillStyle = '#DCFCE7';
      ctx.font = '800 22px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.fillText(leftSub, 0, 32);
      ctx.restore();

      // Extra gold coins bouncing onto left pan when narrator says "至少要赚两百多块"!
      if (c2Drop > 0.01) {
        drawGoldCoin(ctx, lx + 106, lerp(ly - 400, ly - 242, clamp(c2Drop)), 40, t, {
          label: '+¥100', showStarburst: false, scale: clamp(c2Drop, 0, 1.05),
        });
      }
      if (c3Drop > 0.01) {
        drawGoldCoin(ctx, lx + 194, lerp(ly - 420, ly - 242, clamp(c3Drop)), 40, t, {
          label: '+¥100', showStarburst: false, scale: clamp(c3Drop, 0, 1.05),
        });
      }

      // RIGHT SIDE: Shocked cutout + Oversized Crimson -2.25 card!
      const wigR = paperWiggle(t, 7, 0.02);
      drawCutoutImage(ctx, assets.shocked, rx + 42, ry - 150, 315, { rot: 0.04 + wigR, scale: pScale });

      const pRedCard = springPop(t, b.pain100, 0.36);
      if (pRedCard > 0.01) {
        ctx.save();
        ctx.translate(rx - 155, ry - 122);
        ctx.rotate(0.06);
        ctx.scale(pRedCard, pRedCard);
        drawPaperCard(ctx, 0, 0, 250, 148, { fill: '#B91C1C', border: '#F6EFE0', borderW: 4.5, shadowBlur: 24 });
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#FAF6EC';
        ctx.font = '900 68px "DIN Condensed", "Montserrat", sans-serif';
        ctx.fillText('-2.25', 0, -18);
        ctx.fillStyle = '#FEE2E2';
        ctx.font = '900 25px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
        ctx.fillText('痛苦情绪权重', 0, 40);
        // Yellow 2x badge
        drawStamp(ctx, 108, -72, '≈ 2.25× 更痛', {
          bg: '#F4C44E', fg: '#7F1D1D', border: '#7F1D1D', rot: 0.16, scale: 1, fontSize: 20, padX: 14, padY: 8,
        });
        ctx.restore();
      }

      // Victorian pointing hand glides in pointing at the biased fulcrum
      const pHand = springPop(t, b.pain100 + 0.35, 0.45);
      if (pHand > 0.01) {
        const hx = lerp(520, 735, clamp(pHand));
        drawCutoutImage(ctx, assets.hand, hx, 785, 118, { rot: -0.14 + paperWiggle(t, 9, 0.012), scale: clamp(pHand, 0, 1.04) });
      }
    }

    ctx.restore();
  }

  // =========================================================================
  // ACT 3: CONCEPT NAMING + EVOLUTIONARY SURVIVAL ROOTS
  // =========================================================================
  function renderAct3(ctx, t, assets, b) {
    const tIn = b.act3_start - 0.15;
    const tOut = b.act4_start - 0.18;
    if (t < tIn || t > tOut + 0.25) return;
    const alpha = Math.min(invLerp(tIn, tIn + 0.24, t), 1 - invLerp(tOut, tOut + 0.22, t));
    if (alpha <= 0.01) return;

    ctx.save();
    const shake = screenShake(t, b.starve, 0.32, 12);
    ctx.translate(shake.x, shake.y);
    ctx.globalAlpha = alpha;

    // Hero Term Banner: moves cleanly up to top when evolutionary cards enter!
    const liftU = easeInOutCubic(invLerp(b.ancestors - 0.35, b.ancestors + 0.25, t));
    const titleY = lerp(455, 222, liftU);
    const titleScale = lerp(1.0, 0.72, liftU) * springPop(t, b.loss_aversion - 0.12, 0.42);

    if (titleScale > 0.01) {
      ctx.save();
      ctx.translate(W / 2, titleY);
      ctx.scale(titleScale, titleScale);
      drawPaperCard(ctx, 0, 0, 860, 215, { rot: -0.012, fill: '#FAF5E8', border: '#26211B', borderW: 4, tapes: 'top2' });
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 30px "DIN Condensed", sans-serif';
      ctx.fillStyle = '#B91C1C';
      ctx.fillText('PSYCHOLOGICAL PRINCIPLE · 心理学核心法则', 0, -64);
      ctx.font = '900 84px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.fillStyle = '#1B1917';
      ctx.fillText('损 失 厌 恶', 0, 12);

      // Animated crimson hand-drawn underline
      const uLine = easeOutCubic(invLerp(b.loss_aversion + 0.12, b.loss_aversion + 0.65, t));
      if (uLine > 0.01) {
        ctx.strokeStyle = '#B91C1C';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-225, 66);
        ctx.lineTo(lerp(-225, 225, uLine), 62);
        ctx.stroke();
      }
      ctx.font = '700 24px "DIN Condensed", sans-serif';
      ctx.fillStyle = '#6D6153';
      ctx.fillText('L O S S   A V E R S I O N', 0, 88);
      ctx.restore();
    }

    // Evolutionary Comparison Cards (Ancestors — Extra Prey vs Losing Grain)
    const pEvo = invLerp(b.ancestors - 0.1, b.ancestors + 0.35, t);
    if (pEvo > 0.01) {
      // Era ribbon tag
      const pEra = springPop(t, b.ancestors, 0.4);
      drawStamp(ctx, W / 2, 368, 'EVOLUTION · 几万年前 · 刻在基因里的求生本能', {
        bg: '#1B1917', fg: '#F4CE70', border: '#F4EFE2', rot: 0.008, scale: pEra, fontSize: 24, padX: 28, padY: 10,
      });

      // Left Green Card: Extra Prey = Bonus Meal
      const pLeft = springPop(t, b.extra_prey - 0.15, 0.45);
      if (pLeft > 0.01) {
        const lx = lerp(220, 565, clamp(pLeft));
        ctx.save();
        ctx.translate(lx, 648);
        ctx.rotate(-0.025 + paperWiggle(t, 11, 0.009));
        drawPaperCard(ctx, 0, 0, 540, 395, { fill: '#F6F1E4', border: '#1D7A46', borderW: 5, tapes: 'top1' });
        // Emerald top band
        ctx.fillStyle = '#1D7A46';
        ctx.fillRect(-268, -195, 536, 68);
        ctx.fillStyle = '#FAF5E8';
        ctx.font = '900 30px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('GAIN · 多打一只猎物', 0, -161);

        drawStagPreyIcon(ctx, 0, -28, 1.05);

        ctx.fillStyle = '#14532D';
        ctx.font = '900 42px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
        ctx.fillText('只是「加餐」', 0, 94);
        ctx.fillStyle = '#574D42';
        ctx.font = '700 22px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
        ctx.fillText('吃得更好一点 · 不影响生死', 0, 146);
        ctx.restore();
      }

      // Right Crimson Card: Lose Food = Starvation Danger!
      const pRight = springPop(t, b.lose_food - 0.12, 0.44);
      if (pRight > 0.01) {
        const rx = lerp(1700, 1355, clamp(pRight));
        ctx.save();
        ctx.translate(rx, 648);
        ctx.rotate(0.028 + paperWiggle(t, 14, 0.012));
        drawPaperCard(ctx, 0, 0, 540, 395, { fill: '#FDF3F1', border: '#B91C1C', borderW: 6, tapes: 'top1' });
        ctx.fillStyle = '#B91C1C';
        ctx.fillRect(-268, -195, 536, 68);
        ctx.fillStyle = '#FAF5E8';
        ctx.font = '900 30px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('LOSS · 丢掉手里口粮', 0, -161);

        drawGrainSackIcon(ctx, 0, -24, 1.12);

        ctx.fillStyle = '#991B1B';
        ctx.font = '900 44px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
        ctx.fillText('真的会饿死！', 0, 96);
        ctx.fillStyle = '#6B342E';
        ctx.font = '700 22px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
        ctx.fillText('直接触发最高级别生存警报', 0, 146);
        ctx.restore();

        // Heavy survival alert stamp slams down cleanly on top-right corner of red card
        const pAlert = springPop(t, b.starve - 0.05, 0.32);
        if (pAlert > 0.01) {
          drawStamp(ctx, 1602, 434, '生存威胁 !', {
            bg: '#F4C44E', fg: '#7F1D1D', border: '#7F1D1D', rot: 0.14, scale: pAlert * 1.08, fontSize: 26, padX: 20, padY: 10,
          });
        }
      }

      // Center connector badge
      if (pRight > 0.3) {
        drawPaperCard(ctx, W / 2, 648, 108, 108, { rot: -0.05, fill: '#1B1917', border: '#F6EFE0', borderW: 3.5, radius: 54 });
        ctx.fillStyle = '#F4C44E';
        ctx.font = '900 44px "DIN Condensed", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('≠', W / 2, 650);
      }
    }

    ctx.restore();
  }

  // =========================================================================
  // ACT 4: THREE REAL-LIFE TRAPS (Sequential Single-Focus Collage Cards!)
  // =========================================================================
  function renderAct4(ctx, t, assets, b) {
    const tIn = b.act4_start - 0.15;
    const tSweep = b.act5_start - 0.12;
    if (t < tIn || t > tSweep + 0.45) return;

    const fadeIn = invLerp(tIn, tIn + 0.25, t);
    const sweepU = easeInOutCubic(invLerp(tSweep, tSweep + 0.40, t));
    const sweepX = -sweepU * 2050;

    ctx.save();
    ctx.globalAlpha = fadeIn;

    // Dramatic dark spotlight veil during the musical drop ("因为一卖掉，就成了真的失去" -> Act 5)
    const dropDark = invLerp(b.real_loss - 0.15, b.real_loss + 0.45, t) * (1 - sweepU);
    if (dropDark > 0.01) {
      ctx.fillStyle = `rgba(18, 11, 6, ${0.28 * dropDark})`;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.save();
    ctx.translate(sweepX, 0);

    // Top 3-Step Trap Progress Bar (clean editorial tracker showing 1 -> 2 -> 3!)
    const activeTrap = t >= b.relation - 0.15 ? 3 : t >= b.stock - 0.15 ? 2 : t >= b.discount - 0.15 ? 1 : 0;
    const pBar = springPop(t, tIn + 0.08, 0.4);
    if (pBar > 0.01) {
      const items = [
        { num: '01', label: '促销陷阱' },
        { num: '02', label: '股票套牢' },
        { num: '03', label: '沉没关系' },
      ];
      items.forEach((it, idx) => {
        const ix = W / 2 + (idx - 1) * 320;
        const isOn = activeTrap === idx + 1;
        const isDone = activeTrap > idx + 1;
        drawPaperCard(ctx, ix, 152, 260, 62, {
          rot: (idx - 1) * 0.014,
          fill: isOn ? '#B91C1C' : isDone ? '#3A3229' : '#EFE7D6',
          border: isOn ? '#FAF5E8' : '#C8BCA6',
          borderW: isOn ? 3.5 : 2,
          shadowBlur: isOn ? 18 : 8,
        });
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '800 24px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
        ctx.fillStyle = isOn ? '#FAF5E8' : isDone ? '#D8CEBA' : '#574D42';
        ctx.fillText(`TRAP ${it.num} · ${it.label}`, ix, 153);
      });
    }

    // Intro Banner before Trap 1 ("这套出厂设置，现在天天在暗中拿捏你")
    const introExit = 1 - invLerp(b.discount - 0.18, b.discount + 0.12, t);
    if (introExit > 0.01) {
      ctx.save();
      ctx.globalAlpha *= introExit;
      const pInt = springPop(t, tIn + 0.1, 0.42);
      ctx.translate(W / 2, 540);
      ctx.scale(pInt, pInt);
      drawPaperCard(ctx, 0, 0, 960, 260, { rot: -0.01, fill: '#1B1917', border: '#F4CE70', borderW: 4, tapes: 'top2' });
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#F4CE70';
      ctx.font = '800 26px "DIN Condensed", sans-serif';
      ctx.fillText('DEFAULT FACTORY SETTING · 大脑出厂设置', 0, -68);
      ctx.fillStyle = '#FAF5E8';
      ctx.font = '900 62px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.fillText('天天在暗中「拿捏」你', 0, 22);
      ctx.restore();
    }

    // --- TRAP 1: PROMO COUNTDOWN (Cross out "打折" -> Urgent "最后3分钟 血亏50") ---
    if (t >= b.discount - 0.15 && t <= b.stock + 0.12) {
      const a1 = Math.min(invLerp(b.discount - 0.15, b.discount + 0.15, t), 1 - invLerp(b.stock - 0.18, b.stock + 0.10, t));
      ctx.save();
      ctx.globalAlpha *= a1;

      // Left card: Boring "给你打折" gets brutally crossed out with Crimson X!
      const pDisc = springPop(t, b.discount - 0.05, 0.4);
      ctx.save();
      ctx.translate(545, 558);
      ctx.rotate(-0.03);
      ctx.scale(pDisc, pDisc);
      drawPaperCard(ctx, 0, 0, 480, 350, { fill: '#F4EFE2', border: '#BDB29F', borderW: 3, tapes: 'top1' });
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#786D5F';
      ctx.font = '800 24px "Alibaba PuHuiTi 3.0", sans-serif';
      ctx.fillText('普通说法 · 无感', 0, -96);
      ctx.fillStyle = '#3C352D';
      ctx.font = '900 64px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.fillText('给你打折', 0, 8);
      ctx.fillStyle = '#786D5F';
      ctx.font = '700 26px "Alibaba PuHuiTi 3.0", sans-serif';
      ctx.fillText('立减 ¥50 优惠', 0, 96);

      // Animated bold crimson X strokes!
      const x1 = easeOutCubic(invLerp(b.discount_x - 0.05, b.discount_x + 0.16, t));
      const x2 = easeOutCubic(invLerp(b.discount_x + 0.10, b.discount_x + 0.30, t));
      ctx.strokeStyle = '#C81E1E';
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      if (x1 > 0.01) {
        ctx.beginPath();
        ctx.moveTo(-175, -110);
        ctx.lineTo(lerp(-175, 175, x1), lerp(-110, 115, x1));
        ctx.stroke();
      }
      if (x2 > 0.01) {
        ctx.beginPath();
        ctx.moveTo(175, -110);
        ctx.lineTo(lerp(175, -175, x2), lerp(-110, 115, x2));
        ctx.stroke();
      }
      ctx.restore();

      // Right card: Urgent Flash-Sale Countdown + Rattling Twin-Bell Alarm Clock!
      const pFlash = springPop(t, b.last3min - 0.12, 0.42);
      if (pFlash > 0.01) {
        ctx.save();
        ctx.translate(1265, 558);
        ctx.rotate(0.025);
        ctx.scale(pFlash, pFlash);
        drawPaperCard(ctx, 0, 0, 620, 410, { fill: '#B91C1C', border: '#FAF5E8', borderW: 6, tapes: 'top2' });
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#FDE047';
        ctx.font = '900 25px "DIN Condensed", sans-serif';
        ctx.fillText('URGENT LOSS FRAMING · 制造失去恐惧', 0, -145);

        // Live ticking countdown digits!
        const secLeft = Math.max(54, 59 - Math.floor(Math.max(0, t - b.last3min) * 1.8));
        ctx.fillStyle = '#1B1917';
        roundRect(ctx, -180, -108, 360, 90, 10);
        ctx.fill();
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 58px "DIN Condensed", "Courier New", monospace';
        ctx.fillText(`02 : ${String(secLeft).padStart(2, '0')}`, 0, -60);

        ctx.fillStyle = '#FAF5E8';
        ctx.font = '900 56px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
        ctx.fillText('最后三分钟！', 0, 42);

        const pBlood = springPop(t, b.bloodloss50, 0.34);
        if (pBlood > 0.01) {
          drawStamp(ctx, 0, 134, '错过血亏 ¥50', {
            bg: '#F4C44E', fg: '#7F1D1D', border: '#7F1D1D', rot: -0.04, scale: pBlood * 1.12, fontSize: 38, padX: 34, padY: 12,
          });
        }
        ctx.restore();

        // Rattling vintage alarm clock perched at top-right corner!
        drawVintageAlarmClock(ctx, 1570, 368, 76, t, true);
      }
      ctx.restore();
    }

    // --- TRAP 2: STOCK K-LINE PLUNGE + HAND BLOCKING SELL BUTTON ---
    if (t >= b.stock - 0.15 && t <= b.relation + 0.12) {
      const a2 = Math.min(invLerp(b.stock - 0.15, b.stock + 0.15, t), 1 - invLerp(b.relation - 0.18, b.relation + 0.10, t));
      ctx.save();
      ctx.globalAlpha *= a2;
      const pCard = springPop(t, b.stock - 0.06, 0.42);
      const shake2 = screenShake(t, b.no_sell, 0.28, 10);
      ctx.translate(shake2.x, shake2.y);

      // Large vintage stock ledger chart card
      ctx.save();
      ctx.translate(W / 2 - 40, 565);
      ctx.rotate(-0.01);
      ctx.scale(pCard, pCard);
      drawPaperCard(ctx, 0, 0, 1140, 540, { fill: '#FAF4E6', border: '#2D261F', borderW: 4, tapes: 'corners4' });

      // Ledger grid lines
      ctx.strokeStyle = 'rgba(120, 105, 85, 0.22)';
      ctx.lineWidth = 1.5;
      for (let gx = -480; gx <= 480; gx += 96) {
        ctx.beginPath(); ctx.moveTo(gx, -170); ctx.lineTo(gx, 140); ctx.stroke();
      }
      for (let gy = -170; gy <= 140; gy += 62) {
        ctx.beginPath(); ctx.moveTo(-480, gy); ctx.lineTo(480, gy); ctx.stroke();
      }

      // Header inside stock sheet
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#1B1917';
      ctx.font = '900 32px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.fillText('持仓走势 · PORTFOLIO LEDGER', -480, -214);

      const crashU = easeOutCubic(invLerp(b.stock + 0.15, b.stock + 1.35, t));
      const pct = (-38.6 * crashU).toFixed(1);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#B91C1C';
      ctx.font = '900 44px "DIN Condensed", sans-serif';
      ctx.fillText(`${pct}%`, 480, -212);

      // Animated stock curve (green peak -> cliff plunge in crimson!)
      const pts = [
        [-470, -40], [-360, -75], [-250, -120], [-160, -135],
        [-70, -45], [30, 10], [140, -10], [250, 75], [360, 112], [460, 128],
      ];
      // First 4 points green
      ctx.strokeStyle = '#1D7A46';
      ctx.lineWidth = 7;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i <= 3; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();

      // Plunge segment animated in crimson!
      const segCount = pts.length - 4;
      const curSeg = crashU * segCount;
      ctx.strokeStyle = '#B91C1C';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(pts[3][0], pts[3][1]);
      for (let i = 0; i < segCount; i++) {
        const u = clamp(curSeg - i);
        if (u <= 0) break;
        const p0 = pts[3 + i];
        const p1 = pts[4 + i];
        ctx.lineTo(lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u));
      }
      ctx.stroke();

      // Physical SELL / 割肉卖出 button at bottom-center!
      const btnY = 202;
      ctx.fillStyle = '#7F1D1D';
      roundRect(ctx, -148, btnY - 34, 296, 72, 10);
      ctx.fill();
      ctx.fillStyle = '#DC2626';
      roundRect(ctx, -148, btnY - 42, 296, 68, 10);
      ctx.fill();
      ctx.strokeStyle = '#FAF5E8';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#FAF5E8';
      ctx.textAlign = 'center';
      ctx.font = '900 32px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.fillText('割肉卖出 · SELL', 0, btnY - 6);
      ctx.restore();

      // Victorian hand enters from left pointing cleanly right at the SELL button without covering text!
      const pHand2 = springPop(t, b.no_sell - 0.1, 0.36);
      if (pHand2 > 0.01) {
        const hx = lerp(260, 588, clamp(pHand2));
        drawCutoutImage(ctx, assets.hand, hx, 764, 134, { rot: 0.02, scale: clamp(pHand2, 0, 1.05) });
      }

      // Dramatic Red Stamp on "因为一卖掉，就成了真的失去"
      const pReal = springPop(t, b.real_loss_word - 0.12, 0.36);
      if (pReal > 0.01) {
        drawStamp(ctx, 1300, 482, '一卖掉 = 真的失去！', {
          bg: '#B91C1C', fg: '#FAF5E8', border: '#F4C44E', rot: 0.09, scale: pReal * 1.15, fontSize: 38, padX: 30, padY: 16,
        });
      }
      ctx.restore();
    }

    // --- TRAP 3: DRAINING RELATIONSHIP & SUNK COST HOURGLASS ---
    if (t >= b.relation - 0.15) {
      const a3 = invLerp(b.relation - 0.15, b.relation + 0.18, t);
      ctx.save();
      ctx.globalAlpha *= a3;
      const pRel = springPop(t, b.relation - 0.05, 0.45);

      ctx.save();
      ctx.translate(W / 2, 560);
      ctx.scale(pRel, pRel);
      drawPaperCard(ctx, 0, 0, 1180, 520, { rot: 0.008, fill: '#F7F0E2', border: '#2D261F', borderW: 4, tapes: 'top2' });

      // Left side: Ornate vintage hourglass draining sand!
      const sandProg = invLerp(b.relation, b.sunk_cost + 0.5, t);
      drawVintageHourglass(ctx, -355, 0, 320, 0.25 + 0.68 * sandProg);

      // Right side: Emotional Sunk Cost Breakdown
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#B91C1C';
      ctx.font = '800 24px "DIN Condensed", sans-serif';
      ctx.fillText('SUNK COST FALLACY · 沉没成本陷阱', -130, -162);

      ctx.fillStyle = '#1B1917';
      ctx.font = '900 48px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.fillText('消耗你的关系 · 舍不得放手', -130, -96);

      // Two stark visual meters
      const drawMeter = (my, label, pct, color) => {
        ctx.fillStyle = '#4A4137';
        ctx.font = '800 24px "Alibaba PuHuiTi 3.0", sans-serif';
        ctx.fillText(label, -130, my - 26);
        ctx.fillStyle = '#E5DAC5';
        roundRect(ctx, -130, my - 4, 620, 32, 6);
        ctx.fill();
        ctx.fillStyle = color;
        roundRect(ctx, -130, my - 4, 620 * clamp(pct), 32, 6);
        ctx.fill();
        ctx.strokeStyle = '#2B231B';
        ctx.lineWidth = 2;
        roundRect(ctx, -130, my - 4, 620, 32, 6);
        ctx.stroke();
      };

      const meterU = easeOutCubic(invLerp(b.relation + 0.8, b.sunk_cost, t));
      drawMeter(12, '当下真实爱意与快乐', lerp(0.42, 0.16, meterU), '#1D7A46');
      drawMeter(112, '已投入时间 & 怕全打水漂的恐惧', lerp(0.32, 0.91, meterU), '#B91C1C');

      ctx.restore();

      // Shocked cutout peeking worriedly at far right + red stamp on "全打水漂"
      drawCutoutImage(ctx, assets.shocked, 1560, 625, 290, { rot: 0.06 + paperWiggle(t, 19, 0.016), scale: pRel });
      const pSunk = springPop(t, b.sunk_cost - 0.1, 0.34);
      if (pSunk > 0.01) {
        drawStamp(ctx, 1290, 742, '怕之前投入全打水漂', {
          bg: '#B91C1C', fg: '#FAF5E8', border: '#F4C44E', rot: -0.05, scale: pSunk * 1.08, fontSize: 32, padX: 28, padY: 14,
        });
      }
      ctx.restore();
    }

    ctx.restore(); // end sweep translate

    // Sweeping Victorian hand wipes everything cleanly off screen at Act 5 transition!
    if (sweepU > 0.01 && sweepU < 0.99) {
      const handX = lerp(2080, -280, sweepU);
      drawCutoutImage(ctx, assets.hand, handX, 540, 260, { flipX: true, rot: -0.1, scale: 1.2 });
    }

    ctx.restore();
  }

  // =========================================================================
  // ACT 5: RESET QUESTION NOTEBOOK + FINAL KAHNEMAN QUOTE CARD
  // =========================================================================
  function renderAct5(ctx, t, assets, b) {
    const tIn = b.act5_start - 0.05;
    if (t < tIn) return;

    ctx.save();

    // --- PART A: CLEAN RULED NOTEBOOK RESET QUESTION ---
    const tQuoteStart = b.quote_intro - 0.12;
    const noteFadeOut = 1 - invLerp(tQuoteStart, tQuoteStart + 0.30, t);
    if (noteFadeOut > 0.01) {
      const pNote = springPop(t, b.act5_start + 0.18, 0.52);
      ctx.save();
      ctx.globalAlpha = noteFadeOut;
      const ny = lerp(840, 495, clamp(pNote));
      ctx.translate(W / 2, ny);
      ctx.rotate(-0.012);

      // Ruled Cream Notebook Sheet
      drawPaperCard(ctx, 0, 0, 1140, 520, { fill: '#FCF9F1', border: '#D7CBB3', borderW: 3, tapes: 'top2' });
      // Ruled notebook lines
      ctx.strokeStyle = 'rgba(130, 155, 185, 0.25)';
      ctx.lineWidth = 2;
      for (let ry = -165; ry <= 210; ry += 58) {
        ctx.beginPath(); ctx.moveTo(-510, ry); ctx.lineTo(510, ry); ctx.stroke();
      }
      // Red margin rule on left
      ctx.strokeStyle = 'rgba(195, 65, 65, 0.35)';
      ctx.beginPath(); ctx.moveTo(-430, -245); ctx.lineTo(-430, 245); ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#1D7A46';
      ctx.font = '800 25px "DIN Condensed", sans-serif';
      ctx.fillText('ZERO-BASE TEST · 破局止损自测', -390, -182);

      // Reveal line 1 on "如果今天一切归零"
      const pQ1 = springPop(t, b.reset_q - 0.1, 0.4);
      if (pQ1 > 0.01) {
        ctx.save();
        ctx.globalAlpha *= clamp(pQ1);
        ctx.fillStyle = '#26211B';
        ctx.font = '900 58px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
        ctx.fillText('如果今天一切归零，', -390, -68);
        ctx.restore();
      }

      // Reveal line 2 + exact-width golden highlight on "我还会重新选它吗？"
      const pQ2 = springPop(t, b.choose_again - 0.15, 0.42);
      if (pQ2 > 0.01) {
        ctx.save();
        ctx.globalAlpha *= clamp(pQ2);
        ctx.font = '900 66px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
        const q2Text = '我还会重新选它吗？';
        const q2W = ctx.measureText(q2Text).width;
        const hlU = easeOutCubic(invLerp(b.choose_again, b.choose_again + 0.55, t));
        ctx.fillStyle = 'rgba(244, 196, 78, 0.45)';
        ctx.fillRect(-396, 30, (q2W + 12) * hlU, 44);
        ctx.fillStyle = '#1B1917';
        ctx.fillText(q2Text, -390, 44);
        ctx.restore();
      }

      // Animated emerald checkmark draws itself!
      const chkU = easeOutCubic(invLerp(b.choose_again + 0.45, b.choose_again + 0.95, t));
      if (chkU > 0.01) {
        ctx.save();
        ctx.translate(392, 22);
        ctx.beginPath();
        ctx.arc(0, 0, 62, 0, Math.PI * 2);
        ctx.fillStyle = '#DCFCE7';
        ctx.fill();
        ctx.strokeStyle = '#1D7A46';
        ctx.lineWidth = 5;
        ctx.stroke();

        ctx.strokeStyle = '#15803D';
        ctx.lineWidth = 11;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        const s1 = clamp(chkU * 2.2);
        ctx.moveTo(-26, 2);
        ctx.lineTo(lerp(-26, -6, s1), lerp(2, 24, s1));
        if (chkU > 0.45) {
          const s2 = clamp((chkU - 0.45) / 0.55);
          ctx.lineTo(lerp(-6, 30, s2), lerp(24, -22, s2));
        }
        ctx.stroke();
        ctx.restore();
      }

      ctx.fillStyle = '#6D6153';
      ctx.font = '700 24px "Alibaba PuHuiTi 3.0", sans-serif';
      ctx.fillText('如果答案是「不会」—— 别让沉没成本绑架你的未来。', -390, 174);
      ctx.restore();
    }

    // --- PART B: ICONIC TAPED GOLDEN RULE QUOTE CARD (Homage to Ray Dalio Ending!) ---
    if (t >= tQuoteStart) {
      const pCard = springPop(t, tQuoteStart, 0.52);
      const gentleZoom = 1 + 0.028 * easeOutCubic(invLerp(b.quote_line1, b.vo_end + 1.5, t));
      ctx.save();
      ctx.translate(W / 2, H / 2 + 24);
      ctx.scale(clamp(pCard, 0, 1.04) * gentleZoom, clamp(pCard, 0, 1.04) * gentleZoom);

      // Large crisp cream cotton paper card taped at all 4 corners!
      drawPaperCard(ctx, 0, 0, 1460, 650, {
        rot: -0.012,
        fill: '#FAF5E8',
        border: '#2A231C',
        borderW: 5,
        shadowBlur: 36,
        shadowY: 18,
        tapes: 'corners4',
      });

      // Gold ¥100 starburst coin perched regally on top border!
      drawGoldCoin(ctx, 0, -328, 86, t, { scale: pCard, spinSpeed: 0.22 });

      // Sub-kicker
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#7A6E5E';
      ctx.font = '800 26px "DIN Condensed", sans-serif';
      ctx.fillText('KAHNEMAN’S GOLDEN RULE · 心理学黄金法则', 0, -182);

      // Banner 1 (Crimson Red): "大脑不是按「得失」算账"
      const pL1 = springPop(t, b.quote_line1 - 0.08, 0.38);
      if (pL1 > 0.01) {
        ctx.save();
        ctx.translate(lerp(-240, 0, clamp(pL1)), -68);
        ctx.rotate(-0.016);
        ctx.scale(clamp(pL1, 0, 1.06), clamp(pL1, 0, 1.06));
        drawPaperCard(ctx, 0, 0, 1020, 114, { fill: '#B91C1C', border: '#FAF5E8', borderW: 4, shadowBlur: 18 });
        ctx.fillStyle = '#FAF5E8';
        ctx.font = '900 58px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
        ctx.fillText('大脑不是按「得失」算账，', 0, 3);
        ctx.restore();
      }

      // Banner 2 (Deep Emerald/Jet-Ink with Gold accent): "而是按「怕失去」算账。"
      const pL2 = springPop(t, b.quote_line2 - 0.08, 0.38);
      if (pL2 > 0.01) {
        ctx.save();
        ctx.translate(lerp(240, 0, clamp(pL2)), 76);
        ctx.rotate(0.012);
        ctx.scale(clamp(pL2, 0, 1.06), clamp(pL2, 0, 1.06));
        drawPaperCard(ctx, 0, 0, 1080, 126, { fill: '#1B1917', border: '#F4C44E', borderW: 5, shadowBlur: 22 });
        // Draw crisp multi-color emphasis line!
        ctx.font = '900 62px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
        const partA = '而是按';
        const partB = '「怕失去」';
        const partC = '算账。';
        const wA = ctx.measureText(partA).width;
        const wB = ctx.measureText(partB).width;
        const wC = ctx.measureText(partC).width;
        const tot = wA + wB + wC;
        let cx = -tot / 2;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#FAF5E8';
        ctx.fillText(partA, cx, 4); cx += wA;
        ctx.fillStyle = '#F4C44E';
        ctx.fillText(partB, cx, 4); cx += wB;
        ctx.fillStyle = '#FAF5E8';
        ctx.fillText(partC, cx, 4);
        ctx.restore();
      }

      // Attribution + English rule
      const pAttr = invLerp(b.quote_line2 + 0.45, b.quote_line2 + 1.0, t);
      if (pAttr > 0.01) {
        ctx.save();
        ctx.globalAlpha *= pAttr;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#4A4035';
        ctx.font = '800 28px "Source Han Serif CN", "Georgia", serif';
        ctx.fillText('— Daniel Kahneman · 丹尼尔·卡尼曼（诺贝尔经济学奖得主）', 0, 214);
        ctx.fillStyle = '#857867';
        ctx.font = 'italic 20px "Georgia", serif';
        ctx.fillText('Losses loom larger than gains.  |  EP.01 · 心理学', 0, 260);
        ctx.restore();
      }
      ctx.restore();

      // Victorian engraving pointing hand glides in from left edge pointing cleanly at the golden rule!
      const pEndHand = springPop(t, b.quote_line2 + 0.15, 0.48);
      if (pEndHand > 0.01) {
        const hx = lerp(-120, 152, clamp(pEndHand));
        drawCutoutImage(ctx, assets.hand, hx, 588, 138, { rot: -0.04 + paperWiggle(t, 27, 0.01), scale: clamp(pEndHand, 0, 1.04) });
      }
    }

    ctx.restore();
  }

  // =========================================================================
  // MAIN DETERMINISTIC RENDER ENTRY POINT
  // =========================================================================
  function renderFrame(ctx, t, assets, data, opts = {}) {
    const b = data.beats;

    // 1. Pre-baked fibrous kraft paper + vintage torn newspaper backdrop (zero per-frame cost!)
    if (assets.bg && assets.bg.complete) {
      ctx.drawImage(assets.bg, 0, 0, W, H);
    } else {
      ctx.fillStyle = '#8E7860';
      ctx.fillRect(0, 0, W, H);
    }

    // 2. Render active Act(s) cleanly with crisp crossfades
    renderAct1(ctx, t, assets, b);
    renderAct2(ctx, t, assets, b, opts);
    renderAct3(ctx, t, assets, b);
    renderAct4(ctx, t, assets, b);
    renderAct5(ctx, t, assets, b);

    // 3. Top-left archival episode header
    const actLabel =
      t < b.act2_start ? '心理学 · 反直觉现象' :
      t < b.act3_start ? '心理学 · 偏心天平' :
      t < b.act4_start ? '心理学 · 损失厌恶' :
      t < b.act5_start ? '心理学 · 现实陷阱' :
      '心理学 · 止损法则';
    drawIssueHeader(ctx, t, actLabel);

    // 4. Bottom synced bilingual editorial paper-strip subtitle
    drawSubtitleStrip(ctx, t, data);

    // 5. Gentle opening fade-in (0.2s) & closing polish
    if (t < 0.22) {
      ctx.fillStyle = `rgba(26, 18, 11, ${1 - t / 0.22})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  global.VibeEngine = { W, H, renderFrame };
})(window);
