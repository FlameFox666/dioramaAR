window.DioramaRegistry = window.DioramaRegistry || [];

AFRAME.registerComponent('diorama', {
    schema: {
        type: 'string',
        default: "default"
    },

    init: function() {
        this.spawnedModels = [];
    },

    update: function (oldData) {
        if (oldData === this.data) return;

        this.clearDiorama();

        const marker = this.el;
        const targetDiorama = this.data;

        for (const config of window.DioramaRegistry) {
            if (config.diorama === targetDiorama) {
                const model = createModelElement(config);
                marker.appendChild(model);
                
                this.spawnedModels.push(model);
            }
        }
    },

    clearDiorama: function () {
        this.spawnedModels.forEach(model => model.remove());
        this.spawnedModels = [];
    },

    remove: function () {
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

function createModelElement(config) {
    const model = document.createElement('a-gltf-model');
    model.classList.add('clickable');
    
    model.setAttribute('src', config.src);
    model.setAttribute('position', config.position || '0 0 0');
    model.setAttribute('rotation', config.rotation || '0 0 0');
    model.setAttribute('scale', config.scale || '1 1 1');

    // onClick()
    if (typeof config.onClick === 'function') {
        model.addEventListener('click', (event) => {
            event.stopPropagation();
            config.onClick(model, event);
        });
    }

    return model;
}

function switchDiorama(dioramaName, markerName) {
    const marker = document.querySelector(`a-marker[preset="${markerName}"]`);

    if (marker) {
        marker.setAttribute('diorama', dioramaName);
    }
}