import { resolve } from 'node:path';
import { contentDir } from '../lib/routes';

/** The absolute path of the content folder. */
export const contentRoot = resolve(process.cwd(), contentDir);
