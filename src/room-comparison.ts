export class RoomComparison {
  private context: CanvasRenderingContext2D | null = null;
  private fade: Animation | null = null;
  private waitingForDestination = false;

  constructor(private layer: HTMLCanvasElement) {}

  capture(frame: HTMLCanvasElement) {
    this.context ??= this.layer.getContext('2d', { alpha: false });
    const context = this.context;
    if (!context || !frame.width || !frame.height) return;
    const sameSize = this.layer.width === frame.width && this.layer.height === frame.height;
    const previous = this.layer.hidden || !sameSize ? 0 : Number(getComputedStyle(this.layer).opacity);
    this.fade?.cancel();
    this.fade = null;
    if (!sameSize) {
      this.layer.width = frame.width;
      this.layer.height = frame.height;
    }
    context.globalAlpha = 1 - previous;
    context.drawImage(frame, 0, 0);
    context.globalAlpha = 1;
    this.layer.hidden = false;
    this.waitingForDestination = true;
  }
  reveal(reduced: boolean) {
    if (!this.waitingForDestination) return;
    this.waitingForDestination = false;
    const fade = this.layer.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: reduced ? 100 : 320,
      easing: 'ease-in-out',
      fill: 'forwards'
    });
    this.fade = fade;
    fade.onfinish = () => {
      if (this.fade === fade) this.clear();
    };
  }
  clear() {
    this.waitingForDestination = false;
    this.fade?.cancel();
    this.fade = null;
    if (this.layer.hidden) return;
    this.layer.hidden = true;
    this.layer.width = this.layer.height = 1;
  }
}
