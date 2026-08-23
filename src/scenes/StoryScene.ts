import Phaser from 'phaser';
import { C, FONT, W, H } from '../theme';
import { pack } from '../data/pack.zh-Hant';
import type { Chapter, Line } from '../data/types';
import { buzz } from '../ui';

type Data = { chapterId: string; phase: 'intro' | 'outro' };

export default class StoryScene extends Phaser.Scene {
  private ch!: Chapter;
  private lines: Line[] = [];
  private idx = 0;
  private phase: 'intro' | 'outro' = 'intro';

  private nameTag!: Phaser.GameObjects.Text;
  private body!: Phaser.GameObjects.Text;
  private hint!: Phaser.GameObjects.Text;
  private judy!: Phaser.GameObjects.Container;
  private jeremy!: Phaser.GameObjects.Container;
  private judyFace!: Phaser.GameObjects.Image;
  private jeremyFace!: Phaser.GameObjects.Image;
  private typing = false;
  private done = false;
  private timer?: Phaser.Time.TimerEvent;
  private onTap = () => this.advance();

  constructor() { super('Story'); }

  init(d: Data) {
    this.ch = pack.chapters.find(c => c.id === d.chapterId)!;
    this.phase = d.phase;
    this.lines = this.phase === 'intro' ? this.ch.intro : this.ch.outro;
    this.idx = 0;
    // Phaser reuses the scene instance, so every run-scoped flag must be reset here.
    this.done = false;
    this.typing = false;
    this.timer?.remove();
    this.timer = undefined;
  }

  create() {
    this.cameras.main.setBackgroundColor(C.bgTop);

    const g = this.add.graphics();
    g.fillStyle(C.bg, 1);
    g.fillEllipse(W / 2, H + 140, W * 2.4, 1100);

    this.add.text(W / 2, 110, `第 ${this.ch.no} 章 · ${this.ch.title}`, {
      fontFamily: FONT, fontSize: '40px', color: '#8A7A6B',
    }).setOrigin(0.5);
    this.add.text(W / 2, 168, this.ch.place, {
      fontFamily: FONT, fontSize: '28px', color: '#B0A091',
    }).setOrigin(0.5);

    this.judy = this.buildChar('judy', 320, 900);
    this.jeremy = this.buildChar('jeremy', W - 320, 900);

    // dialogue box
    const bx = 60, by = 1330, bw = W - 120, bh = 420;
    const box = this.add.graphics();
    box.fillStyle(C.cardEdge, 1); box.fillRoundedRect(bx, by + 8, bw, bh, 40);
    box.fillStyle(C.card, 1); box.fillRoundedRect(bx, by, bw, bh, 40);

    this.nameTag = this.add.text(bx + 56, by + 60, '', {
      fontFamily: FONT, fontSize: '38px', color: '#E07A5F',
    }).setOrigin(0, 0.5);

    this.body = this.add.text(bx + 56, by + 118, '', {
      fontFamily: FONT, fontSize: '42px', color: '#4A3F36',
      wordWrap: { width: bw - 112, useAdvancedWrap: true },
      lineSpacing: 20,
    });

    this.hint = this.add.text(bx + bw - 56, by + bh - 46, '點一下繼續 ▸', {
      fontFamily: FONT, fontSize: '28px', color: '#B0A091',
    }).setOrigin(1, 0.5);
    this.tweens.add({ targets: this.hint, alpha: 0.25, duration: 900, yoyo: true, repeat: -1 });

    const skip = this.add.text(W - 70, 110, '跳過', {
      fontFamily: FONT, fontSize: '30px', color: '#B0A091',
    }).setOrigin(1, 0.5).setDepth(50);
    skip.setInteractive(new Phaser.Geom.Rectangle(-70, -40, skip.width + 140, skip.height + 80), Phaser.Geom.Rectangle.Contains);
    skip.on('pointerup', () => this.finish());

    this.input.on('pointerup', this.onTap);
    this.show();
  }

  private buildChar(who: 'judy' | 'jeremy', x: number, y: number) {
    const c = this.add.container(x, y);
    const outfit = who === 'judy' ? this.ch.outfits.judy : this.ch.outfits.jeremy;
    const acc = who === 'judy' ? this.ch.accessories?.judy : this.ch.accessories?.jeremy;
    const add = (k: string) => {
      const im = this.add.image(0, 0, k).setDisplaySize(420, 595);
      c.add(im); return im;
    };
    add(`body_${who}`);
    add(outfit);
    add(`hair_${who}`);
    const face = add('face_normal');
    if (acc) add(acc);
    if (who === 'judy') this.judyFace = face; else this.jeremyFace = face;
    c.setAlpha(0.72);
    return c;
  }

  private setFace(who: 'judy' | 'jeremy', expr: string) {
    const img = who === 'judy' ? this.judyFace : this.jeremyFace;
    img.setTexture(`face_${expr}`);
    img.setDisplaySize(420, 595);
  }

  private show() {
    const l = this.lines[this.idx];
    const speakerName = l.who === 'judy' ? 'Judy' : l.who === 'jeremy' ? 'Jeremy' : '';
    this.nameTag.setText(speakerName);

    if (l.who === 'narration') {
      this.tweens.add({ targets: [this.judy, this.jeremy], alpha: 0.72, scale: 1, duration: 180 });
      this.body.setColor('#8A7A6B');
    } else {
      this.body.setColor('#4A3F36');
      this.setFace(l.who, l.expr ?? 'normal');
      const active = l.who === 'judy' ? this.judy : this.jeremy;
      const other = l.who === 'judy' ? this.jeremy : this.judy;
      this.tweens.add({ targets: active, alpha: 1, scale: 1.04, duration: 180 });
      this.tweens.add({ targets: other, alpha: 0.55, scale: 1, duration: 180 });
    }

    // typewriter
    this.typing = true;
    this.body.setText('');
    let i = 0;
    this.timer?.remove();
    this.timer = this.time.addEvent({
      delay: 22, loop: true,
      callback: () => {
        i++;
        this.body.setText(l.text.slice(0, i));
        if (i >= l.text.length) { this.typing = false; this.timer?.remove(); }
      },
    });
  }

  private advance() {
    if (this.done) return;
    buzz(8);
    if (this.typing) {
      this.timer?.remove();
      this.typing = false;
      this.body.setText(this.lines[this.idx].text);
      return;
    }
    this.idx++;
    if (this.idx >= this.lines.length) { this.finish(); return; }
    this.show();
  }

  private finish() {
    if (this.done) return;
    this.done = true;
    this.timer?.remove();
    // remove only our own handler; removeAllListeners() would also strip
    // Phaser's internal input wiring and break later scenes.
    this.input.off('pointerup', this.onTap);
    this.cameras.main.fadeOut(240, 240, 223, 208);
    this.time.delayedCall(270, () => {
      if (this.phase === 'intro') this.scene.start('Board', { chapterId: this.ch.id });
      else this.scene.start('Map');
    });
  }
}
