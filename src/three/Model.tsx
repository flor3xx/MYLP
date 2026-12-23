import { useLoader } from "@react-three/fiber"
import type { Object3D } from "three"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js"

/** Loads a GLB (no Draco: its decoder is on a CDN; meshopt's is bundled from three). A broken file throws to the boundary in App. */
export function useModel(url: string): Object3D {
  return useLoader(GLTFLoader, url, (loader) => loader.setMeshoptDecoder(MeshoptDecoder)).scene
}
