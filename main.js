import * as THREE from 'three';
import { World } from './world.js';
import { BusController } from './bus_controller.js';
import { TouchControls } from './touch_controls.js';

// Scene setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb); // Sky blue (Realistic/Day)
scene.fog = new THREE.Fog(0x87ceeb, 10, 100); // Add fog for depth

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);
const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight.position.set(50, 100, 50);
directionalLight.castShadow = true;
scene.add(directionalLight);

// Initialize World
const world = new World(scene);

// Simple Bus (Placeholder)
const busGeometry = new THREE.BoxGeometry(2, 3, 6);
const busMaterial = new THREE.MeshStandardMaterial({ color: 0xff0000 }); // Red bus
const bus = new THREE.Mesh(busGeometry, busMaterial);
bus.position.y = 1.5;
scene.add(bus);

const busController = new BusController(bus);
const touchControls = new TouchControls();

// Camera Follow Logic
const cameraOffset = new THREE.Vector3(0, 5, -10); // Behind and above

// Minimap Setup
const minimapContainer = document.getElementById('minimap');
const minimapRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
minimapRenderer.setSize(150, 150);
minimapContainer.appendChild(minimapRenderer.domElement);

const mapSize = 200;
const minimapCamera = new THREE.OrthographicCamera(
    -mapSize / 2, mapSize / 2, mapSize / 2, -mapSize / 2, 1, 1000
);
minimapCamera.position.set(0, 100, 0);
minimapCamera.lookAt(0, 0, 0);
minimapCamera.rotation.z = Math.PI;
minimapCamera.layers.enable(1); // Enable Layer 1 for Minimap

// Minimap Arrow Indicator
const arrowShape = new THREE.Shape();
// Bolder Triangle Shape
arrowShape.moveTo(0, 2); // Tip
arrowShape.lineTo(2, -2); // Bottom Right
arrowShape.lineTo(0, -1); // Bottom Center (indent)
arrowShape.lineTo(-2, -2); // Bottom Left
arrowShape.lineTo(0, 2); // Back to Tip

const arrowGeo = new THREE.ShapeGeometry(arrowShape);
const arrowMat = new THREE.MeshBasicMaterial({ color: 0xFF0000 }); // Red Arrow
const arrow = new THREE.Mesh(arrowGeo, arrowMat);
arrow.rotation.x = -Math.PI / 2;
arrow.rotation.z = Math.PI; // Flip arrow to point opposite to bus (since camera is flipped)
arrow.position.y = 20; // Higher up
arrow.scale.set(7, 7, 7); // ~20px visual size
arrow.layers.set(1); // Only visible to cameras with Layer 1 enabled
bus.add(arrow);

// Animation Loop
let frame = 0;
function animate() {
    requestAnimationFrame(animate);
    frame++;

    busController.update();

    // Update Main Camera
    const relativeOffset = cameraOffset.clone().applyMatrix4(bus.matrixWorld);
    camera.position.lerp(relativeOffset, 0.1);
    camera.lookAt(bus.position);

    // Update Minimap Camera
    minimapCamera.position.x = bus.position.x;
    minimapCamera.position.z = bus.position.z;
    minimapCamera.rotation.z = bus.rotation.y + Math.PI; // Rotate with bus (Flipped)
    // Note: We don't use lookAt here because it resets rotation.z for OrthographicCamera in some setups, 
    // but since we are looking straight down, modifying rotation.z works for 2D rotation.

    // Render Main View
    renderer.render(scene, camera);

    // Render Minimap
    minimapRenderer.render(scene, minimapCamera);
}
animate();

// Resize handler
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
