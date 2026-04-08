import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AnimationService } from '../../services/animation.service';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-start',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './start.html',
  styles: [`
    .start-screen {
        height: 100vh;
        width: 100vw;
        background: radial-gradient(circle at center, #1a1a1a 0%, #000 100%);
        overflow: hidden;
    }
    
    .difficulty-selector {
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(0, 255, 255, 0.2);
    }
    
    .difficulty-selector .btn {
        font-size: 0.7rem;
        background: transparent;
        color: #fff;
        border-color: rgba(255, 255, 255, 0.1);
    }
    
    .difficulty-selector .btn.active {
        background: #0ff;
        color: #000;
        box-shadow: 0 0 10px #0ff;
    }
  `]
})
export class StartComponent implements OnInit {
    configs: any[] = [];
    selectedConfigId: number = 1;

    constructor(
        private router: Router, 
        private animation: AnimationService,
        private api: ApiService
    ) {}

    ngOnInit() {
        this.loadConfigs();
        this.animation.animateScreenEntrance('.logo-container');
        this.animation.animateScreenEntrance('.menu-container');
    }

    loadConfigs() {
        this.api.getConfigs().subscribe(res => {
            this.configs = res;
            if (this.configs.length > 0) {
                this.selectedConfigId = this.configs[0].id;
            }
        });
    }

    startGame() {
        localStorage.setItem('selectedConfigId', this.selectedConfigId.toString());
        this.router.navigate(['/game']);
    }

    viewLeaderboard() {
        this.router.navigate(['/leaderboard']);
    }
}
