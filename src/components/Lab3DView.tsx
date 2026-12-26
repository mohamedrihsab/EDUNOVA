import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Play, Pause, RotateCcw, Eye, ChevronDown, ChevronUp, Power, Info } from 'lucide-react';
import { MathDisplay } from './MathDisplay';
import { buildExtraLabScene, type ExtraSceneParams } from './extraLabScenes';

import type { LabSceneType } from '../types/edunova';

export type LabSceneId = LabSceneType;

interface Lab3DViewProps {
  initialScene?: LabSceneId;
  studentGrade?: number;
  canSwitchGrade?: boolean;
  onSceneExplored?: (sceneId: LabSceneId) => void;
}

const PLANET_FACTS = [
  { name: 'Mercury', order: 1, fact: 'Smallest planet and closest to the Sun. No thick atmosphere.' },
  { name: 'Venus', order: 2, fact: 'Hottest planet due to thick carbon dioxide clouds trapping heat.' },
  { name: 'Earth', order: 3, fact: 'Our home planet with liquid water, oxygen-rich air, and life.' },
  { name: 'Mars', order: 4, fact: 'Known as the Red Planet because of iron-rich dust on its surface.' },
  { name: 'Jupiter', order: 5, fact: 'Largest gas giant planet in our solar system.' },
  { name: 'Saturn', order: 6, fact: 'Famous for its bright, wide rings made of ice and rock particles.' },
  { name: 'Uranus', order: 7, fact: 'Ice giant tilted sideways on its axis as it orbits the Sun.' },
  { name: 'Neptune', order: 8, fact: 'Farthest major planet, cold and swept by fast winds.' },
];

const SCENES: { id: LabSceneId; label: string; subject: string; grades: number[]; note: string; twoDFallback: string }[] = [
  {
    id: 'solar',
    label: 'Solar System',
    subject: 'Science',
    grades: [2, 3, 6],
    note: 'Visual representation — planet sizes and distances are NOT to scale.',
    twoDFallback: 'Eight planets orbit the Sun in order: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune.',
  },
  {
    id: 'earth_day_night',
    label: 'Earth Day & Night',
    subject: 'Science',
    grades: [1, 2, 3, 6],
    note: 'Observe the bright daylight hemisphere vs. shadow night side as Earth spins on its 23.5° tilted axis.',
    twoDFallback: 'Earth rotates once every 24 hours. The side facing the Sun has daylight while the opposite side has night.',
  },
  {
    id: 'water_cycle',
    label: 'Water Cycle',
    subject: 'Science',
    grades: [2, 3, 6],
    note: 'Animated coastal Kerala ocean-to-Western-Ghats cycle: evaporation, clouds, rainfall, and rivers.',
    twoDFallback: 'Liquid water evaporates into vapour, condenses into cloud droplets, falls as precipitation, and collects back in rivers and oceans.',
  },
  {
    id: 'geometry',
    label: '3D Geometry',
    subject: 'Mathematics',
    grades: [1, 2, 3, 6],
    note: 'Rotate solid shapes and adjust dimensions to observe live surface area and volume formulas.',
    twoDFallback: 'Cube: V = a³, Cuboid: V = l×w×h, Cylinder: V = πr²h, Cone: V = ⅓πr²h, Sphere: V = 4/3πr³.',
  },
  {
    id: 'circuit',
    label: 'Electric Circuit',
    subject: 'Science',
    grades: [6],
    note: 'Toggle the switch between OPEN (broken path) and CLOSED (complete loop) to observe the bulb and current flow.',
    twoDFallback: 'Electric current flows continuously only around a closed loop connecting battery, switch, wires, and bulb.',
  },
  {
    id: 'plant',
    label: 'Plant Transport',
    subject: 'Science',
    grades: [1, 2, 3, 6],
    note: 'Watch water droplets travel upward from roots inside soil through the stem to leaves and flower petals.',
    twoDFallback: 'Roots absorb water and minerals, the stem transports them upward, leaves make food with sunlight, and flowers make seeds.',
  },
  {
    id: 'fractions3d',
    label: 'Fraction Blocks',
    subject: 'Mathematics',
    grades: [3, 6],
    note: 'Compare exact equal lengths of 1 whole, 1/2, 1/3, 1/4, 1/6, and 1/8 stacked in 3D space.',
    twoDFallback: 'Two 1/4 blocks equal one 1/2 block; four 1/8 blocks also equal one 1/2 block.',
  },
  {
    id: 'abacus3d',
    label: '3D Counting Abacus',
    subject: 'Mathematics',
    grades: [1, 2, 3],
    note: 'Slide Hundreds, Tens, and Ones beads across the wooden abacus frame to build numbers.',
    twoDFallback: 'Each row holds 9 beads: top rod = Hundreds (100), middle = Tens (10), bottom = Ones (1).',
  },
  {
    id: 'clock3d',
    label: '3D Analog Clock',
    subject: 'Mathematics',
    grades: [1, 2, 3, 6],
    note: 'Rotate the 3D brass-and-enamel wall clock and move Hour & Minute hands smoothly.',
    twoDFallback: 'The short hand marks hours (1–12) and the long hand marks minutes (each mark = 5 minutes).',
  },
  {
    id: 'placevalue3d',
    label: 'Base-10 Blocks',
    subject: 'Mathematics',
    grades: [2, 3, 6],
    note: 'Visualize Hundreds flats, Tens rods, and Ones cubes dynamically stacked in 3D.',
    twoDFallback: '10 Ones cubes make 1 Ten rod; 10 Ten rods make 1 Hundred flat.',
  },
  {
    id: 'states_of_matter',
    label: 'States of Matter',
    subject: 'Science',
    grades: [2, 3, 6],
    note: 'Compare Solid crystal lattice, Liquid swirling particles, and Gas bouncing spheres with temperature.',
    twoDFallback: 'Solids vibrate in fixed spots, liquids slide past each other, and gases fly freely.',
  },
  {
    id: 'magnet_poles',
    label: 'Magnet Field 3D',
    subject: 'Science',
    grades: [6],
    note: 'Toggle between Opposite Poles (Attract) and Like Poles (Repel) to observe 3D field lines.',
    twoDFallback: 'Opposite poles (N–S) attract with curving field lines; like poles (N–N) push apart.',
  },
  {
    id: 'cell3d',
    label: 'Plant Cell Cutaway',
    subject: 'Science',
    grades: [6],
    note: 'Inspect the cell wall, cytoplasm, nucleus, central vacuole, chloroplasts, and mitochondria.',
    twoDFallback: 'Plant cells have a rigid outer cell wall, chloroplasts for photosynthesis, and a large central vacuole.',
  },
  {
    id: 'landforms3d',
    label: 'Kerala Landforms',
    subject: 'Social Science',
    grades: [2, 3, 6],
    note: 'Miniature diorama from the Western Ghats mountain peaks and plateau down to coastal backwaters.',
    twoDFallback: 'Rivers flow from high mountains across plains and valleys into seas and oceans.',
  },
  {
    id: 'globe_lat_lon',
    label: 'Latitude Globe 3D',
    subject: 'Social Science',
    grades: [3, 6],
    note: 'Tilted classroom globe highlighting the Equator (red) and Tropics of Cancer & Capricorn (gold).',
    twoDFallback: 'Imaginary lines of latitude measure distance north or south of the Equator (0°).',
  },
  {
    id: 'computer_3d',
    label: 'Computer Workstation',
    subject: 'ICT',
    grades: [1, 2, 3, 6],
    note: 'Explore the Monitor, CPU Tower, Keyboard, and Mouse in 3D — highlight each part below.',
    twoDFallback: 'Keyboard and Mouse are input devices, CPU processes data, and the Monitor shows output.',
  },
  {
    id: 'prism_light',
    label: 'Light & Glass Prism',
    subject: 'Science',
    grades: [6],
    note: 'White sunlight splits into the 7 rainbow spectrum colours (VIBGYOR) passing through glass.',
    twoDFallback: 'Dispersion separates white light into Violet, Indigo, Blue, Green, Yellow, Orange, and Red.',
  },
];

type SolidType = 'cube' | 'cuboid' | 'cylinder' | 'cone' | 'sphere';

function detectSoftwareGl(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createEarthTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  // Ocean
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#93C5FD');
  grad.addColorStop(0.15, '#1D4ED8');
  grad.addColorStop(0.85, '#1E40AF');
  grad.addColorStop(1, '#DBEAFE');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);
  // Stylized continents (with India prominent!)
  ctx.fillStyle = '#15803D';
  // Eurasia
  ctx.beginPath();
  ctx.ellipse(330, 82, 95, 42, -0.1, 0, Math.PI * 2);
  ctx.fill();
  // India peninsula
  ctx.beginPath();
  ctx.moveTo(325, 108);
  ctx.lineTo(352, 108);
  ctx.lineTo(338, 148);
  ctx.closePath();
  ctx.fill();
  // Africa
  ctx.beginPath();
  ctx.ellipse(270, 142, 34, 48, 0.08, 0, Math.PI * 2);
  ctx.fill();
  // Americas
  ctx.beginPath();
  ctx.ellipse(125, 86, 48, 38, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(158, 165, 24, 44, -0.1, 0, Math.PI * 2);
  ctx.fill();
  // Australia
  ctx.beginPath();
  ctx.ellipse(425, 178, 28, 18, 0.1, 0, Math.PI * 2);
  ctx.fill();
  // Soft cloud bands
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    ctx.ellipse((i * 73) % 512, 35 + ((i * 39) % 180), 40, 8, 0.05, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const Lab3DView: React.FC<Lab3DViewProps> = ({
  initialScene,
  studentGrade = 6,
  canSwitchGrade = false,
  onSceneExplored,
}) => {
  const defaultSceneForGrade: LabSceneId =
    studentGrade === 1 ? 'plant' : studentGrade <= 3 ? 'water_cycle' : 'solar';
  const [sceneId, setSceneId] = useState<LabSceneId>(initialScene || defaultSceneForGrade);
  const [showAllScenes, setShowAllScenes] = useState(false);
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1.0);
  const [show2D, setShow2D] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    setSceneId(initialScene || (studentGrade === 1 ? 'plant' : studentGrade <= 3 ? 'water_cycle' : 'solar'));
  }, [initialScene, studentGrade]);

  // Scene-specific parameters
  const [solidType, setSolidType] = useState<SolidType>('cuboid');
  const [dimA, setDimA] = useState(2.2);
  const [dimB, setDimB] = useState(1.6);
  const [dimC, setDimC] = useState(1.4);
  const [circuitClosed, setCircuitClosed] = useState(true);
  const [selectedPlanetIdx, setSelectedPlanetIdx] = useState(2); // Earth

  // Extra scenes parameters
  const [abacusH, setAbacusH] = useState(2);
  const [abacusT, setAbacusT] = useState(4);
  const [abacusO, setAbacusO] = useState(6);
  const [clockH, setClockH] = useState(3);
  const [clockM, setClockM] = useState(15);
  const [pvH, setPvH] = useState(2);
  const [pvT, setPvT] = useState(3);
  const [pvO, setPvO] = useState(5);
  const [matterTemp, setMatterTemp] = useState(25);
  const [magnetAttract, setMagnetAttract] = useState(true);
  const [computerPart, setComputerPart] = useState<ExtraSceneParams['computerPart']>('all');

  const mountRef = useRef<HTMLDivElement | null>(null);
  const playingRef = useRef(playing);
  const speedRef = useRef(speed);
  const circuitClosedRef = useRef(circuitClosed);
  const solidRef = useRef({ solidType, dimA, dimB, dimC });
  const extraParamsRef = useRef<ExtraSceneParams>({
    abacusH, abacusT, abacusO, clockH, clockM, pvH, pvT, pvO, matterTemp, magnetAttract, computerPart,
  });
  const resetCamRef = useRef<() => void>(() => {});

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);
  useEffect(() => {
    circuitClosedRef.current = circuitClosed;
  }, [circuitClosed]);
  useEffect(() => {
    solidRef.current = { solidType, dimA, dimB, dimC };
  }, [solidType, dimA, dimB, dimC]);
  useEffect(() => {
    extraParamsRef.current = {
      abacusH, abacusT, abacusO, clockH, clockM, pvH, pvT, pvO, matterTemp, magnetAttract, computerPart,
    };
  }, [abacusH, abacusT, abacusO, clockH, clockM, pvH, pvT, pvO, matterTemp, magnetAttract, computerPart]);

  useEffect(() => {
    onSceneExplored?.(sceneId);
  }, [sceneId, onSceneExplored]);

  useEffect(() => {
    if (show2D) return;
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    setWebglError(false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const w = container.clientWidth || 800;
    const h = container.clientHeight || 480;
    renderer.setSize(w, h);
    container.replaceChildren();
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 200);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;

    // Procedural studio reflections via RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const disposables: { dispose: () => void }[] = [envTex];
    const updaters: ((dt: number, elapsed: number) => void)[] = [];

    const setCam = (x: number, y: number, z: number, tx = 0, ty = 0, tz = 0) => {
      camera.position.set(x, y, z);
      controls.target.set(tx, ty, tz);
      controls.update();
    };

    const handledByExtra = buildExtraLabScene(sceneId, {
      scene,
      camera,
      isSoftwareGl,
      maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
      disposables,
      updaters,
      setCam,
      setResetCam: (fn) => {
        resetCamRef.current = fn;
      },
      getParams: () => extraParamsRef.current,
      createEarthTexture,
    });

    if (handledByExtra) {
      // Scene initialized by modular extraLabScenes.ts
    } else if (sceneId === 'solar') {
      scene.background = new THREE.Color('#070B18');
      setCam(0, 12, 22, 0, 0, 0);
      resetCamRef.current = () => setCam(0, 12, 22, 0, 0, 0);

      // Stars
      const starGeo = new THREE.BufferGeometry();
      const pos = new Float32Array(900 * 3);
      for (let i = 0; i < 900; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 140;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 90;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 140;
      }
      starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const starMat = new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.25 });
      scene.add(new THREE.Points(starGeo, starMat));
      disposables.push(starGeo, starMat);

      // Sun
      const sunGeo = new THREE.SphereGeometry(2.1, 32, 32);
      const sunMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
      const sun = new THREE.Mesh(sunGeo, sunMat);
      scene.add(sun);
      const sunLight = new THREE.PointLight(0xfff3c4, 80, 100, 1.1);
      scene.add(sunLight);
      scene.add(new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.55));
      disposables.push(sunGeo, sunMat);

      const planetSpecs = [
        { r: 0.26, dist: 3.4, speed: 1.6, color: 0x9ca3af }, // Mercury
        { r: 0.42, dist: 4.7, speed: 1.25, color: 0xeab308 }, // Venus
        { r: 0.46, dist: 6.2, speed: 1.0, color: 0x2563eb }, // Earth
        { r: 0.34, dist: 7.7, speed: 0.82, color: 0xdc2626 }, // Mars
        { r: 1.05, dist: 10.2, speed: 0.48, color: 0xd97706 }, // Jupiter
        { r: 0.88, dist: 13.0, speed: 0.34, color: 0xfde047, ring: true }, // Saturn
        { r: 0.62, dist: 15.6, speed: 0.24, color: 0x38bdf8 }, // Uranus
        { r: 0.58, dist: 17.8, speed: 0.19, color: 0x4338ca }, // Neptune
      ];

      const planets = planetSpecs.map((spec, idx) => {
        const orbitGeo = new THREE.RingGeometry(spec.dist - 0.03, spec.dist + 0.03, 96);
        const orbitMat = new THREE.MeshBasicMaterial({ color: 0x334155, side: THREE.DoubleSide, transparent: true, opacity: 0.6 });
        const orbit = new THREE.Mesh(orbitGeo, orbitMat);
        orbit.rotation.x = Math.PI / 2;
        scene.add(orbit);
        disposables.push(orbitGeo, orbitMat);

        const group = new THREE.Group();
        const pGeo = new THREE.SphereGeometry(spec.r, 24, 24);
        const pMat = new THREE.MeshStandardMaterial({ color: spec.color, roughness: 0.65, metalness: 0.05 });
        const mesh = new THREE.Mesh(pGeo, pMat);
        group.add(mesh);
        disposables.push(pGeo, pMat);

        if (spec.ring) {
          const rGeo = new THREE.RingGeometry(spec.r * 1.35, spec.r * 2.1, 48);
          const rMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, side: THREE.DoubleSide, roughness: 0.8, transparent: true, opacity: 0.78 });
          const ring = new THREE.Mesh(rGeo, rMat);
          ring.rotation.x = Math.PI / 2.4;
          group.add(ring);
          disposables.push(rGeo, rMat);
        }
        scene.add(group);
        return { group, mesh, spec, angle: idx * 0.9 };
      });

      updaters.push((dt) => {
        planets.forEach((p) => {
          p.angle += dt * p.spec.speed * 0.55;
          p.group.position.set(Math.cos(p.angle) * p.spec.dist, 0, Math.sin(p.angle) * p.spec.dist);
          p.mesh.rotation.y += dt * 0.8;
        });
      });
    } else if (sceneId === 'earth_day_night') {
      scene.background = new THREE.Color('#090E1A');
      setCam(0, 1.8, 7.6, 0, 0, 0);
      resetCamRef.current = () => setCam(0, 1.8, 7.6, 0, 0, 0);

      const earthGroup = new THREE.Group();
      earthGroup.rotation.z = THREE.MathUtils.degToRad(23.5);
      scene.add(earthGroup);

      const earthTex = createEarthTexture();
      const eGeo = new THREE.SphereGeometry(2.1, 48, 48);
      const eMat = new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.78, metalness: 0.05 });
      const earthMesh = new THREE.Mesh(eGeo, eMat);
      earthGroup.add(earthMesh);

      // Axis rod
      const axisGeo = new THREE.CylinderGeometry(0.035, 0.035, 5.4, 12);
      const axisMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.6 });
      earthGroup.add(new THREE.Mesh(axisGeo, axisMat));

      // Equatorial ring
      const eqGeo = new THREE.TorusGeometry(2.14, 0.018, 8, 64);
      const eqMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 });
      const eq = new THREE.Mesh(eqGeo, eqMat);
      eq.rotation.x = Math.PI / 2;
      earthGroup.add(eq);

      // Strong warm sunlight from +X side creating sharp day/night terminator
      const sunKey = new THREE.DirectionalLight(0xfffbeb, 4.2);
      sunKey.position.set(12, 1.5, 2.5);
      scene.add(sunKey);
      scene.add(new THREE.HemisphereLight(0x1e3a8a, 0x020617, 0.25));

      // Distant Sun beacon
      const sunBeaconGeo = new THREE.SphereGeometry(0.85, 24, 24);
      const sunBeaconMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
      const sunBeacon = new THREE.Mesh(sunBeaconGeo, sunBeaconMat);
      sunBeacon.position.set(9.5, 1.2, 1.5);
      scene.add(sunBeacon);

      disposables.push(earthTex, eGeo, eMat, axisGeo, axisMat, eqGeo, eqMat, sunBeaconGeo, sunBeaconMat);

      updaters.push((dt) => {
        earthMesh.rotation.y += dt * 0.55;
      });
    } else if (sceneId === 'water_cycle') {
      scene.background = new THREE.Color('#DCEEFB');
      scene.fog = new THREE.Fog('#DCEEFB', 18, 42);
      setCam(1.5, 6.2, 13.5, 0, 1.4, 0);
      resetCamRef.current = () => setCam(1.5, 6.2, 13.5, 0, 1.4, 0);

      const key = new THREE.DirectionalLight(0xfff7ed, 2.6);
      key.position.set(-8, 12, 6);
      key.castShadow = !isSoftwareGl;
      scene.add(key);
      scene.add(new THREE.HemisphereLight(0xbae6fd, 0x166534, 0.9));

      // Base slab (ocean + land)
      const oceanGeo = new THREE.BoxGeometry(6.5, 0.9, 6.5);
      const oceanMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.18, metalness: 0.15 });
      const ocean = new THREE.Mesh(oceanGeo, oceanMat);
      ocean.position.set(-3.2, 0.45, 0);
      scene.add(ocean);

      const landGeo = new THREE.BoxGeometry(6.5, 1.1, 6.5);
      const landMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.85, metalness: 0 });
      const land = new THREE.Mesh(landGeo, landMat);
      land.position.set(3.2, 0.55, 0);
      scene.add(land);

      // Western Ghats mountain peaks
      const mMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.9 });
      const peaks = [
        [2.8, 2.1, -1.2, 1.9, 2.6],
        [4.2, 2.6, 0.3, 2.2, 3.6],
        [3.1, 1.9, 1.5, 1.6, 2.2],
      ];
      peaks.forEach(([x, y, z, r, ht]) => {
        const g = new THREE.ConeGeometry(r, ht, 7);
        const m = new THREE.Mesh(g, mMat);
        m.position.set(x, y, z);
        scene.add(m);
        disposables.push(g);
      });

      // Sun
      const sunGeo = new THREE.SphereGeometry(0.95, 24, 24);
      const sunMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
      const sun = new THREE.Mesh(sunGeo, sunMat);
      sun.position.set(-4.6, 6.0, -2.2);
      scene.add(sun);

      // Cloud groups
      const cloudMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.95 });
      const darkCloudMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.95 });
      const puffGeo = new THREE.SphereGeometry(0.65, 16, 16);
      const cloudA = new THREE.Group();
      cloudA.position.set(-1.5, 5.2, 0);
      [[-0.6, 0, 0], [0, 0.28, 0.1], [0.65, 0, -0.1]].forEach(([x, y, z]) => {
        const m = new THREE.Mesh(puffGeo, cloudMat);
        m.position.set(x, y, z);
        cloudA.add(m);
      });
      scene.add(cloudA);

      const cloudB = new THREE.Group();
      cloudB.position.set(3.2, 5.3, 0);
      [[-0.7, 0, 0], [0, 0.3, 0.1], [0.7, 0, 0]].forEach(([x, y, z]) => {
        const m = new THREE.Mesh(puffGeo, darkCloudMat);
        m.position.set(x, y, z);
        cloudB.add(m);
      });
      scene.add(cloudB);

      // River strip flowing toward ocean
      const riverGeo = new THREE.BoxGeometry(3.4, 0.08, 0.65);
      const riverMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.12 });
      const river = new THREE.Mesh(riverGeo, riverMat);
      river.position.set(1.3, 1.12, 0.6);
      scene.add(river);

      // Rising vapor particles
      const vaporGeo = new THREE.SphereGeometry(0.11, 8, 8);
      const vaporMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.78 });
      const vapors = Array.from({ length: 18 }).map((_, i) => {
        const m = new THREE.Mesh(vaporGeo, vaporMat);
        m.position.set(-4.6 + (i % 6) * 0.75, 1.1 + (i * 0.25) % 4.0, (Math.floor(i / 6) - 1) * 1.4);
        scene.add(m);
        return m;
      });

      // Falling rain streaks
      const rainGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.42, 6);
      const rainMat = new THREE.MeshBasicMaterial({ color: 0x2563eb });
      const drops = Array.from({ length: 24 }).map((_, i) => {
        const m = new THREE.Mesh(rainGeo, rainMat);
        m.position.set(2.3 + (i % 6) * 0.36, 1.4 + (i * 0.3) % 3.6, (Math.floor(i / 6) - 1.5) * 0.85);
        scene.add(m);
        return m;
      });

      disposables.push(oceanGeo, oceanMat, landGeo, landMat, mMat, sunGeo, sunMat, cloudMat, darkCloudMat, puffGeo, riverGeo, riverMat, vaporGeo, vaporMat, rainGeo, rainMat);

      updaters.push((dt, elapsed) => {
        vapors.forEach((v, i) => {
          v.position.y += dt * (1.2 + (i % 3) * 0.25);
          if (v.position.y > 5.0) v.position.y = 1.05;
        });
        drops.forEach((d, i) => {
          d.position.y -= dt * (3.6 + (i % 3) * 0.4);
          if (d.position.y < 1.2) d.position.y = 4.95;
        });
        cloudA.position.x = -1.5 + Math.sin(elapsed * 0.4) * 0.4;
      });
    } else if (sceneId === 'geometry') {
      scene.background = new THREE.Color('#F1F5F9');
      setCam(4.5, 3.6, 5.2, 0, 0.8, 0);
      resetCamRef.current = () => setCam(4.5, 3.6, 5.2, 0, 0.8, 0);

      const grid = new THREE.GridHelper(12, 12, 0x94a3b8, 0xcbd5e1);
      scene.add(grid);
      const key = new THREE.DirectionalLight(0xffffff, 2.2);
      key.position.set(6, 10, 6);
      scene.add(key);
      scene.add(new THREE.HemisphereLight(0xf8fafc, 0x94a3b8, 1.0));

      let mesh: THREE.Mesh | null = null;
      let wire: THREE.LineSegments | null = null;
      let lastSig = '';
      const mat = new THREE.MeshStandardMaterial({ color: 0x635bff, roughness: 0.35, metalness: 0.12, transparent: true, opacity: 0.88 });
      const edgeMat = new THREE.LineBasicMaterial({ color: 0x0f172a });
      disposables.push(mat, edgeMat);

      updaters.push((dt) => {
        const s = solidRef.current;
        const sig = `${s.solidType}:${s.dimA}:${s.dimB}:${s.dimC}`;
        if (sig !== lastSig) {
          lastSig = sig;
          if (mesh) {
            scene.remove(mesh);
            mesh.geometry.dispose();
          }
          if (wire) {
            scene.remove(wire);
            wire.geometry.dispose();
          }
          let geo: THREE.BufferGeometry;
          let yOffset = 0;
          if (s.solidType === 'cube') {
            geo = new THREE.BoxGeometry(s.dimA, s.dimA, s.dimA);
            yOffset = s.dimA / 2;
          } else if (s.solidType === 'cuboid') {
            geo = new THREE.BoxGeometry(s.dimA, s.dimB, s.dimC);
            yOffset = s.dimB / 2;
          } else if (s.solidType === 'cylinder') {
            geo = new THREE.CylinderGeometry(s.dimA / 2, s.dimA / 2, s.dimB, 32);
            yOffset = s.dimB / 2;
          } else if (s.solidType === 'cone') {
            geo = new THREE.ConeGeometry(s.dimA / 2, s.dimB, 32);
            yOffset = s.dimB / 2;
          } else {
            geo = new THREE.SphereGeometry(s.dimA / 2, 32, 32);
            yOffset = s.dimA / 2;
          }
          mesh = new THREE.Mesh(geo, mat);
          mesh.position.y = yOffset;
          scene.add(mesh);
          wire = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 18), edgeMat);
          wire.position.y = yOffset;
          scene.add(wire);
        }
        if (mesh && wire) {
          mesh.rotation.y += dt * 0.45;
          wire.rotation.y = mesh.rotation.y;
        }
      });
    } else if (sceneId === 'circuit') {
      scene.background = new THREE.Color('#0F172A');
      setCam(0, 5.8, 7.6, 0, 0.3, 0);
      resetCamRef.current = () => setCam(0, 5.8, 7.6, 0, 0.3, 0);

      scene.add(new THREE.HemisphereLight(0xe2e8f0, 0x1e293b, 1.0));
      const key = new THREE.DirectionalLight(0xffffff, 1.6);
      key.position.set(4, 10, 6);
      scene.add(key);

      // Base board
      const baseGeo = new THREE.BoxGeometry(9.2, 0.25, 5.8);
      const baseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
      const base = new THREE.Mesh(baseGeo, baseMat);
      base.position.y = -0.12;
      scene.add(base);

      // Battery (left)
      const batGeo = new THREE.CylinderGeometry(0.55, 0.55, 2.2, 24);
      const batMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.4, metalness: 0.3 });
      const bat = new THREE.Mesh(batGeo, batMat);
      bat.rotation.z = Math.PI / 2;
      bat.position.set(-2.6, 0.55, 1.3);
      scene.add(bat);

      const capGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.25, 16);
      const capMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.85 });
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.rotation.z = Math.PI / 2;
      cap.position.set(-1.42, 0.55, 1.3);
      scene.add(cap);

      // Bulb (back center)
      const sockGeo = new THREE.CylinderGeometry(0.42, 0.48, 0.65, 20);
      const sockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35, metalness: 0.75 });
      const sock = new THREE.Mesh(sockGeo, sockMat);
      sock.position.set(0, 0.32, -1.6);
      scene.add(sock);

      const bulbGeo = new THREE.SphereGeometry(0.68, 28, 28);
      const bulbMat = new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xfbbf24,
        emissiveIntensity: 1.5,
        roughness: 0.15,
        transparent: true,
        opacity: 0.9,
      });
      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.set(0, 1.15, -1.6);
      scene.add(bulb);
      const bulbLight = new THREE.PointLight(0xfde047, 25, 12, 1.5);
      bulbLight.position.set(0, 1.25, -1.6);
      scene.add(bulbLight);

      // Switch base + hinged blade (right front)
      const swBaseGeo = new THREE.BoxGeometry(1.5, 0.22, 0.7);
      const swBase = new THREE.Mesh(swBaseGeo, sockMat);
      swBase.position.set(2.2, 0.11, 1.3);
      scene.add(swBase);
      const bladePivot = new THREE.Group();
      bladePivot.position.set(1.55, 0.28, 1.3);
      const bladeGeo = new THREE.BoxGeometry(1.3, 0.1, 0.18);
      const blade = new THREE.Mesh(bladeGeo, capMat);
      blade.position.x = 0.65;
      bladePivot.add(blade);
      scene.add(bladePivot);

      // Wire loop curve
      const pathPts = [
        new THREE.Vector3(-1.35, 0.25, 1.3),
        new THREE.Vector3(1.55, 0.25, 1.3),
        new THREE.Vector3(2.9, 0.25, 1.3),
        new THREE.Vector3(3.4, 0.25, -1.6),
        new THREE.Vector3(0, 0.25, -1.6),
        new THREE.Vector3(-3.4, 0.25, -1.6),
        new THREE.Vector3(-3.75, 0.25, 1.3),
        new THREE.Vector3(-1.35, 0.25, 1.3),
      ];
      const curve = new THREE.CatmullRomCurve3(pathPts, true, 'catmullrom', 0.15);
      const wireGeo = new THREE.TubeGeometry(curve, 80, 0.08, 10, true);
      const wireMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.4, metalness: 0.25 });
      scene.add(new THREE.Mesh(wireGeo, wireMat));

      // Current charge beads
      const beadGeo = new THREE.SphereGeometry(0.14, 12, 12);
      const beadMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9 });
      const beads = Array.from({ length: 12 }).map((_, i) => {
        const m = new THREE.Mesh(beadGeo, beadMat);
        scene.add(m);
        return { m, t: i / 12 };
      });

      disposables.push(baseGeo, baseMat, batGeo, batMat, capGeo, capMat, sockGeo, sockMat, bulbGeo, bulbMat, swBaseGeo, bladeGeo, wireGeo, wireMat, beadGeo, beadMat);

      updaters.push((dt) => {
        const closed = circuitClosedRef.current;
        const targetAngle = closed ? 0 : 0.65;
        bladePivot.rotation.z = THREE.MathUtils.damp(bladePivot.rotation.z, targetAngle, 8, dt);
        bulbMat.emissiveIntensity = THREE.MathUtils.damp(bulbMat.emissiveIntensity, closed ? 2.2 : 0, 8, dt);
        bulbLight.intensity = THREE.MathUtils.damp(bulbLight.intensity, closed ? 32 : 0, 8, dt);
        beads.forEach((b) => {
          if (closed) b.t = (b.t + dt * 0.22) % 1;
          curve.getPointAt(b.t, b.m.position);
          b.m.visible = closed;
        });
      });
    } else if (sceneId === 'plant') {
      scene.background = new THREE.Color('#E0F2FE');
      setCam(0.5, 4.2, 9.6, 0, 2.0, 0);
      resetCamRef.current = () => setCam(0.5, 4.2, 9.6, 0, 2.0, 0);

      scene.add(new THREE.HemisphereLight(0xf0f9ff, 0x78350f, 1.0));
      const sun = new THREE.DirectionalLight(0xfffbeb, 2.4);
      sun.position.set(5, 10, 6);
      scene.add(sun);

      // Soil block
      const soilGeo = new THREE.CylinderGeometry(2.6, 2.2, 1.6, 24);
      const soilMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.92, transparent: true, opacity: 0.72 });
      const soil = new THREE.Mesh(soilGeo, soilMat);
      soil.position.y = -0.8;
      scene.add(soil);

      // Roots
      const rootMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 });
      const rootAngles = [0, 1.2, 2.5, 3.8, 5.0];
      rootAngles.forEach((a) => {
        const g = new THREE.CylinderGeometry(0.06, 0.025, 1.3, 8);
        const r = new THREE.Mesh(g, rootMat);
        r.position.set(Math.cos(a) * 0.45, -0.7, Math.sin(a) * 0.45);
        r.rotation.z = Math.cos(a) * 0.55;
        r.rotation.x = Math.sin(a) * 0.55;
        scene.add(r);
        disposables.push(g);
      });

      // Stem
      const stemGeo = new THREE.CylinderGeometry(0.16, 0.22, 4.0, 16);
      const stemMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65 });
      const stem = new THREE.Mesh(stemGeo, stemMat);
      stem.position.y = 2.0;
      scene.add(stem);

      // Leaves
      const leafGeo = new THREE.SphereGeometry(0.95, 16, 12);
      const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 });
      const leafSpecs = [
        [-1.1, 1.8, 0, 0.45],
        [1.1, 2.35, 0.1, -0.45],
        [-0.95, 2.95, 0.2, 0.35],
        [1.0, 1.55, -0.2, -0.5],
      ];
      leafSpecs.forEach(([x, y, z, rz]) => {
        const leaf = new THREE.Mesh(leafGeo, leafMat);
        leaf.scale.set(1.2, 0.18, 0.58);
        leaf.position.set(x, y, z);
        leaf.rotation.z = rz;
        scene.add(leaf);
      });

      // Flower head + petals
      const flowerGroup = new THREE.Group();
      flowerGroup.position.set(0, 4.15, 0);
      const centerGeo = new THREE.SphereGeometry(0.42, 16, 16);
      const centerMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
      flowerGroup.add(new THREE.Mesh(centerGeo, centerMat));
      const petalGeo = new THREE.SphereGeometry(0.38, 12, 12);
      const petalMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45 });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const p = new THREE.Mesh(petalGeo, petalMat);
        p.scale.set(1.2, 0.35, 0.7);
        p.position.set(Math.cos(a) * 0.72, 0, Math.sin(a) * 0.72);
        p.rotation.y = -a;
        flowerGroup.add(p);
      }
      scene.add(flowerGroup);

      // Rising water transport droplets
      const dropGeo = new THREE.SphereGeometry(0.11, 10, 10);
      const dropMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9 });
      const droplets = Array.from({ length: 12 }).map((_, i) => {
        const m = new THREE.Mesh(dropGeo, dropMat);
        m.position.set(Math.cos(i) * 0.25, -1.0 + i * 0.42, Math.sin(i) * 0.25);
        scene.add(m);
        return m;
      });

      disposables.push(soilGeo, soilMat, rootMat, stemGeo, stemMat, leafGeo, leafMat, centerGeo, centerMat, petalGeo, petalMat, dropGeo, dropMat);
      updaters.push((dt, elapsed) => {
        droplets.forEach((d, idx) => {
          d.position.y += dt * 1.15;
          if (d.position.y > 3.9) d.position.y = -1.1;
          d.position.x = Math.cos(elapsed * 1.5 + idx) * 0.22;
        });
        flowerGroup.rotation.y += dt * 0.28;
      });
    } else if (sceneId === 'fractions3d') {
      scene.background = new THREE.Color('#F8FAFC');
      setCam(0, 5.2, 10.6, 0, 1.5, 0);
      resetCamRef.current = () => setCam(0, 5.2, 10.6, 0, 1.5, 0);

      scene.add(new THREE.HemisphereLight(0xffffff, 0x94a3b8, 1.1));
      const key = new THREE.DirectionalLight(0xffffff, 2.0);
      key.position.set(5, 10, 8);
      scene.add(key);

      const grid = new THREE.GridHelper(12, 12, 0xcbd5e1, 0xe2e8f0);
      scene.add(grid);

      const rows = [
        { parts: 1, color: 0x334155, y: 3.9 },
        { parts: 2, color: 0x635bff, y: 3.15 },
        { parts: 3, color: 0x06b6d4, y: 2.4 },
        { parts: 4, color: 0x10b981, y: 1.65 },
        { parts: 6, color: 0xf59e0b, y: 0.9 },
        { parts: 8, color: 0xea580c, y: 0.15 },
      ];
      const tower = new THREE.Group();
      const totalWidth = 7.2;
      const gap = 0.08;
      const edgeMat = new THREE.LineBasicMaterial({ color: 0x0f172a });
      disposables.push(edgeMat);

      rows.forEach((row) => {
        const pieceW = (totalWidth - gap * (row.parts - 1)) / row.parts;
        const g = new THREE.BoxGeometry(pieceW, 0.56, 1.35);
        const m = new THREE.MeshStandardMaterial({ color: row.color, roughness: 0.35, metalness: 0.08 });
        disposables.push(g, m);
        for (let i = 0; i < row.parts; i++) {
          const box = new THREE.Mesh(g, m);
          const x = -totalWidth / 2 + pieceW / 2 + i * (pieceW + gap);
          box.position.set(x, row.y, 0);
          tower.add(box);
          const wire = new THREE.LineSegments(new THREE.EdgesGeometry(g), edgeMat);
          wire.position.copy(box.position);
          tower.add(wire);
        }
      });
      scene.add(tower);
      updaters.push((dt, elapsed) => {
        tower.rotation.y = Math.sin(elapsed * 0.35) * 0.22;
      });
    }

    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 6);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function tick() {
      const now = performance.now();
      const rawDt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const dt = playingRef.current ? rawDt * speedRef.current : 0;
      elapsed += dt;
      updaters.forEach((fn) => fn(dt, elapsed));
      controls.update();
      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 800;
      const nh = container.clientHeight || 480;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [sceneId, show2D]);

  const activeMeta = SCENES.find((s) => s.id === sceneId) || SCENES[0];

  // Live exact geometry calculations
  const geoStats = (() => {
    const r = dimA / 2;
    if (solidType === 'cube') {
      return {
        volume: Math.pow(dimA, 3).toFixed(2),
        area: (6 * dimA * dimA).toFixed(2),
        latex: `V = ${dimA.toFixed(1)}^3, \\quad SA = 6 \\times ${dimA.toFixed(1)}^2`,
        fev: '6 faces · 12 edges · 8 vertices',
      };
    }
    if (solidType === 'cuboid') {
      return {
        volume: (dimA * dimB * dimC).toFixed(2),
        area: (2 * (dimA * dimB + dimB * dimC + dimA * dimC)).toFixed(2),
        latex: `V = l \\times w \\times h, \\quad SA = 2(lw + wh + lh)`,
        fev: '6 faces · 12 edges · 8 vertices',
      };
    }
    if (solidType === 'cylinder') {
      return {
        volume: (Math.PI * r * r * dimB).toFixed(2),
        area: (2 * Math.PI * r * (r + dimB)).toFixed(2),
        latex: `V = \\pi r^2 h, \\quad SA = 2\\pi r(r + h)`,
        fev: '3 faces (2 flat, 1 curved) · 2 curved edges',
      };
    }
    if (solidType === 'cone') {
      const slant = Math.sqrt(r * r + dimB * dimB);
      return {
        volume: ((1 / 3) * Math.PI * r * r * dimB).toFixed(2),
        area: (Math.PI * r * (r + slant)).toFixed(2),
        latex: `V = \\frac{1}{3}\\pi r^2 h`,
        fev: '2 faces · 1 curved edge · 1 apex vertex',
      };
    }
    return {
      volume: ((4 / 3) * Math.PI * Math.pow(r, 3)).toFixed(2),
      area: (4 * Math.PI * r * r).toFixed(2),
      latex: `V = \\frac{4}{3}\\pi r^3, \\quad SA = 4\\pi r^2`,
      fev: '1 continuous curved surface · 0 vertices',
    };
  })();

  const gradeScopedScenes =
    canSwitchGrade && showAllScenes
      ? SCENES
      : SCENES.filter((s) => s.grades.includes(studentGrade) || s.id === sceneId);

  const visibleScenes =
    subjectFilter === 'All'
      ? gradeScopedScenes
      : gradeScopedScenes.filter((s) => s.subject === subjectFilter || s.id === sceneId);

  const subjectOptions = ['All', 'Mathematics', 'Science', 'Social Science', 'ICT'];

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Interactive 3D Educational Lab · Class {studentGrade}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {SCENES.length} procedural 3D models organized by class and subject. Drag to rotate, scroll to zoom.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {canSwitchGrade && (
            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={showAllScenes}
                onChange={(e) => setShowAllScenes(e.target.checked)}
                className="accent-indigo-600"
              />
              Show all class scenes
            </label>
          )}
          <button
            type="button"
            onClick={() => setShow2D((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
            {show2D ? 'Back to 3D View' : '2D Accessible Summary'}
          </button>
        </div>
      </div>

      {/* Subject filter bar */}
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        {subjectOptions.map((subj) => (
          <button
            key={subj}
            type="button"
            onClick={() => setSubjectFilter(subj)}
            className={`px-3 py-1.5 rounded-lg border font-medium cursor-pointer transition-colors ${
              subjectFilter === subj
                ? 'bg-indigo-600 border-indigo-600 text-white'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-600 dark:text-slate-300 hover:border-indigo-400'
            }`}
          >
            {subj === 'All' ? `All Subjects (${gradeScopedScenes.length})` : subj}
          </button>
        ))}
      </div>

      {/* Scene selector tabs */}
      <div className="flex flex-nowrap overflow-x-auto max-w-full gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/80">
        {visibleScenes.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-current={sceneId === s.id ? 'true' : undefined}
            onClick={() => setSceneId(s.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              sceneId === s.id
                ? 'bg-white dark:bg-[#151C30] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {s.label}
            <span className="ml-1.5 text-[10px] opacity-65">{s.subject}</span>
          </button>
        ))}
      </div>

      {/* Viewport */}
      <div className="relative rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-950">
        {show2D || webglError ? (
          <div className="p-10 bg-white dark:bg-[#151C30] min-h-[380px] flex flex-col items-center justify-center text-center space-y-3">
            <Info className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {activeMeta.label} — Accessible 2D Explanation
            </h2>
            <p className="max-w-xl text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeMeta.twoDFallback}
            </p>
            <p className="text-xs text-slate-500">{activeMeta.note}</p>
          </div>
        ) : (
          <div ref={mountRef} className="w-full h-[300px] sm:h-[460px] lg:h-[520px]" />
        )}

        {/* Solid Bottom Control Dock (no backdrop-blur over WebGL) */}
        {!show2D && !webglError && (
          <div className="absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-16px)] sm:w-[calc(100%-24px)] max-w-[780px] flex flex-col items-center">
            <button
              type="button"
              onClick={() => setDockOpen((o) => !o)}
              className="inline-flex items-center gap-1 px-3 py-1.5 sm:py-1 min-h-[34px] sm:min-h-0 rounded-t-lg text-[11px] font-medium bg-slate-900/95 text-slate-200 border border-b-0 border-slate-700 cursor-pointer"
            >
              {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
              {dockOpen ? 'Hide Controls' : 'Show Controls'}
            </button>

            {dockOpen && (
              <div className="w-full rounded-xl bg-slate-900/95 text-white border border-slate-700 px-3 py-2.5 sm:px-4 sm:py-3 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    className="btn-tactile inline-flex items-center gap-1 px-3 py-1.5 min-h-[38px] sm:min-h-[36px] rounded-lg bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold cursor-pointer"
                  >
                    {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {playing ? 'Pause' : 'Play'}
                  </button>
                  <button
                    type="button"
                    onClick={() => resetCamRef.current()}
                    className="btn-tactile inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[38px] sm:min-h-[36px] rounded-lg bg-slate-800 hover:bg-slate-700 text-xs cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span className="hidden xs:inline sm:inline">Reset View</span>
                    <span className="sm:hidden sr-only">Reset View</span>
                  </button>
                </div>

                {sceneId === 'circuit' ? (
                  <button
                    type="button"
                    onClick={() => setCircuitClosed((c) => !c)}
                    className={`btn-tactile inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 min-h-[38px] sm:min-h-[36px] rounded-lg text-xs font-semibold cursor-pointer ${
                      circuitClosed ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-amber-600 hover:bg-amber-700'
                    }`}
                  >
                    <Power className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Switch: </span>
                    {circuitClosed ? 'CLOSED (Bulb ON)' : 'OPEN (Bulb OFF)'}
                  </button>
                ) : (
                  <label className="flex items-center gap-2 text-xs text-slate-300">
                    <span>Speed</span>
                    <input
                      type="range"
                      aria-label="Animation speed"
                      min={0.2}
                      max={2.5}
                      step={0.1}
                      value={speed}
                      onChange={(e) => setSpeed(Number(e.target.value))}
                      className="w-20 sm:w-24 accent-cyan-400 cursor-pointer"
                    />
                    <span className="font-mono-num tabular-nums w-8">{speed.toFixed(1)}x</span>
                  </label>
                )}

                {sceneId === 'geometry' && (
                  <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
                    {(['cube', 'cuboid', 'cylinder', 'cone', 'sphere'] as SolidType[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setSolidType(st)}
                        className={`px-2.5 py-1.5 sm:py-1 min-h-[34px] sm:min-h-0 rounded-md text-[11px] font-medium capitalize cursor-pointer ${
                          solidType === st ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Contextual Concept Readout Panel below canvas */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {activeMeta.label} · Guided Observation
          </div>
          <span className="text-xs text-amber-700 dark:text-amber-400">{activeMeta.note}</span>
        </div>

        {sceneId === 'geometry' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            <div className="space-y-3">
              <label className="block text-xs">
                <div className="flex justify-between mb-1">
                  <span>{solidType === 'sphere' || solidType === 'cylinder' || solidType === 'cone' ? 'Diameter' : 'Length'} (units)</span>
                  <span className="font-mono-num font-semibold">{dimA.toFixed(1)}</span>
                </div>
                <input type="range" min={1.0} max={3.6} step={0.2} value={dimA} onChange={(e) => setDimA(Number(e.target.value))} className="w-full accent-indigo-600" />
              </label>
              {(solidType === 'cuboid' || solidType === 'cylinder' || solidType === 'cone') && (
                <label className="block text-xs">
                  <div className="flex justify-between mb-1">
                    <span>Height (units)</span>
                    <span className="font-mono-num font-semibold">{dimB.toFixed(1)}</span>
                  </div>
                  <input type="range" min={0.8} max={3.6} step={0.2} value={dimB} onChange={(e) => setDimB(Number(e.target.value))} className="w-full accent-cyan-600" />
                </label>
              )}
              {solidType === 'cuboid' && (
                <label className="block text-xs">
                  <div className="flex justify-between mb-1">
                    <span>Width (units)</span>
                    <span className="font-mono-num font-semibold">{dimC.toFixed(1)}</span>
                  </div>
                  <input type="range" min={0.8} max={3.2} step={0.2} value={dimC} onChange={(e) => setDimC(Number(e.target.value))} className="w-full accent-amber-500" />
                </label>
              )}
            </div>
            <div className="flex flex-col justify-center space-y-2 border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-800 pt-3 md:pt-0 md:pl-5">
              <MathDisplay latex={geoStats.latex} className="text-slate-900 dark:text-slate-100" />
              <div className="grid grid-cols-2 gap-3 text-xs pt-1">
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Volume</div>
                  <div className="text-lg font-bold font-mono-num text-indigo-600 dark:text-indigo-400">{geoStats.volume} u³</div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Surface Area</div>
                  <div className="text-lg font-bold font-mono-num text-cyan-700 dark:text-cyan-400">{geoStats.area} u²</div>
                </div>
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400">{geoStats.fev}</div>
            </div>
          </div>
        ) : sceneId === 'solar' ? (
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap gap-1.5">
              {PLANET_FACTS.map((p, idx) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => setSelectedPlanetIdx(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer border transition-colors ${
                    selectedPlanetIdx === idx
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {p.order}. {p.name}
                </button>
              ))}
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <strong>{PLANET_FACTS[selectedPlanetIdx].name}:</strong> {PLANET_FACTS[selectedPlanetIdx].fact}
            </p>
          </div>
        ) : sceneId === 'abacus3d' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 text-xs">
            <div className="space-y-2.5">
              <label className="block"><div className="flex justify-between mb-1"><span>Hundreds (Blue)</span><span className="font-mono-num font-bold">{abacusH}</span></div><input type="range" min={0} max={9} value={abacusH} onChange={(e) => setAbacusH(Number(e.target.value))} className="w-full accent-indigo-600" /></label>
              <label className="block"><div className="flex justify-between mb-1"><span>Tens (Cyan)</span><span className="font-mono-num font-bold">{abacusT}</span></div><input type="range" min={0} max={9} value={abacusT} onChange={(e) => setAbacusT(Number(e.target.value))} className="w-full accent-cyan-600" /></label>
              <label className="block"><div className="flex justify-between mb-1"><span>Ones (Amber)</span><span className="font-mono-num font-bold">{abacusO}</span></div><input type="range" min={0} max={9} value={abacusO} onChange={(e) => setAbacusO(Number(e.target.value))} className="w-full accent-amber-500" /></label>
            </div>
            <div className="flex flex-col items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-900/70 p-4 space-y-1">
              <div className="text-[11px] text-slate-500">Number Shown on 3D Abacus</div>
              <div className="text-4xl font-bold font-mono-num text-indigo-600 dark:text-indigo-400">{abacusH * 100 + abacusT * 10 + abacusO}</div>
              <div className="text-slate-600 dark:text-slate-300 font-mono-num">{abacusH * 100} + {abacusT * 10} + {abacusO}</div>
            </div>
          </div>
        ) : sceneId === 'clock3d' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 text-xs">
            <div className="space-y-2.5">
              <label className="block"><div className="flex justify-between mb-1"><span>Hour</span><span className="font-mono-num font-bold">{clockH}</span></div><input type="range" min={1} max={12} value={clockH} onChange={(e) => setClockH(Number(e.target.value))} className="w-full accent-slate-800" /></label>
              <label className="block"><div className="flex justify-between mb-1"><span>Minute</span><span className="font-mono-num font-bold">{String(clockM).padStart(2, '0')}</span></div><input type="range" min={0} max={55} step={5} value={clockM} onChange={(e) => setClockM(Number(e.target.value))} className="w-full accent-indigo-600" /></label>
            </div>
            <div className="flex flex-col items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-900/70 p-4 space-y-1">
              <div className="text-3xl font-bold font-mono-num text-slate-900 dark:text-white">{String(clockH).padStart(2, '0')}:{String(clockM).padStart(2, '0')}</div>
              <div className="text-slate-500">Angle between hands: {Math.round(Math.abs(((clockH % 12) * 30 + clockM * 0.5) - clockM * 6))}°</div>
            </div>
          </div>
        ) : sceneId === 'placevalue3d' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 text-xs">
            <div className="space-y-2.5">
              <label className="block"><div className="flex justify-between mb-1"><span>Hundred Flats</span><span className="font-mono-num font-bold">{pvH}</span></div><input type="range" min={0} max={5} value={pvH} onChange={(e) => setPvH(Number(e.target.value))} className="w-full accent-indigo-600" /></label>
              <label className="block"><div className="flex justify-between mb-1"><span>Ten Rods</span><span className="font-mono-num font-bold">{pvT}</span></div><input type="range" min={0} max={9} value={pvT} onChange={(e) => setPvT(Number(e.target.value))} className="w-full accent-cyan-600" /></label>
              <label className="block"><div className="flex justify-between mb-1"><span>Unit Cubes</span><span className="font-mono-num font-bold">{pvO}</span></div><input type="range" min={0} max={9} value={pvO} onChange={(e) => setPvO(Number(e.target.value))} className="w-full accent-amber-500" /></label>
            </div>
            <div className="flex flex-col items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-900/70 p-4 space-y-1">
              <div className="text-4xl font-bold font-mono-num text-indigo-600 dark:text-indigo-400">{pvH * 100 + pvT * 10 + pvO}</div>
              <div className="text-slate-600 dark:text-slate-300 font-mono-num">{pvH}×100 + {pvT}×10 + {pvO}×1</div>
            </div>
          </div>
        ) : sceneId === 'states_of_matter' ? (
          <div className="space-y-2.5 pt-1 text-xs">
            <label className="block">
              <div className="flex justify-between mb-1">
                <span>Thermal Energy (Temperature)</span>
                <span className="font-mono-num font-bold">{matterTemp}°C</span>
              </div>
              <input type="range" min={-20} max={120} step={5} value={matterTemp} onChange={(e) => setMatterTemp(Number(e.target.value))} className="w-full accent-amber-500" />
            </label>
            <p className="text-slate-600 dark:text-slate-300">{activeMeta.twoDFallback}</p>
          </div>
        ) : sceneId === 'magnet_poles' ? (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
            <p className="text-slate-600 dark:text-slate-300 max-w-xl">{activeMeta.twoDFallback}</p>
            <button
              type="button"
              onClick={() => setMagnetAttract((a) => !a)}
              className={`px-4 py-2 rounded-lg font-semibold text-white cursor-pointer ${magnetAttract ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'}`}
            >
              Mode: {magnetAttract ? 'N–S ATTRACT (Field Lines ON)' : 'N–N REPEL (Pushing Apart)'}
            </button>
          </div>
        ) : sceneId === 'computer_3d' ? (
          <div className="space-y-3 pt-1 text-xs">
            <div className="flex flex-wrap gap-2">
              {([
                { id: 'all', label: 'Full Workstation' },
                { id: 'monitor', label: 'Monitor (Output)' },
                { id: 'cpu', label: 'CPU Tower (Processing)' },
                { id: 'keyboard', label: 'Keyboard (Input)' },
                { id: 'mouse', label: 'Mouse (Input)' },
              ] as { id: ExtraSceneParams['computerPart']; label: string }[]).map((pt) => (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => setComputerPart(pt.id)}
                  className={`px-3 py-1.5 rounded-lg border font-medium cursor-pointer ${
                    computerPart === pt.id
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                  }`}
                >
                  {pt.label}
                </button>
              ))}
            </div>
            <p className="text-slate-600 dark:text-slate-300">{activeMeta.twoDFallback}</p>
          </div>
        ) : (
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {activeMeta.twoDFallback}
          </p>
        )}
      </div>
    </div>
  );
};
