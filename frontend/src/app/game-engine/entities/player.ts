export class Player {
  x: number;
  y: number;
  width: number;
  height: number;
  velocityY: number = 0;
  gravity: number = 0.8;
  jumpForce: number = -15;
  isJumping: boolean = false;
  isSliding: boolean = false;
  lane: number = 1; // 0: Left, 1: Middle, 2: Right
  laneWidth: number = 100;
  canvasWidth: number;
  canvasHeight: number;
  groundY: number;

  constructor(canvasWidth: number, canvasHeight: number) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    this.width = 50;
    this.height = 80;
    this.groundY = canvasHeight - 100;
    this.x = canvasWidth / 2 - this.width / 2;
    this.y = this.groundY - this.height;
  }

  update() {
    // Gravity and jumping
    if (this.isJumping) {
      this.velocityY += this.gravity;
      this.y += this.velocityY;

      if (this.y >= this.groundY - (this.isSliding ? this.height / 2 : this.height)) {
        this.y = this.groundY - (this.isSliding ? this.height / 2 : this.height);
        this.isJumping = false;
        this.velocityY = 0;
      }
    }

    // Update X based on lane
    const targetX = (this.canvasWidth / 2 - this.laneWidth * 1.5) + (this.lane * this.laneWidth) + (this.laneWidth / 2 - this.width / 2);
    this.x += (targetX - this.x) * 0.2; // Smooth lane transition
  }

  jump() {
    if (!this.isJumping && !this.isSliding) {
      this.isJumping = true;
      this.velocityY = this.jumpForce;
    }
  }

  slide() {
    if (!this.isSliding && !this.isJumping) {
      this.isSliding = true;
      setTimeout(() => {
        this.isSliding = false;
      }, 1000);
    }
  }

  moveLeft() {
    if (this.lane > 0) this.lane--;
  }

  moveRight() {
    if (this.lane < 2) this.lane++;
  }

  draw(ctx: CanvasRenderingContext2D) {
    const drawHeight = this.isSliding ? this.height / 2 : this.height;
    const drawY = this.isSliding ? this.y + this.height / 2 : this.y;
    
    ctx.fillStyle = '#0ff'; // Neon Cyan
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#0ff';
    ctx.fillRect(this.x, drawY, this.width, drawHeight);
    ctx.shadowBlur = 0;
  }
}
