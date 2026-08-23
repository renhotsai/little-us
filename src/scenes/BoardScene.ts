import Phaser from 'phaser';
import { C, FONT, W, H } from '../theme';
import { pack } from '../data/pack.zh-Hant';
import type { Chapter } from '../data/types';
import { button, buzz, toast } from '../ui';
import { load, save } from '../save';

const COLS = 6, ROWS = 7, CELL = 152, GAP = 18;
const BX = Math.round((W - (COLS * CELL + (COLS - 1) * GAP)) / 2);
const BY = 470;

type Tile = { level: number; img: Phaser.GameObjects.Image };

export default class BoardScene extends Phaser.Scene {
  private ch!: Chapter;
  private grid: (Tile | null)[] = [];
  private charges = 0;
  private chargeText!: Phaser.GameObjects.Text;
  private best = 1;
  private chainIcons: Phaser.GameObjects.Image[] = [];
  private genBtn!: Phaser.GameObjects.Container;
  private won = false;
  private pop!: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor() { super('Board'); }

  init(d: { chapterId: string }) {
    this.ch = pack.chapters.find(c => c.id === d.chapterId)!;
    this.grid = new Array(COLS * ROWS).fill(null);
    this.charges = this.ch.charges;
    this.best = 1;
    this.won = false;
    this.chainIcons = [];
  }

  create() {
    this.cameras.main.setBackgroundColor(C.bg);
    this.cameras.main.fadeIn(240, 240, 223, 208);

    this.makeSparkTexture();
    this.header();
    this.goalCard();
    this.drawSlots();
    this.generatorBar();

    for (const lv of this.ch.preplaced) this.spawn(lv, false);

    this.pop = this.add.particles(0, 0, 'spark', {
      speed: { min: 120, max: 320 }, lifespan: 520, quantity: 12,
      scale: { start: 0.9, end: 0 }, alpha: { start: 1, end: 0 },
      emitting: false, blendMode: 'ADD',
    }).setDepth(200);
  }

  /* ---------------- chrome ---------------- */

  private makeSparkTexture() {
    if (this.textures.exists('spark')) return;
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffffff, 1); g.fillCircle(10, 10, 10);
    g.generateTexture('spark', 20, 20);
    g.destroy();
  }

  private header() {
    this.add.text(70, 110, '‹ 回到回憶', {
      fontFamily: FONT, fontSize: '32px', color: '#8A7A6B',
    }).setOrigin(0, 0.5).setInteractive({ useHandCursor: true })
      .on('pointerup', () => this.scene.start('Map'));

    this.add.text(W / 2, 110, this.ch.title, {
      fontFamily: FONT, fontSize: '44px', color: '#4A3F36',
    }).setOrigin(0.5);

    this.add.text(W - 70, 110, '重來 ↺', {
      fontFamily: FONT, fontSize: '32px', color: '#8A7A6B',
    }).setOrigin(1, 0.5).setInteractive({ useHandCursor: true })
      .on('pointerup', () => this.scene.restart({ chapterId: this.ch.id }));
  }

  private goalCard() {
    const x = 60, y = 190, w = W - 120, h = 250;
    const g = this.add.graphics();
    g.fillStyle(C.cardEdge, 1); g.fillRoundedRect(x, y + 6, w, h, 34);
    g.fillStyle(C.card, 1); g.fillRoundedRect(x, y, w, h, 34);

    const goal = this.ch.chain[this.ch.chain.length - 1];
    this.add.text(W / 2, y + 54, `目標　合成出「${goal.name}」`, {
      fontFamily: FONT, fontSize: '36px', color: '#4A3F36',
    }).setOrigin(0.5);

    const n = this.ch.chain.length;
    const iw = 96, ig = 34;
    const total = n * iw + (n - 1) * ig;
    let cx = W / 2 - total / 2 + iw / 2;
    this.ch.chain.forEach((step, i) => {
      const im = this.add.image(cx, y + 160, step.key).setDisplaySize(iw, iw);
      im.setAlpha(i === 0 ? 1 : 0.22);
      this.chainIcons.push(im);
      if (i < n - 1) {
        this.add.text(cx + iw / 2 + ig / 2, y + 160, '›', {
          fontFamily: FONT, fontSize: '38px', color: '#C9B9A7',
        }).setOrigin(0.5);
      }
      cx += iw + ig;
    });
  }

  private drawSlots() {
    const g = this.add.graphics();
    g.fillStyle(0xDBC5AD, 1);
    g.fillRoundedRect(BX - 22, BY - 22, COLS * CELL + (COLS - 1) * GAP + 44, ROWS * CELL + (ROWS - 1) * GAP + 44, 40);
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const { x, y } = this.cellXY(r * COLS + c);
        g.fillStyle(C.slot, 1);
        g.fillRoundedRect(x - CELL / 2, y - CELL / 2, CELL, CELL, 26);
      }
    }
  }

  private generatorBar() {
    const y = 1760;
    const first = this.ch.chain[0];
    this.genBtn = this.add.container(W / 2, y);
    const bw = 620, bh = 150;
    const g = this.add.graphics();
    g.fillStyle(C.accentDark, 1); g.fillRoundedRect(-bw / 2, -bh / 2 + 9, bw, bh, bh / 2);
    g.fillStyle(C.accent, 1); g.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, bh / 2);
    const icon = this.add.image(-bw / 2 + 92, 0, first.key).setDisplaySize(112, 112);
    const t1 = this.add.text(-40, -22, `拿一個${first.name}`, {
      fontFamily: FONT, fontSize: '38px', color: '#FFFFFF',
    }).setOrigin(0, 0.5);
    this.chargeText = this.add.text(-40, 26, '', {
      fontFamily: FONT, fontSize: '30px', color: '#FFE2D6',
    }).setOrigin(0, 0.5);
    this.genBtn.add([g, icon, t1, this.chargeText]);
    this.genBtn.setSize(bw, bh);
    this.genBtn.setInteractive(new Phaser.Geom.Rectangle(-bw / 2, -bh / 2, bw, bh), Phaser.Geom.Rectangle.Contains);
    this.genBtn.on('pointerdown', () => { this.genBtn.y = y + 6; });
    this.genBtn.on('pointerout', () => { this.genBtn.y = y; });
    this.genBtn.on('pointerup', () => { this.genBtn.y = y; this.tapGenerator(); });
    this.updateCharges();
  }

  private updateCharges() {
    this.chargeText.setText(`還可以拿 ${this.charges} 次`);
    this.genBtn.setAlpha(this.charges > 0 ? 1 : 0.45);
  }

  /* ---------------- grid maths ---------------- */

  private cellXY(idx: number) {
    const r = Math.floor(idx / COLS), c = idx % COLS;
    return { x: BX + c * (CELL + GAP) + CELL / 2, y: BY + r * (CELL + GAP) + CELL / 2 };
  }

  private idxAt(px: number, py: number): number | null {
    const c = Math.floor((px - BX + GAP / 2) / (CELL + GAP));
    const r = Math.floor((py - BY + GAP / 2) / (CELL + GAP));
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return null;
    return r * COLS + c;
  }

  private emptyCells() {
    const out: number[] = [];
    this.grid.forEach((v, i) => { if (!v) out.push(i); });
    return out;
  }

  /* ---------------- items ---------------- */

  private spawn(level: number, animate = true): boolean {
    const empties = this.emptyCells();
    if (!empties.length) return false;
    const idx = empties[Math.floor(Math.random() * empties.length)];
    this.place(level, idx, animate);
    return true;
  }

  private place(level: number, idx: number, animate = true) {
    const { x, y } = this.cellXY(idx);
    const key = this.ch.chain[level - 1].key;
    const img = this.add.image(x, y, key).setDisplaySize(CELL - 18, CELL - 18);
    img.setData('level', level);
    img.setData('idx', idx);
    img.setInteractive({ draggable: true, useHandCursor: true });
    this.input.setDraggable(img);
    this.bindDrag(img);
    this.grid[idx] = { level, img };
    if (animate) {
      img.setScale(0);
      this.tweens.add({ targets: img, scale: (CELL - 18) / 300, duration: 240, ease: 'Back.easeOut' });
    }
    if (level > this.best) {
      this.best = level;
      this.chainIcons[level - 1]?.setAlpha(1);
      this.tweens.add({ targets: this.chainIcons[level - 1], scale: { from: 0.42, to: 0.32 }, duration: 300, ease: 'Back.easeOut' });
    }
    return img;
  }

  private bindDrag(img: Phaser.GameObjects.Image) {
    let home = { x: img.x, y: img.y };
    img.on('dragstart', () => {
      if (this.won) return;
      home = { x: img.x, y: img.y };
      img.setDepth(150);
      this.tweens.add({ targets: img, displayWidth: CELL + 6, displayHeight: CELL + 6, duration: 120 });
      buzz(8);
    });
    img.on('drag', (_p: Phaser.Input.Pointer, dx: number, dy: number) => {
      if (this.won) return;
      img.x = dx; img.y = dy;
    });
    img.on('dragend', () => {
      if (this.won) { img.setPosition(home.x, home.y); return; }
      img.setDepth(0);
      this.tweens.add({ targets: img, displayWidth: CELL - 18, displayHeight: CELL - 18, duration: 120 });
      const from = img.getData('idx') as number;
      const to = this.idxAt(img.x, img.y);
      if (to === null || to === from) { this.snap(img, from); return; }
      this.resolveDrop(from, to);
    });
  }

  private snap(img: Phaser.GameObjects.Image, idx: number) {
    const { x, y } = this.cellXY(idx);
    this.tweens.add({ targets: img, x, y, duration: 140, ease: 'Quad.easeOut' });
  }

  private resolveDrop(from: number, to: number) {
    const a = this.grid[from]!;
    const b = this.grid[to];
    if (!b) {
      this.grid[to] = a; this.grid[from] = null;
      a.img.setData('idx', to);
      this.snap(a.img, to);
      return;
    }
    const maxLevel = this.ch.chain.length;
    if (b.level === a.level && a.level < maxLevel) {
      this.merge(from, to);
      return;
    }
    // swap
    this.grid[to] = a; this.grid[from] = b;
    a.img.setData('idx', to); b.img.setData('idx', from);
    this.snap(a.img, to); this.snap(b.img, from);
  }

  private merge(from: number, to: number) {
    const a = this.grid[from]!, b = this.grid[to]!;
    const level = a.level + 1;
    const { x, y } = this.cellXY(to);
    this.grid[from] = null; this.grid[to] = null;

    this.tweens.add({
      targets: a.img, x, y, duration: 130, ease: 'Quad.easeIn',
      onComplete: () => {
        a.img.destroy(); b.img.destroy();
        const img = this.place(level, to, false);
        img.setDisplaySize(CELL * 0.6, CELL * 0.6);
        this.tweens.add({
          targets: img, displayWidth: CELL - 18, displayHeight: CELL - 18,
          duration: 300, ease: 'Back.easeOut',
        });
        this.pop.emitParticleAt(x, y, 12);
        buzz(18);
        if (level === this.ch.chain.length) this.win(img);
        else this.checkStuck();
      },
    });
  }

  private tapGenerator() {
    if (this.won) return;
    if (this.charges <= 0) { toast(this, '這一章的材料用完了，按右上角重來', 1600); return; }
    if (!this.emptyCells().length) { toast(this, '棋盤滿了，先合併一些吧', 1600); return; }
    this.charges--;
    this.updateCharges();
    this.spawn(1, true);
    buzz(10);
    this.checkStuck();
  }

  private checkStuck() {
    if (this.won || this.charges > 0) return;
    const counts = new Map<number, number>();
    for (const t of this.grid) if (t) counts.set(t.level, (counts.get(t.level) ?? 0) + 1);
    const maxLevel = this.ch.chain.length;
    let canMerge = false;
    counts.forEach((n, lv) => { if (n >= 2 && lv < maxLevel) canMerge = true; });
    if (!canMerge) {
      this.time.delayedCall(400, () => {
        toast(this, '這次的材料不太夠，再試一次吧', 1600);
        button(this, W / 2, 1760, '重新開始這一章',
          () => this.scene.restart({ chapterId: this.ch.id }), { w: 560, h: 140, size: 44 });
      });
    }
  }

  /* ---------------- win ---------------- */

  private win(img: Phaser.GameObjects.Image) {
    this.won = true;
    const s = load();
    const goal = this.ch.chain[this.ch.chain.length - 1];
    if (!s.cleared.includes(this.ch.id)) s.cleared.push(this.ch.id);
    if (!s.mementos.includes(goal.key)) s.mementos.push(goal.key);
    s.unlocked = Math.max(s.unlocked, Math.min(this.ch.no, pack.chapters.length - 1));
    save(s);

    this.pop.emitParticleAt(img.x, img.y, 40);
    buzz(40);

    const veil = this.add.graphics().setDepth(300);
    veil.fillStyle(0x3D405B, 0).fillRect(0, 0, W, H);
    this.tweens.addCounter({
      from: 0, to: 0.55, duration: 340,
      onUpdate: t => { veil.clear(); veil.fillStyle(0x3D405B, t.getValue() ?? 0).fillRect(0, 0, W, H); },
    });

    const card = this.add.container(W / 2, H / 2).setDepth(310).setScale(0.6).setAlpha(0);
    const cw = 820, chh = 980;
    const g = this.add.graphics();
    g.fillStyle(C.cardEdge, 1); g.fillRoundedRect(-cw / 2, -chh / 2 + 10, cw, chh, 48);
    g.fillStyle(C.card, 1); g.fillRoundedRect(-cw / 2, -chh / 2, cw, chh, 48);
    card.add(g);

    card.add(this.add.text(0, -chh / 2 + 86, '收藏了一個紀念物', {
      fontFamily: FONT, fontSize: '38px', color: '#8A7A6B',
    }).setOrigin(0.5));

    const ring = this.add.graphics();
    ring.fillStyle(0xF6E7DA, 1); ring.fillCircle(0, -110, 190);
    card.add(ring);
    card.add(this.add.image(0, -110, goal.key).setDisplaySize(280, 280));

    card.add(this.add.text(0, 130, goal.name, {
      fontFamily: FONT, fontSize: '54px', color: '#4A3F36',
    }).setOrigin(0.5));

    card.add(this.add.text(0, 218, this.ch.mementoNote, {
      fontFamily: FONT, fontSize: '34px', color: '#8A7A6B', align: 'center',
      wordWrap: { width: cw - 140, useAdvancedWrap: true }, lineSpacing: 14,
    }).setOrigin(0.5));

    const go = () => this.scene.start('Story', { chapterId: this.ch.id, phase: 'outro' });
    const btn = button(this, 0, chh / 2 - 110, '看看後來發生什麼', go, { w: 560, h: 130, size: 42 });
    card.add(btn);

    this.tweens.add({
      targets: card, scale: 1, alpha: 1, duration: 420, ease: 'Back.easeOut',
      onComplete: () => {
        // once the card has settled, a tap anywhere continues
        this.add.rectangle(W / 2, H / 2, W, H, 0xffffff, 0.001)
          .setDepth(305).setInteractive().on('pointerup', go);
      },
    });
  }
}
