import * as THREE from 'three';

export class BusController {
    constructor(busMesh) {
        this.mesh = busMesh;
        this.speed = 0;
        this.steeringAngle = 0;

        // Physics constants
        this.maxSpeed = 0.8;
        this.maxSteering = 0.04;
        this.friction = 0.95;
        this.accelerationRate = 0.02;

        // Manual Bounding Box Size (Width, Height, Length)
        // Slightly smaller than visual mesh to be forgiving
        this.busSize = new THREE.Vector3(2.5, 3, 8);
        this.busBox = new THREE.Box3();
        this.tempBox = new THREE.Box3();

        this.keys = {
            ArrowUp: false,
            ArrowDown: false,
            ArrowLeft: false,
            ArrowRight: false,
            KeyW: false,
            KeyS: false,
            KeyA: false,
            KeyD: false
        };

        window.addEventListener('keydown', (e) => this.onKeyDown(e));
        window.addEventListener('keyup', (e) => this.onKeyUp(e));
    }

    onKeyDown(event) {
        if (this.keys.hasOwnProperty(event.code)) {
            this.keys[event.code] = true;
        }
    }

    onKeyUp(event) {
        if (this.keys.hasOwnProperty(event.code)) {
            this.keys[event.code] = false;
        }
    }

    setKey(code, isPressed) {
        // Map button aliases if needed, or just set directly
        // TouchControls sends 'ArrowUp', etc.
        if (this.keys.hasOwnProperty(code)) {
            this.keys[code] = isPressed;
        }
    }

    update(colliders) {
        // 1. Calculate Input Force
        let throttle = 0;
        if (this.keys.ArrowUp || this.keys.KeyW) throttle += 1;
        if (this.keys.ArrowDown || this.keys.KeyS) throttle -= 1;

        // Apply Acceleration
        if (throttle !== 0) {
            this.speed += throttle * this.accelerationRate;
        } else {
            this.speed *= this.friction;
            // Snap to 0 if very slow
            if (Math.abs(this.speed) < 0.001) this.speed = 0;
        }

        // Cap speed
        if (this.speed > this.maxSpeed) this.speed = this.maxSpeed;
        if (this.speed < -this.maxSpeed / 2) this.speed = -this.maxSpeed / 2;

        // 2. Steering
        let steer = 0;
        if (Math.abs(this.speed) > 0.01) { // Only turn if moving
            if (this.keys.ArrowLeft || this.keys.KeyA) steer += 1;
            if (this.keys.ArrowRight || this.keys.KeyD) steer -= 1;
        }

        // Smother steering
        if (steer !== 0) {
            this.steeringAngle += steer * 0.004;
        } else {
            this.steeringAngle *= 0.85; // Auto center
        }

        // Cap steering
        if (this.steeringAngle > this.maxSteering) this.steeringAngle = this.maxSteering;
        if (this.steeringAngle < -this.maxSteering) this.steeringAngle = -this.maxSteering;

        // 3. Movement Prediction
        // Rotation
        const rotationY = this.mesh.rotation.y + (this.steeringAngle * (Math.abs(this.speed) * 3));
        // Displacement
        const deltaX = Math.sin(rotationY) * this.speed;
        const deltaZ = Math.cos(rotationY) * this.speed;

        // 4. Collision Detection
        // Calculate FUTURE position center
        const futurePos = this.mesh.position.clone().add(new THREE.Vector3(deltaX, 0, deltaZ));

        // Create manual AABB at future position
        this.tempBox.setFromCenterAndSize(
            new THREE.Vector3(futurePos.x, futurePos.y + 1.5, futurePos.z), // Center y at 1.5 (half height)
            this.busSize
        );
        // Shrink slightly for leeway
        this.tempBox.expandByScalar(-0.2);

        let collision = false;
        if (colliders && colliders.length > 0) {
            for (const box of colliders) {
                if (this.tempBox.intersectsBox(box)) {
                    collision = true;
                    console.log("Collision Detected!");
                    break;
                }
            }
        }

        if (collision) {
            // Hard Stop on collision
            this.speed = 0;
            // Ideally we'd slide, but stopping prevents getting stuck inside
        } else {
            // Apply Logic
            this.mesh.rotation.y = rotationY;
            this.mesh.position.add(new THREE.Vector3(deltaX, 0, deltaZ));
        }
    }
}
