(() => {
  if (!("IntersectionObserver" in window) || !Element.prototype.animate) return;

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const replay = document.querySelector(".replay-button");
  const replayLabel = replay.querySelector(".replay-label");
  const status = document.querySelector(".build-status");
  const meter = status.querySelector(".build-meter > span");
  const canvas = document.querySelector(".contact-signature canvas");
  const intro = [
    { selector: ".hero h1", delay: 160, duration: 1460 },
    { selector: ".hero .profile", delay: 770, duration: 1770 },
    { selector: ".hero-intro", delay: 1520, duration: 1050 },
    { selector: ".hero-description", delay: 1930, duration: 1100 },
    { selector: ".hero-actions", delay: 2510, duration: 1050 }
  ].map(({ selector, ...timing }) => ({ element: document.querySelector(selector), ...timing }));
  const introDuration = Math.max(...intro.map(({ delay, duration }) => delay + duration));
  const sections = [...document.querySelectorAll("main .section [data-build]")];
  const roleNames = { layout: "Layout", type: "Type", image: "Image", links: "Links" };
  const active = new Map();
  let sceneImport;

  function loadScene() {
    if (!motion.matches && "WebGL2RenderingContext" in window && !sceneImport) {
      sceneImport = import("./assets/hero-3d.bundle.js").catch(() => {});
    }
  }

  function publishBlock(effect) {
    window.dispatchEvent(new CustomEvent("portfolio:build-block", { detail: effect }));
  }

  window.addEventListener("portfolio:scene-ready", () => {
    for (const { effect } of active.values()) publishBlock(effect);
  });
  const layer = document.createElement("div");
  layer.className = "build-layer";
  layer.setAttribute("aria-hidden", "true");
  document.body.append(layer);

  let layerFrame = 0;
  let replayFrame = 0;
  let progressAnimation;
  let monogramFrame = 0;
  let monogramVisible = false;

  function positionOutlines() {
    layerFrame = 0;
    const boxes = Array.from(active, ([element, { outline }]) => ({
      outline,
      bounds: element.getBoundingClientRect()
    }));
    for (const { outline, bounds } of boxes) {
      const { x, y, width, height } = bounds;
      outline.hidden = !width || !height || y >= innerHeight || y + height <= 0;
      outline.style.width = `${width}px`;
      outline.style.height = `${height}px`;
      outline.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }
  }

  function scheduleOutlines() {
    if (active.size && !layerFrame) layerFrame = requestAnimationFrame(positionOutlines);
  }

  window.addEventListener("scroll", scheduleOutlines, { passive: true });
  window.addEventListener("resize", scheduleOutlines);
  document.fonts.ready.then(scheduleOutlines);

  function clearBlock(element) {
    const block = active.get(element);
    if (!block) return;
    block.animations.forEach((animation) => animation.cancel());
    block.outline.remove();
    active.delete(element);
  }

  function animateBlock(element, { delay, duration, opening = false }) {
    element.classList.remove("awaiting-build");
    if (active.has(element) || !element.getClientRects().length) return;

    const outline = document.createElement("div");
    const cursor = document.createElement("div");
    const label = document.createElement("span");
    outline.dataset.role = element.dataset.build;
    outline.className = "build-outline";
    cursor.className = "build-cursor";
    label.textContent = roleNames[element.dataset.build];
    cursor.append(label);
    outline.append(cursor);
    layer.append(outline);

    const timing = { duration, delay, fill: "backwards", easing: "linear" };
    const reveal = element.animate([
      { opacity: opening ? 0.07 : 0 },
      { opacity: opening ? 0.14 : 0.08, offset: 0.32 },
      { opacity: 1, offset: 0.85 },
      { opacity: 1 }
    ], timing);
    const frame = outline.animate([
      { opacity: 0 },
      { opacity: 0.85, offset: 0.20 },
      { opacity: 0.72, offset: 0.58 },
      { opacity: 0 }
    ], timing);
    const travel = Math.min(112, element.getBoundingClientRect().width * 0.34);
    const move = cursor.animate([
      { transform: `translate(-${travel}px, 35px)`, opacity: 0 },
      { transform: "translate(0, 0)", opacity: 1, offset: 0.40 },
      { transform: "translate(16px, -13px)", opacity: 0 }
    ], { ...timing, easing: "ease-out" });

    const effect = { target: element, outline, delay, duration, startedAt: performance.now() };
    active.set(element, { outline, effect, animations: [reveal, frame, move] });
    publishBlock(effect);
    frame.onfinish = () => clearBlock(element);
    scheduleOutlines();
  }

  function finishIntro() {
    cancelAnimationFrame(replayFrame);
    replayFrame = 0;
    progressAnimation?.cancel();
    progressAnimation = undefined;
    intro.forEach(({ element }) => clearBlock(element));
    status.hidden = true;
    replay.dataset.running = "false";
    replayLabel.textContent = "Replay build";
    window.dispatchEvent(new Event("portfolio:build-finish"));
  }

  const sectionObserver = new IntersectionObserver((entries, observer) => {
    const arriving = entries.filter((entry) => entry.isIntersecting);
    if (arriving.length && progressAnimation) finishIntro();
    arriving.forEach(({ target }, index) => {
      observer.unobserve(target);
      animateBlock(target, { delay: Math.min(index, 4) * 115, duration: 820 });
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

  function prepareBuild(playIntro) {
    finishIntro();
    sectionObserver.disconnect();
    for (const element of active.keys()) clearBlock(element);

    for (const element of sections) {
      element.classList.toggle("awaiting-build", !motion.matches);
      if (!motion.matches) sectionObserver.observe(element);
    }
    if (motion.matches || !playIntro) return;

    replay.dataset.running = "true";
    replayLabel.textContent = "Skip build";
    status.hidden = false;
    progressAnimation = meter.animate(
      [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
      { duration: introDuration, fill: "both" }
    );
    progressAnimation.onfinish = finishIntro;
    intro.forEach(({ element, delay, duration }) => animateBlock(element, { delay, duration, opening: true }));
  }

  replay.addEventListener("click", () => {
    if (replay.dataset.running === "true") {
      finishIntro();
      return;
    }
    if (replayFrame) return;
    if (location.hash) history.replaceState(history.state, "", location.pathname + location.search);
    window.scrollTo({ top: 0, behavior: "instant" });
    replayFrame = requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "instant" });
      prepareBuild(true);
    });
  });

  document.querySelector(".scroll-prompt").addEventListener("click", finishIntro);

  function drawMonogram(animate) {
    const context = canvas.getContext("2d");
    const mask = document.createElement("canvas");
    const stencil = mask.getContext("2d", { willReadFrequently: true });
    if (!context || !stencil) return;

    cancelAnimationFrame(monogramFrame);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    mask.width = width;
    mask.height = height;

    stencil.font = `800 ${height * 1.08}px "Barlow Condensed"`;
    const bounds = stencil.measureText("HP");
    const baseline = (height + bounds.actualBoundingBoxAscent - bounds.actualBoundingBoxDescent) / 2;
    stencil.textAlign = "center";
    stencil.fillText("HP", width / 2, baseline, width * 0.86);

    const pixels = stencil.getImageData(0, 0, width, height).data;
    const gap = width < 280 ? 4 : 5;
    const shades = ["#d5f775", "#e9ffac", "#9fce63", "#bddef5", "#f1e5c1"];
    const points = [];
    for (let y = gap; y < height; y += gap) {
      for (let x = gap; x < width; x += gap) {
        if (pixels[(y * width + x) * 4 + 3] < 165) continue;
        const seed = (x * 53 + y * 131) % 101;
        points.push({
          x, y,
          offsetX: Math.sin(seed * 2.3) * width * 0.44,
          offsetY: Math.cos(seed * 3.8) * height * 0.46,
          color: shades[seed % shades.length],
          radius: (seed % 5) * 0.15 + 0.72
        });
      }
    }
    if (!points.length) return;

    canvas.parentElement.dataset.canvas = "ready";
    const start = performance.now();
    function render(now) {
      const progress = animate ? Math.min(1, (now - start) / 930) : 1;
      const distance = (1 - progress) ** 3;
      context.clearRect(0, 0, width, height);
      context.globalAlpha = 1 - distance * 0.57;
      for (const { x, y, offsetX, offsetY, radius, color } of points) {
        context.fillStyle = color;
        context.beginPath();
        context.arc(x + offsetX * distance, y + offsetY * distance, radius, 0, 2 * Math.PI);
        context.fill();
      }
      if (progress < 1) monogramFrame = requestAnimationFrame(render);
    }
    render(start);
  }

  const monogramObserver = new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    monogramVisible = true;
    document.fonts.ready.then(() => drawMonogram(!motion.matches));
  }, { threshold: 0.2 });
  monogramObserver.observe(canvas);
  if ("ResizeObserver" in window) {
    new ResizeObserver(() => {
      if (monogramVisible) drawMonogram(false);
    }).observe(canvas);
  }

  motion.addEventListener("change", () => {
    replay.hidden = motion.matches;
    prepareBuild(false);
    loadScene();
    if (monogramVisible) drawMonogram(false);
  });

  replay.hidden = motion.matches;
  prepareBuild(window.scrollY < 5 && !location.hash);
  loadScene();
})();
