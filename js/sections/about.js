/** 09 — A propos : les chiffres reels montent a l'arrivee. */
import { defineSection } from '../lib/section.js';
import { initCounters } from '../lib/counter.js';

export default defineSection('about', '[data-about]', (root) => initCounters(root));
