import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import GEO from "./geo";

// Trading hubs shown on the globe.
const CITIES = [
  ["New York", 40.7, -74.0],
  ["San Francisco", 37.8, -122.4],
  ["Sao Paulo", -23.5, -46.6],
  ["London", 51.5, -0.1],
  ["Zurich", 47.4, 8.5],
  ["Lagos", 6.5, 3.4],
  ["Dubai", 25.2, 55.3],
  ["Mumbai", 19.1, 72.9],
  ["Singapore", 1.35, 103.8],
  ["Hong Kong", 22.3, 114.2],
  ["Seoul", 37.6, 127.0],
  ["Tokyo", 35.7, 139.7],
  ["Sydney", -33.9, 151.2],
];

const PAIRS = [
  [0, 3], [0, 4], [1, 11], [1, 8], [0, 1], [0, 2], [3, 6], [3, 8],
  [4, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [9, 11], [8, 12],
  [11, 12], [3, 5], [2, 5], [5, 6], [1, 3], [6, 9], [4, 8], [0, 11],
  [7, 3], [10, 0],
];

const COL_LAND = new THREE.Color("#2dd4bf");
const COL_BUY = new THREE.Color("#22d3ee");
const COL_SELL = new THREE.Color("#f59e0b");

const R = 1.6;
const TILT = 0.38;

function latLon(lat, lon, r) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const th = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(th),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(th)
  );
}

// Soft, wide radial falloff used for the halo behind the globe.
function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,255,0.5)");
  gr.addColorStop(0.45, "rgba(255,255,255,0.2)");
  gr.addColorStop(0.72, "rgba(255,255,255,0.05)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function dotTexture(hard) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  if (hard) {
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.62, "rgba(255,255,255,1)");
    gr.addColorStop(0.7, "rgba(255,255,255,0)");
  } else {
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.3, "rgba(255,255,255,0.75)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
  }
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function disposeMaterial(material) {
  if (!material) return;
  if (Array.isArray(material)) {
    material.forEach((m) => m.dispose());
    return;
  }
  material.dispose();
}

const CryptoGlobe = ({ className = "" }) => {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const labelsRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const labelsEl = labelsRef.current;
    if (!wrap || !canvas || !labelsEl) return undefined;

    const reduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch (error) {
      // No WebGL — the wrapper keeps its CSS backdrop, so nothing else is needed.
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);

    const globe = new THREE.Group();
    globe.rotation.set(TILT, -1.0, 0);
    scene.add(globe);

    const TEX_HARD = dotTexture(true);
    const TEX_SOFT = dotTexture(false);

    /* ---------- land mask from coarse continent outlines ---------- */
    const MW = 1440;
    const MH = 720;
    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = MW;
    maskCanvas.height = MH;
    const mx = maskCanvas.getContext("2d");
    mx.fillStyle = "#000";
    mx.fillRect(0, 0, MW, MH);
    mx.fillStyle = "#fff";
    GEO.forEach((poly) => {
      mx.beginPath();
      poly.forEach((ring) => {
        ring.forEach((pt, i) => {
          const x = ((pt[0] + 180) / 360) * MW;
          const y = ((90 - pt[1]) / 180) * MH;
          if (i) mx.lineTo(x, y);
          else mx.moveTo(x, y);
        });
        mx.closePath();
      });
      mx.fill("evenodd");
    });
    const mask = mx.getImageData(0, 0, MW, MH).data;

    function isLand(lat, lon) {
      const x = Math.min(MW - 1, Math.floor(((lon + 180) / 360) * MW));
      const y = Math.min(MH - 1, Math.floor(((90 - lat) / 180) * MH));
      return mask[(y * MW + x) * 4] > 128;
    }

    /* ---------- globe body ---------- */
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(R * 0.994, 64, 64),
      new THREE.MeshBasicMaterial({ color: 0x07111c })
    );
    globe.add(core);

    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture(),
        color: COL_LAND,
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    // Sits slightly behind the globe so only the soft outer falloff shows.
    glow.scale.set(R * 3.2, R * 3.2, 1);
    glow.position.z = -0.7;
    scene.add(glow);

    const landPos = [];
    const seaPos = [];
    const N = 18000;
    const GOLD = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i += 1) {
      const y = 1 - (2 * (i + 0.5)) / N;
      const rr = Math.sqrt(1 - y * y);
      const th = GOLD * i;
      const x = Math.cos(th) * rr;
      const z = Math.sin(th) * rr;
      const lat = (Math.asin(y) * 180) / Math.PI;
      let lon = (Math.atan2(z, -x) * 180) / Math.PI - 180;
      if (lon < -180) lon += 360;
      if (isLand(lat, lon)) landPos.push(x * R, y * R, z * R);
      else if (i % 4 === 0) seaPos.push(x * R, y * R, z * R);
    }

    function dots(arr, size, color, opacity, tex) {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3));
      return new THREE.Points(
        g,
        new THREE.PointsMaterial({
          size,
          color,
          map: tex,
          transparent: true,
          opacity,
          alphaTest: 0.02,
          depthWrite: false,
          sizeAttenuation: true,
        })
      );
    }

    globe.add(dots(seaPos, 0.014, 0x2a4a63, 0.55, TEX_HARD));
    globe.add(dots(landPos, 0.019, COL_LAND, 0.95, TEX_HARD));

    /* ---------- coastlines ---------- */
    function surfaceSegments(pts, closed) {
      const out = [];
      const n = pts.length;
      const count = closed ? n : n - 1;
      for (let i = 0; i < count; i += 1) {
        const a = latLon(pts[i][1], pts[i][0], 1);
        const b = latLon(pts[(i + 1) % n][1], pts[(i + 1) % n][0], 1);
        const seg = Math.max(1, Math.ceil(a.angleTo(b) / 0.02));
        let prev = a;
        for (let s = 1; s <= seg; s += 1) {
          const p = a.clone().lerp(b, s / seg).normalize();
          out.push(
            prev.x * R * 1.004, prev.y * R * 1.004, prev.z * R * 1.004,
            p.x * R * 1.004, p.y * R * 1.004, p.z * R * 1.004
          );
          prev = p;
        }
      }
      return out;
    }

    function lineLayer(list, closed, color, opacity) {
      let arr = [];
      list.forEach((l) => {
        arr = arr.concat(surfaceSegments(l, closed));
      });
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3));
      return new THREE.LineSegments(
        g,
        new THREE.LineBasicMaterial({
          color,
          transparent: true,
          opacity,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
    }

    const RINGS = [];
    GEO.forEach((poly) => {
      poly.forEach((r) => RINGS.push(r));
    });
    globe.add(lineLayer(RINGS, true, COL_LAND, 0.7));

    /* ---------- trading hubs ---------- */
    const cities = CITIES.map((c) => {
      const p = latLon(c[1], c[2], R);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.035, 0.042, 48),
        new THREE.MeshBasicMaterial({
          color: COL_BUY,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      ring.position.copy(p.clone().multiplyScalar(1.003));
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), p.clone().normalize());
      globe.add(ring);

      const el = document.createElement("div");
      el.className = "globe-label";
      el.textContent = c[0];
      labelsEl.appendChild(el);

      return { pos: p, ring, el, energy: 0 };
    });

    const markerGeo = new THREE.BufferGeometry();
    markerGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        cities.flatMap((c) => [c.pos.x * 1.004, c.pos.y * 1.004, c.pos.z * 1.004]),
        3
      )
    );
    globe.add(
      new THREE.Points(
        markerGeo,
        new THREE.PointsMaterial({
          size: 0.075,
          color: 0xffffff,
          map: TEX_SOFT,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          sizeAttenuation: true,
        })
      )
    );

    /* ---------- arcs ---------- */
    const arcs = PAIRS.map((pr) => {
      const a = cities[pr[0]].pos;
      const b = cities[pr[1]].pos;
      const ang = a.angleTo(b);
      const mid = a.clone().add(b);
      if (mid.length() < 0.01) mid.set(0, 1, 0);
      mid.normalize().multiplyScalar(R * (1 + ang * 0.45));
      const curve = new THREE.QuadraticBezierCurve3(a.clone(), mid, b.clone());
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(curve.getPoints(90)),
        new THREE.LineBasicMaterial({
          color: COL_BUY,
          transparent: true,
          opacity: 0.16,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      globe.add(line);
      return { curve, from: pr[0], to: pr[1], len: curve.getLength() };
    });

    /* ---------- pulses ---------- */
    const P = 80;
    const TRAIL = 7;
    const TOTAL = P * TRAIL;
    const pPos = new Float32Array(TOTAL * 3);
    const pCol = new Float32Array(TOTAL * 3);
    const pulses = [];
    const tmp = new THREE.Vector3();

    function respawn(p, initial) {
      p.arc = Math.floor(Math.random() * arcs.length);
      p.dir = Math.random() < 0.5 ? 1 : -1;
      p.t = initial ? Math.random() : -Math.random() * 0.6;
      p.speed = ((0.55 + Math.random() * 0.6) / Math.max(arcs[p.arc].len, 0.5)) * 0.9;
    }

    for (let k = 0; k < P; k += 1) {
      const p = {};
      respawn(p, true);
      pulses.push(p);
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
    globe.add(
      new THREE.Points(
        pGeo,
        new THREE.PointsMaterial({
          size: 0.07,
          map: TEX_SOFT,
          vertexColors: true,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          sizeAttenuation: true,
        })
      )
    );

    function stepPulses(dt) {
      const speedScale = reduce ? 0.35 : 1;
      for (let i = 0; i < P; i += 1) {
        const p = pulses[i];
        const arc = arcs[p.arc];
        p.t += p.speed * dt * speedScale;
        if (p.t >= 1) {
          const target = cities[p.dir === 1 ? arc.to : arc.from];
          target.energy = 1;
          target.ring.material.color.copy(p.dir === 1 ? COL_BUY : COL_SELL);
          respawn(p, false);
        }
        for (let j = 0; j < TRAIL; j += 1) {
          const t = Math.min(1, Math.max(0, p.t - j * 0.014));
          const u = p.dir === 1 ? t : 1 - t;
          arc.curve.getPoint(u, tmp);
          const idx = (i * TRAIL + j) * 3;
          pPos[idx] = tmp.x;
          pPos[idx + 1] = tmp.y;
          pPos[idx + 2] = tmp.z;
          const edge = Math.min(1, p.t * 8, (1 - p.t) * 8);
          const vis = p.t < 0 ? 0 : Math.max(0, edge) * (1 - j / TRAIL);
          const c = p.dir === 1 ? COL_BUY : COL_SELL;
          pCol[idx] = c.r * vis;
          pCol[idx + 1] = c.g * vis;
          pCol[idx + 2] = c.b * vis;
        }
      }
      pGeo.attributes.position.needsUpdate = true;
      pGeo.attributes.color.needsUpdate = true;
    }

    /* ---------- stars ---------- */
    const sp = [];
    for (let s = 0; s < 650; s += 1) {
      const v = new THREE.Vector3(
        Math.random() * 2 - 1,
        Math.random() * 2 - 1,
        Math.random() * 2 - 1
      );
      if (v.length() < 0.05) continue;
      v.normalize().multiplyScalar(18 + Math.random() * 10);
      sp.push(v.x, v.y, v.z);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
    const stars = new THREE.Points(
      sg,
      new THREE.PointsMaterial({
        size: 0.09,
        color: 0x8fb3cc,
        map: TEX_SOFT,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        sizeAttenuation: true,
      })
    );
    scene.add(stars);

    /* ---------- interaction ---------- */
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let velY = 0;

    function onPointerDown(e) {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = 0;
      canvas.classList.add("is-dragging");
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (error) {
        /* pointer capture is best-effort */
      }
    }

    function onPointerMove(e) {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      globe.rotation.y += dx * 0.006;
      velY = dx * 0.006;
      if (e.pointerType === "mouse") {
        globe.rotation.x = Math.max(-0.9, Math.min(1.2, globe.rotation.x + dy * 0.004));
      }
    }

    function endDrag() {
      dragging = false;
      canvas.classList.remove("is-dragging");
    }

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);

    /* ---------- sizing ---------- */
    let W = 1;
    let H = 1;

    function resize() {
      W = Math.max(1, wrap.clientWidth);
      H = Math.max(1, wrap.clientHeight);
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      const fitW = (R * 2 * 1.34) / (2 * camera.aspect * Math.tan((camera.fov * Math.PI) / 360));
      const fitH = (R * 2 * 1.5) / (2 * Math.tan((camera.fov * Math.PI) / 360));
      camera.position.set(0, 0, Math.max(fitW, Math.min(fitH, 6.9), 5.8));
      // Push the globe to the right on wide screens so the hero copy has
      // clean space; keep it centred on narrow/mobile viewports.
      globe.position.x = camera.aspect > 1.15 ? 2.2 : 0;
      // The halo lives in the scene (so it never rotates); keep it centred
      // behind the globe instead of stranded at the origin.
      glow.position.set(globe.position.x, 0, -0.7);
      camera.updateProjectionMatrix();
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(wrap);
    resize();

    /* ---------- pause while offscreen / hidden ---------- */
    let visible = true;
    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.01 }
    );
    visibilityObserver.observe(wrap);

    /* ---------- loop ---------- */
    const camDir = new THREE.Vector3();
    const wp = new THREE.Vector3();
    let last = performance.now();
    let raf = 0;

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (document.hidden || !visible) return;

      if (!dragging) {
        velY *= 0.94;
        globe.rotation.y += velY + (reduce ? 0 : dt * 0.11);
      }
      stars.rotation.y += reduce ? 0 : dt * 0.004;
      stepPulses(dt);

      camDir.copy(camera.position).normalize();
      globe.updateMatrixWorld(true);

      const projected = [];
      for (let i = 0; i < cities.length; i += 1) {
        const c = cities[i];
        if (c.energy > 0) {
          c.energy = Math.max(0, c.energy - dt * 0.9);
          const sc = 0.7 + (1 - c.energy) * 2.6;
          c.ring.scale.set(sc, sc, sc);
          c.ring.material.opacity = c.energy * 0.85;
        }
        wp.copy(c.pos).applyMatrix4(globe.matrixWorld);
        const facing = wp.clone().normalize().dot(camDir);
        const op = Math.max(0, Math.min(1, (facing - 0.12) * 4));
        wp.project(camera);
        projected.push({
          c,
          facing,
          op,
          x: (wp.x * 0.5 + 0.5) * W,
          y: (-wp.y * 0.5 + 0.5) * H,
        });
      }

      // Hide labels that would collide; keep the one facing the camera most.
      projected.sort((a, b) => b.facing - a.facing);
      const placed = [];
      projected.forEach(({ c, op, x, y }) => {
        let hide = op < 0.05 || x < 8 || x > W - 130 || y < 8 || y > H - 8;
        if (!hide) {
          hide = placed.some((p) => Math.hypot(x - p.x, y - p.y) < 46);
        }
        if (!hide) placed.push({ x, y });
        c.el.style.transform = `translate(${(x + 9).toFixed(1)}px, ${(y - 6).toFixed(1)}px)`;
        c.el.style.opacity = hide ? "0" : op.toFixed(2);
      });

      renderer.render(scene, camera);
    }

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", endDrag);
      canvas.removeEventListener("pointercancel", endDrag);
      labelsEl.replaceChildren();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        disposeMaterial(obj.material);
      });
      TEX_HARD.dispose();
      TEX_SOFT.dispose();
      if (glow.material.map) glow.material.map.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div ref={wrapRef} className={`relative h-full w-full overflow-hidden ${className}`}>
      <canvas
        ref={canvasRef}
        className="globe-canvas"
        role="img"
        aria-label="Rotating 3D globe with animated risk flows between global digital asset hubs"
      />
      <div ref={labelsRef} className="globe-labels" aria-hidden="true" />
    </div>
  );
};

export default CryptoGlobe;
