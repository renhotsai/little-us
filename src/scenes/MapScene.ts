import Phaser from 'phaser';
import { C, FONT, W, H } from '../theme';
import { pack } from '../data/pack.zh-Hant';
import { panel, buzz } from '../ui';
import { load } from '../save';

export default class MapScene extends Phaser.Scene {
  constructor() { super('Map'); }

  create() {
    this.cameras.main.setBackgroundColor(C.bg);
    const s = load();

    this.add.text(W / 2, 130, '我們的回憶', {
      fontFamily: FONT, fontSize: '64px', color: '#4A3F36',
    }).setOrigin(0.5);
    this.add.text(W / 2, 200, `已經收集 ${s.mementos.length} / ${pack.chapters.length} 個紀念物`, {
      fontFamily: FONT, fontSize: '32px', color: '#8A7A6B',
    }).setOrigin(0.5);

    const cardH = 300, gap = 40;
    pack.chapters.forEach((ch, i) => {
      const y = 320 + i * (cardH + gap);
      const locked = i > s.unlocked;
      const cleared = s.cleared.includes(ch.id);

      panel(this, 60, y, W - 120, cardH, 36, locked ? 0xE7DACB : C.card);

      const badge = this.add.graphics();
      badge.fillStyle(cleared ? C.sage : locked ? 0xC9B9A7 : C.accent, 1);
      badge.fillCircle(170, y + cardH / 2, 58);
      this.add.text(170, y + cardH / 2, cleared ? '✓' : String(ch.no), {
        fontFamily: FONT, fontSize: cleared ? '58px' : '52px', color: '#FFFFFF',
      }).setOrigin(0.5);

      this.add.text(260, y + 96, ch.title, {
        fontFamily: FONT, fontSize: '46px', color: locked ? '#A9998B' : '#4A3F36',
      }).setOrigin(0, 0.5);
      this.add.text(260, y + 152, ch.subtitle, {
        fontFamily: FONT, fontSize: '30px', color: locked ? '#BDAE9F' : '#8A7A6B',
      }).setOrigin(0, 0.5);

      if (cleared) {
        const m = this.add.image(W - 170, y + cardH / 2, ch.chain[ch.chain.length - 1].key);
        m.setDisplaySize(140, 140);
      } else if (locked) {
        this.add.text(W - 170, y + cardH / 2, '🔒', { fontSize: '58px' }).setOrigin(0.5);
      } else {
        this.add.text(260, y + 218, '點一下開始', {
          fontFamily: FONT, fontSize: '30px', color: '#E07A5F',
        }).setOrigin(0, 0.5);
      }

      if (!locked) {
        const hit = this.add.rectangle(W / 2, y + cardH / 2, W - 120, cardH, 0xffffff, 0.001)
          .setInteractive({ useHandCursor: true });
        hit.on('pointerup', () => {
          buzz(12);
          this.scene.start('Story', { chapterId: ch.id, phase: 'intro' });
        });
      }
    });

    const y2 = 320 + pack.chapters.length * (cardH + gap) + 20;
    this.add.text(W / 2, y2 + 40, '更多章節，之後會慢慢加進來。', {
      fontFamily: FONT, fontSize: '30px', color: '#A9998B',
    }).setOrigin(0.5);

    this.add.text(60, H - 70, '返回標題', {
      fontFamily: FONT, fontSize: '30px', color: '#A9998B',
    }).setOrigin(0, 0.5).setInteractive({ useHandCursor: true })
      .on('pointerup', () => this.scene.start('Title'));
  }
}
