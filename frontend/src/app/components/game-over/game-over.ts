import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AnimationService } from '../../services/animation.service';

@Component({
  selector: 'app-game-over',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './game-over.html',
  styles: [`
    .game-over-screen {
        height: 100vh;
        width: 100vw;
        background: radial-gradient(circle at center, #1a1a1a 0%, #000 100%);
        overflow: hidden;
    }
    
    .border-magenta {
        border: 2px solid #f0f;
        box-shadow: 0 0 15px rgba(240, 0, 240, 0.4);
    }
    
    h2 { font-size: 3rem; font-weight: 700; }
  `]
})
export class GameOverComponent implements OnInit {
    lastScore: number = 0;
    highScore: number = 0;

    constructor(private router: Router, private animation: AnimationService) {}

    ngOnInit() {
        this.lastScore = Number(localStorage.getItem('lastScore')) || 0;
        this.highScore = Number(localStorage.getItem('highScore')) || 0;
        
        this.animation.animateGameOver('.header-container');
        this.animation.animateScreenEntrance('.scores-container');
        this.animation.animateScreenEntrance('.actions-container');
    }

    restart() {
        this.router.navigate(['/game']);
    }

    mainMenu() {
        this.router.navigate(['/']);
    }
}
