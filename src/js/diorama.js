window.DioramaRegistry = window.DioramaRegistry || [];

function createModelElement(config) {
    const model = document.createElement('a-gltf-model');
    
    model.setAttribute('src', config.src);
    model.setAttribute('position', config.position || '0 0 0');
    model.setAttribute('rotation', config.rotation || '0 0 0');
    model.setAttribute('scale', config.scale || '1 1 1');

    return model;
}

function setupDiorama() {
    const marker = this.el;
    const targetDiorama = this.data;

    for (const config of window.DioramaRegistry) {
        if (config.diorama === targetDiorama) {
            const model = createModelElement(config);
            marker.appendChild(model);
        }
    }
}

AFRAME.registerComponent('diorama', {
    schema: {
        type: 'string',
        default: "default"
    },

    init: setupDiorama
});
