import { Routes } from '@angular/router';
import { StartComponent } from './components/start/start';
import { GameComponent } from './components/game/game';
import { GameOverComponent } from './components/game-over/game-over';
import { LeaderboardComponent } from './components/leaderboard/leaderboard';

export const routes: Routes = [
    { path: '', component: StartComponent },
    { path: 'game', component: GameComponent },
    { path: 'game-over', component: GameOverComponent },
    { path: 'leaderboard', component: LeaderboardComponent },
    { path: '**', redirectTo: '' }
];
