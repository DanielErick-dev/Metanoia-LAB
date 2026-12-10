import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/addons/loaders/GLTFLoader.js";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";

export const MODELS = {
  treeTall: "/models/kenney/city/grass-trees-tall.glb",
  trees: "/models/kenney/city/grass-trees.glb",
  trucks: [
    "/models/kenney/racing/vehicle-truck-red.glb",
    "/models/kenney/racing/vehicle-truck-green.glb",
    "/models/kenney/racing/vehicle-truck-purple.glb",
    "/models/kenney/racing/vehicle-truck-yellow.glb",
  ],
  player: "/models/quaternius/Male_Casual_Hoodie.glb",
  staff: {
    cafe: "/models/quaternius/Female_Casual.glb",
    pharmacy: "/models/quaternius/Female_Formal.glb",
    supermarket: "/models/quaternius/Male_Casual_2.glb",
    airport: "/models/quaternius/Male_Suit.glb",
  } as Record<string, string>,
  people: [
    "/models/quaternius/Female_Casual.glb",
    "/models/quaternius/Male_Casual_2.glb",
    "/models/quaternius/Female_Formal.glb",
    "/models/quaternius/Male_Suit.glb",
    "/models/quaternius/Female_Worker.glb",
  ],
};

export type Gait = "idle" | "walk" | "run";

export interface Rig {
  holder: THREE.Group;
  mixer: THREE.AnimationMixer;
  actions: Record<Gait, THREE.AnimationAction>;
  gait: Gait;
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
  const mixer = new THREE.AnimationMixer(copy);
  const clip = (name: string) => mixer.clipAction(THREE.AnimationClip.findByName(gltf.animations, name) ?? gltf.animations[0]!);
  const actions = { idle: clip("Idle"), walk: clip("Walk"), run: clip("Run") };
  actions.idle.play();
  return { holder, mixer, actions, gait: "idle" };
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
