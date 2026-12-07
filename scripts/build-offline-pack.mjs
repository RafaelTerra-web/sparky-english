import { writeFileSync, mkdirSync } from 'node:fs';
import { createOfflinePack, createEltisOfflinePack } from '../src/lib/offline-pack.ts';

const destination = new URL('../public/offline/', import.meta.url);
mkdirSync(destination, { recursive: true });
const pack = createOfflinePack();
writeFileSync(new URL('practice.json', destination), JSON.stringify(pack) + '\n');
const eltisPack = createEltisOfflinePack();
writeFileSync(new URL('eltis-pack.json', destination), JSON.stringify(eltisPack) + '\n');
console.log(`Offline pack: ${pack.lessons.length} public practice lessons, A1–C2; ELTiS pack: ${eltisPack.items.length} items.`);
