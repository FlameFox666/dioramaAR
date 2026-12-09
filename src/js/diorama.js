window.DioramaRegistry = window.DioramaRegistry || [];
const UNLOAD_DELAY_MS = 5000;

AFRAME.registerComponent('diorama', {
    schema: {
        type: 'string',
        default: 'default'
    },

    init: function () {
        this.spawnedModels = [];
        this.isLoaded = false;
        this.unloadTimer = null;

        this.onMarkerFound = () => {
            if (this.unloadTimer) {
                clearTimeout(this.unloadTimer);
                this.unloadTimer = null;
            }

            if (!this.isLoaded) {
                this.loadDiorama();
            }
        };

        this.onMarkerLost = () => {
            if (!this.isLoaded || this.unloadTimer) return;

            this.unloadTimer = setTimeout(() => {
                this.clearDiorama();
                this.isLoaded = false;
                this.unloadTimer = null;
            }, UNLOAD_DELAY_MS);
        };

        this.el.addEventListener('markerFound', this.onMarkerFound);
        this.el.addEventListener('markerLost', this.onMarkerLost);
    },

    update: function (oldData) {
        if (oldData === this.data) return;

        if (this.unloadTimer) {
            clearTimeout(this.unloadTimer);
            this.unloadTimer = null;
        }

        this.clearDiorama();
        this.isLoaded = false;

        if (this.el.object3D.visible) {
            this.loadDiorama();
        }
    },

    loadDiorama: function () {
        const marker = this.el;
        const targetDiorama = this.data;

        for (const config of window.DioramaRegistry) {
            if (config.diorama === targetDiorama) {
                const model = createModelElement(config);
                marker.appendChild(model);
                this.spawnedModels.push(model);
            }
        }

        this.isLoaded = true;
    },

    clearDiorama: function () {
        this.spawnedModels.forEach((model) => {
            disposeModelResources(model);
            model.remove();
        });
        this.spawnedModels = [];
    },

    remove: function () {
        if (this.unloadTimer) {
            clearTimeout(this.unloadTimer);
        }
        this.el.removeEventListener('markerFound', this.onMarkerFound);
        this.el.removeEventListener('markerLost', this.onMarkerLost);
        this.clearDiorama();
    }
});

AFRAME.registerComponent('diorama-camera', {
    init: function () {
        this.el.setAttribute('cursor', {
            raycasterMode: 'mouse',
            fuse: false
        });
        this.el.setAttribute('raycaster', {
            objects: '.clickable'
        });
    }
});

AFRAME.registerComponent('swipeable', {
    schema: {
        place: {
            type: 'string',
            default: 'table',
            oneOf: ['table', 'wall']
        },
        axis: {
            type: 'string',
            default: 'both',
            oneOf: ['horizontal', 'vertical', 'both']
        },
        speed: {
            type: 'number',
            default: 0.01
        }
    },

    init: function () {
        this.isDragging = false;
        this.isSwiping = false;
        this.startX = 0;
        this.startY = 0;

        this.axisHorizontal = new THREE.Vector3();
        this.axisVertical = new THREE.Vector3(1, 0, 0);

        const handleStart = (x, y, target) => {
            if (target !== this.el.sceneEl?.canvas) return;

            this.isDragging = true;
            this.isSwiping = false;
            this.startX = x;
            this.startY = y;
        };

        const handleMove = (x, y) => {
            if (!this.el.object3D.visible || !this.isDragging) return;

            const deltaX = x - this.startX;
            const deltaY = y - this.startY;

            if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
                this.isSwiping = true;
            }

            if (this.isSwiping) {
                const { place, axis, speed } = this.data;

                if (place === 'wall') {
                    this.axisHorizontal.set(0, 0, -1);
                } else {
                    this.axisHorizontal.set(0, 1, 0);
                }

                for (const model of this.el.children) {
                    if (axis === 'horizontal' || axis === 'both') {
                        model.object3D.rotateOnWorldAxis(this.axisHorizontal, deltaX * speed);
                    }
                    if (axis === 'vertical' || axis === 'both') {
                        model.object3D.rotateOnWorldAxis(this.axisVertical, deltaY * speed);
                    }
                }

                this.startX = x;
                this.startY = y;
            }
        };

        const handleEnd = () => {
            if (!this.isDragging) return;
            this.isDragging = false;
            setTimeout(() => { this.isSwiping = false; }, 50);
        };

        this.onTouchStart = (element) => {
            if (element.touches.length !== 1) return;
            handleStart(element.touches[0].clientX, element.touches[0].clientY, element.target);
        };

        this.onTouchMove = (element) => {
            if (element.touches.length !== 1) return;
            handleMove(element.touches[0].clientX, element.touches[0].clientY);
        };

        this.onTouchEnd = handleEnd;

        this.onMouseDown = (element) => {
            if (element.button !== 0) return;
            handleStart(element.clientX, element.clientY, element.target);
        };

        this.onMouseMove = (element) => {
            handleMove(element.clientX, element.clientY);
        };

        this.onMouseUp = handleEnd;

        window.addEventListener('touchstart', this.onTouchStart, { passive: true });
        window.addEventListener('touchmove', this.onTouchMove, { passive: true });
        window.addEventListener('touchend', this.onTouchEnd);

        window.addEventListener('mousedown', this.onMouseDown);
        window.addEventListener('mousemove', this.onMouseMove);
        window.addEventListener('mouseup', this.onMouseUp);
    },

    remove: function () {
        window.removeEventListener('touchstart', this.onTouchStart);
        window.removeEventListener('touchmove', this.onTouchMove);
        window.removeEventListener('touchend', this.onTouchEnd);

        window.removeEventListener('mousedown', this.onMouseDown);
        window.removeEventListener('mousemove', this.onMouseMove);
        window.removeEventListener('mouseup', this.onMouseUp);
    }
});

// models

function createModelElement(config) {
    const model = document.createElement('a-gltf-model');
    model.classList.add('clickable');
    
    model.setAttribute('src', config.src);
    model.setAttribute('position', config.position || '0 0 0');
    model.setAttribute('rotation', config.rotation || '0 0 0');
    model.setAttribute('scale', config.scale || '1 1 1');

    // simple animations
    if (config.animation) {
        if (typeof config.animation === 'object' && !config.animation.property) {
            Object.entries(config.animation).forEach(([name, animationData]) => {
                model.setAttribute(`animation__${name}`, animationData);
            });
        } else {
            model.setAttribute('animation', config.animation);
        }
    }

    // blender animations
    if (config.animationMixer) {
        model.setAttribute('animation-mixer', config.animationMixer);
    }

    // onClick()
    if (typeof config.onClick === 'function') {
        model.addEventListener('click', (event) => {
            event.stopPropagation();
            if (model.parentElement?.components.swipeable?.isSwiping) return;
            config.onClick(model, event);
        });
    }

    return model;
}

// dioramas


function switchDiorama(dioramaName, markerName) {
    const marker = document.querySelector(
        `a-marker[preset="${markerName}"], a-marker[value="${markerName}"]`
    );

    if (marker) {
        marker.setAttribute('diorama', dioramaName);
    }
}

function disposeModelResources(model) {
    const mesh = model.getObject3D('mesh');
    if (!mesh) return;

    mesh.traverse((node) => {
        if (!node.isMesh) return;

        if (node.geometry) {
            node.geometry.dispose();
        }

        if (node.material) {
            const materials = Array.isArray(node.material) ? node.material : [node.material];
            materials.forEach((mat) => {
                for (const key of Object.keys(mat)) {
                    const value = mat[key];
                    if (value && typeof value === 'object' && value.isTexture) {
                        value.dispose();
                    }
                }
                mat.dispose();
            });
        }
    });
}

// animations

function toggleAnimation(
    model, startEvent = 'animationStart', pauseEvent = 'animationPause', resumeEvent = 'animationResume') {
    if (!model.dataset.started) {
        model.emit(startEvent);
        model.dataset.started = 'true';
        model.dataset.playing = 'true';
        return;
    }

    if (model.dataset.playing === 'true') {
        model.emit(pauseEvent);
        model.dataset.playing = 'false';
    } else {
        model.emit(resumeEvent);
        model.dataset.playing = 'true';
    }
}

function toggleAutoAnimation(model, pauseEvent = 'animationPause', resumeEvent = 'animationResume') {
    const isPlaying = model.dataset.playing !== 'false';

    if (isPlaying) {
        model.emit(pauseEvent);
        model.dataset.playing = 'false';
    } else {
        model.emit(resumeEvent);
        model.dataset.playing = 'true';
    }
}