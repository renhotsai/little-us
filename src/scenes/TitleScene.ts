import Phaser from 'phaser';
import { C, FONT, W, H } from '../theme';
import { button } from '../ui';
import { load } from '../save';

export default class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    this.cameras.main.setBackgroundColor(C.bgTop);

    const g = this.add.graphics();
    g.fillStyle(C.bg, 1);
    g.fillEllipse(W / 2, H + 220, W * 2.2, 900);

    // floating hearts
    for (let i = 0; i < 9; i++) {
      const x = 80 + Math.random() * (W - 160);
      const y = 320 + Math.random() * 900;
      const s = 0.5 + Math.random() * 0.7;
      const h = this.add.graphics().setAlpha(0.14);
      h.fillStyle(C.accent, 1);
      h.fillCircle(-9, 0, 10); h.fillCircle(9, 0, 10);
      h.fillTriangle(-18, 4, 18, 4, 0, 26);
      h.setPosition(x, y).setScale(s);
      this.tweens.add({
        targets: h, y: y - 40 - Math.random() * 40, duration: 2600 + Math.random() * 1800,
        yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
      });
    }

    const judy = this.add.container(W / 2 - 130, 800);
    for (const k of ['body_judy', 'outfit_judy_casual', 'hair_judy', 'face_happy'])
      judy.add(this.add.image(0, 0, k).setDisplaySize(300, 425));
    const jer = this.add.container(W / 2 + 130, 800);
    for (const k of ['body_jeremy', 'outfit_jeremy_casual', 'hair_jeremy', 'face_shy'])
      jer.add(this.add.image(0, 0, k).setDisplaySize(300, 425));

    this.tweens.add({ targets: [judy, jer], y: '-=14', duration: 1900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.add.text(W / 2, 340, 'Little Us', {
      fontFamily: FONT, fontSize: '128px', color: '#4A3F36',
    }).setOrigin(0.5);
    this.add.text(W / 2, 440, '我 們 的 戀 愛 日 記', {
      fontFamily: FONT, fontSize: '38px', color: '#8A7A6B',
    }).setOrigin(0.5);

    const s = load();
    const started = s.cleared.length > 0;
    button(this, W / 2, 1300, started ? '繼續我們的故事' : '開始', () => this.scene.start('Map'), { w: 520, h: 130, size: 46 });

    this.add.text(W / 2, 1830, 'Jeremy & Judy', {
      fontFamily: FONT, fontSize: '28px', color: '#B0A091',
    }).setOrigin(0.5);
  }
}
