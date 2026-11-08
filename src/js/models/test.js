window.DioramaRegistry = window.DioramaRegistry || [];

window.DioramaRegistry.push(
    {
        diorama: 'test',
        src: 'src/models/oldpc/retropc.gltf',
        position: '0 1 0',
        rotation: '0 0 0',
        scale: '3 3 3',

        animation: {
            property: 'rotation',
            to: '0 360 0',
            loop: true,
            dur: 8000,
            easing: 'linear',
            // startEvents: 'animationStart',
            pauseEvents: 'animationPause',
            resumeEvents: 'animationResume'
        },

        onClick: (model) => {
            toggleAutoAnimation(model);
        }
    }
);

window.DioramaRegistry.push(
    {
        diorama: 'test2',
        src: 'src/models/barrel/barrelpsx.gltf',
        position: '0 0 0',
        rotation: '90 90 90',
        scale: '0.5 0.5 0.5',

        onClick: () => {
            switchDiorama('test', 'hiro');
        }
    }
);