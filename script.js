const canvas = document.querySelector(".fireworks");
const context = canvas.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (context) {
  const colors = ["#ffd89c", "#ff9bb5", "#c5a5ff", "#fff3d4", "#9bd8ff"];
  let particles = [];
  let width = 0;
  let height = 0;
  let frameId = null;
  let lastTime = 0;
  let nextBurst = 0;

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function burst() {
    const x = width * (0.12 + Math.random() * 0.76);
    const y = height * (0.12 + Math.random() * 0.55);
    const color = colors[Math.floor(Math.random() * colors.length)];
    const count = width < 600 ? 32 : 48;

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const speed = 0.8 + Math.random() * 2.8;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.009 + Math.random() * 0.008,
        color,
      });
    }
  }

  function draw(time) {
    const step = lastTime ? Math.min((time - lastTime) / 16.67, 2) : 1;
    lastTime = time;
    context.clearRect(0, 0, width, height);

    if (time >= nextBurst) {
      burst();
      nextBurst = time + 650 + Math.random() * 500;
    }

    particles = particles.filter((particle) => {
      const previousX = particle.x;
      const previousY = particle.y;
      particle.x += particle.vx * step;
      particle.y += particle.vy * step;
      particle.vx *= Math.pow(0.985, step);
      particle.vy = particle.vy * Math.pow(0.985, step) + 0.025 * step;
      particle.life -= particle.decay * step;
      if (particle.life <= 0) return false;

      context.globalAlpha = particle.life;
      context.strokeStyle = particle.color;
      context.lineWidth = 1.6;
      context.lineCap = "round";
      context.beginPath();
      context.moveTo(previousX - particle.vx * 3, previousY - particle.vy * 3);
      context.lineTo(particle.x, particle.y);
      context.stroke();
      return true;
    });
    context.globalAlpha = 1;
    frameId = requestAnimationFrame(draw);
  }

  function updateAnimation() {
    if (reducedMotion.matches || document.hidden) {
      if (frameId !== null) cancelAnimationFrame(frameId);
      frameId = null;
      particles = [];
      lastTime = 0;
      nextBurst = 0;
      context.clearRect(0, 0, width, height);
    } else if (frameId === null) {
      frameId = requestAnimationFrame(draw);
    }
  }

  resize();
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", updateAnimation);
  reducedMotion.addEventListener("change", updateAnimation);
  updateAnimation();
}
