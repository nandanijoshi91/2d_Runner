import { Component, ElementRef, HostListener, OnInit, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameEngine } from '../../game-engine/game-engine';
import { SoundService } from '../../services/sound.service';
import { AnimationService } from '../../services/animation.service';
import { ApiService } from '../../services/api.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-game',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './game.html'
})
export class GameComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('gameCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  @HostListener('window:resize')
  onResize() {
    this.handleResize();
  }

  engine!: GameEngine;
  score: number = 0;
  distance: number = 0;
  highScore: number = 0;
  isPaused: boolean = false;

  isShieldActive: boolean = false;
  isDoubleScoreActive: boolean = false;
  isSlowMotionActive: boolean = false;

  private sessionId!: string;

  constructor(
    private sound: SoundService,
    private animation: AnimationService,
    private api: ApiService,
    private router: Router
  ) { }

  ngOnInit() {
    this.highScore = Number(localStorage.getItem('highScore')) || 0;
  }

  ngAfterViewInit() {
    this.initGame();
    setTimeout(() => this.handleResize(), 0);
  }

  private handleResize() {
    if (!this.canvasRef) return;
    const canvas = this.canvasRef.nativeElement;
    const container = canvas.parentElement;
    if (container) {
      const width = container.clientWidth;
      const height = container.clientHeight;
      
      if (this.engine) {
        this.engine.resize(width, height);
      } else {
        canvas.width = width;
        canvas.height = height;
      }
    }
  }

  ngOnDestroy() {
    if (this.engine) this.engine.pause();
    this.sound.stopBgm();
    this.stopVoiceInterval();
  }

  initGame() {
    const canvas = this.canvasRef.nativeElement;
    const configId = Number(localStorage.getItem('selectedConfigId')) || 1;

    this.api.getConfig(configId).subscribe({
      next: (config) => {
        this.initializeWithConfig(canvas, config, configId);
      },
      error: (err) => {
        console.error('Failed to load config, using defaults:', err);
        const defaultConfig = { base_speed: 5, max_speed: 20, acceleration: 0.001, spawn_frequency: 1000 };
        this.initializeWithConfig(canvas, defaultConfig, configId);
      }
    });
  }

  private initializeWithConfig(canvas: HTMLCanvasElement, config: any, configId: number) {
    this.engine = new GameEngine(
      canvas,
      config,
      (finalScore: number) => this.onGameOver(finalScore),
      (currentScore: number, states: any) => {
        this.score = currentScore;
        this.distance = Math.floor(this.engine.distance);
        this.isShieldActive = states.shield;
        this.isDoubleScoreActive = states.multiplier > 1;
      }
    );

    const userId = Number(localStorage.getItem('userId')) || 1;
    this.api.startSession({ user_id: userId, config_id: configId }).subscribe({
      next: (res) => {
        this.sessionId = res.id;
        this.engine.start();
        this.sound.playBgm();
        this.sound.playSFX('start');
        this.sound.playSFX('voice');
        this.startVoiceInterval();
        this.animation.animateScreenEntrance('.hud');
      },
      error: (err) => {
        console.warn('Session could not be started on server, playing in offline mode');
        this.engine.start();
        this.sound.playBgm();
        this.sound.playSFX('start');
        this.sound.playSFX('voice');
        this.startVoiceInterval();
        this.animation.animateScreenEntrance('.hud');
      }
    });
  }

  private voiceInterval: any;
  private startVoiceInterval() {
    this.stopVoiceInterval();
    this.voiceInterval = setInterval(() => {
      if (!this.isPaused && this.engine && !this.engine.isGameOver) {
        this.sound.playSFX('voice');
      }
    }, 15000); // Every 15 seconds
  }

  private stopVoiceInterval() {
    if (this.voiceInterval) {
      clearInterval(this.voiceInterval);
      this.voiceInterval = null;
    }
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyDown(event: KeyboardEvent) {
    if (event.code === 'Escape') {
      this.isPaused ? this.resume() : this.pause();
      return;
    }

    if (this.isPaused || !this.engine) return;

    if (event.code === 'KeyP') {
      this.pause();
    } else {
      const prevLane = this.engine.player.lane;
      this.engine.handleInput(event.key);
      if (['ArrowUp', ' '].includes(event.key)) {
        this.sound.playSFX('jump');
      } else if (['ArrowLeft', 'ArrowRight'].includes(event.key) && this.engine.player.lane !== prevLane) {
        this.sound.playSFX('move');
      }
    }
  }

  handleTouch(event: TouchEvent) {
    if (this.isPaused) return;
    // Basic touch to jump
    this.engine.player.jump();
    this.sound.playSFX('jump');
  }

  pause() {
    this.isPaused = true;
    this.engine.pause();
    this.sound.stopBgm();
  }

  resume() {
    this.isPaused = false;
    this.engine.resume();
    this.sound.playBgm();
  }

  quit() {
    this.router.navigate(['/']);
  }

  onGameOver(finalScore: number) {
    this.sound.stopBgm();
    this.stopVoiceInterval();
    this.sound.playSFX('collision');

    if (finalScore > this.highScore) {
      this.highScore = finalScore;
      localStorage.setItem('highScore', finalScore.toString());
    }

    if (!this.sessionId) {
      console.warn('No active session to save score. Playing in offline mode.');
      localStorage.setItem('lastScore', finalScore.toString());
      this.router.navigate(['/game-over']);
      return;
    }

    // Save score to backend only if session exists
    this.api.saveScore({
      session_id: this.sessionId,
      score: finalScore,
      duration: Math.floor(this.engine.distance / this.engine.speed),
      difficulty_reached: this.engine.speed
    }).subscribe(() => {
      this.api.endSession(this.sessionId).subscribe(() => {
        localStorage.setItem('lastScore', finalScore.toString());
        this.router.navigate(['/game-over']);
      });
    });
  }

  // Mobile controls
  jump() { if (this.engine) { this.engine.player.jump(); this.sound.playSFX('jump'); } }
  slide() { if (this.engine) { this.engine.player.slide(); } }
  moveLeft() { if (this.engine) { this.engine.player.moveLeft(); this.sound.playSFX('move'); } }
  moveRight() { if (this.engine) { this.engine.player.moveRight(); this.sound.playSFX('move'); } }
}
