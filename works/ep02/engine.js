/**
 * EP.02《聚光灯效应》— Style A Vintage Paper-Cut Collage Deterministic Animation Engine (1920x1080, 60fps)
 * Shared by both vibe.html (interactive preview) and render.html (headless MP4 renderer).
 * Zero accumulated mutable state: renderFrame(ctx, t, assets, data, opts) is 100% pure in t.
 *
 * Key EP.02 Upgrade: Frame-0 Visual Hook (t = 0.00s zero fade-from-black; spotlight + hero + headline live on Frame 0).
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
  const easeOutBack = (x, s = 1.45) => {
    x = clamp(x);
    return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
  };
  const springPop = (t, t0, dur = 0.40) => {
    const u = invLerp(t0, t0 + dur, t);
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    return easeOutBack(u, 1.38);
  };
  const stopMotionStep = (t, fps = 8) => Math.floor(t * fps) / fps;
  const paperWiggle = (t, seed = 1, amp = 0.009) => {
    const st = stopMotionStep(t, 8);
    return Math.sin(st * 11.3 + seed * 4.7) * amp;
  };
  const screenShake = (t, t0, dur = 0.28, amp = 9) => {
    if (t < t0 || t > t0 + dur) return { x: 0, y: 0 };
    const u = (t - t0) / dur;
    const decay = Math.exp(-u * 6.8);
    return {
      x: Math.sin(u * 48) * amp * decay,
      y: Math.cos(u * 57) * amp * 0.7 * decay,
    };
  };

  // ---------- CORE TACTILE PRIMITIVES ----------
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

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
      drawTape(ctx, -w / 2 + 56, -h / 2, 78, 22, -0.24);
      drawTape(ctx, w / 2 - 56, -h / 2, 78, 22, 0.24);
    } else if (tapes === 'corners4') {
      drawTape(ctx, -w / 2 + 26, -h / 2 + 6, 94, 26, -0.58);
      drawTape(ctx, w / 2 - 26, -h / 2 + 6, 94, 26, 0.58);
      drawTape(ctx, -w / 2 + 26, h / 2 - 6, 94, 26, 0.58);
      drawTape(ctx, w / 2 - 26, h / 2 - 6, 94, 26, -0.58);
    } else if (tapes === 'top1') {
      drawTape(ctx, 0, -h / 2, 92, 24, 0.04);
    }
    ctx.restore();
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

  // ---------- BESPOKE EP.02 VINTAGE PROPS ----------

  /** Warm volumetric vintage theatre spotlight cone from (sx, sy) down to target (tx, ty) */
  function drawSpotlightBeam(ctx, sx, sy, tx, ty, spreadW, alpha = 1, opts = {}) {
    if (alpha <= 0.01) return;
    const { tint = '254, 224, 130', coreAlpha = 0.44, poolRy = 44 } = opts;
    ctx.save();
    ctx.globalAlpha *= alpha;

    // Cone gradient (convex trapezoid: left-top -> right-top -> right-bot -> left-bot)
    const dx = tx - sx;
    const dy = ty - sy;
    const len = Math.hypot(dx, dy) || 1;
    // When dy > 0 (shining downward), (-dy/len, dx/len) points LEFT and (dy/len, -dx/len) points RIGHT
    const lx = -dy / len;
    const ly = dx / len;
    const startW = Math.min(46, spreadW * 0.13);

    const grad = ctx.createLinearGradient(sx, sy, tx, ty + poolRy);
    grad.addColorStop(0, `rgba(${tint}, ${coreAlpha * 1.15})`);
    grad.addColorStop(0.55, `rgba(${tint}, ${coreAlpha * 0.62})`);
    grad.addColorStop(1, `rgba(${tint}, 0.04)`);

    ctx.beginPath();
    ctx.moveTo(sx + lx * startW, sy + ly * startW);
    ctx.lineTo(sx - lx * startW, sy - ly * startW);
    ctx.lineTo(tx + spreadW * 0.52, ty + poolRy * 0.35);
    ctx.lineTo(tx - spreadW * 0.52, ty + poolRy * 0.35);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Floor illuminated oval pool
    const poolGrad = ctx.createRadialGradient(tx, ty + poolRy * 0.35, spreadW * 0.06, tx, ty + poolRy * 0.35, spreadW * 0.54);
    poolGrad.addColorStop(0, `rgba(255, 240, 185, ${coreAlpha * 0.95})`);
    poolGrad.addColorStop(0.65, `rgba(${tint}, ${coreAlpha * 0.42})`);
    poolGrad.addColorStop(1, `rgba(${tint}, 0)`);
    ctx.fillStyle = poolGrad;
    ctx.beginPath();
    ctx.ellipse(tx, ty + poolRy * 0.35, spreadW * 0.54, poolRy, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle vintage projector dust motes inside beam
    ctx.restore();
  }

  /** Dark moody theatre vignette with a bright cutout hole around (cx, cy) */
  function drawTheatreDimming(ctx, cx, cy, holeR, darkness = 0.58) {
    if (darkness <= 0.01) return;
    ctx.save();
    const grad = ctx.createRadialGradient(cx, cy, holeR * 0.42, cx, cy, holeR * 2.15);
    grad.addColorStop(0, 'rgba(18, 13, 8, 0.0)');
    grad.addColorStop(0.48, `rgba(18, 13, 8, ${darkness * 0.45})`);
    grad.addColorStop(1, `rgba(14, 10, 6, ${darkness})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  /** Victorian engraved watching eye icon (pure ink vector, zero emojis) */
  function drawEngravedEye(ctx, x, y, r, lookX, lookY, openProgress = 1) {
    if (openProgress <= 0.02) return;
    ctx.save();
    ctx.translate(x, y);
    const h = r * 0.58 * easeOutCubic(openProgress);

    // Cream paper sticker backing
    ctx.shadowColor = 'rgba(15, 9, 4, 0.42)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = '#F5EFE0';
    ctx.beginPath();
    ctx.moveTo(-r * 1.15, 0);
    ctx.quadraticCurveTo(0, -h * 1.48, r * 1.15, 0);
    ctx.quadraticCurveTo(0, h * 1.48, -r * 1.15, 0);
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // Sclera & dark ink lid outline
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.quadraticCurveTo(0, -h * 1.15, r, 0);
    ctx.quadraticCurveTo(0, h * 1.15, -r, 0);
    ctx.closePath();
    ctx.fillStyle = '#FAF6EB';
    ctx.fill();
    ctx.strokeStyle = '#1D1814';
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Clip iris inside eye opening
    ctx.clip();
    const ang = Math.atan2(lookY - y, lookX - x);
    const px = Math.cos(ang) * r * 0.22;
    const py = Math.sin(ang) * h * 0.25;
    ctx.fillStyle = '#3B281A';
    ctx.beginPath();
    ctx.arc(px, py, r * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#14110E';
    ctx.beginPath();
    ctx.arc(px, py, r * 0.19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FAF6EB';
    ctx.beginPath();
    ctx.arc(px - r * 0.09, py - r * 0.09, r * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /** Sweat drops beside shocked portrait */
  function drawInkSweatDrops(ctx, x, y, t) {
    const st = stopMotionStep(t, 8);
    ctx.save();
    ctx.translate(x, y);
    for (let i = 0; i < 3; i++) {
      const phase = ((st * 1.7 + i * 0.33) % 1);
      const dx = i * 16 + Math.sin(phase * Math.PI) * 5;
      const dy = phase * 38;
      const alpha = 1 - phase;
      ctx.save();
      ctx.globalAlpha = alpha * 0.9;
      ctx.translate(dx, dy);
      ctx.rotate(-0.2 + i * 0.12);
      ctx.fillStyle = '#FAF5E8';
      ctx.strokeStyle = '#1D1916';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.quadraticCurveTo(10, 4, 0, 12);
      ctx.quadraticCurveTo(-10, 4, 0, -13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  /** Illustrated Vintage Goofy Portrait T-Shirt Cutout for Act 2 Cornell Experiment */
  function drawGoofyVintageTShirt(ctx, x, y, scale, t) {
    if (scale <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.04 + paperWiggle(t, 4, 0.01));
    ctx.scale(scale, scale);

    // Cream hand-torn paper backing
    ctx.shadowColor = 'rgba(20, 12, 6, 0.36)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#F7F1E2';
    ctx.strokeStyle = '#241D16';
    ctx.lineWidth = 4.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-64, -148);
    ctx.quadraticCurveTo(0, -120, 64, -148);
    ctx.lineTo(148, -112);
    ctx.lineTo(192, -32);
    ctx.lineTo(128, 12);
    ctx.lineTo(106, -34);
    ctx.lineTo(106, 158);
    ctx.lineTo(-106, 158);
    ctx.lineTo(-106, -34);
    ctx.lineTo(-128, 12);
    ctx.lineTo(-192, -32);
    ctx.lineTo(-148, -112);
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.stroke();

    // Collar rib line
    ctx.beginPath();
    ctx.moveTo(-60, -142);
    ctx.quadraticCurveTo(0, -104, 60, -142);
    ctx.strokeStyle = '#4A3E32';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Loud vintage graphic print smack in the chest!
    ctx.save();
    ctx.translate(0, 12);
    // Starburst badge behind the goofy face
    ctx.fillStyle = '#D93829';
    ctx.beginPath();
    const spikes = 14;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? 86 : 64;
      const a = (i * Math.PI) / spikes;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1D1814';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Retro yellow medallion
    ctx.fillStyle = '#F5CC59';
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1D1814';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Comically dramatic 1920s engraved pop-singer caricature face inside medallion
    ctx.fillStyle = '#FAF5E8';
    ctx.beginPath();
    ctx.ellipse(0, 3, 28, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Big flamboyant pompadour hair
    ctx.fillStyle = '#1D1814';
    ctx.beginPath();
    ctx.moveTo(-29, -8);
    ctx.quadraticCurveTo(-32, -40, 4, -40);
    ctx.quadraticCurveTo(36, -40, 29, -8);
    ctx.quadraticCurveTo(10, -22, -29, -8);
    ctx.fill();
    // Cheeky oversized sunglasses / eyes + handlebar mustache + huge grin
    ctx.fillStyle = '#1D1814';
    ctx.fillRect(-20, -6, 15, 9);
    ctx.fillRect(5, -6, 15, 9);
    ctx.beginPath(); ctx.moveTo(-5, -2); ctx.lineTo(5, -2); ctx.stroke();
    // Handlebar mustache
    ctx.beginPath();
    ctx.moveTo(0, 11);
    ctx.quadraticCurveTo(-14, 5, -24, 15);
    ctx.quadraticCurveTo(-12, 18, 0, 14);
    ctx.quadraticCurveTo(12, 18, 24, 15);
    ctx.quadraticCurveTo(14, 5, 0, 11);
    ctx.fill();
    // Bowtie
    ctx.fillStyle = '#B91C1C';
    ctx.beginPath();
    ctx.moveTo(0, 39); ctx.lineTo(-16, 32); ctx.lineTo(-16, 46); ctx.closePath();
    ctx.moveTo(0, 39); ctx.lineTo(16, 32); ctx.lineTo(16, 46); ctx.closePath();
    ctx.fill();

    // Loud ribbon text under chest graphic
    ctx.fillStyle = '#1B1917';
    roundRect(ctx, -78, 66, 156, 32, 4);
    ctx.fill();
    ctx.fillStyle = '#F5CC59';
    ctx.font = '900 20px "DIN Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★ BIG STAR ★', 0, 83);
    ctx.restore();

    ctx.restore();
  }

  /** Vintage 1920s Ribbon Broadcast Microphone (pure ink + brass vector for Act 4 Card 2) */
  function drawVintageMic(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Stand base
    ctx.fillStyle = '#2B231C';
    ctx.strokeStyle = '#17120E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 108, 56, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Stem
    ctx.fillStyle = '#C99838';
    ctx.fillRect(-7, 44, 14, 64);
    ctx.strokeRect(-7, 44, 14, 64);

    // U-yoke
    ctx.strokeStyle = '#2B231C';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(0, -10, 56, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.stroke();

    // Oval pill grille head
    const grad = ctx.createLinearGradient(-38, -74, 38, 36);
    grad.addColorStop(0, '#E9C56A');
    grad.addColorStop(0.5, '#BA882D');
    grad.addColorStop(1, '#7D5714');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#1C1611';
    ctx.lineWidth = 4;
    roundRect(ctx, -38, -76, 76, 114, 38);
    ctx.fill();
    ctx.stroke();

    // Horizontal vintage grille vents
    ctx.strokeStyle = '#1C1611';
    ctx.lineWidth = 3.2;
    for (let gy = -56; gy <= 16; gy += 12) {
      const span = Math.abs(gy + 20) > 34 ? 22 : 30;
      ctx.beginPath();
      ctx.moveTo(-span, gy);
      ctx.lineTo(span, gy);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Tactile 1920s Vintage Brass Toggle Switch Box (Act 5 Hero Prop) */
  function drawBrassSwitchBox(ctx, x, y, switchProgress, t) {
    // switchProgress: 0 = ON (up), 1 = OFF (down)
    ctx.save();
    ctx.translate(x, y);

    // Heavy cream archival panel taped at top
    drawPaperCard(ctx, 0, 0, 440, 510, {
      rot: 0.015,
      fill: '#F7F0E0',
      border: '#2B231B',
      borderW: 5,
      shadowBlur: 32,
      shadowY: 16,
      tapes: 'top2',
    });

    // Brass faceplate inside
    const plateGrad = ctx.createLinearGradient(-160, -180, 160, 180);
    plateGrad.addColorStop(0, '#E3BE69');
    plateGrad.addColorStop(0.5, '#C09035');
    plateGrad.addColorStop(1, '#8C6219');
    ctx.fillStyle = plateGrad;
    ctx.strokeStyle = '#2B2012';
    ctx.lineWidth = 4;
    roundRect(ctx, -162, -195, 324, 390, 12);
    ctx.fill();
    ctx.stroke();

    // 4 Corner slotted brass screws
    [[-136, -168], [136, -168], [-136, 168], [136, 168]].forEach(([sx, sy]) => {
      ctx.fillStyle = '#6D4B12';
      ctx.beginPath();
      ctx.arc(sx, sy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2B2012';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(sx - 6, sy - 4); ctx.lineTo(sx + 6, sy + 4);
      ctx.stroke();
    });

    // Top nameplate
    ctx.fillStyle = '#1B1917';
    roundRect(ctx, -118, -168, 236, 44, 4);
    ctx.fill();
    ctx.fillStyle = '#F5E8C8';
    ctx.font = '800 22px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('聚光灯总闸', 0, -145);

    // Status Indicator Lamp (crimson ON -> muted charcoal OFF)
    const isOff = switchProgress > 0.5;
    ctx.save();
    ctx.translate(0, -86);
    if (!isOff) {
      const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
      glow.addColorStop(0, 'rgba(255, 110, 70, 0.95)');
      glow.addColorStop(1, 'rgba(255, 80, 40, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = isOff ? '#3F3A34' : '#E03426';
    ctx.strokeStyle = '#1F1812';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // ON / OFF embossed labels
    ctx.font = '900 28px "DIN Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = !isOff ? '#8C1515' : '#5E471C';
    ctx.fillText('ON', 0, -34);
    ctx.fillStyle = isOff ? '#145D35' : '#5E471C';
    ctx.fillText('OFF', 0, 156);

    // Recessed vertical toggle slot
    ctx.fillStyle = '#1E1813';
    roundRect(ctx, -28, -6, 56, 126, 28);
    ctx.fill();
    ctx.strokeStyle = '#5C4012';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Mechanical toggle lever arm + chunky ivory/brass knob moving UP (ON) -> DOWN (OFF)
    const leverY = lerp(18, 96, easeInOutCubic(switchProgress));
    ctx.strokeStyle = '#4B3615';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 56);
    ctx.lineTo(0, leverY);
    ctx.stroke();

    ctx.shadowColor = 'rgba(15, 9, 4, 0.45)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 6;
    const knobGrad = ctx.createRadialGradient(-8, leverY - 8, 4, 0, leverY, 34);
    knobGrad.addColorStop(0, isOff ? '#36A868' : '#E84A3C');
    knobGrad.addColorStop(0.65, isOff ? '#1D7A46' : '#B91C1C');
    knobGrad.addColorStop(1, isOff ? '#124D2B' : '#781010');
    ctx.fillStyle = knobGrad;
    ctx.beginPath();
    ctx.arc(0, leverY, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#FAF5E8';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.restore();
  }

  /** Vintage Brass Sunburst Emblem for Finale Quote Card Top */
  function drawDaylightEmblem(ctx, x, y, r, t, scale = 1) {
    if (scale <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.save();
    ctx.rotate(t * 0.20);
    ctx.shadowColor = 'rgba(26, 15, 6, 0.36)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 7;
    const spikes = 16;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const rad = i % 2 === 0 ? r * 1.35 : r * 1.02;
      const a = (i * Math.PI) / spikes;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = '#F2CF6E';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#FAF2DC';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.restore();

    // Inner emerald disc: LIGHTS OFF
    ctx.fillStyle = '#1D7A46';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.90, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FAF2DC';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#FAF5E8';
    ctx.font = '900 28px "DIN Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LIGHTS', 0, -14);
    ctx.fillStyle = '#F5CC59';
    ctx.font = '900 34px "DIN Condensed", sans-serif';
    ctx.fillText('OFF', 0, 18);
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
    ctx.fillText('EP.02', -142, 2);
    ctx.fillStyle = '#BFB39E';
    ctx.fillRect(-84, -12, 2, 24);
    ctx.font = '800 21px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
    ctx.fillStyle = '#201C18';
    ctx.fillText(actLabel, -70, 1);
    ctx.restore();
    drawTape(ctx, 210, 34, 80, 20, 0.06, 0.58);
  }

  function drawSubtitleStrip(ctx, t, data) {
    // Hide subtitle strip on final Quote Card where the exact quote IS the hero poster!
    if (t >= data.beats.no_audience - 0.12) return;
    const sub = data.subtitles.find((s) => t >= s.start - 0.06 && t <= s.end + 0.08);
    if (!sub) return;

    const fadeIn = invLerp(sub.start - 0.06, sub.start + 0.11, t);
    const fadeOut = 1 - invLerp(sub.end - 0.05, sub.end + 0.08, t);
    const alpha = clamp(Math.min(fadeIn, fadeOut));
    if (alpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = alpha;
    const yOff = (1 - easeOutCubic(fadeIn)) * 10;
    ctx.translate(W / 2, 996 + yOff);
    ctx.rotate(-0.004);

    ctx.font = '900 32px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
    const zhW = ctx.measureText(sub.zh).width;
    ctx.font = '18px "Georgia", serif';
    const enW = ctx.measureText(sub.en).width;
    const boxW = Math.min(1720, Math.max(880, Math.max(zhW, enW) + 106));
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
  // ACT 1: FRAME-0 ZERO-FADE SPOTLIGHT HOOK (0.00s -> 9.29s)
  // =========================================================================
  function renderAct1(ctx, t, assets, b) {
    const fadeOut = 1 - invLerp(b.act2_start - 0.16, b.act2_start + 0.08, t);
    if (fadeOut <= 0.01) return;

    ctx.save();
    const shake = screenShake(t, b.all_staring, 0.30, 8);
    ctx.translate(shake.x, shake.y);
    ctx.globalAlpha = fadeOut;

    // 1. Moody theatrical spotlight dimming ALREADY ACTIVE AT t = 0.00s!
    const eyesFocus = invLerp(b.all_staring - 0.1, b.all_staring + 0.5, t);
    const holeRadius = lerp(395, 295, easeOutCubic(eyesFocus));
    drawTheatreDimming(ctx, 960, 585, holeRadius, lerp(0.58, 0.72, eyesFocus));

    // 2. Flanking oblivious bystanders in outer dimness (fade out smoothly when dinner/coffee cards enter)
    const sideCardsIn = invLerp(b.dinner_slip - 0.12, b.dinner_slip + 0.25, t);
    const bystanderAlpha = (1 - sideCardsIn) * 0.68;
    if (bystanderAlpha > 0.02) {
      drawCutoutImage(ctx, assets.passerby, 340, 685, 340, {
        rot: -0.05 + paperWiggle(t, 2, 0.008),
        alpha: bystanderAlpha,
      });
      drawCutoutImage(ctx, assets.passerby, 1580, 685, 340, {
        rot: 0.05 + paperWiggle(t, 3, 0.008),
        flipX: true,
        alpha: bystanderAlpha,
      });
    }

    // 3. Massive warm golden volumetric beam pouring straight from the Fresnel spotlight lens!
    const flicker = t < 0.18 ? 0.84 + 0.16 * Math.sin(t * 75) : 1.0;
    const beamSpread = lerp(540, 430, easeOutCubic(eyesFocus));
    drawSpotlightBeam(ctx, 326, 276, 960, 765, beamSpread, flicker, {
      coreAlpha: lerp(0.44, 0.54, eyesFocus),
      poolRy: 58,
    });

    // 4. Vintage Fresnel Spotlight Engraving Cutout perched top-left (already live at t=0.00s!)
    drawCutoutImage(ctx, assets.spotlight, 275, 275, 265, {
      rot: 0.05 + paperWiggle(t, 1, 0.006),
      shadowY: 14,
    });

    // 5. Center Shocked Hero Portrait ALREADY LIVE AT t = 0.00s!
    const heroScale = 1 + 0.03 * easeOutCubic(eyesFocus);
    drawCutoutImage(ctx, assets.shocked, 960, 595, 435, {
      rot: paperWiggle(t, 5, 0.015),
      scale: heroScale,
      shadowY: 18,
    });
    drawInkSweatDrops(ctx, 1086, 445, t);

    // 6. Frame-0 Bold Hook Headline ALREADY VISIBLE AT t = 0.00s! (Top-center-right, clear of lamp & portrait)
    const pPunch = invLerp(b.nobody_rem, b.nobody_rem + 0.25, t);
    const punchScale = 1 + 0.045 * Math.sin(clamp(pPunch) * Math.PI);
    ctx.save();
    ctx.translate(1095, 212);

    // Line 1: Jet ink editorial bar
    drawPaperCard(ctx, 0, -44, 670, 78, {
      rot: -0.012,
      fill: '#1B1917',
      border: '#FAF5E8',
      borderW: 3.5,
      shadowBlur: 18,
    });
    ctx.save();
    ctx.rotate(-0.012);
    ctx.fillStyle = '#FAF5E8';
    ctx.font = '900 48px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('你尴尬了一整晚的事', 0, -42);
    ctx.restore();

    // Line 2: Crimson tension punchline bar
    ctx.save();
    ctx.translate(32, 46);
    ctx.rotate(0.014);
    ctx.scale(punchScale, punchScale);
    drawPaperCard(ctx, 0, 0, 620, 86, {
      fill: '#B91C1C',
      border: '#F5CC59',
      borderW: 4,
      shadowBlur: 22,
    });
    ctx.fillStyle = '#FAF5E8';
    ctx.font = '900 54px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('其实根本没人记得', 0, 2);
    // Warm golden highlight underline sweeps right on "其实根本没人记得"
    const uLine = easeOutCubic(invLerp(b.nobody_rem, b.nobody_rem + 0.45, t));
    if (uLine > 0.02) {
      ctx.fillStyle = '#F5CC59';
      ctx.fillRect(-250, 31, 500 * uLine, 6);
    }
    ctx.restore();
    ctx.restore();

    // 7. Beat 2 (t_dinner_slip): Left Vintage Card — "饭局上说错一句话"
    const pDinner = springPop(t, b.dinner_slip - 0.06, 0.38);
    if (pDinner > 0.01) {
      ctx.save();
      ctx.translate(318, lerp(820, 625, clamp(pDinner)));
      ctx.scale(clamp(pDinner, 0, 1.05), clamp(pDinner, 0, 1.05));
      drawPaperCard(ctx, 0, 0, 355, 268, { rot: -0.04, tapes: 'top1', border: '#2A221A', borderW: 3.5 });
      // Cracked vintage speech bubble icon
      ctx.save();
      ctx.translate(0, -32);
      ctx.fillStyle = '#FAF5E8';
      ctx.strokeStyle = '#1D1814';
      ctx.lineWidth = 4;
      roundRect(ctx, -104, -52, 208, 92, 18);
      ctx.fill();
      ctx.stroke();
      // Speech tail
      ctx.beginPath();
      ctx.moveTo(-22, 40); ctx.lineTo(-40, 64); ctx.lineTo(10, 40);
      ctx.fill(); ctx.stroke();
      // Jagged crimson crack across speech bubble
      ctx.strokeStyle = '#B91C1C';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-24, -52); ctx.lineTo(-8, -14); ctx.lineTo(-22, 6); ctx.lineTo(6, 40);
      ctx.stroke();
      ctx.fillStyle = '#1D1814';
      ctx.font = '900 30px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('“说错话…”', 4, -4);
      ctx.restore();
      ctx.fillStyle = '#B91C1C';
      ctx.font = '900 26px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('饭局口误 · 瞬间社死', 0, 86);
      ctx.restore();
    }

    // 8. Beat 3 (t_coffee_stain): Right Vintage Card — "衬衫滴了块咖啡"
    const pCoffee = springPop(t, b.coffee_stain - 0.06, 0.38);
    if (pCoffee > 0.01) {
      ctx.save();
      ctx.translate(1602, lerp(820, 625, clamp(pCoffee)));
      ctx.scale(clamp(pCoffee, 0, 1.05), clamp(pCoffee, 0, 1.05));
      drawPaperCard(ctx, 0, 0, 355, 268, { rot: 0.04, tapes: 'top1', border: '#2A221A', borderW: 3.5 });
      // Crisp white collared shirt illustration
      ctx.save();
      ctx.translate(0, -28);
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#1D1814';
      ctx.lineWidth = 3.5;
      roundRect(ctx, -90, -58, 180, 122, 10);
      ctx.fill();
      ctx.stroke();
      // Shirt collar V + buttons
      ctx.beginPath();
      ctx.moveTo(-44, -58); ctx.lineTo(0, -16); ctx.lineTo(44, -58);
      ctx.moveTo(0, -16); ctx.lineTo(0, 64);
      ctx.stroke();
      // Animated espresso stain splattering right on "咖啡"!
      const splat = easeOutCubic(invLerp(b.coffee_stain + 0.14, b.coffee_stain + 0.50, t));
      if (splat > 0.01) {
        ctx.save();
        ctx.translate(30, 14);
        ctx.scale(splat, splat);
        ctx.fillStyle = 'rgba(104, 58, 26, 0.86)';
        ctx.beginPath();
        ctx.arc(0, 0, 23, 0, Math.PI * 2);
        ctx.arc(17, -9, 10, 0, Math.PI * 2);
        ctx.arc(-13, 13, 9, 0, Math.PI * 2);
        ctx.arc(13, 17, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(72, 36, 12, 0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 27, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      ctx.fillStyle = '#683A1A';
      ctx.font = '900 26px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('白衬衫滴上咖啡渍', 0, 86);
      ctx.restore();
    }

    // 9. Beat 4 (t_all_staring): Semicircle of Engraved Watching Eyes blinking open cleanly clear of side cards!
    if (t >= b.all_staring - 0.15) {
      const eyeCoords = [
        [665, 405, 42], [1255, 405, 42],
        [625, 550, 45], [1295, 550, 45],
        [665, 695, 40], [1255, 695, 40],
      ];
      eyeCoords.forEach(([ex, ey, er], idx) => {
        const pEye = invLerp(b.all_staring - 0.1 + idx * 0.06, b.all_staring + 0.18 + idx * 0.06, t);
        drawEngravedEye(ctx, ex, ey, er, 960, 550, pEye);
      });
    }

    ctx.restore();
  }

  // =========================================================================
  // ACT 2: CORNELL EMBARRASSING T-SHIRT EXPERIMENT (9.29s -> 21.01s)
  // =========================================================================
  function renderAct2(ctx, t, assets, b, opts = {}) {
    const fadeIn = invLerp(b.act2_start - 0.10, b.act2_start + 0.18, t);
    const fadeOut = 1 - invLerp(b.act3_start - 0.18, b.act3_start + 0.08, t);
    const alpha = clamp(Math.min(fadeIn, fadeOut));
    if (alpha <= 0.01) return;

    ctx.save();
    const shake = screenShake(t, b.only_23 + 0.20, 0.28, 10);
    ctx.translate(shake.x, shake.y);
    ctx.globalAlpha = alpha;

    // Top archival study banner
    const pBanner = springPop(t, b.act2_start - 0.05, 0.36);
    ctx.save();
    ctx.translate(W / 2, 168);
    ctx.scale(clamp(pBanner, 0, 1.03), clamp(pBanner, 0, 1.03));
    drawPaperCard(ctx, 0, 0, 960, 82, { rot: -0.008, fill: '#1B1917', border: '#F2CF6E', borderW: 3.5, shadowBlur: 18 });
    ctx.fillStyle = '#F2CF6E';
    ctx.font = '800 28px "DIN Condensed", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('CORNELL UNIV. 2000', -440, 2);
    ctx.fillStyle = '#6B5E4E';
    ctx.fillRect(-208, -18, 2.5, 36);
    ctx.fillStyle = '#FAF5E8';
    ctx.font = '900 34px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
    ctx.fillText('康奈尔大学「浮夸短袖」经典实验', -182, 1);
    ctx.restore();

    // Transition smoothly between Phase 2A (Setup: Shirt + Classroom) and Phase 2B (50% vs 23% Data Board)
    const pPhaseB = easeInOutCubic(invLerp(b.guess_half - 0.85, b.guess_half - 0.35, t));

    // --- PHASE 2A: Goofy T-shirt + Classroom Bystanders ---
    if (pPhaseB < 0.99) {
      ctx.save();
      ctx.globalAlpha *= (1 - pPhaseB);

      // Left Card: Goofy Big-Head Vintage T-Shirt
      const pShirt = springPop(t, b.shirt_in - 0.25, 0.42);
      if (pShirt > 0.01) {
        ctx.save();
        ctx.translate(545, 555);
        drawPaperCard(ctx, 0, 0, 560, 530, { rot: -0.02, tapes: 'top2', border: '#2D241C', borderW: 4 });
        drawGoofyVintageTShirt(ctx, 0, -24, clamp(pShirt, 0, 1.04) * 0.96, t);
        drawStamp(ctx, 130, 185, '浮夸大头像短袖', {
          bg: '#B91C1C', fg: '#FAF5E8', border: '#FAF5E8', rot: -0.07, fontSize: 26, scale: clamp(pShirt, 0, 1.04),
        });
        ctx.restore();
      }

      // Right Card: Classroom of absorbed students + "?" prompt
      const pRoom = springPop(t, b.guess_howmany - 0.55, 0.42);
      if (pRoom > 0.01) {
        ctx.save();
        ctx.translate(1310, 555);
        ctx.scale(clamp(pRoom, 0, 1.03), clamp(pRoom, 0, 1.03));
        drawPaperCard(ctx, 0, 0, 720, 530, { rot: 0.015, tapes: 'top2', border: '#2D241C', borderW: 4 });

        ctx.fillStyle = '#5C4F40';
        ctx.font = '800 22px "DIN Condensed", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('CLASSROOM · 教室里的同学们', 0, -220);

        // 2x3 grid of tiny absorbed classmates looking down at notebooks
        const cols = [-210, 0, 210];
        const rows = [-65, 110];
        rows.forEach((ry, ri) => {
          cols.forEach((cx, ci) => {
            drawCutoutImage(ctx, assets.passerby, cx, ry, 165, {
              flipX: (ri + ci) % 2 === 1,
              rot: paperWiggle(t, 10 + ri * 3 + ci, 0.012),
              shadowY: 8,
            });
          });
        });

        // Bold question ribbon across bottom of classroom card
        const pQ = springPop(t, b.guess_howmany - 0.08, 0.34);
        if (pQ > 0.01) {
          drawStamp(ctx, 0, 212, '猜猜：有多少人注意到了？', {
            bg: '#1B1917', fg: '#F5CC59', border: '#F5CC59', rot: -0.02, fontSize: 30, scale: clamp(pQ, 0, 1.05),
          });
        }
        ctx.restore();
      }
      ctx.restore();
    }

    // --- PHASE 2B: Clean High-Impact 50% vs 23% Vintage Comparison Board ---
    if (pPhaseB > 0.01) {
      ctx.save();
      ctx.globalAlpha *= pPhaseB;
      ctx.translate(W / 2, 560);

      // Large crisp archival dossier card
      drawPaperCard(ctx, 0, 0, 1480, 565, {
        rot: -0.005,
        fill: '#FAF5E8',
        border: '#2B221A',
        borderW: 4.5,
        tapes: 'corners4',
      });

      // Miniature goofy T-shirt pinned neatly at left edge as visual anchor
      drawGoofyVintageTShirt(ctx, -535, 18, 0.66, t);
      ctx.fillStyle = '#594D3F';
      ctx.font = '800 22px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('实验道具 · 浮夸短袖', -535, 180);

      // Divider rule
      ctx.strokeStyle = '#D9CEB8';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.moveTo(-345, -220); ctx.lineTo(-345, 225);
      ctx.stroke();
      ctx.setLineDash([]);

      // Horizontal baseline for the two comparison bars
      const baseY = 170;
      const maxBarH = 310;
      ctx.strokeStyle = '#2B221A';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-270, baseY); ctx.lineTo(660, baseY);
      ctx.stroke();

      // Subtle reference horizontal ticks (25%, 50%)
      [25, 50].forEach((pct) => {
        const ty = baseY - (pct / 60) * maxBarH;
        ctx.strokeStyle = 'rgba(90, 75, 58, 0.22)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(-270, ty); ctx.lineTo(660, ty);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#8A7B68';
        ctx.font = '700 20px "DIN Condensed", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(`${pct}%`, -282, ty + 6);
      });

      // Support interactive Vibe slider override for perceived % if provided!
      const perceivedTarget = typeof opts.perceivedPct === 'number' ? opts.perceivedPct : 50;
      const pBarLeft = easeOutCubic(invLerp(b.guess_half - 0.30, b.guess_half + 0.35, t));
      const valLeft = perceivedTarget * pBarLeft;
      const hLeft = (valLeft / 60) * maxBarH;
      const xLeft = -65;
      const barW = 220;

      // Left Crimson Bar: 50% (Perceived)
      if (hLeft > 2) {
        ctx.save();
        ctx.fillStyle = '#B91C1C';
        ctx.strokeStyle = '#1E1813';
        ctx.lineWidth = 3.5;
        roundRect(ctx, xLeft - barW / 2, baseY - hLeft, barW, hLeft, 6);
        ctx.fill();
        ctx.stroke();
        // Diagonal vintage woodcut hatch lines on crimson bar
        ctx.clip();
        ctx.strokeStyle = 'rgba(255, 235, 210, 0.16)';
        ctx.lineWidth = 3;
        for (let hx = -300; hx < 400; hx += 18) {
          ctx.beginPath();
          ctx.moveTo(xLeft + hx, baseY);
          ctx.lineTo(xLeft + hx + 180, baseY - 360);
          ctx.stroke();
        }
        ctx.restore();

        // Big numeric readout above left bar
        ctx.fillStyle = '#B91C1C';
        ctx.font = '900 72px "DIN Condensed", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${Math.round(valLeft)}%`, xLeft, baseY - hLeft - 24);
      }
      ctx.fillStyle = '#1E1813';
      ctx.font = '900 30px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('你以为注意到的', xLeft, baseY + 42);

      // Right Emerald Bar: 23% (Actual)
      const pBarRight = easeOutCubic(invLerp(b.actual_stat, b.only_23 + 0.30, t));
      const valRight = 23 * pBarRight;
      const hRight = (valRight / 60) * maxBarH;
      const xRight = 415;

      if (hRight > 2) {
        ctx.save();
        ctx.fillStyle = '#1D7A46';
        ctx.strokeStyle = '#1E1813';
        ctx.lineWidth = 3.5;
        roundRect(ctx, xRight - barW / 2, baseY - hRight, barW, hRight, 6);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = '#1D7A46';
        ctx.font = '900 72px "DIN Condensed", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${Math.round(valRight)}%`, xRight, baseY - hRight - 24);
      }
      ctx.fillStyle = '#1E1813';
      ctx.font = '900 30px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('实际统计结果', xRight, baseY + 42);

      // Verdict Stamp slamming onto the huge gap!
      const pStamp = springPop(t, b.only_23 + 0.16, 0.34);
      if (pStamp > 0.01) {
        // Dashed red drop guide from 50% top across to 23% column
        const y50 = baseY - (perceivedTarget / 60) * maxBarH;
        const y23 = baseY - (23 / 60) * maxBarH;
        ctx.strokeStyle = '#B91C1C';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(xLeft + barW / 2 + 12, y50);
        ctx.lineTo(xRight, y50);
        ctx.stroke();
        ctx.setLineDash([]);

        drawStamp(ctx, 180, (y50 + y23) / 2 - 42, '不到一半！', {
          bg: '#B91C1C', fg: '#FAF5E8', border: '#F5CC59', rot: -0.10, fontSize: 38, scale: clamp(pStamp, 0, 1.08),
        });
      }

      // Academic footnote cleanly bottom-right
      ctx.fillStyle = '#857867';
      ctx.font = 'italic 17px "Georgia", serif';
      ctx.textAlign = 'right';
      ctx.fillText('Source: Gilovich, Medvec & Savitsky (2000), Cornell University', 690, 256);

      ctx.restore();
    }

    ctx.restore();
  }

  // =========================================================================
  // ACT 3: CONCEPT NAMING + THE SIGNATURE ZOOM-OUT CROWD TWIST (21.01s -> 33.64s)
  // =========================================================================
  function renderAct3(ctx, t, assets, b) {
    const fadeIn = invLerp(b.act3_start - 0.10, b.act3_start + 0.16, t);
    const fadeOut = 1 - invLerp(b.act4_start - 0.18, b.act4_start + 0.08, t);
    const alpha = clamp(Math.min(fadeIn, fadeOut));
    if (alpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = alpha;

    // Camera zoom-out transition right on "可真相既扎心又解压"
    const pTwist = easeInOutCubic(invLerp(b.truth_twist - 0.05, b.everyone_lights + 0.35, t));

    // Moody dark theatre wash — stays dark around center during Phase 3A, widens into panoramic theatre in 3B!
    ctx.fillStyle = `rgba(18, 13, 9, ${lerp(0.56, 0.72, pTwist)})`;
    ctx.fillRect(0, 0, W, H);

    // --- Top Banner (Swaps smoothly from Concept Seal -> Twist Punchline) ---
    ctx.save();
    ctx.translate(W / 2, 162);
    if (pTwist < 0.5) {
      const pSeal = springPop(t, b.spotlight_name - 0.10, 0.38);
      ctx.globalAlpha *= (1 - pTwist * 2);
      ctx.scale(clamp(pSeal, 0, 1.05), clamp(pSeal, 0, 1.05));
      drawPaperCard(ctx, 0, 0, 860, 102, { rot: -0.01, fill: '#B91C1C', border: '#F5CC59', borderW: 4.5, shadowBlur: 24 });
      ctx.fillStyle = '#FAF5E8';
      ctx.font = '900 54px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('聚光灯效应', -160, 2);
      ctx.fillStyle = '#F5CC59';
      ctx.fillRect(28, -24, 3, 48);
      ctx.font = '900 34px "DIN Condensed", sans-serif';
      ctx.fillText('SPOTLIGHT EFFECT', 208, 4);
    } else {
      const a2 = clamp((pTwist - 0.5) * 2);
      ctx.globalAlpha *= a2;
      drawPaperCard(ctx, 0, 0, 980, 92, { rot: 0.008, fill: '#1B1917', border: '#F5CC59', borderW: 4, shadowBlur: 24 });
      ctx.fillStyle = '#FAF5E8';
      ctx.font = '900 44px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('身边的每个人，都在忙着', -142, 2);
      ctx.fillStyle = '#F5CC59';
      ctx.fillText('「给自己打光」', 268, 2);
    }
    ctx.restore();

    // --- Panoramic Crowd Members (7 people across the theatre floor, zero overlap!) ---
    const crowdSlots = [
      // Back row (2 flanking, neatly high & well clear of front row)
      { x: 425,  y: 445, h: 205, flip: false, delay: 0.10, thought: '发型乱了吗？', seed: 21 },
      { x: 1495, y: 445, h: 205, flip: true,  delay: 0.35, thought: '鞋是不是脏了？', seed: 22 },
      // Front flanking (4 people, cleanly spaced horizontally)
      { x: 195,  y: 740, h: 245, flip: false, delay: 0.60, thought: '刚才说错话了…', seed: 23 },
      { x: 615,  y: 705, h: 245, flip: true,  delay: 0.85, thought: '衣服起皱了！', seed: 24 },
      { x: 1305, y: 705, h: 245, flip: false, delay: 1.05, thought: '待会怎么发言？', seed: 25 },
      { x: 1725, y: 740, h: 245, flip: true,  delay: 1.25, thought: '脸上长痘了吗？', seed: 26 },
    ];

    // Draw back & flanking crowd during/after zoom-out!
    if (pTwist > 0.02) {
      crowdSlots.forEach((slot) => {
        const popT = b.everyone_lights + slot.delay;
        const pLight = easeOutCubic(invLerp(popT, popT + 0.38, t));

        // Private golden cone strictly illuminating ONLY this person's own head!
        if (pLight > 0.02) {
          const lampY = slot.y - slot.h * 1.12;
          drawSpotlightBeam(ctx, slot.x, lampY + 14, slot.x, slot.y + slot.h * 0.42, slot.h * 1.05, pLight * pTwist, {
            coreAlpha: 0.44,
            poolRy: 26,
          });
          // Small vintage overhead lamp silhouette housing
          ctx.save();
          ctx.globalAlpha *= pLight * pTwist;
          ctx.fillStyle = '#2B231B';
          ctx.strokeStyle = '#F5CC59';
          ctx.lineWidth = 2.5;
          roundRect(ctx, slot.x - 24, lampY - 12, 48, 26, 6);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Bystander paper cutout (dim before their light clicks on, bright warm when lit!)
        drawCutoutImage(ctx, assets.passerby, slot.x, slot.y, slot.h, {
          flipX: slot.flip,
          rot: paperWiggle(t, slot.seed, 0.011),
          alpha: pTwist * lerp(0.32, 1.0, pLight),
          shadowY: 12,
        });

        // Crisp self-absorbed mini thought pill floating neatly inside their private beam above head
        if (pLight > 0.35) {
          const pTag = invLerp(0.35, 1.0, pLight);
          ctx.save();
          ctx.globalAlpha *= pTag * pTwist;
          const ty = slot.y - slot.h * 0.68;
          ctx.font = '800 20px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
          const tw = ctx.measureText(slot.thought).width + 28;
          drawPaperCard(ctx, slot.x, ty, tw, 36, { fill: '#FAF5E8', border: '#D49E35', borderW: 2.5, shadowBlur: 10, shadowY: 4 });
          ctx.fillStyle = '#231D16';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(slot.thought, slot.x, ty + 1);
          ctx.restore();
        }
      });
    }

    // --- Center Protagonist + Hero Overhead Spotlight (Zooms from BIG center stage -> equal-sized member of the crowd!) ---
    const centerY = lerp(635, 650, pTwist);
    const centerH = lerp(420, 275, pTwist);
    const beamTopX = lerp(572, 960, pTwist);
    const beamTopY = lerp(374, 344, pTwist);
    const beamW = lerp(530, 295, pTwist);

    // Center golden spotlight beam
    const pBeamOn = invLerp(b.act3_start + 0.2, b.center_stage + 0.4, t);
    drawSpotlightBeam(ctx, beamTopX, beamTopY, 960, centerY + centerH * 0.42, beamW, lerp(0.85, 1.0, pBeamOn), {
      coreAlpha: 0.48,
      poolRy: lerp(46, 28, pTwist),
    });

    // Spotlight lamp sits cleanly below the red banner in 3A, transitioning into compact overhead lamp in 3B
    if (pTwist < 0.85) {
      drawCutoutImage(ctx, assets.spotlight, lerp(525, 895, pTwist), lerp(368, 330, pTwist), lerp(225, 120, pTwist), {
        rot: 0.06,
        alpha: 1 - pTwist,
        shadowY: 12,
      });
    } else {
      ctx.save();
      ctx.globalAlpha *= invLerp(0.7, 1.0, pTwist);
      ctx.fillStyle = '#2B231B';
      ctx.strokeStyle = '#F5CC59';
      ctx.lineWidth = 2.5;
      roundRect(ctx, 960 - 26, 326, 52, 28, 6);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Protagonist cutout
    drawCutoutImage(ctx, assets.shocked, 960, centerY, centerH, {
      rot: paperWiggle(t, 30, 0.013),
      shadowY: lerp(18, 12, pTwist),
    });

    // Label under protagonist: "你以为的舞台中心" -> flips to "你（也只照着自己）"
    if (pTwist < 0.45 && t >= b.center_stage - 0.2) {
      const pLbl = springPop(t, b.center_stage - 0.15, 0.34);
      drawStamp(ctx, 960, 855, '你以为的「舞台中心」', {
        bg: '#1B1917', fg: '#F5CC59', border: '#F5CC59', rot: 0, fontSize: 28, scale: clamp(pLbl, 0, 1.05) * (1 - pTwist * 2.2),
      });
    } else if (pTwist > 0.65) {
      const pMe = invLerp(0.65, 1.0, pTwist);
      drawStamp(ctx, 960, 845, '其实谁也没照着你', {
        bg: '#1D7A46', fg: '#FAF5E8', border: '#FAF5E8', rot: 0, fontSize: 30, scale: clamp(pMe, 0, 1.05),
      });
    }

    ctx.restore();
  }

  // =========================================================================
  // ACT 4: THREE EVERYDAY INNER-FRICTION VINTAGE CARDS (33.64s -> 45.61s)
  // =========================================================================
  function renderAct4(ctx, t, assets, b) {
    const fadeIn = invLerp(b.act4_start - 0.10, b.act4_start + 0.16, t);
    const fadeOut = 1 - invLerp(b.act5_start - 0.18, b.act5_start + 0.08, t);
    const alpha = clamp(Math.min(fadeIn, fadeOut));
    if (alpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = alpha;

    // Top archival headline bar
    const pTop = springPop(t, b.act4_start - 0.06, 0.36);
    ctx.save();
    ctx.translate(W / 2, 168);
    ctx.scale(clamp(pTop, 0, 1.03), clamp(pTop, 0, 1.03));
    drawPaperCard(ctx, 0, 0, 920, 82, { rot: -0.008, fill: '#1B1917', border: '#FAF5E8', borderW: 3.5, shadowBlur: 18 });
    ctx.fillStyle = '#FAF5E8';
    ctx.font = '900 38px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('这束假想的灯，照出了多少日常内耗？', 0, 2);
    ctx.restore();

    const cardY = 552;
    const cardW = 490;
    const cardH = 540;

    // --- CARD 1 (Left, x=385): 朋友圈没人点赞 ---
    const pC1 = springPop(t, b.moments_post - 0.18, 0.42);
    if (pC1 > 0.01) {
      const active1 = t < b.speech_blank - 0.1 ? 1.0 : 0.88;
      ctx.save();
      ctx.translate(385, lerp(860, cardY, clamp(pC1)));
      ctx.scale(clamp(pC1, 0, 1.04), clamp(pC1, 0, 1.04));
      ctx.globalAlpha *= active1;
      drawPaperCard(ctx, 0, 0, cardW, cardH, { rot: -0.022, tapes: 'top2', border: '#2A221A', borderW: 4 });

      // Top index pill
      ctx.fillStyle = '#B91C1C';
      ctx.font = '900 24px "DIN Condensed", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('CASE 01 · MOMENTS', -205, -222);

      // Vintage polaroid post frame
      drawPaperCard(ctx, 0, -45, 340, 270, { fill: '#FFFFFF', border: '#D4C8B4', borderW: 3, shadowBlur: 10, shadowY: 5 });
      // Minimalist retro landscape sketch inside polaroid
      ctx.fillStyle = '#E6DBC6';
      ctx.fillRect(-146, -158, 292, 168);
      ctx.fillStyle = '#8C7A64';
      ctx.beginPath();
      ctx.moveTo(-146, 10); ctx.lineTo(-42, -88); ctx.lineTo(54, 10); ctx.closePath();
      ctx.moveTo(-10, 10); ctx.lineTo(74, -64); ctx.lineTo(146, 10); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#D49E35';
      ctx.beginPath();
      ctx.arc(88, -112, 22, 0, Math.PI * 2);
      ctx.fill();

      // Zero likes heart vector (pure crisp ink stroke, zero emojis!)
      ctx.save();
      ctx.translate(-92, 46);
      ctx.strokeStyle = '#7A6D5E';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.bezierCurveTo(-18, -6, -16, -22, 0, -10);
      ctx.bezierCurveTo(16, -22, 18, -6, 0, 10);
      ctx.stroke();
      ctx.fillStyle = '#7A6D5E';
      ctx.font = '900 28px "DIN Condensed", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('0 LIKES · 30 MIN AGO', 24, -2);
      ctx.restore();

      // Delete stamp slams on "忍不住想删"
      const pDel = springPop(t, b.moments_del - 0.05, 0.34);
      if (pDel > 0.01) {
        drawStamp(ctx, 82, -110, '想删掉！', {
          bg: '#B91C1C', fg: '#FAF5E8', border: '#FAF5E8', rot: 0.16, fontSize: 32, scale: clamp(pDel, 0, 1.08),
        });
      }

      // Clean card title & subcopy
      ctx.fillStyle = '#1C1814';
      ctx.font = '900 34px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('发朋友圈没人点赞', 0, 152);
      ctx.fillStyle = '#6A5D4F';
      ctx.font = '700 23px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.fillText('以为大家都在偷偷笑话', 0, 198);
      ctx.restore();
    }

    // --- CARD 2 (Center, x=960): 发言忘词两秒钟 ---
    const pC2 = springPop(t, b.speech_blank - 0.14, 0.42);
    if (pC2 > 0.01) {
      const active2 = t < b.afraid_start - 0.1 ? 1.0 : 0.88;
      ctx.save();
      ctx.translate(960, lerp(860, cardY, clamp(pC2)));
      ctx.scale(clamp(pC2, 0, 1.04), clamp(pC2, 0, 1.04));
      ctx.globalAlpha *= active2;
      drawPaperCard(ctx, 0, 0, cardW, cardH, { rot: 0.012, tapes: 'top2', border: '#2A221A', borderW: 4 });

      ctx.fillStyle = '#B91C1C';
      ctx.font = '900 24px "DIN Condensed", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('CASE 02 · PUBLIC SPEAKING', -205, -222);

      // Vintage Ribbon Mic illustration
      drawVintageMic(ctx, -95, -52, 0.95);

      // Magnified "2s BLANK" bubble on right of mic
      const pMag = springPop(t, b.speech_blank + 0.08, 0.34);
      if (pMag > 0.01) {
        drawStamp(ctx, 88, -112, '忘词 2 秒', {
          bg: '#B91C1C', fg: '#FAF5E8', border: '#F5CC59', rot: -0.06, fontSize: 32, scale: clamp(pMag, 0, 1.06),
        });
      }

      // Mini comparison ledger inside card: You vs Coworkers
      const pLed = invLerp(b.coworker_year - 0.15, b.coworker_year + 0.30, t);
      if (pLed > 0.01) {
        ctx.save();
        ctx.globalAlpha *= pLed;
        drawPaperCard(ctx, 86, 6, 224, 118, { fill: '#F1E8D6', border: '#C9B99F', borderW: 2, shadowBlur: 6, shadowY: 3 });
        ctx.textAlign = 'center';
        ctx.fillStyle = '#B91C1C';
        ctx.font = '900 22px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
        ctx.fillText('你以为：记一整年', 86, -16);
        ctx.strokeStyle = '#C9B99F';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-8, 6); ctx.lineTo(180, 6); ctx.stroke();
        ctx.fillStyle = '#1D7A46';
        ctx.fillText('同事：3秒就忘光', 86, 32);
        ctx.restore();
      }

      ctx.fillStyle = '#1C1814';
      ctx.font = '900 34px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('发言忘词两秒钟', 0, 152);
      ctx.fillStyle = '#6A5D4F';
      ctx.font = '700 23px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.fillText('脑内反复回放一万遍', 0, 198);
      ctx.restore();
    }

    // --- CARD 3 (Right, x=1535): 想做的事不敢开始 ---
    const pC3 = springPop(t, b.afraid_start - 0.14, 0.42);
    if (pC3 > 0.01) {
      ctx.save();
      ctx.translate(1535, lerp(860, cardY, clamp(pC3)));
      ctx.scale(clamp(pC3, 0, 1.04), clamp(pC3, 0, 1.04));
      drawPaperCard(ctx, 0, 0, cardW, cardH, { rot: 0.022, tapes: 'top2', border: '#2A221A', borderW: 4 });

      ctx.fillStyle = '#B91C1C';
      ctx.font = '900 24px "DIN Condensed", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('CASE 03 · FEAR OF STARTING', -205, -222);

      // Vintage Archway Stage Curtains blocking warm sunlit future behind
      ctx.save();
      ctx.translate(0, -48);
      // Warm sunlit glow behind doorway
      const doorGrad = ctx.createLinearGradient(0, -115, 0, 115);
      doorGrad.addColorStop(0, '#FDE38A');
      doorGrad.addColorStop(1, '#E6AD42');
      ctx.fillStyle = doorGrad;
      roundRect(ctx, -145, -112, 290, 224, 12);
      ctx.fill();
      ctx.strokeStyle = '#221B15';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Left & right heavy crimson velvet theatre curtains drawn closed
      ctx.fillStyle = '#8F191D';
      ctx.beginPath();
      ctx.moveTo(-145, -112); ctx.lineTo(-10, -112); ctx.quadraticCurveTo(-24, 0, -14, 112); ctx.lineTo(-145, 112); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(145, -112); ctx.lineTo(10, -112); ctx.quadraticCurveTo(24, 0, 14, 112); ctx.lineTo(145, 112); ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Subtle vertical pleat ink lines on curtains
      ctx.strokeStyle = 'rgba(30, 10, 8, 0.35)';
      ctx.lineWidth = 2.5;
      [-110, -75, -42, 42, 75, 110].forEach((px) => {
        ctx.beginPath(); ctx.moveTo(px, -108); ctx.lineTo(px, 108); ctx.stroke();
      });

      // Red wax seal / stamp holding curtains closed on "怕别人看笑话"
      const pSeal = springPop(t, b.afraid_laugh - 0.08, 0.34);
      if (pSeal > 0.01) {
        drawStamp(ctx, 0, 4, '怕看笑话', {
          bg: '#1B1917', fg: '#F5CC59', border: '#F5CC59', rot: -0.08, fontSize: 32, scale: clamp(pSeal, 0, 1.08),
        });
      }
      ctx.restore();

      ctx.fillStyle = '#1C1814';
      ctx.font = '900 34px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('想做的事不敢开始', 0, 152);
      ctx.fillStyle = '#6A5D4F';
      ctx.font = '700 23px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
      ctx.fillText('被假想的观众拦在门外', 0, 198);
      ctx.restore();
    }

    ctx.restore();
  }

  // =========================================================================
  // ACT 5: BRASS BREAKER SWITCH OFF + DAYLIGHT QUOTE FINALE (45.61s -> end)
  // =========================================================================
  function renderAct5(ctx, t, assets, b, opts = {}) {
    const fadeIn = invLerp(b.act5_start - 0.10, b.act5_start + 0.16, t);
    if (fadeIn <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = fadeIn;

    // Interactive override in Vibe HTML: opts.forceLightsOff = true/false/null
    const autoSwitch = easeInOutCubic(invLerp(b.switch_off_word - 0.08, b.switch_off_word + 0.24, t));
    const sw = typeof opts.forceLightsOff === 'boolean' ? (opts.forceLightsOff ? 1 : 0) : autoSwitch;

    // Warm theatrical dimming vanishes as the brass breaker flips OFF -> bright cozy natural daylight!
    const dimLevel = (1 - sw) * 0.36;
    if (dimLevel > 0.01) {
      drawTheatreDimming(ctx, 640, 515, 520, dimLevel);
    }
    if (sw > 0.02) {
      // Soft golden sunlit daylight radial wash
      const sunGrad = ctx.createRadialGradient(W / 2, 220, 100, W / 2, H / 2, 1250);
      sunGrad.addColorStop(0, `rgba(255, 248, 226, ${0.30 * sw})`);
      sunGrad.addColorStop(1, `rgba(255, 240, 200, ${0.06 * sw})`);
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, W, H);
    }

    const tQuoteStart = b.no_audience - 0.16;
    const pSwitchOut = 1 - invLerp(tQuoteStart - 0.10, tQuoteStart + 0.22, t);

    // --- PART A: Reflection Question Card + Heavy Brass Toggle Switch Box ---
    if (pSwitchOut > 0.01) {
      const shake = screenShake(t, b.switch_off_word - 0.02, 0.22, 8);
      ctx.save();
      ctx.translate(shake.x, shake.y);
      ctx.globalAlpha *= pSwitchOut;

      // Left: Archival Reflection Note Card
      const pNote = springPop(t, b.act5_start - 0.04, 0.40);
      ctx.save();
      ctx.translate(615, 515);
      ctx.scale(clamp(pNote, 0, 1.03), clamp(pNote, 0, 1.03));
      drawPaperCard(ctx, 0, 0, 820, 480, { rot: -0.015, tapes: 'top2', border: '#2A221A', borderW: 4.5 });

      // Ruled notebook lines
      ctx.strokeStyle = 'rgba(130, 115, 95, 0.22)';
      ctx.lineWidth = 1.5;
      for (let ly = -120; ly <= 165; ly += 56) {
        ctx.beginPath(); ctx.moveTo(-360, ly); ctx.lineTo(360, ly); ctx.stroke();
      }

      ctx.fillStyle = '#B91C1C';
      ctx.font = '900 24px "DIN Condensed", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('ANTI-ANXIETY CHECK · 破局自问', -352, -172);

      // Question text pops on "你记得别人上周出过的丑吗"
      const pAsk = easeOutCubic(invLerp(b.ask_q - 0.18, b.ask_q + 0.28, t));
      if (pAsk > 0.01) {
        ctx.save();
        ctx.globalAlpha *= pAsk;
        ctx.fillStyle = '#1B1815';
        ctx.font = '900 50px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('“你记得别人上周', 0, -48);
        ctx.fillText('出过的丑吗？”', 0, 34);
        ctx.restore();
      }

      // Answer stamp slams on "不记得吧"
      const pAns = springPop(t, b.dont_rem - 0.05, 0.34);
      if (pAns > 0.01) {
        drawStamp(ctx, 165, 146, '不记得吧。', {
          bg: '#1D7A46', fg: '#FAF5E8', border: '#FAF5E8', rot: -0.06, fontSize: 36, scale: clamp(pAns, 0, 1.08),
        });
      }
      ctx.restore();

      // Right: Heavy Brass Breaker Switch Box
      const pBox = springPop(t, b.act5_start + 0.10, 0.42);
      ctx.save();
      ctx.translate(1390, 515);
      ctx.scale(clamp(pBox, 0, 1.03), clamp(pBox, 0, 1.03));
      drawBrassSwitchBox(ctx, 0, 0, sw, t);
      ctx.restore();

      // Victorian Engraving Hand glides in from right to flip the switch OFF!
      const pHand = easeOutCubic(invLerp(b.switch_off_phrase - 0.10, b.switch_off_word + 0.05, t));
      if (pHand > 0.01) {
        const hx = lerp(1980, 1565, pHand);
        const hy = lerp(525, 610, sw);
        drawCutoutImage(ctx, assets.hand, hx, hy, 145, {
          flipX: true,
          rot: lerp(0.08, -0.14, sw),
          shadowY: 14,
        });
      }

      ctx.restore();
    }

    // --- PART B: ICONIC SERIES DAYLIGHT QUOTE FINALE CARD (Signature Homage to EP.01!) ---
    if (t >= tQuoteStart) {
      const pCard = springPop(t, tQuoteStart, 0.48);
      const gentleZoom = 1 + 0.025 * easeOutCubic(invLerp(b.no_audience, b.vo_end + 1.5, t));
      ctx.save();
      ctx.translate(W / 2, H / 2 + 22);
      ctx.scale(clamp(pCard, 0, 1.03) * gentleZoom, clamp(pCard, 0, 1.03) * gentleZoom);

      // Large crisp cream cotton paper card taped at all 4 corners!
      drawPaperCard(ctx, 0, 0, 1460, 640, {
        rot: -0.010,
        fill: '#FAF5E8',
        border: '#2A231C',
        borderW: 5,
        shadowBlur: 36,
        shadowY: 18,
        tapes: 'corners4',
      });

      // Daylight "LIGHTS OFF" sunburst medallion perched regally on top border!
      drawDaylightEmblem(ctx, 0, -320, 76, t, clamp(pCard, 0, 1.04));

      // Sub-kicker
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#7A6E5E';
      ctx.font = '800 26px "DIN Condensed", sans-serif';
      ctx.fillText('SPOTLIGHT EFFECT · 心理学认知密码', 0, -176);

      // Banner 1 (Jet Ink with Warm Gold border): "其实根本没那么多观众，"
      const pL1 = springPop(t, b.no_audience - 0.08, 0.36);
      if (pL1 > 0.01) {
        ctx.save();
        ctx.translate(lerp(-220, 0, clamp(pL1)), -64);
        ctx.rotate(-0.014);
        ctx.scale(clamp(pL1, 0, 1.05), clamp(pL1, 0, 1.05));
        drawPaperCard(ctx, 0, 0, 980, 112, { fill: '#1B1917', border: '#F4C44E', borderW: 4.5, shadowBlur: 18 });
        ctx.fillStyle = '#FAF5E8';
        ctx.font = '900 58px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
        ctx.fillText('其实根本没那么多观众，', 0, 3);
        ctx.restore();
      }

      // Banner 2 (Warm Emerald with Gold highlight): "大胆去过「你自己的人生」。"
      const pL2 = springPop(t, b.live_boldly - 0.08, 0.38);
      if (pL2 > 0.01) {
        ctx.save();
        ctx.translate(lerp(220, 0, clamp(pL2)), 80);
        ctx.rotate(0.012);
        ctx.scale(clamp(pL2, 0, 1.05), clamp(pL2, 0, 1.05));
        drawPaperCard(ctx, 0, 0, 1120, 126, { fill: '#1D7A46', border: '#FAF5E8', borderW: 5, shadowBlur: 22 });
        ctx.font = '900 62px "Alibaba PuHuiTi 3.0", "Source Han Sans SC", sans-serif';
        const partA = '大胆去过';
        const partB = '「你自己的人生」';
        const partC = '。';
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

      // Attribution footer
      const pAttr = invLerp(b.live_boldly + 0.35, b.live_boldly + 0.85, t);
      if (pAttr > 0.01) {
        ctx.save();
        ctx.globalAlpha *= pAttr;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#4A4035';
        ctx.font = '800 28px "Source Han Serif CN", "Georgia", serif';
        ctx.fillText('— 聚光灯效应 · Thomas Gilovich（康奈尔大学心理学教授）', 0, 212);
        ctx.fillStyle = '#857867';
        ctx.font = 'italic 20px "Georgia", serif';
        ctx.fillText('Everyone is the star of their own show.  |  NO.02 · 心理学', 0, 256);
        ctx.restore();
      }
      ctx.restore();

      // Relaxed smiling halftone portrait glides in warmly at bottom-right margin (free of the spotlight!)
      const pHappyEnd = springPop(t, b.live_boldly + 0.08, 0.46);
      if (pHappyEnd > 0.01) {
        drawCutoutImage(ctx, assets.happy, lerp(2060, 1735, clamp(pHappyEnd)), 730, 330, {
          rot: 0.05 + paperWiggle(t, 42, 0.01),
          scale: clamp(pHappyEnd, 0, 1.04),
          shadowY: 16,
        });
      }
    }

    ctx.restore();
  }

  // =========================================================================
  // MAIN DETERMINISTIC RENDER ENTRY POINT (ZERO FADE-FROM-BLACK AT t = 0.00s!)
  // =========================================================================
  function renderFrame(ctx, t, assets, data, opts = {}) {
    const b = data.beats;

    // 1. Pre-baked fibrous kraft paper + vintage torn newspaper backdrop
    if (assets.bg && assets.bg.complete) {
      ctx.drawImage(assets.bg, 0, 0, W, H);
    } else {
      ctx.fillStyle = '#8E7860';
      ctx.fillRect(0, 0, W, H);
    }

    // 2. Render active Act(s) cleanly with crisp transitions
    renderAct1(ctx, t, assets, b);
    renderAct2(ctx, t, assets, b, opts);
    renderAct3(ctx, t, assets, b);
    renderAct4(ctx, t, assets, b);
    renderAct5(ctx, t, assets, b, opts);

    // 3. Top-left archival episode header
    const actLabel =
      t < b.act2_start ? '心理学 · 社交错觉' :
      t < b.act3_start ? '心理学 · 康奈尔实验' :
      t < b.act4_start ? '心理学 · 聚光灯效应' :
      t < b.act5_start ? '心理学 · 日常内耗' :
      '心理学 · 关灯法则';
    drawIssueHeader(ctx, t, actLabel);

    // 4. Bottom synced bilingual editorial paper-strip subtitle
    drawSubtitleStrip(ctx, t, data);

    // NOTE: Strictly NO black fade-in at t = 0.00s! Frame 0 launches at 100% impact.
  }

  global.VibeEngine = { W, H, renderFrame };
})(window);
