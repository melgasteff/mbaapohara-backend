import { datasetDir } from './dataset-dir';

describe('datasetDir', () => {
    it('sin --carpeta usa el conjunto de la 2.2', () => {
        expect(datasetDir(['node', 'x'], '/repo')).toEqual({ dir: '/repo/docs/moderacion', isDefault: true });
    });

    it('con --carpeta usa la ruta, relativa al proyecto', () => {
        expect(datasetDir(['--carpeta', 'docs/moderacion/validacion', '--si'], '/repo')).toEqual({ dir: '/repo/docs/moderacion/validacion', isDefault: false });
    });

    it('reconoce el conjunto de la 2.2 aunque se pase explícito', () => {
        expect(datasetDir(['--carpeta', 'docs/moderacion/'], '/repo').isDefault).toBe(true);
    });

    it('sin ruta es un error', () => {
        expect(() => datasetDir(['--carpeta'], '/repo')).toThrow('--carpeta necesita una ruta');
        expect(() => datasetDir(['--carpeta', '--si'], '/repo')).toThrow('--carpeta necesita una ruta');
    });
});
