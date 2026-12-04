import * as THREE from 'three';  

//everything in isometric view?
const scene = new THREE.Scene();

/*
living room
1. tatami flooring- texture using POV-ray
2. partition walls and sliding doors
3. wooden furniture and TV
4. interior lighting
*/

const textureLoader = new THREE.TextureLoader();
const tatamiTexture = textureLoader.load('textures/tatami.jpg');
 
//bedroom

//Prayer room