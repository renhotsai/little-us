import Phaser from 'phaser';
import { W, H, C } from './theme';
import BootScene from './scenes/BootScene';
import TitleScene from './scenes/TitleScene';
import MapScene from './scenes/MapScene';
import StoryScene from './scenes/StoryScene';
import BoardScene from './scenes/BoardScene';

// iOS: audio can only start after a user gesture. Unlock on first tap.
function unlockAudioOnce(game: Phaser.Game) {
  const go = () => {
    const snd = game.sound as Phaser.Sound.WebAudioSoundManager;
    if (snd && 'context' in snd && snd.context?.state === 'suspended') snd.context.resume();
    window.removeEventListener('pointerdown', go);
  };
  window.addEventListener('pointerdown', go, { once: true });
}

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: W,
  height: H,
  backgroundColor: C.bg,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  render: { antialias: true, roundPixels: false },
  input: { activePointers: 2 },
  scene: [BootScene, TitleScene, MapScene, StoryScene, BoardScene],
});

unlockAudioOnce(game);

// stop double-tap zoom / rubber-band scroll inside the canvas (iOS WKWebView)
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });

// dev-only handle so automated playthroughs can inspect scene state
if (import.meta.env.DEV) (window as unknown as { __game: Phaser.Game }).__game = game;
