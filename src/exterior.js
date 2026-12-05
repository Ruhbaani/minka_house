import * as THREE from 'three';

export function createExterior() {
  const exterior = new THREE.Group();
  exterior.name = 'House exterior';

  // Add the exterior walls, roof, veranda, and garden to exterior.

  return exterior;
}