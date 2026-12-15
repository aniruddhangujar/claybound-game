import { HudSnapshot } from './gameState';

export interface TouchInputState {
  left: boolean;
  right: boolean;
  jump: boolean;
  interact: boolean;
}

export interface GameController {
  startGame: (levelIndex?: number) => void;
  selectLevel: (levelIndex: number, startImmediately?: boolean) => void;
  nextLevel: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  restartLevel: () => void;
  returnToTitle: () => void;
  advanceDialogue: () => void;
  closeDialogue: () => void;
  setTouchInput: (patch: Partial<TouchInputState>) => void;
  triggerTouchJump: () => void;
  triggerTouchInteract: () => void;
}

export interface BridgeListeners {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onReady: () => void;
  onError: (message: string) => void;
}

/**
 * Lightweight bridge decoupling the 60fps Phaser simulation from React UI state.
 */
export class ClayboundBridge {
  private controller: GameController | null = null;
  private listeners: BridgeListeners | null = null;
  private queuedStart: { levelIndex?: number } | null = null;

  public attachListeners(listeners: BridgeListeners): void {
    this.listeners = listeners;
  }

  public detachListeners(): void {
    this.listeners = null;
  }

  public registerController(controller: GameController): void {
    this.controller = controller;
    if (this.queuedStart) {
      const queued = this.queuedStart;
      this.queuedStart = null;
      this.controller.startGame(queued.levelIndex);
    }
  }

  public unregisterController(): void {
    this.controller = null;
  }

  public emitReady(): void {
    this.listeners?.onReady();
  }

  public emitError(message: string): void {
    this.listeners?.onError(message);
  }

  public emitHud(snapshot: HudSnapshot): void {
    this.listeners?.onHudUpdate(snapshot);
  }

  public startGame(levelIndex?: number): void {
    if (this.controller) {
      this.controller.startGame(levelIndex);
    } else {
      this.queuedStart = { levelIndex };
    }
  }

  public selectLevel(levelIndex: number, startImmediately = false): void {
    this.controller?.selectLevel(levelIndex, startImmediately);
  }

  public nextLevel(): void {
    this.controller?.nextLevel();
  }

  public pauseGame(): void {
    this.controller?.pauseGame();
  }

  public resumeGame(): void {
    this.controller?.resumeGame();
  }

  public restartLevel(): void {
    this.controller?.restartLevel();
  }

  public returnToTitle(): void {
    this.controller?.returnToTitle();
  }

  public advanceDialogue(): void {
    this.controller?.advanceDialogue();
  }

  public closeDialogue(): void {
    this.controller?.closeDialogue();
  }

  public setTouchInput(patch: Partial<TouchInputState>): void {
    this.controller?.setTouchInput(patch);
  }

  public triggerTouchJump(): void {
    this.controller?.triggerTouchJump();
  }

  public triggerTouchInteract(): void {
    this.controller?.triggerTouchInteract();
  }
}
