// Pages of bestvisa.ru that already have new short copy (rendered by LeanServicePage).
import japan from './viza-v-yaponiyu.js';

const BY_PATH = { [japan.path]: japan };
export const leanCopy = (path) => BY_PATH[path] || null;
