import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createTraditionalRooms } from './traditionalRoom.js';
import { createModernRooms } from './modernRoom.js';
import { createExterior } from './exterior.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xc2d8e2);

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 150);
camera.position.set(16, 15, 20);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.querySelector('#app').appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0.5, 0);
controls.update();

const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(-11, 20, 12);
scene.add(sun, new THREE.HemisphereLight(0xffffff, 0x897961, 1.5));

scene.add(
  createTraditionalRooms(),
  createModernRooms(),
  createExterior(),
);

const environment = createEnvironment(
  scene,
  camera,
  renderer,
  controls
);

function resize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener('resize', resize);
resize();
renderer.setAnimationLoop(() => renderer.render(scene, camera));

renderer.setAnimationLoop(() => {
  environment.update();
  renderer.render(scene, camera);
});
