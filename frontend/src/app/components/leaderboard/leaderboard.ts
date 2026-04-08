import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AnimationService } from '../../services/animation.service';

@Component({
  selector: 'app-leaderboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './leaderboard.html',
  styles: [`
    .leaderboard-screen {
        height: 100vh;
        width: 100vw;
        background: radial-gradient(circle at center, #1a1a1a 0%, #000 100%);
    }
    
    .table-container {
        border: 1px solid rgba(0, 255, 255, 0.2);
    }
    
    .table-dark {
        background: transparent !important;
    }
    
    tbody tr:hover { background: rgba(0, 255, 255, 0.1) !important; }
  `]
})
export class LeaderboardComponent implements OnInit {
    topScores: any[] = [];

    constructor(private router: Router, private api: ApiService, private animation: AnimationService) {}

    ngOnInit() {
        this.api.getTopScores().subscribe(res => {
            this.topScores = res;
            this.animation.animateScreenEntrance('.table-container');
        });
    }

    mainMenu() {
        this.router.navigate(['/']);
    }
}
