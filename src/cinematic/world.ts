import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const ease = THREE.MathUtils.smoothstep;
const lerp = THREE.MathUtils.lerp;
type Point = [number, number, number];

export function createWorld(host: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.17;
  renderer.shadowMap.enabled = host.clientWidth > 760;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#bda999');
  scene.fog = new THREE.FogExp2('#bda999', 0.0039);
  const camera = new THREE.PerspectiveCamera(54, 1, 0.12, 700);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.14);
  room.dispose();
  pmrem.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.61;

  const light = new THREE.DirectionalLight('#ffdbab', 3.65);
  light.position.set(-92, 83, 37);
  light.target.position.set(0, 0, -89);
  light.castShadow = renderer.shadowMap.enabled;
  light.shadow.mapSize.set(1536, 1536);
  Object.assign(light.shadow.camera, { left: -48, right: 48, top: 62, bottom: -62, near: 0.8, far: 270 });
  light.shadow.normalBias = 0.045;
  scene.add(light, light.target, new THREE.HemisphereLight('#cfdeeb', '#8a6e52', 1.6));

  const resources: Array<{ dispose(): void }> = [environment];
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  resources.push(geometry);
  let seed = 12142;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function grain() {
    const data = new Uint8Array(128 * 128 * 4);
    for (let i = 0; i < data.length; i += 4) {
      data[i] = data[i + 1] = data[i + 2] = 170 + Math.floor(random() * 43);
      data[i + 3] = 255;
    }
    const texture = new THREE.DataTexture(data, 128, 128);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(3, 5);
    texture.magFilter = THREE.LinearFilter;
    texture.needsUpdate = true;
    resources.push(texture);
    return texture;
  }
  const bump = grain();
  function material(color: string, roughness: number, metalness = 0, textured = false) {
    const mat = new THREE.MeshStandardMaterial({ color, roughness, metalness, bumpMap: textured ? bump : null, bumpScale: 0.07 });
    resources.push(mat);
    return mat;
  }
  const asphalt = material('#464441', 0.93, 0, true);
  const sidewalk = material('#918578', 0.91, 0, true);
  const glazing = material('#394c59', 0.22, 0.65);
  const sand = material('#a68a72', 0.86, 0, true);
  const pale = material('#c4b5a1', 0.84, 0, true);
  const brick = material('#865c4c', 0.89, 0, true);
  const dark = material('#2f3333', 0.56, 0.48);
  const rail = material('#8d795f', 0.29, 0.9);
  const timber = material('#805b3d', 0.64, 0, true);
  const enamel = ['#572b49', '#9c5248', '#865d80'].map(color => material(color, 0.27, 0.48));
  const paving = material('#b4a18c', 0.76, 0, true);
  const line = new THREE.MeshStandardMaterial({ color: '#b3d5b5', emissive: '#366945', emissiveIntensity: 1.1, roughness: 0.42 });
  resources.push(line);
  const shadowed = new Set<THREE.Material>([dark, pale, brick, sand, timber]);
  const dummy = new THREE.Object3D();

  function blocks(mat: THREE.Material, boxes: readonly [Point, Point][], parents: THREE.Object3D = scene) {
    const mesh = new THREE.InstancedMesh(geometry, mat, boxes.length);
    boxes.forEach(([p, size], i) => {
      dummy.position.set(...p);
      dummy.scale.set(...size);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.receiveShadow = true;
    mesh.castShadow = shadowed.has(mat);
    parents.add(mesh);
    return mesh;
  }
  function block(mat: THREE.Material, p: Point, size: Point, parent: THREE.Object3D = scene) {
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.set(...p);
    mesh.scale.set(...size);
    mesh.receiveShadow = true;
    mesh.castShadow = shadowed.has(mat);
    parent.add(mesh);
    return mesh;
  }

  block(asphalt, [0, -0.22, -70], [320, 0.39, 370]);
  blocks(sidewalk, [
    [[-9.8, 0.07, -37], [8, 0.17, 179]],
    [[9.8, 0.07, -37], [8, 0.17, 179]],
    [[0, 0.05, -157], [52, 0.13, 61]],
  ]);
  blocks(rail, [-0.78, 0.78].map(x => [[x, 0.012, -58], [0.09, 0.025, 195]]));
  blocks(sidewalk, Array.from({ length: 64 }, (_, i) => [[0, 0.008, 34 - i * 2.8], [5.0, 0.014, 0.033]]));

  const shells: [Point, Point][][] = [[], [], []];
  const windows: [Point, Point][] = [];
  const sills: [Point, Point][] = [];
  function facade(x: number, z: number, width: number, depth: number, height: number, style: number, details: boolean) {
    shells[style].push([[x, height / 2, z], [width, height, depth]]);
    shells[style].push([[x, height + 0.14, z], [width + 0.24, 0.32, depth + 0.25]]);
    if (!details) return;
    const stories = Math.floor(height / 3.4);
    const bays = Math.floor(depth / 3.15);
    const streetFace = x > 0 ? x - width / 2 - 0.015 : x + width / 2 + 0.015;
    for (let level = 0; level < stories; level++) {
      const y = 2.1 + level * 3.35;
      sills.push([[streetFace, y - 0.96, z], [0.19, 0.095, depth - 0.08]]);
      for (let bay = 0; bay < bays; bay++) {
        const windowZ = z + (bay - (bays - 1) / 2) * 3.05;
        windows.push([[streetFace, y, windowZ], [0.068, 1.85, 1.72]]);
      }
    }
  }

  for (const side of [-1, 1]) {
    for (let blockIndex = 0; blockIndex < 7; blockIndex++) {
      const z = 29 - blockIndex * 27;
      if (!(side === 1 && (blockIndex === 2 || blockIndex === 3))) {
        const height = 11 + random() * 13;
        facade(side * 22, z, 17.5, 23, height, blockIndex % 3, true);
      }
      for (let row = 1; row < 5; row++) {
        facade(side * (26 + row * 22), z + random() * 5, 13 + random() * 7, 17 + random() * 6,
          8 + random() * (21 + row * 2), (row + blockIndex) % 3, row === 1);
      }
    }
  }
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 13; i++) {
      facade((i - 6) * 20 + random() * 5, -201 - row * 34, 11 + random() * 7, 13 + random() * 8,
        9 + random() * 29, (row + i) % 3, false);
    }
  }
  shells.forEach((list, i) => blocks([sand, pale, brick][i], list));
  blocks(glazing, windows);
  blocks(pale, sills);

  // Le chantier est volontairement installé sur la même parcelle que la façade neuve.
  const skeleton = new THREE.Group();
  scene.add(skeleton);
  const columns: [Point, Point][] = [];
  const slabs: [Point, Point][] = [];
  for (let bay = 0; bay < 7; bay++) {
    for (const x of [12, 26]) columns.push([[x, 6, -32 - bay * 4.9], [0.41, 12, 0.45]]);
  }
  for (let floor = 0; floor < 4; floor++) slabs.push([[19, 0.21 + floor * 3.68, -47], [15.3, 0.32, 33]]);
  blocks(dark, columns, skeleton);
  blocks(pale, slabs, skeleton);
  block(dark, [12.0, 0.54, -47], [0.75, 1.09, 34]);

  const elements = Array.from({ length: 27 }, (_, i) => {
    const row = Math.floor(i / 9);
    const z = -31.2 - (i % 9) * 3.95;
    const height = 2.94;
    const mount = new THREE.Group();
    mount.position.set(11.62, 1.1 + row * 3.67, z);
    scene.add(mount);
    block(enamel[(i + row) % 3], [0, height / 2, 0], [0.22, height, 3.62], mount);
    block(rail, [-0.105, 0.09, 0], [0.11, 0.15, 3.69], mount);
    return { mount, i, y: mount.position.y };
  });
  blocks(glazing, Array.from({ length: 9 }, (_, i) => [[15, 1.72, -31.2 - i * 3.95], [0.11, 3.04, 3.62]]));

  const canopySupports: [Point, Point][] = [];
  for (let i = 0; i < 6; i++) {
    for (const x of [-4.25, 4.25]) canopySupports.push([[x, 2.45, -83 - i * 7], [0.19, 4.90, 0.23]]);
  }
  blocks(dark, canopySupports);
  blocks(dark, [[[-4.25, 4.9, -100], [0.29, 0.39, 42]], [[4.25, 4.9, -100], [0.29, 0.39, 42]]]);
  const canopy = Array.from({ length: 34 }, (_, i) =>
    block(timber, [0, 5.06, -81.2 - i * 1.16], [8.44, 0.115, 0.88]));

  // Une place minérale ouvre le champ et les trois lignes rejoignent le même point.
  const plazaSlabs: [Point, Point][] = [];
  for (let row = 0; row < 11; row++) {
    for (let col = 0; col < 9; col++) {
      plazaSlabs.push([[(col - 4) * 5.3, 0.127, -130 - row * 4.9], [5.22, 0.061, 4.82]]);
    }
  }
  blocks(paving, plazaSlabs);
  blocks(dark, [[[-12.6, 0.48, -155], [4.1, 0.49, 0.83]], [[12.6, 0.48, -155], [4.1, 0.49, 0.83]]]);
  const vectors = (list: Point[]) => list.map(p => new THREE.Vector3(...p));
  const branches: Point[][] = [
    [[-22, 0.17, -168], [-8, 0.18, -164], [0, 0.18, -160]],
    [[0, 0.17, -133], [0, 0.18, -150], [0, 0.18, -160]],
    [[22, 0.17, -174], [11, 0.18, -169], [0, 0.18, -160]],
  ];
  const paths = branches.map(points => {
    const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(vectors(points)), 45, 0.12, 5, false);
    resources.push(tube);
    scene.add(new THREE.Mesh(tube, line));
    return { tube, size: tube.index?.count ?? 0 };
  });
  const gathering = new THREE.CylinderGeometry(3.35, 3.55, 0.34, 40);
  const basin = new THREE.Mesh(gathering, material('#9eac9d', 0.22, 0.29));
  resources.push(gathering);
  basin.position.set(0, 0.29, -160);
  scene.add(basin);

  const trunk = material('#65503d', 0.94);
  const canopyMaterial = material('#617353', 0.98);
  const leaf = new THREE.IcosahedronGeometry(1, 2);
  resources.push(leaf);
  const streetTrees: Point[] = [];
  for (let i = 0; i < 14; i++) {
    if (i !== 5 && i !== 6) streetTrees.push([-7.35, 0, 22 - i * 14]);
    if (i > 8 || i < 3) streetTrees.push([7.35, 0, 19 - i * 14]);
  }
  for (const [x, , z] of streetTrees) {
    block(trunk, [x, 1.44, z], [0.18, 2.88, 0.18]);
    const crown = new THREE.Mesh(leaf, canopyMaterial);
    crown.scale.set(1.37 + random() * 0.35, 1.85, 1.30 + random() * 0.33);
    crown.position.set(x, 3.35, z);
    crown.castShadow = true;
    crown.receiveShadow = true;
    scene.add(crown);
  }

  const cameraPath = new THREE.CatmullRomCurve3(vectors([
    [34, 82, 71], [22, 55, 47], [10, 25, 22], [2, 10.6, 3],
    [0.45, 3.45, -24], [0.38, 2.24, -45], [0.20, 1.98, -65],
    [0, 1.9, -86], [0, 1.92, -110], [-0.12, 2.38, -127],
    [0.10, 2.62, -145], [0.4, 2.21, -152.4],
  ]), false, 'centripetal');
  const cameraAim = new THREE.CatmullRomCurve3(vectors([
    [0, 0, -49], [1, 0, -42], [5, 1, -28], [5, 4.8, -27],
    [9.5, 5.8, -49], [8.2, 4.0, -66], [0.4, 2.2, -95],
    [0, 3.9, -113], [0, 2.5, -140], [0, 1.3, -157],
    [0, 1.0, -167], [0, 1.1, -171],
  ]), false, 'centripetal');
  const position = new THREE.Vector3();
  const target = new THREE.Vector3();
  let progress = 0;

  function draw() {
    const p = progress;
    skeleton.scale.y = lerp(0.026, 1, ease(p, 0.095, 0.355));
    elements.forEach(({ mount, i, y }) => {
      const offset = (i % 9) * 0.007 + Math.floor(i / 9) * 0.016;
      const attached = ease(p, 0.24 + offset, 0.41 + offset);
      mount.position.x = lerp(9.4, 11.62, attached);
      mount.position.y = lerp(0.4, y, attached);
      mount.rotation.z = -(1 - attached) * 1.49;
    });
    canopy.forEach((slat, i) => {
      const t = ease(p, 0.47 + i * 0.0038, 0.53 + i * 0.0038);
      slat.rotation.x = lerp(1.02, 0.035, t);
    });
    paths.forEach(({ tube, size }, i) => {
      const t = ease(p, 0.67 + i * 0.012, 0.88 + i * 0.016);
      tube.setDrawRange(0, Math.floor(size * t / 3) * 3);
    });

    cameraPath.getPoint(p, position);
    cameraAim.getPoint(p, target);
    if (camera.aspect < 0.9) {
      target.x += 2.5 * (ease(p, 0.27, 0.35) - ease(p, 0.43, 0.54));
      position.y += 6 * (1 - ease(p, 0, 0.27));
    }
    camera.position.copy(position);
    camera.lookAt(target);
    renderer.render(scene, camera);
  }

  const observer = new ResizeObserver(() => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 720 ? 1.15 : 1.5));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    draw();
    host.dataset.rendering = 'true';
  });
  observer.observe(host);

  return {
    render(value: number) {
      progress = THREE.MathUtils.clamp(value, 0, 1);
      draw();
    },
    dispose() {
      observer.disconnect();
      scene.traverse(object => {
        if (object instanceof THREE.InstancedMesh) object.dispose();
      });
      resources.forEach(resource => resource.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

