/* Snowfall for the Starlight/Sangeet page only. */
(() => {
  const canvas = document.getElementById('snow');
  const doors = document.getElementById('doors');
  if (!canvas || !doors) return;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let flakes = [];
  let last = 0;
  let running = false;
  const random = (min, max) => min + Math.random() * (max - min);

  const resize = () => {
    const scale = Math.min(devicePixelRatio || 1, 2);
    width = innerWidth;
    height = innerHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  };

  const makeFlake = (initial = false) => ({
    x: random(0, width),
    y: initial ? random(-height, height) : random(-36, -4),
    radius: random(1, 3.1),
    speed: random(16, 42),
    drift: random(-8, 8),
    phase: random(0, Math.PI * 2),
    alpha: random(0.28, 0.82),
  });

  const draw = now => {
    if (!running) return;
    const dt = Math.min((now - last) / 1000 || 0, 0.05);
    last = now;
    ctx.clearRect(0, 0, width, height);

    for (const flake of flakes) {
      flake.y += flake.speed * dt;
      flake.x += (flake.drift + Math.sin(now * 0.0006 + flake.phase) * 11) * dt;
      if (flake.y > height + 6) Object.assign(flake, makeFlake());
      if (flake.x < -6) flake.x = width + 6;
      if (flake.x > width + 6) flake.x = -6;

      ctx.beginPath();
      ctx.fillStyle = `rgba(235, 247, 255, ${flake.alpha})`;
      ctx.shadowColor = '#9eeaff';
      ctx.shadowBlur = flake.radius > 2.2 ? 9 : 4;
      ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    requestAnimationFrame(draw);
  };

  const startAutoScroll = () => {
    const root = document.documentElement;
    const scroller = document.scrollingElement || root;
    const oldBehavior = root.style.scrollBehavior;
    let frame;
    let active = true;
    root.style.scrollBehavior = 'auto';

    const stop = () => {
      if (!active) return;
      active = false;
      cancelAnimationFrame(frame);
      root.style.scrollBehavior = oldBehavior;
      ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(eventName =>
        removeEventListener(eventName, stop)
      );
    };
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(eventName =>
      addEventListener(eventName, stop, { once: true, passive: true })
    );

    const started = performance.now();
    const from = scroller.scrollTop;
    const duration = 45000;
    const scroll = now => {
      if (!active) return;
      const progress = Math.min(1, (now - started) / duration);
      const pageHeight = Math.max(scroller.scrollHeight, document.body.scrollHeight);
      const to = Math.max(0, pageHeight - innerHeight);
      if (to <= from + 1) return stop();
      scroller.scrollTop = from + (to - from) * progress;
      if (progress < 1) frame = requestAnimationFrame(scroll);
      else stop();
    };
    frame = requestAnimationFrame(scroll);
  };

  const start = () => {
    if (running || reducedMotion) return;
    running = true;
    resize();
    const count = Math.min(130, Math.max(60, Math.round(width / 11)));
    flakes = Array.from({ length: count }, () => makeFlake(true));
    addEventListener('resize', resize, { passive: true });
    last = performance.now();
    requestAnimationFrame(draw);
  };

  doors.addEventListener('click', () => setTimeout(() => {
    start();
    startAutoScroll();
  }, 2100), { once: true });
})();
