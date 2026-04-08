export enum ObstacleType {
  JUMPABLE, // Low obstacle, jump over
  SLIDABLE, // High obstacle, slide under
  LANE_BARRIER // Occupies a lane, block horizontal move or need to jump (not used here for simplicity)
}

export class Obstacle {
  x: number;
  y: number;
  width: number;
  height: number;
  lane: number;
  type: ObstacleType;
  laneWidth: number = 100;
  isPassed: boolean = false;
  canvasWidth: number;
  canvasHeight: number;
  groundY: number;

  constructor(canvasWidth: number, canvasHeight: number, speed: number, type: ObstacleType, lane: number) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    this.groundY = canvasHeight - 100;
    this.lane = lane;
    this.type = type;
    
    this.width = 60;
    this.height = type === ObstacleType.JUMPABLE ? 40 : 100;
    
    // Position based on lane
    this.x = (this.canvasWidth / 2 - this.laneWidth * 1.5) + (this.lane * this.laneWidth) + (this.laneWidth / 2 - this.width / 2);
    
    // Start off-screen at the top
    this.y = -this.height - 20; 
  }

  update(speed: number) {
    this.y += 0; // In 2D runner usually floor moves, obstacles move towards player (usually X or Y depth)
    // Actually in side-scroller it's X. In "temple run" style 2D it's usually top-down or faux 3D.
    // The user said "2D Endless Runner Game (Temple Run Inspired)". 
    // Usually temple run is 3rd person. Side-scroller is more common for 2D.
    // But if it's "Temple Run Inspired", it might be a top-down or perspective lane runner.
    
    // Let's go with top-down or faux 3D/lane runner where obstacles move "down" the screen.
    this.y += speed;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = this.type === ObstacleType.JUMPABLE ? '#f0f' : '#ff0'; // Neon Magenta or Yellow
    ctx.shadowBlur = 10;
    ctx.shadowColor = ctx.fillStyle as string;
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.shadowBlur = 0;
  }

  isOutOfBounds(): boolean {
    return this.y > this.canvasHeight;
  }
}
