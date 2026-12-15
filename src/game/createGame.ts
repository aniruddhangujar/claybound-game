import Phaser from 'phaser';
import { ClayboundBridge } from './gameBridge';
import { ClayboundScene } from './ClayboundScene';

export function createClayboundGame(
  parent: HTMLElement,
  bridge: ClayboundBridge
): Phaser.Game {
  const scene = new ClayboundScene(bridge);

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.CANVAS,
    parent,
    width: parent.clientWidth || window.innerWidth,
    height: parent.clientHeight || window.innerHeight,
    transparent: true,
    antialias: true,
    roundPixels: false,
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 1280 },
        debug: false,
      },
    },
    scene: [scene],
  };

  return new Phaser.Game(config);
}
