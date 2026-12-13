import * as THREE from "three";
import range from "./archery-meshes.json";
import dodge from "./sculta-meshes.json";

const meshes = { ...dodge, ...range };

export function modelPart(name: keyof typeof meshes) {
  const { positions, indices } = meshes[name];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
