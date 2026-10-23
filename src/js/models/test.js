window.DioramaRegistry = window.DioramaRegistry || [];

window.DioramaRegistry.push(
    {
        diorama: 'test',
        src: 'src/models/barrel/barrelpsx.gltf',
        position: '0 0 0',
        rotation: '0 0 0',
        scale: '0.5 0.5 0.5',

        onClick: () => {
            switchDiorama('test2', 'hiro');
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