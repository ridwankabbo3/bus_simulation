import * as THREE from 'three';

export class BusController {
    constructor(busMesh) {
        this.mesh = busMesh;
        this.speed = 0;
        this.acceleration = 0;
        this.steeringAngle = 0;
        this.maxSpeed = 0.5;
        this.maxSteering = 0.03;
        this.friction = 0.98;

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

    update() {
        // Acceleration
        if (this.keys.ArrowUp || this.keys.KeyW) {
            this.speed += 0.01;
        } else if (this.keys.ArrowDown || this.keys.KeyS) {
            this.speed -= 0.01;
        } else {
            this.speed *= this.friction; // Friction
        }

        // Cap speed
        if (this.speed > this.maxSpeed) this.speed = this.maxSpeed;
        if (this.speed < -this.maxSpeed / 2) this.speed = -this.maxSpeed / 2;

        // Steering
        if (Math.abs(this.speed) > 0.001) {
            if (this.keys.ArrowLeft || this.keys.KeyA) {
                this.steeringAngle += 0.002;
            } else if (this.keys.ArrowRight || this.keys.KeyD) {
                this.steeringAngle -= 0.002;
            } else {
                // Auto-center steering
                this.steeringAngle *= 0.9;
            }
        }

        // Cap steering
        if (this.steeringAngle > this.maxSteering) this.steeringAngle = this.maxSteering;
        if (this.steeringAngle < -this.maxSteering) this.steeringAngle = -this.maxSteering;

        // Apply movement
        this.mesh.rotation.y += this.steeringAngle * (this.speed * 5); // Steering effectiveness depends on speed
        this.mesh.translateZ(this.speed);
    }
}
