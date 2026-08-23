import Phaser from 'phaser';
import { pack } from '../data/pack.zh-Hant';
import { C, FONT, W, H } from '../theme';

// The art is bundled as raw SVG text and turned into base64 data URIs at boot,
// so the built game is fully self-contained (no asset requests at runtime).
// Phaser's loader treats every `data:` URL as base64, so plain URL-encoded
// data URIs -- what Vite's asset inlining emits -- would fail to decode.
const ITEM_SVG = import.meta.glob('../assets/items/*.svg', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;
const CHAR_SVG = import.meta.glob('../assets/chars/*.svg', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;

const toDataUri = (svg: string) =>
  'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));

const urlFor = (m: Record<string, string>, key: string) => {
  const hit = Object.entries(m).find(([path]) => path.endsWith(`/${key}.svg`));
  if (!hit) throw new Error(`missing asset: ${key}.svg`);
  return toDataUri(hit[1]);
};

const CHAR_LAYERS = [
  'body_judy', 'body_jeremy',
  'face_normal', 'face_happy', 'face_shy', 'face_surprise',
  'hair_judy', 'hair_jeremy',
  'outfit_judy_casual', 'outfit_judy_baker', 'outfit_jeremy_casual',
  'acc_judy_chefhat', 'acc_jeremy_boba',
];

export default class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    const bar = this.add.graphics();
    const txt = this.add.text(W / 2, H / 2 + 70, '', {
      fontFamily: FONT, fontSize: '30px', color: '#8A7A6B',
    }).setOrigin(0.5);
    this.add.text(W / 2, H / 2 - 40, 'Little Us', {
      fontFamily: FONT, fontSize: '76px', color: '#4A3F36',
    }).setOrigin(0.5);

    this.load.on('progress', (p: number) => {
      bar.clear();
      bar.fillStyle(C.cardEdge, 1); bar.fillRoundedRect(W / 2 - 200, H / 2 + 20, 400, 14, 7);
      bar.fillStyle(C.accent, 1); bar.fillRoundedRect(W / 2 - 200, H / 2 + 20, 400 * p, 14, 7);
      txt.setText(`${Math.round(p * 100)}%`);
    });

    // merge-chain items, rasterised at 2x the largest on-screen size
    for (const ch of pack.chapters)
      for (const step of ch.chain)
        this.load.svg(step.key, urlFor(ITEM_SVG, step.key), { width: 300, height: 300 });

    // layered characters
    for (const k of CHAR_LAYERS)
      this.load.svg(k, urlFor(CHAR_SVG, k), { width: 480, height: 680 });
  }

  create() {
    this.scene.start('Title');
  }
}
