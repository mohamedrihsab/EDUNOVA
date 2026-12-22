import * as THREE from 'three';
import type { LabSceneType } from '../types/edunova';

export interface ExtraSceneParams {
  abacusH: number;
  abacusT: number;
  abacusO: number;
  clockH: number;
  clockM: number;
  pvH: number;
  pvT: number;
  pvO: number;
  matterTemp: number; // -20 to 120
  magnetAttract: boolean;
  computerPart: 'all' | 'monitor' | 'cpu' | 'keyboard' | 'mouse';
}

export interface ExtraSceneContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  isSoftwareGl: boolean;
  maxAnisotropy: number;
  disposables: { dispose: () => void }[];
  updaters: ((dt: number, elapsed: number) => void)[];
  setCam: (x: number, y: number, z: number, tx?: number, ty?: number, tz?: number) => void;
  setResetCam: (fn: () => void) => void;
  getParams: () => ExtraSceneParams;
  createEarthTexture: () => THREE.CanvasTexture;
}

function makeClockDialTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 238, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 60; i++) {
    const a = (i * 6 - 90) * (Math.PI / 180);
    const major = i % 5 === 0;
    const r1 = major ? 190 : 210;
    const r2 = 228;
    ctx.strokeStyle = major ? '#0F172A' : '#64748B';
    ctx.lineWidth = major ? 7 : 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
    ctx.stroke();
  }

  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let n = 1; n <= 12; n++) {
    const a = (n * 30 - 90) * (Math.PI / 180);
    ctx.fillText(String(n), cx + Math.cos(a) * 155, cy + Math.sin(a) * 155);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function makeScreenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 512, 320);
  grad.addColorStop(0, '#0F172A');
  grad.addColorStop(1, '#1E3A8A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 320);

  // Header bar
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 512, 36);
  ctx.fillStyle = '#F87171';
  ctx.beginPath(); ctx.arc(20, 18, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FBBF24';
  ctx.beginPath(); ctx.arc(40, 18, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#34D399';
  ctx.beginPath(); ctx.arc(60, 18, 6, 0, Math.PI * 2); ctx.fill();

  // Friendly ICT window content
  ctx.fillStyle = '#E0F2FE';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('Hello, Kalipetti ICT!', 42, 102);
  ctx.fillStyle = '#93C5FD';
  ctx.font = '18px sans-serif';
  ctx.fillText('Input: Keyboard & Mouse  ->  CPU', 42, 142);
  ctx.fillText('Output: Monitor & Printer', 42, 174);

  // Mini paint shapes
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(42, 208, 92, 62);
  ctx.fillStyle = '#10B981';
  ctx.beginPath(); ctx.arc(210, 239, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6366F1';
  ctx.beginPath(); ctx.moveTo(285, 270); ctx.lineTo(325, 208); ctx.lineTo(365, 270); ctx.closePath(); ctx.fill();

  // Taskbar
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 290, 512, 30);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function buildExtraLabScene(sceneId: LabSceneType, ctx: ExtraSceneContext): boolean {
  const { scene, isSoftwareGl, maxAnisotropy, disposables, updaters, setCam, setResetCam, getParams, createEarthTexture } = ctx;

  if (sceneId === 'abacus3d') {
    scene.background = new THREE.Color('#EEF2F6');
    setCam(0, 3.8, 9.6, 0, 2.0, 0);
    setResetCam(() => setCam(0, 3.8, 9.6, 0, 2.0, 0));

    const key = new THREE.DirectionalLight(0xfffbeb, 2.4);
    key.position.set(6, 10, 8);
    scene.add(key);
    scene.add(new THREE.HemisphereLight(0xf8fafc, 0x78350f, 1.0));

    // Hardwood frame (composite 6 parts)
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.58, metalness: 0.05 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.85 });
    const baseGeo = new THREE.BoxGeometry(7.6, 0.45, 2.0);
    const sideGeo = new THREE.BoxGeometry(0.45, 3.8, 0.55);
    const topGeo = new THREE.BoxGeometry(7.6, 0.42, 0.55);
    const rodGeo = new THREE.CylinderGeometry(0.06, 0.06, 6.7, 12);
    const beadGeo = new THREE.SphereGeometry(0.32, 18, 16);
    beadGeo.scale(0.75, 1.0, 1.0);

    const frame = new THREE.Group();
    const base = new THREE.Mesh(baseGeo, woodMat);
    base.position.y = 0.225;
    frame.add(base);
    const leftSide = new THREE.Mesh(sideGeo, woodMat);
    leftSide.position.set(-3.45, 2.25, 0);
    frame.add(leftSide);
    const rightSide = new THREE.Mesh(sideGeo, woodMat);
    rightSide.position.set(3.45, 2.25, 0);
    frame.add(rightSide);
    const topBar = new THREE.Mesh(topGeo, woodMat);
    topBar.position.set(0, 4.15, 0);
    frame.add(topBar);

    const rowY = [3.15, 2.15, 1.15];
    const rowColors = [0x4f46e5, 0x0891b2, 0xd97706]; // H, T, O
    const beadMeshes: THREE.Mesh[][] = [];

    rowY.forEach((ry, rIdx) => {
      const rod = new THREE.Mesh(rodGeo, brassMat);
      rod.rotation.z = Math.PI / 2;
      rod.position.set(0, ry, 0);
      frame.add(rod);

      const mat = new THREE.MeshStandardMaterial({ color: rowColors[rIdx], roughness: 0.32, metalness: 0.12 });
      disposables.push(mat);
      const rowBeads: THREE.Mesh[] = [];
      for (let i = 0; i < 9; i++) {
        const b = new THREE.Mesh(beadGeo, mat);
        b.position.set(-2.7 + i * 0.52, ry, 0);
        frame.add(b);
        rowBeads.push(b);
      }
      beadMeshes.push(rowBeads);
    });

    scene.add(frame);
    disposables.push(woodMat, brassMat, baseGeo, sideGeo, topGeo, rodGeo, beadGeo);

    updaters.push((dt) => {
      const p = getParams();
      const counts = [p.abacusH, p.abacusT, p.abacusO];
      beadMeshes.forEach((row, rIdx) => {
        const active = counts[rIdx];
        row.forEach((mesh, i) => {
          const targetX = i < active ? 2.85 - (active - 1 - i) * 0.5 : -2.85 + i * 0.5;
          mesh.position.x = THREE.MathUtils.damp(mesh.position.x, targetX, 8, dt);
        });
      });
    });
    return true;
  }

  if (sceneId === 'clock3d') {
    scene.background = new THREE.Color('#E2E8F0');
    setCam(0, 1.5, 8.6, 0, 1.6, 0);
    setResetCam(() => setCam(0, 1.5, 8.6, 0, 1.6, 0));

    scene.add(new THREE.HemisphereLight(0xffffff, 0x64748b, 1.1));
    const key = new THREE.DirectionalLight(0xfffbeb, 2.2);
    key.position.set(5, 8, 9);
    scene.add(key);

    const dialTex = makeClockDialTexture(maxAnisotropy);
    const group = new THREE.Group();
    group.position.y = 2.0;

    // Pedestal base
    const standGeo = new THREE.BoxGeometry(2.6, 0.35, 1.4);
    const standMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.4 });
    const stand = new THREE.Mesh(standGeo, standMat);
    stand.position.set(0, -1.82, 0);
    group.add(stand);

    // Outer brass bezel
    const rimGeo = new THREE.TorusGeometry(2.25, 0.16, 16, 64);
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.25, metalness: 0.85 });
    const rim = new THREE.Mesh(rimGeo, brassMat);
    group.add(rim);

    // Solid body back
    const bodyGeo = new THREE.CylinderGeometry(2.25, 2.25, 0.55, 48);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.5 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.rotation.x = Math.PI / 2;
    body.position.z = -0.28;
    group.add(body);

    // Face dial
    const faceGeo = new THREE.CircleGeometry(2.14, 48);
    const faceMat = new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.65 });
    const face = new THREE.Mesh(faceGeo, faceMat);
    face.position.z = 0.01;
    group.add(face);

    // Hands with bottom pivots
    const hourPivot = new THREE.Group();
    hourPivot.position.z = 0.08;
    const hGeo = new THREE.BoxGeometry(0.14, 1.15, 0.06);
    const hMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 });
    const hMesh = new THREE.Mesh(hGeo, hMat);
    hMesh.position.y = 0.45;
    hourPivot.add(hMesh);
    group.add(hourPivot);

    const minPivot = new THREE.Group();
    minPivot.position.z = 0.14;
    const mGeo = new THREE.BoxGeometry(0.09, 1.65, 0.05);
    const mMat = new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.35 });
    const mMesh = new THREE.Mesh(mGeo, mMat);
    mMesh.position.y = 0.68;
    minPivot.add(mMesh);
    group.add(minPivot);

    const capGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.16, 20);
    const cap = new THREE.Mesh(capGeo, brassMat);
    cap.rotation.x = Math.PI / 2;
    cap.position.z = 0.18;
    group.add(cap);

    scene.add(group);
    disposables.push(dialTex, standGeo, standMat, rimGeo, brassMat, bodyGeo, bodyMat, faceGeo, faceMat, hGeo, hMat, mGeo, mMat, capGeo);

    updaters.push((dt) => {
      const p = getParams();
      const targetH = -THREE.MathUtils.degToRad((p.clockH % 12) * 30 + p.clockM * 0.5);
      const targetM = -THREE.MathUtils.degToRad(p.clockM * 6);
      hourPivot.rotation.z = THREE.MathUtils.damp(hourPivot.rotation.z, targetH, 9, dt);
      minPivot.rotation.z = THREE.MathUtils.damp(minPivot.rotation.z, targetM, 9, dt);
    });
    return true;
  }

  if (sceneId === 'placevalue3d') {
    scene.background = new THREE.Color('#F1F5F9');
    setCam(4.8, 5.2, 8.8, 0, 1.0, 0);
    setResetCam(() => setCam(4.8, 5.2, 8.8, 0, 1.0, 0));

    scene.add(new THREE.GridHelper(12, 12, 0x94a3b8, 0xcbd5e1));
    scene.add(new THREE.HemisphereLight(0xffffff, 0x94a3b8, 1.0));
    const key = new THREE.DirectionalLight(0xffffff, 2.1);
    key.position.set(7, 11, 8);
    scene.add(key);

    const container = new THREE.Group();
    scene.add(container);
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x0f172a });
    const hMat = new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.4 });
    const tMat = new THREE.MeshStandardMaterial({ color: 0x0891b2, roughness: 0.4 });
    const oMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });
    const hGeo = new THREE.BoxGeometry(2.0, 0.22, 2.0);
    const tGeo = new THREE.BoxGeometry(0.26, 2.0, 0.26);
    const oGeo = new THREE.BoxGeometry(0.28, 0.28, 0.28);
    const hEdge = new THREE.EdgesGeometry(hGeo);
    const tEdge = new THREE.EdgesGeometry(tGeo);
    const oEdge = new THREE.EdgesGeometry(oGeo);
    disposables.push(edgeMat, hMat, tMat, oMat, hGeo, tGeo, oGeo, hEdge, tEdge, oEdge);

    let lastSig = '';
    updaters.push((dt, elapsed) => {
      const p = getParams();
      const sig = `${p.pvH}:${p.pvT}:${p.pvO}`;
      if (sig !== lastSig) {
        lastSig = sig;
        while (container.children.length > 0) container.remove(container.children[0]);

        for (let i = 0; i < p.pvH; i++) {
          const m = new THREE.Mesh(hGeo, hMat);
          m.position.set(-2.6, 0.11 + i * 0.26, 0);
          container.add(m);
          const w = new THREE.LineSegments(hEdge, edgeMat);
          w.position.copy(m.position);
          container.add(w);
        }
        for (let i = 0; i < p.pvT; i++) {
          const m = new THREE.Mesh(tGeo, tMat);
          m.position.set(0.3 + (i % 5) * 0.42, 1.0, Math.floor(i / 5) * 0.45 - 0.22);
          container.add(m);
          const w = new THREE.LineSegments(tEdge, edgeMat);
          w.position.copy(m.position);
          container.add(w);
        }
        for (let i = 0; i < p.pvO; i++) {
          const m = new THREE.Mesh(oGeo, oMat);
          m.position.set(3.0 + (i % 3) * 0.42, 0.14 + Math.floor(i / 3) * 0.34, 0);
          container.add(m);
          const w = new THREE.LineSegments(oEdge, edgeMat);
          w.position.copy(m.position);
          container.add(w);
        }
      }
      container.rotation.y = Math.sin(elapsed * 0.25) * 0.15;
    });
    return true;
  }

  if (sceneId === 'states_of_matter') {
    scene.background = new THREE.Color('#0F172A');
    setCam(0, 3.6, 11.4, 0, 1.3, 0);
    setResetCam(() => setCam(0, 3.6, 11.4, 0, 1.3, 0));

    scene.add(new THREE.HemisphereLight(0xe2e8f0, 0x1e293b, 0.95));
    const key = new THREE.DirectionalLight(0xffffff, 2.0);
    key.position.set(5, 10, 8);
    scene.add(key);

    const boxGeo = new THREE.BoxGeometry(2.6, 2.8, 2.6);
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x38bdf8 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.12,
      roughness: 0.15,
    });
    const baseGeo = new THREE.BoxGeometry(10.6, 0.3, 3.6);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = -0.15;
    scene.add(base);

    const chamberX = [-3.4, 0, 3.4];
    const pGeo = new THREE.SphereGeometry(0.18, 12, 12);
    const solidMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3, metalness: 0.2 });
    const liquidMat = new THREE.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.25, metalness: 0.15 });
    const gasMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.15 });
    const pMats = [solidMat, liquidMat, gasMat];

    interface Particle { mesh: THREE.Mesh; vx: number; vy: number; vz: number; bx: number; by: number; bz: number }
    const groups: Particle[][] = [[], [], []];

    chamberX.forEach((cx, ci) => {
      const box = new THREE.Mesh(boxGeo, glassMat);
      box.position.set(cx, 1.4, 0);
      scene.add(box);
      const wire = new THREE.LineSegments(new THREE.EdgesGeometry(boxGeo), edgeMat);
      wire.position.copy(box.position);
      scene.add(wire);

      const count = 27;
      for (let i = 0; i < count; i++) {
        const m = new THREE.Mesh(pGeo, pMats[ci]);
        const ix = i % 3;
        const iy = Math.floor(i / 3) % 3;
        const iz = Math.floor(i / 9);
        const bx = cx + (ix - 1) * 0.56;
        const by = ci === 0 ? 0.45 + iy * 0.56 : ci === 1 ? 0.35 + iy * 0.46 : 0.6 + iy * 0.85;
        const bz = (iz - 1) * 0.56;
        m.position.set(bx, by, bz);
        scene.add(m);
        groups[ci].push({
          mesh: m,
          bx,
          by,
          bz,
          vx: ((i * 37) % 10 - 5) * 0.35,
          vy: ((i * 19) % 10 - 5) * 0.35,
          vz: ((i * 53) % 10 - 5) * 0.35,
        });
      }
    });

    disposables.push(boxGeo, edgeMat, glassMat, baseGeo, baseMat, pGeo, solidMat, liquidMat, gasMat);

    updaters.push((dt, elapsed) => {
      const p = getParams();
      const heat = THREE.MathUtils.clamp((p.matterTemp + 20) / 140, 0.15, 1.4);
      // Solid: vibrate tightly
      groups[0].forEach((pt, idx) => {
        const amp = 0.03 * heat;
        pt.mesh.position.set(
          pt.bx + Math.sin(elapsed * 14 + idx) * amp,
          pt.by + Math.cos(elapsed * 16 + idx) * amp,
          pt.bz + Math.sin(elapsed * 12 + idx * 2) * amp,
        );
      });
      // Liquid: swirl softly in bottom half
      groups[1].forEach((pt, idx) => {
        pt.mesh.position.set(
          pt.bx + Math.sin(elapsed * 2.2 * heat + idx) * 0.25,
          0.32 + ((pt.by + Math.sin(elapsed * 1.9 * heat + idx * 0.8) * 0.22) % 1.25),
          pt.bz + Math.cos(elapsed * 2.0 * heat + idx) * 0.25,
        );
      });
      // Gas: bounce across full chamber
      groups[2].forEach((pt) => {
        pt.mesh.position.x += pt.vx * dt * 1.8 * heat;
        pt.mesh.position.y += pt.vy * dt * 1.8 * heat;
        pt.mesh.position.z += pt.vz * dt * 1.8 * heat;
        if (Math.abs(pt.mesh.position.x - chamberX[2]) > 1.0) pt.vx *= -1;
        if (pt.mesh.position.y < 0.25 || pt.mesh.position.y > 2.55) pt.vy *= -1;
        if (Math.abs(pt.mesh.position.z) > 1.0) pt.vz *= -1;
      });
    });
    return true;
  }

  if (sceneId === 'magnet_poles') {
    scene.background = new THREE.Color('#0B1220');
    setCam(0, 3.2, 8.8, 0, 0.7, 0);
    setResetCam(() => setCam(0, 3.2, 8.8, 0, 0.7, 0));

    scene.add(new THREE.HemisphereLight(0xf1f5f9, 0x1e293b, 0.95));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(5, 9, 8);
    scene.add(key);

    const deskGeo = new THREE.BoxGeometry(10.5, 0.24, 5.2);
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
    const desk = new THREE.Mesh(deskGeo, deskMat);
    desk.position.y = -0.12;
    scene.add(desk);

    const halfGeo = new THREE.BoxGeometry(1.5, 0.65, 1.0);
    const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.25 });
    const blueMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35, metalness: 0.25 });

    const leftMag = new THREE.Group();
    const lS = new THREE.Mesh(halfGeo, blueMat); lS.position.x = -0.75; leftMag.add(lS);
    const lN = new THREE.Mesh(halfGeo, redMat); lN.position.x = 0.75; leftMag.add(lN);
    leftMag.position.set(-2.3, 0.4, 0);
    scene.add(leftMag);

    const rightMag = new THREE.Group();
    const rLeft = new THREE.Mesh(halfGeo, blueMat); rLeft.position.x = -0.75; rightMag.add(rLeft);
    const rRight = new THREE.Mesh(halfGeo, redMat); rRight.position.x = 0.75; rightMag.add(rRight);
    rightMag.position.set(2.3, 0.4, 0);
    scene.add(rightMag);

    // Curved magnetic field lines
    const fieldMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.65 });
    const fieldGroup = new THREE.Group();
    [-0.9, -0.45, 0, 0.45, 0.9].forEach((zOff) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.9, 0.55, zOff * 0.4),
        new THREE.Vector3(0, 1.35 + Math.abs(zOff) * 0.5, zOff),
        new THREE.Vector3(0.9, 0.55, zOff * 0.4),
      ]);
      const g = new THREE.TubeGeometry(curve, 24, 0.035, 8, false);
      fieldGroup.add(new THREE.Mesh(g, fieldMat));
      disposables.push(g);
    });
    scene.add(fieldGroup);

    disposables.push(deskGeo, deskMat, halfGeo, redMat, blueMat, fieldMat);

    updaters.push((dt, elapsed) => {
      const attract = getParams().magnetAttract;
      const targetSep = attract ? 1.85 : 3.25;
      const pulse = Math.sin(elapsed * 2.5) * 0.06;
      leftMag.position.x = THREE.MathUtils.damp(leftMag.position.x, -targetSep + pulse, 5, dt);
      rightMag.position.x = THREE.MathUtils.damp(rightMag.position.x, targetSep - pulse, 5, dt);
      rightMag.rotation.y = THREE.MathUtils.damp(rightMag.rotation.y, attract ? 0 : Math.PI, 6, dt);
      fieldGroup.visible = attract;
    });
    return true;
  }

  if (sceneId === 'cell3d') {
    scene.background = new THREE.Color('#ECFDF5');
    setCam(0.5, 4.4, 8.8, 0, 0.8, 0);
    setResetCam(() => setCam(0.5, 4.4, 8.8, 0, 0.8, 0));

    scene.add(new THREE.HemisphereLight(0xf0fdf4, 0x065f46, 1.0));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(6, 10, 6);
    scene.add(key);

    const cell = new THREE.Group();
    cell.position.y = 0.8;

    // Outer cellulose cell wall (open cutaway box)
    const wallGeo = new THREE.BoxGeometry(6.2, 1.4, 4.4);
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72, transparent: true, opacity: 0.35 });
    const wall = new THREE.Mesh(wallGeo, wallMat);
    cell.add(wall);
    const wallWire = new THREE.LineSegments(new THREE.EdgesGeometry(wallGeo), new THREE.LineBasicMaterial({ color: 0x14532d }));
    cell.add(wallWire);

    // Cytoplasm slab
    const cytoGeo = new THREE.BoxGeometry(5.7, 0.9, 3.9);
    const cytoMat = new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.45, transparent: true, opacity: 0.65 });
    cell.add(new THREE.Mesh(cytoGeo, cytoMat));

    // Large central vacuole
    const vacGeo = new THREE.BoxGeometry(2.6, 0.85, 2.1);
    const vacMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, transparent: true, opacity: 0.85 });
    const vac = new THREE.Mesh(vacGeo, vacMat);
    vac.position.set(-0.9, 0.35, 0.2);
    cell.add(vac);

    // Nucleus + nucleolus
    const nucGeo = new THREE.SphereGeometry(0.68, 24, 24);
    const nucMat = new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.38 });
    const nuc = new THREE.Mesh(nucGeo, nucMat);
    nuc.position.set(1.6, 0.45, -0.6);
    cell.add(nuc);

    const nclGeo = new THREE.SphereGeometry(0.28, 16, 16);
    const nclMat = new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.35 });
    const ncl = new THREE.Mesh(nclGeo, nclMat);
    ncl.position.set(1.6, 0.65, -0.45);
    cell.add(ncl);

    // Chloroplasts (green capsules)
    const chGeo = new THREE.CapsuleGeometry(0.22, 0.45, 6, 12);
    const chMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.4 });
    [[-2.2, 0.48, -1.2], [-2.1, 0.48, 1.3], [0.8, 0.48, 1.3], [2.1, 0.48, 0.9]].forEach(([x, y, z], i) => {
      const ch = new THREE.Mesh(chGeo, chMat);
      ch.rotation.z = Math.PI / 2;
      ch.rotation.y = i * 0.7;
      ch.position.set(x, y, z);
      cell.add(ch);
    });

    // Mitochondria (amber ovals)
    const mitGeo = new THREE.CapsuleGeometry(0.16, 0.36, 6, 10);
    const mitMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.42 });
    [[0.4, 0.45, -1.35], [-0.4, 0.45, 1.45]].forEach(([x, y, z]) => {
      const mt = new THREE.Mesh(mitGeo, mitMat);
      mt.rotation.z = Math.PI / 2;
      mt.position.set(x, y, z);
      cell.add(mt);
    });

    scene.add(cell);
    disposables.push(wallGeo, wallMat, cytoGeo, cytoMat, vacGeo, vacMat, nucGeo, nucMat, nclGeo, nclMat, chGeo, chMat, mitGeo, mitMat);

    updaters.push((dt) => {
      cell.rotation.y += dt * 0.22;
    });
    return true;
  }

  if (sceneId === 'landforms3d') {
    scene.background = new THREE.Color('#DCEEFB');
    scene.fog = new THREE.Fog('#DCEEFB', 18, 42);
    setCam(0.5, 6.4, 12.6, 0, 1.2, 0);
    setResetCam(() => setCam(0.5, 6.4, 12.6, 0, 1.2, 0));

    scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x166534, 0.95));
    const sun = new THREE.DirectionalLight(0xfffbeb, 2.6);
    sun.position.set(-7, 12, 8);
    scene.add(sun);

    const diorama = new THREE.Group();

    // Base plains + plateau + sea
    const seaGeo = new THREE.BoxGeometry(3.4, 0.55, 6.6);
    const seaMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.16, metalness: 0.1 });
    const sea = new THREE.Mesh(seaGeo, seaMat);
    sea.position.set(-3.4, 0.275, 0);
    diorama.add(sea);

    const plainGeo = new THREE.BoxGeometry(6.8, 0.85, 6.6);
    const plainMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.86 });
    const plain = new THREE.Mesh(plainGeo, plainMat);
    plain.position.set(1.7, 0.425, 0);
    diorama.add(plain);

    const platGeo = new THREE.BoxGeometry(2.8, 1.25, 3.2);
    const platMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.9 });
    const plateau = new THREE.Mesh(platGeo, platMat);
    plateau.position.set(3.4, 1.45, -1.4);
    diorama.add(plateau);

    // Mountain peaks (Western Ghats)
    const mMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.9 });
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
    [
      [2.6, 2.5, 1.5, 1.7, 3.4],
      [4.0, 2.9, 1.1, 1.9, 4.2],
      [1.8, 1.9, 2.1, 1.3, 2.2],
    ].forEach(([x, y, z, r, h]) => {
      const g = new THREE.ConeGeometry(r, h, 7);
      const peak = new THREE.Mesh(g, mMat);
      peak.position.set(x, y, z);
      diorama.add(peak);
      disposables.push(g);
      if (h > 3.8) {
        const capG = new THREE.ConeGeometry(r * 0.28, h * 0.26, 7);
        const cap = new THREE.Mesh(capG, snowMat);
        cap.position.set(x, y + h * 0.37, z);
        diorama.add(cap);
        disposables.push(capG);
      }
    });

    // Winding river from hills to Arabian Sea
    const rCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.2, 0.88, 1.2),
      new THREE.Vector3(0.6, 0.88, 0.4),
      new THREE.Vector3(-0.9, 0.88, 1.1),
      new THREE.Vector3(-2.1, 0.62, 0.8),
    ]);
    const riverGeo = new THREE.TubeGeometry(rCurve, 28, 0.24, 6, false);
    const riverMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.14 });
    const river = new THREE.Mesh(riverGeo, riverMat);
    river.scale.y = 0.28;
    river.position.y = 0.64;
    diorama.add(river);

    // Instanced coconut/forest trees along valley & coast
    const trunkGeo = new THREE.CylinderGeometry(0.06, 0.09, 0.65, 6);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
    const crownGeo = new THREE.ConeGeometry(0.32, 0.72, 7);
    const crownMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.8 });
    const treePts = [
      [-1.1, -1.8], [-0.4, -2.2], [-1.3, 2.1], [0.2, 1.8], [0.8, -1.2], [1.2, -0.5], [-0.8, -0.6], [0.5, 2.5],
    ];
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treePts.length);
    const crowns = new THREE.InstancedMesh(crownGeo, crownMat, treePts.length);
    const dummy = new THREE.Object3D();
    treePts.forEach(([x, z], i) => {
      dummy.position.set(x, 1.18, z);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 1.65, z);
      dummy.updateMatrix();
      crowns.setMatrixAt(i, dummy.matrix);
    });
    diorama.add(trunks, crowns);

    scene.add(diorama);
    disposables.push(seaGeo, seaMat, plainGeo, plainMat, platGeo, platMat, mMat, snowMat, riverGeo, riverMat, trunkGeo, trunkMat, crownGeo, crownMat);

    updaters.push((dt, elapsed) => {
      diorama.rotation.y = Math.sin(elapsed * 0.25) * 0.18;
    });
    return true;
  }

  if (sceneId === 'globe_lat_lon') {
    scene.background = new THREE.Color('#0F172A');
    setCam(0, 2.4, 8.8, 0, 1.4, 0);
    setResetCam(() => setCam(0, 2.4, 8.8, 0, 1.4, 0));

    scene.add(new THREE.HemisphereLight(0xf1f5f9, 0x1e293b, 0.95));
    const key = new THREE.DirectionalLight(0xfffbeb, 2.4);
    key.position.set(7, 10, 8);
    scene.add(key);

    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.85 });
    const baseGeo = new THREE.CylinderGeometry(1.1, 1.35, 0.35, 32);
    const base = new THREE.Mesh(baseGeo, brassMat);
    base.position.y = -1.6;
    scene.add(base);

    const postGeo = new THREE.CylinderGeometry(0.12, 0.16, 1.1, 16);
    const post = new THREE.Mesh(postGeo, brassMat);
    post.position.y = -0.95;
    scene.add(post);

    const meridianGeo = new THREE.TorusGeometry(2.38, 0.06, 12, 64);
    const meridian = new THREE.Mesh(meridianGeo, brassMat);
    meridian.position.y = 1.6;
    scene.add(meridian);

    const globeGroup = new THREE.Group();
    globeGroup.position.y = 1.6;
    globeGroup.rotation.z = THREE.MathUtils.degToRad(23.5);
    scene.add(globeGroup);

    const earthTex = createEarthTexture();
    earthTex.anisotropy = maxAnisotropy;
    const gGeo = new THREE.SphereGeometry(2.05, 48, 48);
    const gMat = new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.62, metalness: 0.06 });
    const sphere = new THREE.Mesh(gGeo, gMat);
    globeGroup.add(sphere);

    // Highlighted latitude bands (Equator + Tropics)
    const bandSpecs = [
      { y: 0, r: 2.08, color: 0xef4444 }, // Equator
      { y: 0.82, r: 1.91, color: 0xfbbf24 }, // Tropic of Cancer
      { y: -0.82, r: 1.91, color: 0xfbbf24 }, // Tropic of Capricorn
    ];
    bandSpecs.forEach((b) => {
      const rg = new THREE.TorusGeometry(b.r, 0.025, 8, 64);
      const rm = new THREE.MeshBasicMaterial({ color: b.color });
      const ring = new THREE.Mesh(rg, rm);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = b.y;
      globeGroup.add(ring);
      disposables.push(rg, rm);
    });

    disposables.push(brassMat, baseGeo, postGeo, meridianGeo, earthTex, gGeo, gMat);
    updaters.push((dt) => {
      sphere.rotation.y += dt * 0.35;
    });
    return true;
  }

  if (sceneId === 'computer_3d') {
    scene.background = new THREE.Color('#E2E8F0');
    setCam(1.2, 3.8, 8.8, 0, 1.2, 0);
    setResetCam(() => setCam(1.2, 3.8, 8.8, 0, 1.2, 0));

    scene.add(new THREE.HemisphereLight(0xffffff, 0x64748b, 1.05));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(6, 10, 8);
    scene.add(key);

    // Desk slab
    const deskGeo = new THREE.BoxGeometry(9.6, 0.25, 5.2);
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.78 });
    const desk = new THREE.Mesh(deskGeo, deskMat);
    desk.position.y = -0.125;
    scene.add(desk);

    const plasticMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.42, metalness: 0.25 });
    const highlightMat = new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.3, emissive: 0x312e81, emissiveIntensity: 0.4 });

    // Monitor group
    const monGroup = new THREE.Group();
    const mStand = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.8), plasticMat);
    mStand.position.set(-0.6, 0.07, -0.8);
    const mNeck = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.9, 0.22), plasticMat);
    mNeck.position.set(-0.6, 0.55, -0.95);
    const mBody = new THREE.Mesh(new THREE.BoxGeometry(4.1, 2.5, 0.24), plasticMat);
    mBody.position.set(-0.6, 2.05, -0.78);
    const scrTex = makeScreenTexture(maxAnisotropy);
    const scrMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.82, 2.24), new THREE.MeshStandardMaterial({ map: scrTex, roughness: 0.22 }));
    scrMesh.position.set(-0.6, 2.05, -0.65);
    monGroup.add(mStand, mNeck, mBody, scrMesh);
    scene.add(monGroup);

    // CPU Tower
    const cpuBody = new THREE.Mesh(new THREE.BoxGeometry(1.45, 3.2, 2.4), plasticMat);
    cpuBody.position.set(2.9, 1.6, -0.6);
    scene.add(cpuBody);
    const ledGeo = new THREE.SphereGeometry(0.08, 12, 12);
    const ledMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    const led = new THREE.Mesh(ledGeo, ledMat);
    led.position.set(2.9, 2.8, 0.62);
    scene.add(led);

    // Keyboard base + instanced keycaps
    const kbBody = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.16, 1.25), plasticMat);
    kbBody.position.set(-0.9, 0.08, 1.15);
    scene.add(kbBody);

    const keyGeo = new THREE.BoxGeometry(0.22, 0.08, 0.22);
    const keyMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.45 });
    const keyCount = 30;
    const keys = new THREE.InstancedMesh(keyGeo, keyMat, keyCount);
    const dummy = new THREE.Object3D();
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 10; c++) {
        dummy.position.set(-2.22 + c * 0.29, 0.2, 0.8 + r * 0.34);
        dummy.updateMatrix();
        keys.setMatrixAt(r * 10 + c, dummy.matrix);
      }
    }
    scene.add(keys);

    // Sculpted mouse
    const mouseBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.35, 8, 16), plasticMat);
    mouseBody.rotation.x = Math.PI / 2;
    mouseBody.scale.y = 0.55;
    mouseBody.position.set(1.55, 0.16, 1.2);
    scene.add(mouseBody);

    disposables.push(deskGeo, deskMat, plasticMat, highlightMat, scrTex, ledGeo, ledMat, keyGeo, keyMat);

    updaters.push(() => {
      const part = getParams().computerPart;
      mBody.material = part === 'monitor' ? highlightMat : plasticMat;
      cpuBody.material = part === 'cpu' ? highlightMat : plasticMat;
      kbBody.material = part === 'keyboard' ? highlightMat : plasticMat;
      mouseBody.material = part === 'mouse' ? highlightMat : plasticMat;
    });
    return true;
  }

  if (sceneId === 'prism_light') {
    scene.background = new THREE.Color('#090E1A');
    setCam(0, 3.2, 9.6, 0, 1.1, 0);
    setResetCam(() => setCam(0, 3.2, 9.6, 0, 1.1, 0));

    scene.add(new THREE.HemisphereLight(0xf1f5f9, 0x0f172a, 0.8));
    const key = new THREE.DirectionalLight(0xffffff, 2.0);
    key.position.set(4, 9, 8);
    scene.add(key);

    // Triangular glass prism
    const prismGeo = new THREE.CylinderGeometry(1.5, 1.5, 2.4, 3);
    const prismMat = isSoftwareGl
      ? new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.48, roughness: 0.15, metalness: 0.1 })
      : new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, roughness: 0.08, transmission: 0.85, thickness: 1.2, ior: 1.5 });
    const prism = new THREE.Mesh(prismGeo, prismMat);
    prism.position.set(0, 1.5, 0);
    prism.rotation.y = Math.PI / 6;
    scene.add(prism);

    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(prismGeo), new THREE.LineBasicMaterial({ color: 0xbae6fd }));
    edge.position.copy(prism.position);
    edge.rotation.copy(prism.rotation);
    scene.add(edge);

    // Incoming white beam
    const inGeo = new THREE.CylinderGeometry(0.11, 0.11, 4.4, 12);
    const inMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const inBeam = new THREE.Mesh(inGeo, inMat);
    inBeam.rotation.z = Math.PI / 2 - 0.16;
    inBeam.position.set(-2.9, 1.15, 0);
    scene.add(inBeam);

    // Dispersed VIBGYOR spectrum rays
    const colors = [0xef4444, 0xf97316, 0xeab308, 0x22c55e, 0x06b6d4, 0x3b82f6, 0x8b5cf6];
    colors.forEach((col, i) => {
      const rayG = new THREE.BoxGeometry(4.8, 0.11, 0.32);
      const rayM = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9 });
      const ray = new THREE.Mesh(rayG, rayM);
      const angle = 0.08 - i * 0.085;
      ray.rotation.z = angle;
      ray.position.set(2.9, 1.55 + Math.sin(angle) * 2.2 - i * 0.08, 0);
      scene.add(ray);
      disposables.push(rayG, rayM);
    });

    disposables.push(prismGeo, prismMat, inGeo, inMat);
    return true;
  }

  return false;
}
