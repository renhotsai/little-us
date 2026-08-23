import Phaser from 'phaser';
import { C, FONT } from './theme';

export function panel(
  scene: Phaser.Scene, x: number, y: number, w: number, h: number,
  radius = 28, fill = C.card, edge = C.cardEdge
) {
  const g = scene.add.graphics();
  g.fillStyle(edge, 1);
  g.fillRoundedRect(x, y + 6, w, h, radius);
  g.fillStyle(fill, 1);
  g.fillRoundedRect(x, y, w, h, radius);
  return g;
}

export function label(
  scene: Phaser.Scene, x: number, y: number, text: string,
  size = 36, color = C.ink, align: 'left' | 'center' | 'right' = 'center'
) {
  const t = scene.add.text(x, y, text, {
    fontFamily: FONT, fontSize: `${size}px`, color, align,
    lineSpacing: Math.round(size * 0.45),
  });
  t.setOrigin(align === 'center' ? 0.5 : align === 'left' ? 0 : 1, 0.5);
  return t;
}

export type BtnOpts = {
  w?: number; h?: number; size?: number;
  fill?: number; edge?: number; color?: string;
};

export function button(
  scene: Phaser.Scene, x: number, y: number, text: string,
  onTap: () => void, opts: BtnOpts = {}
) {
  const w = opts.w ?? 420, h = opts.h ?? 110;
  const fill = opts.fill ?? C.accent, edge = opts.edge ?? C.accentDark;
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  g.fillStyle(edge, 1); g.fillRoundedRect(-w / 2, -h / 2 + 8, w, h, h / 2);
  g.fillStyle(fill, 1); g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  const t = scene.add.text(0, 0, text, {
    fontFamily: FONT, fontSize: `${opts.size ?? 40}px`, color: opts.color ?? '#FFFFFF',
  }).setOrigin(0.5);
  c.add([g, t]);
  c.setSize(w, h);
  c.setInteractive(new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h), Phaser.Geom.Rectangle.Contains);
  c.on('pointerdown', () => { c.y = y + 6; buzz(10); });
  c.on('pointerup', () => { c.y = y; onTap(); });
  c.on('pointerout', () => { c.y = y; });
  return c;
}

/** Web fallback for haptics. Swap for @capacitor/haptics in the native build. */
export function buzz(ms = 12) {
  try { (navigator as Navigator & { vibrate?: (p: number) => boolean }).vibrate?.(ms); } catch { /* noop */ }
}

export function toast(scene: Phaser.Scene, msg: string, y = 900) {
  const t = scene.add.text(scene.scale.width / 2, y, msg, {
    fontFamily: FONT, fontSize: '34px', color: '#FFFFFF',
    backgroundColor: '#3D405BEE', padding: { x: 28, y: 16 },
  }).setOrigin(0.5).setDepth(9999);
  scene.tweens.add({
    targets: t, alpha: 0, y: y - 60, duration: 1400, delay: 700,
    onComplete: () => t.destroy(),
  });
}
