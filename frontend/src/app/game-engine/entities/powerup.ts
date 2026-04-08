export enum PowerUpType {
  SHIELD,
  DOUBLE_SCORE,
  SLOW_MOTION
}

export class PowerUp {
  x: number;
  y: number;
  width: number;
  height: number;
  lane: number;
  type: PowerUpType;
  laneWidth: number = 100;
  canvasWidth: number;
  canvasHeight: number;
  groundY: number;

  constructor(canvasWidth: number, canvasHeight: number, type: PowerUpType, lane: number) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    this.groundY = canvasHeight - 100;
    this.lane = lane;
    this.type = type;
    
    this.width = 40;
    this.height = 40;
    
    // Position based on lane
    this.x = (this.canvasWidth / 2 - this.laneWidth * 1.5) + (this.lane * this.laneWidth) + (this.laneWidth / 2 - this.width / 2);
    this.y = -50; // Initial position above canvas
  }

  update(speed: number) {
    this.y += speed;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = this.getPowerUpColor();
    ctx.shadowBlur = 10;
    ctx.shadowColor = ctx.fillStyle as string;
    
    // Draw hex shape or circle
    ctx.beginPath();
    ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  getPowerUpColor(): string {
    switch (this.type) {
      case PowerUpType.SHIELD: return '#00f'; // Blue
      case PowerUpType.DOUBLE_SCORE: return '#ffa500'; // Orange/Gold
      case PowerUpType.SLOW_MOTION: return '#fff'; // White
      default: return '#fff';
    }
  }

  isOutOfBounds(): boolean {
    return this.y > this.canvasHeight;
  }
}
