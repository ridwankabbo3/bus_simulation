import * as THREE from 'three';

export class World {
    constructor(scene) {
        this.scene = scene;
        this.roadWidth = 10;
        this.blockSize = 30;
        this.citySize = 20;
        this.colliders = [];
        this.coins = []; // Store coin meshes

        // Generate procedural textures
        this.textures = {
            asphalt: this.createAsphaltTexture(),
            building: this.createBuildingTexture(),
            concrete: this.createConcreteTexture()
        };

        this.createCity();
        this.spawnCoins(5); // Spawn 5 coins
    }

    spawnCoins(count) {
        const coinGeo = new THREE.CylinderGeometry(3.0, 3.0, 0.4, 32); // Doubled size
        const coinMat = new THREE.MeshBasicMaterial({ color: 0xffd700 });

        const usedLocs = new Set();
        console.log("Spawning Coins...");

        // FORCE COIN NEAR START (visible immediately)
        // Bus starts at (15, 0, 0). Let's put one at (15, 0, -60) - 2 blocks away
        this.createSingleCoin(15, -60, coinGeo, coinMat);
        usedLocs.add(`15,-60`);

        for (let i = 0; i < count - 1; i++) {
            let x, z;
            let attempts = 0;
            do {
                const rx = Math.floor(Math.random() * (this.citySize * 2)) - this.citySize;
                const rz = Math.floor(Math.random() * (this.citySize * 2)) - this.citySize;

                x = rx * this.blockSize + (this.blockSize / 2);
                z = rz * this.blockSize + (this.blockSize / 2);

                attempts++;
            } while (usedLocs.has(`${x},${z}`) && attempts < 100);

            usedLocs.add(`${x},${z}`);
            this.createSingleCoin(x, z, coinGeo, coinMat);
        }
    }

    createSingleCoin(x, z, geometry, material) {
        console.log(`Coin at: ${x}, ${z}`);
        const coin = new THREE.Mesh(geometry, material);
        coin.rotation.x = Math.PI / 2;
        coin.rotation.z = Math.PI / 2;
        coin.position.set(x, 3.0, z); // Higher (3.0) to avoid ground clipping

        coin.userData = { rotateSpeed: Math.random() * 0.05 + 0.02 };

        const mapIconGeo = new THREE.CircleGeometry(25, 16); // Huge icon
        const mapIconMat = new THREE.MeshBasicMaterial({ color: 0xffff00 });
        const mapIcon = new THREE.Mesh(mapIconGeo, mapIconMat);
        mapIcon.rotation.x = -Math.PI / 2;
        mapIcon.position.y = 80;
        mapIcon.layers.set(1);
        coin.add(mapIcon);

        this.scene.add(coin);
        this.coins.push(coin);
    }

    createAsphaltTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#444444';
        ctx.fillRect(0, 0, 512, 512);

        for (let i = 0; i < 50000; i++) {
            const val = Math.random() * 50;
            ctx.fillStyle = `rgb(${60 + val}, ${60 + val}, ${60 + val})`;
            ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(50, 50);
        return texture;
    }

    createConcreteTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#aaaaaa';
        ctx.fillRect(0, 0, 128, 128);

        for (let i = 0; i < 1000; i++) {
            ctx.fillStyle = Math.random() > 0.5 ? '#bbbbbb' : '#999999';
            ctx.fillRect(Math.random() * 128, Math.random() * 128, 1, 1);
        }
        return new THREE.CanvasTexture(canvas);
    }

    createBuildingTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#dddddd';
        ctx.fillRect(0, 0, 256, 512);

        const windowWidth = 30;
        const windowHeight = 40;
        const spacingX = 20;
        const spacingY = 30;

        for (let y = 20; y < 512; y += windowHeight + spacingY) {
            for (let x = 15; x < 256; x += windowWidth + spacingX) {
                ctx.fillStyle = '#6688cc';
                ctx.fillRect(x, y, windowWidth, windowHeight);
                ctx.fillStyle = '#88aadd';
                ctx.fillRect(x + 5, y + 5, windowWidth - 10, windowHeight - 10);
            }
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(1, 2);
        return texture;
    }

    createCity() {
        const groundGeometry = new THREE.PlaneGeometry(2000, 2000);
        const groundMaterial = new THREE.MeshBasicMaterial({ map: this.textures.asphalt });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        this.scene.add(ground);

        for (let x = -this.citySize; x <= this.citySize; x++) {
            for (let z = -this.citySize; z <= this.citySize; z++) {
                this.createBlock(x * this.blockSize, z * this.blockSize);
            }
        }
    }

    createBlock(x, z) {
        const buildingWidth = this.blockSize - this.roadWidth;
        const halfSize = this.blockSize / 2;

        const sidewalkGeo = new THREE.BoxGeometry(buildingWidth + 2, 0.4, buildingWidth + 2);
        const sidewalkMat = new THREE.MeshBasicMaterial({ map: this.textures.concrete });
        const sidewalk = new THREE.Mesh(sidewalkGeo, sidewalkMat);
        sidewalk.position.set(x, 0.2, z);
        this.scene.add(sidewalk);

        const height = Math.random() * 40 + 10;
        const geometry = new THREE.BoxGeometry(buildingWidth, height, buildingWidth);
        const material = new THREE.MeshBasicMaterial({
            color: new THREE.Color().setHSL(Math.random(), 0.6, 0.8),
            map: this.textures.building
        });

        const texture = material.map.clone();
        texture.needsUpdate = true;
        texture.repeat.set(1, height / 20);
        material.map = texture;

        const building = new THREE.Mesh(geometry, material);
        building.position.set(x, height / 2 + 0.4, z);
        this.scene.add(building);

        const bbox = new THREE.Box3().setFromObject(building);
        this.colliders.push(bbox);

        const markGeo = new THREE.PlaneGeometry(0.5, 2);
        const markMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

        for (let i = -halfSize; i < halfSize; i += 4) {
            const mark = new THREE.Mesh(markGeo, markMat);
            mark.rotation.x = -Math.PI / 2;
            mark.position.set(x + halfSize, 0.05, z + i + 1);
            this.scene.add(mark);
        }

        const hMarkGeo = new THREE.PlaneGeometry(2, 0.5);
        for (let i = -halfSize; i < halfSize; i += 4) {
            const mark = new THREE.Mesh(hMarkGeo, markMat);
            mark.rotation.x = -Math.PI / 2;
            mark.position.set(x + i + 1, 0.05, z + halfSize);
            this.scene.add(mark);
        }

        const offset = buildingWidth / 2 + 0.5;
        this.createStreetLamp(x - offset, z - offset, Math.PI / 4);
        if (Math.random() > 0.8) {
            this.createTrafficSignal(x + offset + 2, z + offset + 2, Math.PI);
        } else {
            this.createStreetLamp(x + offset, z + offset, -3 * Math.PI / 4);
        }
    }

    createStreetLamp(x, z, rotation) {
        const poleGeo = new THREE.CylinderGeometry(0.1, 0.1, 5);
        const poleMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
        const pole = new THREE.Mesh(poleGeo, poleMat);
        pole.position.set(x, 2.5, z);
        this.scene.add(pole);
        const armGeo = new THREE.BoxGeometry(0.1, 0.1, 1.5);
        const arm = new THREE.Mesh(armGeo, poleMat);
        arm.position.set(0, 2.3, 0.5);
        pole.add(arm);
        const bulbGeo = new THREE.BoxGeometry(0.3, 0.1, 0.3);
        const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffffaa });
        const bulb = new THREE.Mesh(bulbGeo, bulbMat);
        bulb.position.set(0, 2.2, 1.1);
        pole.add(bulb);
        pole.rotation.y = rotation;
    }

    createTrafficSignal(x, z, rotation) {
        const poleGeo = new THREE.CylinderGeometry(0.15, 0.15, 6);
        const poleMat = new THREE.MeshBasicMaterial({ color: 0x333333 });
        const pole = new THREE.Mesh(poleGeo, poleMat);
        pole.position.set(x, 3, z);
        this.scene.add(pole);
        const boxGeo = new THREE.BoxGeometry(0.5, 1.5, 0.5);
        const boxMat = new THREE.MeshBasicMaterial({ color: 0x222222 });
        const box = new THREE.Mesh(boxGeo, boxMat);
        box.position.set(0, 2, 0);
        pole.add(box);
        const lightGeo = new THREE.CircleGeometry(0.15, 16);
        const redMat = new THREE.MeshBasicMaterial({ color: 0x330000 });
        const yellowMat = new THREE.MeshBasicMaterial({ color: 0x333300 });
        const greenMat = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
        const red = new THREE.Mesh(lightGeo, redMat);
        red.position.set(0, 0.4, 0.26);
        box.add(red);
        const yellow = new THREE.Mesh(lightGeo, yellowMat);
        yellow.position.set(0, 0, 0.26);
        box.add(yellow);
        const green = new THREE.Mesh(lightGeo, greenMat);
        green.position.set(0, -0.4, 0.26);
        box.add(green);
        pole.rotation.y = rotation;
    }
}
