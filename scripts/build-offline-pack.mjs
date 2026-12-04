import { writeFileSync, mkdirSync } from 'node:fs';
import { createOfflinePack } from '../src/lib/offline-pack.ts';

const destination = new URL('../public/offline/', import.meta.url);
mkdirSync(destination, { recursive: true });
const pack = createOfflinePack();
writeFileSync(new URL('practice.json', destination), JSON.stringify(pack) + '\n');
console.log(`Offline pack: ${pack.lessons.length} public practice lessons, A1–C2.`);
