import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  getPlayer(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/players/${id}`);
  }

  createPlayer(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/players`, data);
  }

  startSession(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/sessions/start`, data);
  }

  saveScore(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/sessions/score`, data);
  }

  endSession(sessionId: string): Observable<any> {
    return this.http.put(`${this.baseUrl}/sessions/${sessionId}/end`, {});
  }

  getTopScores(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/leaderboard/top`);
  }

  getRecentScores(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/leaderboard/recent`);
  }

  getConfigs(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/config`);
  }

  getConfig(id: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/config/${id}`);
  }
}
