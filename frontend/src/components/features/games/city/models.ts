import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/addons/loaders/GLTFLoader.js";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";

export const MODELS = {
  parkTrees: ["tree_oak", "tree_default", "tree_detailed", "tree_fat", "tree_pineRoundA", "tree_tall"].map((name) => `/models/kenney/nature/${name}.glb`),
  player: "/models/meshy/personagem/protagonista.glb",
  staff: {
    cafe: "/models/quaternius/Female_Casual.glb",
    pharmacy: "/models/meshy/atendentes/farmaceutica.glb",
    supermarket: "/models/meshy/atendentes/caixa-mercado.glb",
    airport: "/models/quaternius/Male_Suit.glb",
    office: "/models/quaternius/Male_Casual_Hoodie.glb",
  } as Record<string, string>,
  people: [1, 2, 3, 4].map((index) => `/models/meshy/pedestres/pedestre-${index}.glb`),
};

const CLIPS: Partial<Record<Gait, { url: string; name: string }>> = {
  idle: { url: "/models/meshy/pedestres/pedestre-3.glb", name: "Long_Breathe_and_Look_Around" },
  walk: { url: "/models/meshy/pedestres/pedestre-2.glb", name: "Walking" },
  run: { url: "/models/meshy/pedestres/pedestre-1.glb", name: "Running" },
};

const HIPS = "mixamorigHips";
const MESHY_PACE = 15;
const MESHY_RUN_PACE = 50;

interface SharedClip {
  clip: THREE.AnimationClip;
  hips: number;
}

let library: Promise<Partial<Record<Gait, SharedClip>>> | null = null;

export function loadClipLibrary(): Promise<Partial<Record<Gait, SharedClip>>> {
  if (library) return library;
  library = Promise.all(
    Object.entries(CLIPS).map(async ([gait, source]) => {
      const gltf = await loadCharacter(source.url);
      const clip = THREE.AnimationClip.findByName(gltf.animations, source.name) ?? gltf.animations[0];
      const hips = gltf.scene.getObjectByName(HIPS)?.position.y ?? 1;
      if (!clip) return null;
      const tracks = clip.tracks.filter((track) => track.name.endsWith(".quaternion") || track.name === `${HIPS}.position`);
      return [gait, { clip: new THREE.AnimationClip(`${gait}`, clip.duration, tracks), hips }] as const;
    }),
  ).then((entries) => Object.fromEntries(entries.filter((entry) => entry !== null)) as Partial<Record<Gait, SharedClip>>);
  return library;
}

export function isSharedRig(url: string): boolean {
  return url.startsWith("/models/meshy/");
}

export function makeSharedRig(gltf: GLTF, clips: Partial<Record<Gait, SharedClip>>, height: number): Rig {
  const { holder, copy } = fitCharacter(gltf, height);
  const mixer = new THREE.AnimationMixer(copy);
  const hipsY = copy.getObjectByName(HIPS)?.position.y ?? 1;
  const present = new Set<string>();
  copy.traverse((node) => present.add(node.name));
  const adapt = (shared: SharedClip | undefined, gait: Gait) => {
    const base = shared ?? clips.idle!;
    const ratio = hipsY / base.hips;
    const tracks = base.clip.tracks
      .filter((track) => present.has(track.name.split(".")[0]!))
      .map((track) => {
        if (!track.name.endsWith(".position") || ratio === 1) return track;
        const copyTrack = track.clone();
        for (let i = 0; i < copyTrack.values.length; i++) copyTrack.values[i]! *= ratio;
        return copyTrack;
      });
    return mixer.clipAction(new THREE.AnimationClip(gait, base.clip.duration, tracks));
  };
  const actions = {
    idle: adapt(clips.idle, "idle"),
    walk: adapt(clips.walk, "walk"),
    run: adapt(clips.run, "run"),
    wave: adapt(clips.idle, "wave"),
    interact: adapt(clips.idle, "interact"),
  };
  actions.idle.play();
  mixer.update(0);
  holder.updateMatrixWorld(true);
  const posed = new THREE.Box3().setFromObject(holder, true);
  copy.scale.multiplyScalar(height / Math.max(0.1, posed.max.y - posed.min.y));
  holder.updateMatrixWorld(true);
  copy.position.y -= new THREE.Box3().setFromObject(holder, true).min.y;
  return { holder, mixer, actions, gait: "idle", pace: MESHY_PACE, runPace: MESHY_RUN_PACE };
}

function fitCharacter(gltf: GLTF, height: number): { holder: THREE.Group; copy: THREE.Object3D } {
  const copy = cloneSkinned(gltf.scene);
  copy.traverse((node) => {
    if ((node as THREE.Mesh).isMesh) node.frustumCulled = false;
  });
  const holder = new THREE.Group();
  holder.add(copy);
  const box = new THREE.Box3().setFromObject(holder);
  copy.scale.setScalar(height / (box.max.y - box.min.y));
  const fitted = new THREE.Box3().setFromObject(holder);
  copy.position.y = -fitted.min.y;
  return { holder, copy };
}

export type Gait = "idle" | "walk" | "run" | "wave" | "interact";

export interface Rig {
  holder: THREE.Group;
  mixer: THREE.AnimationMixer;
  actions: Record<Gait, THREE.AnimationAction>;
  gait: Gait;
  pace: number;
  runPace: number;
}

const characters = new Map<string, Promise<GLTF>>();

export function loadCharacter(url: string): Promise<GLTF> {
  let character = characters.get(url);
  if (!character) {
    character = loader.loadAsync(url);
    characters.set(url, character);
  }
  return character;
}

export function makeRig(gltf: GLTF, height: number): Rig {
  const { holder, copy } = fitCharacter(gltf, height);
  const mixer = new THREE.AnimationMixer(copy);
  const clip = (name: string) => mixer.clipAction(THREE.AnimationClip.findByName(gltf.animations, name) ?? gltf.animations[0]!);
  const actions = { idle: clip("Idle"), walk: clip("Walk"), run: clip("Run"), wave: clip("Wave"), interact: clip("Interact") };
  actions.idle.play();
  return { holder, mixer, actions, gait: "idle", pace: 12, runPace: 74 };
}

export function setGait(rig: Rig, gait: Gait) {
  if (rig.gait === gait) return;
  const next = rig.actions[gait];
  next.reset().play();
  rig.actions[rig.gait].crossFadeTo(next, 0.2, false);
  rig.gait = gait;
}

const loader = new GLTFLoader();
const cache = new Map<string, Promise<THREE.Group>>();

export function loadModel(url: string): Promise<THREE.Group> {
  let model = cache.get(url);
  if (!model) {
    model = loader.loadAsync(url).then((gltf) => gltf.scene);
    cache.set(url, model);
  }
  return model;
}

export function fitModel(source: THREE.Object3D, size: { height?: number; length?: number }, yaw = 0): THREE.Group {
  const copy = source.clone(true);
  copy.rotation.y = yaw;
  const holder = new THREE.Group();
  holder.add(copy);
  const box = new THREE.Box3().setFromObject(holder);
  const dimensions = box.getSize(new THREE.Vector3());
  const scale = size.length ? size.length / Math.max(dimensions.x, dimensions.z) : (size.height ?? 1) / dimensions.y;
  copy.scale.setScalar(scale);
  const fitted = new THREE.Box3().setFromObject(holder);
  const center = fitted.getCenter(new THREE.Vector3());
  copy.position.set(-center.x, -fitted.min.y, -center.z);
  return holder;
}

export function replaceWith(target: THREE.Object3D, replacement: THREE.Object3D) {
  for (const child of [...target.children]) target.remove(child);
  target.add(replacement);
}

export interface Face {
  head: THREE.Object3D;
  mouth: THREE.Mesh;
}

export function addMouth(rig: Rig): Face | null {
  const head = rig.holder.getObjectByName("Head") ?? rig.holder.getObjectByName("mixamorigHead");
  let face: THREE.SkinnedMesh | null = null;
  let body: THREE.SkinnedMesh | null = null;
  rig.holder.traverse((node) => {
    if (!body && (node as THREE.SkinnedMesh).isSkinnedMesh) body = node as THREE.SkinnedMesh;
    if (face || !/_Head$/.test(node.name)) return;
    node.traverse((part) => {
      if (!face && (part as THREE.SkinnedMesh).isSkinnedMesh) face = part as THREE.SkinnedMesh;
    });
  });
  const skin: THREE.SkinnedMesh | null = face ?? body;
  if (!head || !skin) return null;
  rig.mixer.update(0);
  rig.holder.updateMatrixWorld(true);
  let center: THREE.Vector3;
  let y: number;
  let width: number;
  let front: number;
  if (face) {
    const box = new THREE.Box3().setFromObject(skin, true);
    const size = box.getSize(new THREE.Vector3());
    center = box.getCenter(new THREE.Vector3());
    y = box.min.y + size.y * 0.27;
    width = size.x;
    front = box.max.z;
  } else {
    const total = new THREE.Box3().setFromObject(rig.holder, true);
    const height = total.max.y - total.min.y;
    center = head.getWorldPosition(new THREE.Vector3());
    y = center.y + height * 0.055;
    width = height * 0.09;
    front = center.z + height * 0.2;
  }
  const ray = new THREE.Raycaster(new THREE.Vector3(center.x, y, front + 1), new THREE.Vector3(0, 0, -1));
  const hit = ray.intersectObject(skin, false)[0];
  const z = hit ? hit.point.z : front;
  const pivot = new THREE.Group();
  pivot.position.set(center.x, y, z + width * 0.02);
  const mouth = new THREE.Mesh(
    new THREE.CircleGeometry(width * (face ? 0.07 : 0.11), 20),
    new THREE.MeshBasicMaterial({ color: "#3a1616", polygonOffset: true, polygonOffsetFactor: -4 }),
  );
  mouth.scale.set(1.5, 0.18, 1);
  pivot.add(mouth);
  rig.holder.add(pivot);
  head.attach(pivot);
  return { head, mouth };
}

export function animateFace(face: Face, level: number, time: number) {
  const open = Math.max(0, Math.min(1, level));
  face.mouth.scale.y = 0.18 + open * 0.95;
  face.mouth.scale.x = 1.5 - open * 0.35;
  face.head.rotation.x += Math.sin(time * 6.5) * 0.05 * open + open * 0.03;
  face.head.rotation.y += Math.sin(time * 1.7) * 0.06 * Math.min(1, open * 3);
}
