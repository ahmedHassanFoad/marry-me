/**
 * script.js — Romantic "Marry Me?" page
 *
 * Responsibilities:
 *   1. Spawn animated floating heart elements in the background.
 *   2. Make the "No" button flee the cursor / finger so it can never be clicked.
 *   3. Show a confetti celebration and sweet message when "Yes" is clicked.
 */

'use strict';

/* ============================================================
   CONFIGURATION  —  tweak values here without touching logic
   ============================================================ */
const CONFIG = {
  hearts: {
    count:       20,    // number of hearts alive at one time
    minSize:     14,    // px — smallest heart
    maxSize:     36,    // px — largest heart
    minDuration: 6,     // seconds — fastest float
    maxDuration: 14,    // seconds — slowest float
    maxDelay:    10,    // seconds — maximum stagger delay before first loop
    // Possible heart colours (semi-transparent so they layer nicely)
    colors: [
      'rgba(255, 107, 157, 0.70)',
      'rgba(255, 179, 204, 0.65)',
      'rgba(192,  57,  43, 0.60)',
      'rgba(255, 255, 255, 0.50)',
      'rgba(247, 202, 208, 0.70)',
    ],
  },
  confetti: {
    count:       160,   // number of confetti particles
    duration:    5500,  // ms — how long confetti rains before fading out
    gravity:     0.35,  // downward acceleration per frame
    drag:        0.98,  // velocity multiplier per frame (< 1 = air resistance)
    colors: ['#ff6b9d', '#ffb3cc', '#ffffff', '#c0392b', '#ffda79', '#f7cad0'],
  },
};

/* ============================================================
   UTILITY HELPERS
   ============================================================ */

/**
 * Returns a random floating-point number between [min, max).
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function rand(min, max) {
  return Math.random() * (max - min) + min;
}

/**
 * Returns a random integer between [min, max] inclusive.
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function randInt(min, max) {
  return Math.floor(rand(min, max + 1));
}

/**
 * Picks a random element from an array.
 * @template T
 * @param {T[]} arr
 * @returns {T}
 */
function pick(arr) {
  return arr[randInt(0, arr.length - 1)];
}

/* ============================================================
   1. FLOATING HEARTS
   ============================================================ */

/**
 * Creates a single `.heart` element and assigns randomised
 * CSS custom properties that drive its animation.
 * @returns {HTMLDivElement}
 */
function createHeart() {
  const heart = document.createElement('div');
  heart.classList.add('heart');

  const size = randInt(CONFIG.hearts.minSize, CONFIG.hearts.maxSize);

  // CSS custom properties read by style.css keyframe / rules
  heart.style.setProperty('--size',     `${size}px`);
  heart.style.setProperty('--x',        `${rand(2, 96)}vw`);
  heart.style.setProperty('--duration', `${rand(CONFIG.hearts.minDuration, CONFIG.hearts.maxDuration)}s`);
  heart.style.setProperty('--delay',    `${rand(0, CONFIG.hearts.maxDelay)}s`);
  heart.style.setProperty('--color',    pick(CONFIG.hearts.colors));
  // Horizontal drift during float (can be negative = left drift)
  heart.style.setProperty('--drift',    `${rand(-40, 40)}px`);

  return heart;
}

/**
 * Spawns CONFIG.hearts.count hearts inside the container.
 * When a heart's animation cycle ends it is replaced by a fresh one
 * so the background never goes stale.
 * @param {HTMLElement} container
 */
function initHearts(container) {
  for (let i = 0; i < CONFIG.hearts.count; i++) {
    const heart = createHeart();
    container.appendChild(heart);

    // Recycle: replace the heart with a fresh one when its animation ends
    heart.addEventListener('animationiteration', () => {
      // Randomise position/speed each cycle for organic variety
      heart.style.setProperty('--x',        `${rand(2, 96)}vw`);
      heart.style.setProperty('--duration', `${rand(CONFIG.hearts.minDuration, CONFIG.hearts.maxDuration)}s`);
      heart.style.setProperty('--drift',    `${rand(-40, 40)}px`);
    });
  }
}

/* ============================================================
   2. EVASIVE "NO" BUTTON
   ============================================================ */

/**
 * Sets up the No button to continuously bounce around the viewport
 * like a screensaver ball, staying strictly within the page boundaries.
 * When the user tries to hover or tap it, the button bursts to a higher
 * speed so it dashes away — making it impossible to click.
 *
 * @param {HTMLButtonElement} btn
 */
function initNoButton(btn) {
  const MARGIN       = 12;    // px gap from every edge
  const BASE_SPEED   = 2.2;   // px per frame — normal cruising speed
  const EVADE_SPEED  = 6.5;   // px per frame — speed when user gets close

  // Switch to fixed immediately so the button is independent of page flow
  btn.style.position = 'fixed';

  // Derive safe dimensions after the button is fixed
  // (use generous fallbacks in case offsetWidth hasn't settled yet)
  const btnW = btn.offsetWidth  || 110;
  const btnH = btn.offsetHeight || 46;

  // Starting position — random but safely inside the viewport
  let x  = rand(MARGIN, window.innerWidth  - btnW - MARGIN);
  let y  = rand(MARGIN, window.innerHeight - btnH - MARGIN);

  // Starting velocity — diagonal, random direction
  const angle = rand(25, 65) * (Math.PI / 180);
  let vx = BASE_SPEED * Math.cos(angle) * (Math.random() > 0.5 ? 1 : -1);
  let vy = BASE_SPEED * Math.sin(angle) * (Math.random() > 0.5 ? 1 : -1);

  // Apply initial position
  btn.style.left = `${x}px`;
  btn.style.top  = `${y}px`;

  /**
   * Animation loop — called every frame via requestAnimationFrame.
   * Moves the button and bounces it off all four viewport edges.
   */
  function bounce() {
    const bW   = btn.offsetWidth  || btnW;
    const bH   = btn.offsetHeight || btnH;
    const maxX = window.innerWidth  - bW - MARGIN;
    const maxY = window.innerHeight - bH - MARGIN;

    x += vx;
    y += vy;

    // Bounce off left / right walls
    if (x <= MARGIN) {
      x  = MARGIN;
      vx = Math.abs(vx);   // ensure positive (moving right)
    } else if (x >= maxX) {
      x  = maxX;
      vx = -Math.abs(vx);  // ensure negative (moving left)
    }

    // Bounce off top / bottom walls
    if (y <= MARGIN) {
      y  = MARGIN;
      vy = Math.abs(vy);   // ensure positive (moving down)
    } else if (y >= maxY) {
      y  = maxY;
      vy = -Math.abs(vy);  // ensure negative (moving up)
    }

    btn.style.left = `${x}px`;
    btn.style.top  = `${y}px`;

    requestAnimationFrame(bounce);
  }

  // Kick off the animation loop
  requestAnimationFrame(bounce);

  /**
   * Called when the user tries to hover or tap the button.
   * Bursts the velocity so the button dashes away.
   * @param {Event} e
   */
  function evade(e) {
    e.preventDefault();
    e.stopPropagation();

    // Keep the same direction but jump to evade speed
    const len = Math.hypot(vx, vy) || 1;
    vx = (vx / len) * EVADE_SPEED * (Math.random() > 0.5 ? 1 : -1);
    vy = (vy / len) * EVADE_SPEED * (Math.random() > 0.5 ? 1 : -1);
  }

  // Desktop: speed burst on hover
  btn.addEventListener('mouseover',  evade);
  // Mobile: speed burst on touch
  btn.addEventListener('touchstart', evade, { passive: false });
  // Fallback click guard
  btn.addEventListener('click',      evade);
}

/* ============================================================
   3. CONFETTI ANIMATION
   ============================================================ */

/**
 * A single confetti particle.
 * @typedef {Object} Particle
 * @property {number} x         - current x position (px)
 * @property {number} y         - current y position (px)
 * @property {number} vx        - horizontal velocity
 * @property {number} vy        - vertical velocity
 * @property {number} size      - half-width of the rectangle
 * @property {number} angle     - current rotation (radians)
 * @property {number} spin      - angular velocity (radians/frame)
 * @property {string} color     - fill colour
 * @property {number} alpha     - opacity [0, 1]
 */

/**
 * Creates an array of confetti particles distributed across the top of the canvas.
 * @param {number} canvasWidth
 * @param {number} canvasHeight   (used to set initial y above viewport)
 * @returns {Particle[]}
 */
function createParticles(canvasWidth, canvasHeight) {
  return Array.from({ length: CONFIG.confetti.count }, () => ({
    x:     rand(0, canvasWidth),
    y:     rand(-canvasHeight * 0.2, 0),   // start above screen so they rain in
    vx:    rand(-2.5, 2.5),
    vy:    rand(2,    6),
    size:  rand(5, 12),
    angle: rand(0, Math.PI * 2),
    spin:  rand(-0.12, 0.12),
    color: pick(CONFIG.confetti.colors),
    alpha: 1,
  }));
}

/**
 * Starts the confetti animation loop on the given canvas.
 * Automatically stops and clears after CONFIG.confetti.duration ms.
 * @param {HTMLCanvasElement} canvas
 */
function startConfetti(canvas) {
  // Size the canvas to fill the overlay
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  const ctx       = canvas.getContext('2d');
  const particles = createParticles(canvas.width, canvas.height);
  const startTime = performance.now();
  let   rafId;

  /**
   * One animation frame: update physics → clear → draw.
   * @param {DOMHighResTimeStamp} now
   */
  function frame(now) {
    const elapsed  = now - startTime;
    const progress = Math.min(elapsed / CONFIG.confetti.duration, 1); // 0 → 1

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach((p) => {
      // Physics update
      p.vy    += CONFIG.confetti.gravity;
      p.vx    *= CONFIG.confetti.drag;
      p.vy    *= CONFIG.confetti.drag;
      p.x     += p.vx;
      p.y     += p.vy;
      p.angle += p.spin;

      // Fade out in the last 30% of the animation
      p.alpha = progress > 0.7
        ? 1 - (progress - 0.7) / 0.3   // linear fade
        : 1;

      // Wrap particles that fall below the bottom back to the top
      // (only during the first 70% so they don't reappear while fading)
      if (p.y > canvas.height + 20 && progress < 0.7) {
        p.y  = rand(-80, -20);
        p.x  = rand(0, canvas.width);
        p.vy = rand(2, 6);
      }

      // Draw a rotated rectangle for each particle
      ctx.save();
      ctx.globalAlpha = Math.max(p.alpha, 0);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    });

    if (progress < 1) {
      rafId = requestAnimationFrame(frame);
    } else {
      // Animation complete — clear the canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  rafId = requestAnimationFrame(frame);

  // Safety net: cancel the loop if the overlay is somehow hidden early
  return () => cancelAnimationFrame(rafId);
}

/* ============================================================
   4. "YES" BUTTON  —  show celebration overlay
   ============================================================ */

/**
 * Wires up the Yes button to show the celebration overlay and
 * launch the confetti animation.
 * @param {HTMLButtonElement} btn
 * @param {HTMLElement}        overlay
 * @param {HTMLCanvasElement}  canvas
 */
function initYesButton(btn, overlay, canvas) {
  btn.addEventListener('click', () => {
    // Reveal the overlay
    overlay.classList.remove('hidden');

    // Kick off confetti — returns a cancel function (stored but not needed here)
    startConfetti(canvas);

    // Ensure the overlay is reachable by screen readers
    overlay.focus?.();
  });
}

/* ============================================================
   5. BOOT  —  wire everything up once the DOM is ready
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Grab DOM references
  const heartsContainer = document.querySelector('.hearts-container');
  const yesBtn          = document.getElementById('yes-btn');
  const noBtn           = document.getElementById('no-btn');
  const overlay         = document.getElementById('overlay');
  const confettiCanvas  = document.getElementById('confetti-canvas');

  // Guard: bail out if any required element is missing
  if (!heartsContainer || !yesBtn || !noBtn || !overlay || !confettiCanvas) {
    console.error('Marry Me page: required DOM elements not found.');
    return;
  }

  // Initialise each feature
  initHearts(heartsContainer);
  initNoButton(noBtn);
  initYesButton(yesBtn, overlay, confettiCanvas);
});
