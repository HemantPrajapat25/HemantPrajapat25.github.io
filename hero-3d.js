import {
  AmbientLight, BoxGeometry, BufferGeometry, CircleGeometry, CylinderGeometry,
  DirectionalLight, EdgesGeometry, ExtrudeGeometry, Group, LineLoop, LineSegments, LineBasicMaterial, Mesh,
  MeshStandardMaterial, PerspectiveCamera, Scene, ShaderMaterial, Shape, SRGBColorSpace,
  Texture, TorusGeometry, Vector3, WebGLRenderer
} from "three";

const motion = matchMedia("(prefers-reduced-motion: reduce)");
const stage = document.querySelector(".profile-stage");
const profile = stage.closest(".profile");
const portraitMedia = stage.querySelector(".profile-media");
const portraitImage = portraitMedia.querySelector("img");
const canvas = document.createElement("canvas");
const context = canvas.getContext("webgl2", { alpha: true, antialias: true });

if (context) mountScene();

function mountScene() {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setClearColor(0, 0);
  canvas.className = "portfolio-scene";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 1, 8000);
  const keyLight = new DirectionalLight(0xf1ffcd, 2.4);
  keyLight.position.set(-220, 350, 500);
  scene.add(new AmbientLight(0xffffff, 1.7), keyLight);

  const rig = new Group();
  const disc = new Group();
  const alloy = new MeshStandardMaterial({ color: 0x627739, roughness: 0.45, metalness: 0.32 });
  const rim = new MeshStandardMaterial({ color: 0xafd058, emissive: 0x465516, roughness: 0.34 });
  const edge = new Mesh(new CylinderGeometry(1, 1.015, 0.18, 64), alloy);
  edge.rotation.x = Math.PI / 2;
  const bevel = new Mesh(new TorusGeometry(0.99, 0.022, 8, 80), rim);
  bevel.position.z = 0.097;
  disc.add(edge, bevel);
  rig.add(disc);
  scene.add(rig);

  const orbit = new Group();
  orbit.add(makeOrbit(1.21, 0.57, -0.31, 0xc7ef78, 0.55));
  orbit.add(makeOrbit(1.28, -0.74, 0.60, 0x8ecbfa, 0.36));
  orbit.add(makeOrbit(1.16, 0.04, 0, 0xbff484, 0.28));
  rig.add(orbit);

  const markerGeometry = new BoxGeometry(0.048, 0.048, 0.048);
  const orbitMarkers = [
    new Mesh(markerGeometry, rim),
    new Mesh(markerGeometry, new MeshStandardMaterial({ color: 0x8ecbfa, emissive: 0x214453 }))
  ];
  orbitMarkers[0].position.set(-0.98, 0.62, 0.17);
  orbitMarkers[1].position.set(0.90, -0.60, 0.38);
  orbit.add(...orbitMarkers);

  const cursorShape = new Shape();
  cursorShape.moveTo(0, 0);
  cursorShape.lineTo(0.26, -0.98);
  cursorShape.lineTo(0.49, -0.74);
  cursorShape.lineTo(0.69, -0.98);
  cursorShape.lineTo(0.83, -0.86);
  cursorShape.lineTo(0.65, -0.63);
  cursorShape.lineTo(0.97, -0.54);
  cursorShape.closePath();
  const cursorGeometry = new ExtrudeGeometry(cursorShape, {
    depth: 0.24, bevelSize: 0.025, bevelThickness: 0.035, bevelSegments: 1, steps: 1
  });
  const colors = { layout: 0x8ddcff, type: 0xf0ce85, image: 0xdbb8ff, links: 0xc6f281 };
  const cursorMaterials = Object.fromEntries(Object.entries(colors).map(([role, color]) => [
    role, new MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.16, roughness: 0.45 })
  ]));
  const frameGeometry = new EdgesGeometry(new BoxGeometry(1, 1, 1));
  const cursors = new Map();
  const listeners = new AbortController();
  const { signal } = listeners;
  let frame = 0;
  let size;
  let portraitBounds;
  let needsLayout = true;
  let portraitReady = false;
  let opening;
  let targetX = 0;
  let targetY = 0;

  function draw(now) {
    frame = 0;
    if (motion.matches || signal.aborted) return;
    if (needsLayout) {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      if (!size || size.width !== width || size.height !== height) {
        size = { width, height };
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.position.z = height / (2 * Math.tan(camera.fov * Math.PI / 360));
        camera.updateProjectionMatrix();
      }
      portraitBounds = portraitMedia.getBoundingClientRect();
      for (const [outline, cursor] of cursors) {
        if (outline.isConnected) cursor.bounds = cursor.target.getBoundingClientRect();
      }
      needsLayout = false;
    }

    if (opening && !opening.outline.isConnected) opening = undefined;
    const entrance = opening ? progress(opening, now) : 1;
    const settle = 1 - (1 - entrance) ** 3;
    const { x, y, width, height, bottom } = portraitBounds;
    rig.visible = portraitReady && bottom > 0 && y < size.height && entrance > 0.04;
    const poseX = -0.09 + targetX;
    const poseY = -0.17 + targetY;
    if (rig.visible) {
      rig.position.set(x + width / 2 - size.width / 2, size.height / 2 - y - height / 2, 0);
      rig.scale.setScalar(width * 0.5 * (0.72 + settle * 0.28));
      rig.rotation.x += (poseX - rig.rotation.x) * 0.15;
      rig.rotation.y += (poseY - rig.rotation.y) * 0.15;
      disc.rotation.y = -(1 - settle) * 1.22;
      disc.position.z = -(1 - settle) * 0.6;
      orbit.rotation.y = (1 - settle) * 1.63;
      orbit.rotation.z = (1 - settle) * 0.45;
      orbitMarkers[0].rotation.set(0.38, 0.40, 0.10);
      orbitMarkers[1].rotation.set(0.36, -0.55, 0.30);
    }

    for (const [outline, cursor] of cursors) {
      const step = progress(cursor, now);
      if (!outline.isConnected || step >= 1) {
        removeCursor(outline, cursor);
        continue;
      }
      const { mesh, wireframe, bounds } = cursor;
      mesh.visible = step > 0.03 && bounds.bottom > 0 && bounds.top < size.height;
      wireframe.visible = mesh.visible && step < 0.90;
      if (!mesh.visible) continue;
      const approach = Math.min(1, step / 0.48);
      const glide = (1 - approach) ** 3;
      const leave = Math.max(0, (step - 0.63) / 0.37);
      const depth = -115 * glide + 66 * leave;
      const correction = (camera.position.z - depth) / camera.position.z;
      const distance = Math.min(bounds.width * 0.63, 250);
      mesh.position.set(
        (bounds.right - 16 - size.width / 2 - distance * glide + 24 * leave) * correction,
        (size.height / 2 - bounds.top - 6 - 76 * glide + 26 * leave) * correction,
        depth
      );
      mesh.rotation.set(-0.38 + glide * 0.6, 0.27 - glide * 0.95, 0.12 + glide * 0.4);
      mesh.scale.setScalar(size.width < 650 ? 13 + leave * 3 : 17 + leave * 4);

      const frameDepth = Math.min(bounds.width, bounds.height, 84) * (0.47 + 0.75 * glide);
      wireframe.position.set(
        bounds.left + bounds.width / 2 - size.width / 2,
        size.height / 2 - bounds.top - bounds.height / 2,
        -frameDepth / 2
      );
      wireframe.rotation.set(0.09 * glide, 0.34 * glide, 0.05 * glide);
      wireframe.scale.set(bounds.width, bounds.height, frameDepth);
      wireframe.material.opacity = Math.sin(step * Math.PI) * 0.36;
    }

    renderer.render(scene, camera);
    const tilting = Math.abs(rig.rotation.x - poseX) + Math.abs(rig.rotation.y - poseY) > 0.002;
    if (cursors.size || (portraitReady && opening && entrance < 1) || (rig.visible && tilting)) schedule();
  }

  function schedule() {
    if (!frame && !motion.matches && !signal.aborted) frame = requestAnimationFrame(draw);
  }

  function relayout() {
    needsLayout = true;
    schedule();
  }

  function removeCursor(outline, { mesh, wireframe }) {
    scene.remove(mesh, wireframe);
    wireframe.material.dispose();
    delete outline.dataset.cursor;
    cursors.delete(outline);
  }

  function receiveBlock({ detail }) {
    const { outline, target } = detail;
    if (motion.matches || cursors.has(outline) || progress(detail, performance.now()) >= 0.9) return;
    if (target === profile) opening = detail;
    const mesh = new Mesh(cursorGeometry, cursorMaterials[target.dataset.build]);
    mesh.visible = false;
    const frameMaterial = new LineBasicMaterial({ color: 0x91cdf7, transparent: true, depthWrite: false });
    const wireframe = new LineSegments(frameGeometry, frameMaterial);
    wireframe.visible = false;
    scene.add(mesh, wireframe);
    cursors.set(outline, { ...detail, mesh, wireframe, bounds: target.getBoundingClientRect() });
    outline.dataset.cursor = "webgl";
    schedule();
  }

  function showFallback() {
    canvas.hidden = true;
    stage.removeAttribute("data-renderer");
    opening = undefined;
    for (const [outline, cursor] of cursors) removeCursor(outline, cursor);
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function resetTilt() {
    targetX = 0;
    targetY = 0;
    schedule();
  }

  stage.addEventListener("pointermove", (event) => {
    if (!portraitReady || motion.matches) return;
    const bounds = stage.getBoundingClientRect();
    targetX = (0.5 - (event.clientY - bounds.top) / bounds.height) * 0.47;
    targetY = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.67;
    schedule();
  }, { passive: true, signal });
  for (const type of ["pointerleave", "pointercancel", "pointerup"]) {
    stage.addEventListener(type, resetTilt, { passive: true, signal });
  }
  window.addEventListener("portfolio:build-block", receiveBlock, { signal });
  window.addEventListener("portfolio:build-finish", schedule, { signal });
  window.addEventListener("scroll", relayout, { passive: true, signal });
  window.addEventListener("resize", relayout, { signal });
  motion.addEventListener("change", () => {
    if (motion.matches) {
      showFallback();
    } else {
      canvas.hidden = false;
      if (portraitReady) stage.dataset.renderer = "webgl";
      relayout();
    }
  }, { signal });
  canvas.addEventListener("webglcontextlost", () => {
    showFallback();
    listeners.abort();
    renderer.dispose();
    canvas.remove();
  }, { once: true });

  document.fonts.ready.then(relayout);
  portraitImage.decode().then(() => {
    if (signal.aborted) return;
    const photo = new Texture(portraitImage);
    photo.colorSpace = SRGBColorSpace;
    photo.needsUpdate = true;
    const material = new ShaderMaterial({
      uniforms: { photo: { value: photo } },
      vertexShader: `
        varying vec2 photoUV;
        void main() {
          photoUV = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D photo;
        varying vec2 photoUV;
        void main() {
          vec3 rgb = texture2D(photo, photoUV).rgb;
          float grey = dot(rgb, vec3(0.2126, 0.7152, 0.0722));
          vec3 tint = vec3(0.87, 1.01, 0.64);
          gl_FragColor = vec4(mix(rgb, grey * tint, 0.78), 1.0);
          #include <colorspace_fragment>
        }
      `
    });
    const portrait = new Mesh(new CircleGeometry(0.983, 80), material);
    portrait.position.z = 0.098;
    disc.add(portrait);
    portraitReady = true;
    if (!motion.matches) stage.dataset.renderer = "webgl";
    relayout();
  }).catch(() => {});

  if (motion.matches) showFallback();
  window.dispatchEvent(new Event("portfolio:scene-ready"));
  schedule();
}

function makeOrbit(radius, pitch, roll, color, opacity) {
  const points = Array.from({ length: 96 }, (_, index) => {
    const angle = index * Math.PI / 48;
    return new Vector3(radius * Math.cos(angle), radius * Math.sin(angle), 0);
  });
  const material = new LineBasicMaterial({ color, opacity, transparent: true });
  const ring = new LineLoop(new BufferGeometry().setFromPoints(points), material);
  ring.rotation.set(pitch, 0, roll);
  return ring;
}

function progress({ startedAt, delay, duration }, now) {
  return Math.min(1, Math.max(0, (now - startedAt - delay) / duration));
}
