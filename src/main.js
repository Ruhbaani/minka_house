
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createTraditionalRooms } from './traditionalRoom.js';
import { createModernRooms } from './modernRoom.js';
import { createExterior, createEnvironment } from './exterior.js';


// Scene

/*
Ruhbaani Singh (5147172)


*/

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xc2d8e2);


// Camera

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 150);
camera.position.set(16, 15, 20);


// Renderer

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.querySelector('#app').appendChild(renderer.domElement);


// Orbit controls

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0.5, 0);
controls.update();


// External lighting

const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(-11, 20, 12);

scene.add(
  sun,
  new THREE.HemisphereLight(0xffffff, 0x897961, 1.5)
);


// Combine all three sections of the house.

scene.add(
  createTraditionalRooms(),
  createModernRooms(),
  createExterior(),
);


// Add the skydome, internal lighting and first-person navigation.

const environment = createEnvironment(
  scene,
  camera,
  renderer,
  controls
);


// Resize the scene according to the window size.

function resize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener('resize', resize);
resize();


// Render the scene and update first-person movement.

renderer.setAnimationLoop(() => {
  environment.update();
  renderer.render(scene, camera);
});
