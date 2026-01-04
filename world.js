import * as THREE from 'three';

export class World {
    constructor(scene) {
        this.scene = scene;
        this.roadWidth = 10;
        this.blockSize = 30;
        this.citySize = 20; // 20x20 blocks (Large Area)

        this.createCity();
    }

    createCity() {
        // Create Ground
        const groundGeometry = new THREE.PlaneGeometry(2000, 2000);
        const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x222222 }); // Dark asphalt
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        this.scene.add(ground);

        // Create Roads and Buildings
        for (let x = -this.citySize; x <= this.citySize; x++) {
            for (let z = -this.citySize; z <= this.citySize; z++) {
                this.createBlock(x * this.blockSize, z * this.blockSize);
            }
        }
    }

    createBlock(x, z) {
        // Simple Building
        const height = Math.random() * 20 + 5;
        const geometry = new THREE.BoxGeometry(this.blockSize - this.roadWidth, height, this.blockSize - this.roadWidth);
        const material = new THREE.MeshStandardMaterial({
            color: Math.random() * 0xffffff,
            roughness: 0.7,
            metalness: 0.1
        });
        const building = new THREE.Mesh(geometry, material);
        building.position.set(x, height / 2, z);
        this.scene.add(building);
    }
}
