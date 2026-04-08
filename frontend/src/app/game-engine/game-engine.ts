import { Player } from './entities/player';
import { Obstacle, ObstacleType } from './entities/obstacle';
import { PowerUp, PowerUpType } from './entities/powerup';

export class GameEngine {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  player: Player;
  obstacles: Obstacle[] = [];
  powerUps: PowerUp[] = [];
  
  speed: number = 5;
  maxSpeed: number = 20;
  acceleration: number = 0.001;
  spawnTimer: number = 0;
  spawnFrequency: number = 1000; // in ms
  
  score: number = 0;
  distance: number = 0;
  isGameOver: boolean = false;
  isPaused: boolean = false;
  
  // Power-up States
  isShieldActive: boolean = false;
  scoreMultiplier: number = 1;
  
  lastTime: number = 0;
  onGameOver: (score: number) => void;
  onScoreUpdate: (score: number, states: any) => void;

  constructor(canvas: HTMLCanvasElement, config: any, onGameOver: (score: number) => void, onScoreUpdate: (score: number, states: any) => void) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.onGameOver = onGameOver;
    this.onScoreUpdate = onScoreUpdate;
    this.player = new Player(canvas.width, canvas.height);
    
    if (config) {
        this.speed = config.base_speed || 5;
        this.maxSpeed = config.max_speed || 20;
        this.acceleration = config.acceleration || 0.001;
        this.spawnFrequency = config.spawn_frequency || 1000;
    }
  }

  resize(width: number, height: number) {
    this.canvas.width = width;
    this.canvas.height = height;
    if (this.player) {
      this.player.canvasWidth = width;
      this.player.canvasHeight = height;
      this.player.groundY = height - 100;
    }
  }

  start() {
    this.isGameOver = false;
    this.isPaused = false;
    this.score = 0;
    this.distance = 0;
    this.speed = 5;
    this.obstacles = [];
    this.powerUps = [];
    this.spawnTimer = 0;
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  pause() {
    this.isPaused = true;
  }

  resume() {
    this.isPaused = false;
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  private loop(currentTime: number) {
    if (this.isGameOver || this.isPaused) return;

    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;

    this.update(deltaTime);
    this.draw();

    requestAnimationFrame((time) => this.loop(time));
  }

  private update(deltaTime: number) {
    // Difficulty Scaling
    const perfMultiplier = Math.min(1.5, 1 + (this.score / 5000)); // Survive longer -> faster speed up
    this.speed = Math.min(this.maxSpeed, this.speed + this.acceleration * deltaTime * perfMultiplier);
    
    this.distance += this.speed * (deltaTime / 16);
    this.score = Math.floor((this.distance / 10) * this.scoreMultiplier);
    this.onScoreUpdate(this.score, { shield: this.isShieldActive, multiplier: this.scoreMultiplier });

    this.player.update();

    // Spawning logic
    this.spawnTimer += deltaTime;
    if (this.spawnTimer > this.spawnFrequency) {
      this.spawnTimer = 0;
      this.spawnObstacle();
      if (Math.random() < 0.1) this.spawnPowerUp();
    }

    // Update and filter powerups
    this.powerUps.forEach((pu) => {
        pu.update(this.speed);
        if (this.checkCollision(this.player, pu as any)) {
            this.activatePowerUp(pu);
        }
    });
    this.powerUps = this.powerUps.filter((pu) => !pu.isOutOfBounds());

    // Update and filter obstacles
    this.obstacles.forEach((obs) => {
      obs.update(this.speed);
      if (this.checkCollision(this.player, obs)) {
        if (!this.isShieldActive) {
            this.gameOver();
        } else {
            obs.isPassed = true; // Visual flash or something?
            this.isShieldActive = false; // Consume shield
        }
      }
    });
    this.obstacles = this.obstacles.filter((obs) => !obs.isOutOfBounds() && !obs.isPassed);
    
    // AI Difficulty adjustment (frequency)
    this.spawnFrequency = Math.max(400, 1500 - (this.score / 50));
  }

  private spawnPowerUp() {
      const lane = Math.floor(Math.random() * 3);
      const type = [PowerUpType.SHIELD, PowerUpType.DOUBLE_SCORE, PowerUpType.SLOW_MOTION][Math.floor(Math.random() * 3)];
      const pu = new PowerUp(this.canvas.width, this.canvas.height, type, lane);
      pu.y = -50;
      this.powerUps.push(pu);
  }

  private activatePowerUp(pu: PowerUp) {
      pu.y = 9999; // Remove immediately
      switch(pu.type) {
          case PowerUpType.SHIELD:
              this.isShieldActive = true;
              break;
          case PowerUpType.DOUBLE_SCORE:
              this.scoreMultiplier = 2;
              setTimeout(() => this.scoreMultiplier = 1, 5000);
              break;
          case PowerUpType.SLOW_MOTION:
              const originalSpeed = this.speed;
              this.speed *= 0.5;
              setTimeout(() => this.speed = originalSpeed, 3000);
              break;
      }
  }

  private spawnObstacle() {
    const lane = Math.floor(Math.random() * 3);
    const type = Math.random() > 0.5 ? ObstacleType.JUMPABLE : ObstacleType.SLIDABLE;
    this.obstacles.push(new Obstacle(this.canvas.width, this.canvas.height, this.speed, type, lane));
  }

  private checkCollision(player: Player, obs: Obstacle): boolean {
    if (player.lane !== obs.lane) return false;

    const pY = player.isSliding ? player.y + player.height / 2 : player.y;
    const pHeight = player.isSliding ? player.height / 2 : player.height;

    // AABB collision detection
    return (
      player.x < obs.x + obs.width &&
      player.x + player.width > obs.x &&
      pY < obs.y + obs.height &&
      pY + pHeight > obs.y
    );
  }

  private gameOver() {
    this.isGameOver = true;
    this.onGameOver(this.score);
  }

  private draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Background (simple lane lines)
    this.drawBackground();

    this.player.draw(this.ctx);
    this.obstacles.forEach((obs) => obs.draw(this.ctx));
    this.powerUps.forEach((pu) => pu.draw(this.ctx));
    
    if (this.isShieldActive) {
        this.ctx.strokeStyle = '#00f';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.arc(this.player.x + this.player.width/2, this.player.y + this.player.height/2, this.player.height/1.5, 0, Math.PI*2);
        this.ctx.stroke();
    }
  }

  private drawBackground() {
    this.ctx.save();
    
    // Draw Dark Gradient Floor
    const floorGrad = this.ctx.createLinearGradient(0, this.canvas.height / 2, 0, this.canvas.height);
    floorGrad.addColorStop(0, '#0a0a0a');
    floorGrad.addColorStop(1, '#1b0033');
    this.ctx.fillStyle = floorGrad;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Grid System
    const laneWidth = 100;
    const startX = this.canvas.width / 2 - laneWidth * 1.5;
    const spacing = 100;
    const offset = (this.distance % spacing);

    // Horizontal grid lines (Floor)
    this.ctx.strokeStyle = '#7a00ff'; // Neon Purple
    this.ctx.lineWidth = 1;
    this.ctx.globalAlpha = 0.5;
    for (let y = offset; y < this.canvas.height; y += spacing) {
        this.ctx.beginPath();
        this.ctx.moveTo(startX - 500, y);
        this.ctx.lineTo(startX + (laneWidth * 3) + 500, y);
        this.ctx.stroke();
    }

    // Vertical Lane Lines (Glow)
    this.ctx.globalAlpha = 1;
    for (let i = 0; i <= 3; i++) {
        const x = startX + i * laneWidth;
        this.ctx.strokeStyle = i === 1 || i === 2 ? '#ff00c8' : '#00f0ff'; // Magenta / Cyan
        this.ctx.shadowBlur = 10;
        this.ctx.shadowColor = this.ctx.strokeStyle as string;
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(x, 0);
        this.ctx.lineTo(x, this.canvas.height);
        this.ctx.stroke();
    }
    
    this.ctx.restore();
    this.ctx.shadowBlur = 0;
  }

  handleInput(key: string) {
    switch (key) {
      case 'ArrowLeft': this.player.moveLeft(); break;
      case 'ArrowRight': this.player.moveRight(); break;
      case ' ': 
      case 'Spacebar':
      case 'ArrowUp': this.player.jump(); break;
      case 'ArrowDown': this.player.slide(); break;
    }
  }
}
