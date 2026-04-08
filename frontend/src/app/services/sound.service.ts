import { Injectable } from '@angular/core';
import { Howl } from 'howler';

@Injectable({
  providedIn: 'root'
})
export class SoundService {
  private bgm: Howl | null = null;
  private audioCtx: AudioContext | null = null;

  constructor() {
    this.initAudioContext();
    this.initBgm();
  }

  private initAudioContext() {
    try {
      this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (e) {
      console.warn('Web Audio API not supported', e);
    }
  }

  private initBgm() {
    // Using a more robust CDN link for BGM
    this.bgm = new Howl({
      src: ['https://actions.google.com/sounds/v1/science_fiction/techno_suspense.ogg'],
      loop: true,
      volume: 0.1,
      html5: true,
      format: ['mp3']
    });
  }

  playBgm() {
    if (this.bgm) this.bgm.play();
  }

  stopBgm() {
    if (this.bgm) this.bgm.stop();
  }

  playSFX(name: string) {
    if (!this.audioCtx) return;
    
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }

    switch (name) {
      case 'jump':
        this.synthJump();
        break;
      case 'collision':
        this.synthCollision();
        break;
      case 'powerup':
        this.synthPowerup();
        break;
      case 'move':
        this.synthMove();
        break;
      case 'start':
        this.synthStart();
        break;
      case 'voice':
        this.synthVoice();
        break;
    }
  }

  private synthMove() {
    if (!this.audioCtx) return;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, this.audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, this.audioCtx.currentTime + 0.05);
    gain.gain.setValueAtTime(0.05, this.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    osc.start();
    osc.stop(this.audioCtx.currentTime + 0.1);
  }

  private synthStart() {
    if (!this.audioCtx) return;
    const now = this.audioCtx.currentTime;
    [261.63, 329.63, 392.00, 523.25].forEach((freq, i) => {
      if (!this.audioCtx) return;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.1);
      gain.gain.setValueAtTime(0, now + i * 0.1);
      gain.gain.linearRampToValueAtTime(0.1, now + (i * 0.1) + 0.05);
      gain.gain.linearRampToValueAtTime(0, now + (i * 0.1) + 0.2);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now + i * 0.1);
      osc.stop(now + (i * 0.1) + 0.2);
    });
  }

  private synthVoice() {
    if (!this.audioCtx) return;
    // Simple robotic voice synth using multiple oscillators and sharp LFO
    const now = this.audioCtx.currentTime;
    const duration = 0.5;
    
    const carrier = this.audioCtx.createOscillator();
    const modulator = this.audioCtx.createOscillator();
    const modGain = this.audioCtx.createGain();
    const gain = this.audioCtx.createGain();

    carrier.type = 'sawtooth';
    carrier.frequency.setValueAtTime(100, now);
    
    modulator.type = 'square';
    modulator.frequency.setValueAtTime(20, now);
    modGain.gain.setValueAtTime(50, now);

    modulator.connect(modGain);
    modGain.connect(carrier.frequency);
    
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.1);
    gain.gain.linearRampToValueAtTime(0, now + duration);

    carrier.connect(gain);
    gain.connect(this.audioCtx.destination);

    carrier.start(now);
    modulator.start(now);
    carrier.stop(now + duration);
    modulator.stop(now + duration);
  }

  private synthJump() {
    if (!this.audioCtx) return;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(150, this.audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, this.audioCtx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.1, this.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    osc.start();
    osc.stop(this.audioCtx.currentTime + 0.1);
  }

  private synthCollision() {
    if (!this.audioCtx) return;
    const bufferSize = this.audioCtx.sampleRate * 0.2;
    const buffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.audioCtx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1000, this.audioCtx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(100, this.audioCtx.currentTime + 0.2);
    const gain = this.audioCtx.createGain();
    gain.gain.setValueAtTime(0.2, this.audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0, this.audioCtx.currentTime + 0.2);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.audioCtx.destination);
    noise.start();
  }

  private synthPowerup() {
    if (!this.audioCtx) return;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(400, this.audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, this.audioCtx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.1, this.audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0, this.audioCtx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    osc.start();
    osc.stop(this.audioCtx.currentTime + 0.3);
  }
}
