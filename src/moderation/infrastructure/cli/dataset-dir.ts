import { isAbsolute, join, relative } from 'path';

/** Conjunto de la 2.2, con el que se midió en la 2.4 y se eligió el umbral de ACU. */
export const DEFAULT_DATASET_DIR = 'docs/moderacion';

/**
 * Carpeta del conjunto de evaluación: `--carpeta <ruta>` o, si no se pasa, la de la 2.2. La carpeta tiene
 * `conjunto-evaluacion.csv`, las etiquetas y `resultados/` (tarea 4.2: `docs/moderacion/validacion`).
 */
export function datasetDir(argv: string[], cwd = process.cwd()): { dir: string; isDefault: boolean } {
    const index = argv.indexOf('--carpeta');
    if (index < 0) return { dir: join(cwd, DEFAULT_DATASET_DIR), isDefault: true };
    const value = argv[index + 1];
    if (!value || value.startsWith('--')) throw new Error('--carpeta necesita una ruta, por ejemplo docs/moderacion/validacion');
    const dir = isAbsolute(value) ? value : join(cwd, value);
    return { dir, isDefault: relative(join(cwd, DEFAULT_DATASET_DIR), dir) === '' };
}
