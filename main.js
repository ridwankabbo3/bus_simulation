import * as THREE from 'three';
import { World } from './world.js';
import { BusController } from './bus_controller.js';
import { TouchControls } from './touch_controls.js';
import { GameManager } from './game_manager.js';

// Scene setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 50, 500);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Initialize World
const world = new World(scene);

// Initialize Game Manager
const gameManager = new GameManager();

// Create Detailed Bus (Basic Material)
function createBus() {
    const busGroup = new THREE.Group();

    // 1. Chassis Body
    const bodyGeo = new THREE.BoxGeometry(2.5, 3, 8);
    const bodyMat = new THREE.MeshBasicMaterial({ color: 0xcc0000 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 1.8;
    busGroup.add(body);

    // 2. Windows
    const glassMat = new THREE.MeshBasicMaterial({ color: 0x88ccff, transparent: true, opacity: 0.6 });

    const sideWindowGeo = new THREE.PlaneGeometry(6.5, 1.2);
    const leftWindow = new THREE.Mesh(sideWindowGeo, glassMat);
    leftWindow.position.set(-1.26, 2.5, 0);
    leftWindow.rotation.y = -Math.PI / 2;
    busGroup.add(leftWindow);

    const rightWindow = new THREE.Mesh(sideWindowGeo, glassMat);
    rightWindow.position.set(1.26, 2.5, 0);
    rightWindow.rotation.y = Math.PI / 2;
    busGroup.add(rightWindow);

    const frontBackGeo = new THREE.PlaneGeometry(2.3, 1.2);
    const frontWindow = new THREE.Mesh(frontBackGeo, glassMat);
    frontWindow.position.set(0, 2.5, 4.01);
    busGroup.add(frontWindow);

    const backWindow = new THREE.Mesh(frontBackGeo, glassMat);
    backWindow.position.set(0, 2.5, -4.01);
    backWindow.rotation.y = Math.PI;
    busGroup.add(backWindow);

    // 3. Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.7, 0.7, 0.5, 24);
    const wheelMat = new THREE.MeshBasicMaterial({ color: 0x222222 });

    const wheelPositions = [
        [-1.3, 0.7, 2.5],  // Front Left
        [1.3, 0.7, 2.5],   // Front Right
        [-1.3, 0.7, -2.5], // Back Left
        [1.3, 0.7, -2.5]   // Back Right
    ];

    wheelPositions.forEach(pos => {
        const wheel = new THREE.Mesh(wheelGeo, wheelMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(...pos);
        busGroup.add(wheel);
    });

    // 4. Lights
    const headlightGeo = new THREE.BoxGeometry(0.4, 0.2, 0.1);
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xffff00 }); // Yellow

    const hl1 = new THREE.Mesh(headlightGeo, headlightMat);
    hl1.position.set(-0.8, 1.5, 4.0);
    busGroup.add(hl1);

    const hl2 = new THREE.Mesh(headlightGeo, headlightMat);
    hl2.position.set(0.8, 1.5, 4.0);
    busGroup.add(hl2);

    const taillightMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });
    const tl1 = new THREE.Mesh(headlightGeo, taillightMat);
    tl1.position.set(-0.8, 1.5, -4.0);
    busGroup.add(tl1);

    const tl2 = new THREE.Mesh(headlightGeo, taillightMat);
    tl2.position.set(0.8, 1.5, -4.0);
    busGroup.add(tl2);

    return busGroup;
}

const bus = createBus();
bus.position.set(15, 0, 0);
scene.add(bus);

const busController = new BusController(bus);
const touchControls = new TouchControls(busController);

// Camera Follow Logic
const cameraOffset = new THREE.Vector3(0, 8, -15);

// Minimap Setup
const minimapContainer = document.getElementById('minimap');
const minimapRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
minimapRenderer.setSize(150, 150);
minimapContainer.appendChild(minimapRenderer.domElement);

const mapSize = 250;
const minimapCamera = new THREE.OrthographicCamera(
    -mapSize / 2, mapSize / 2, mapSize / 2, -mapSize / 2, 1, 1000
);
minimapCamera.position.set(0, 100, 0);
minimapCamera.lookAt(0, 0, 0);
minimapCamera.layers.enable(1);

// Minimap Arrow
const arrowShape = new THREE.Shape();
arrowShape.moveTo(0, 0);
arrowShape.lineTo(4, -10);
arrowShape.lineTo(0, -7);
arrowShape.lineTo(-4, -10);
arrowShape.lineTo(0, 0);
const arrowGeo = new THREE.ShapeGeometry(arrowShape);
const arrowMat = new THREE.MeshBasicMaterial({ color: 0xFF0000 });
const arrow = new THREE.Mesh(arrowGeo, arrowMat);
arrow.rotation.x = -Math.PI / 2;
arrow.position.y = 50;
arrow.scale.set(2, 2, 2);
arrow.layers.set(1);
bus.add(arrow);

// Animation Loop
let frame = 0;
let lastTime = performance.now();

function animate() {
    requestAnimationFrame(animate);

    const now = performance.now();
    const dt = (now - lastTime) / 1000;
    lastTime = now;
    frame++;

    if (gameManager.gameState === 'PLAYING') {
        busController.update(world.colliders);
        gameManager.update(dt);

        // Check Coin Collection
        for (let i = world.coins.length - 1; i >= 0; i--) {
            const coin = world.coins[i];

            // Animate coin
            coin.rotation.z += coin.userData.rotateSpeed;

            // Distance Check
            const dist = bus.position.distanceTo(coin.position);
            if (dist < 3.5) { // 2.5 bus size + 1.5 coin size approx
                scene.remove(coin);
                world.coins.splice(i, 1);
                gameManager.addScore();
            }
        }
    }

    // Update Main Camera
    const relativeOffset = cameraOffset.clone().applyMatrix4(bus.matrixWorld);
    camera.position.lerp(relativeOffset, 0.1);
    camera.lookAt(bus.position);

    // Update Minimap Camera
    minimapCamera.position.x = bus.position.x;
    minimapCamera.position.z = bus.position.z;
    minimapCamera.rotation.z = bus.rotation.y + Math.PI;

    renderer.render(scene, camera);
    minimapRenderer.render(scene, minimapCamera);
}
animate();

// Resize handler
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
