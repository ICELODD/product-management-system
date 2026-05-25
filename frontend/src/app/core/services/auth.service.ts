import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, throwError } from 'rxjs';
import { AuthResponse, User } from '../models/auth';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly apiUrl = 'https://localhost:7278/api/auth';

  // Signals for auth state
  readonly currentUserSignal = signal<User | null>(null);
  readonly isAuthenticated = computed(() => this.currentUserSignal() !== null);
  readonly isAdmin = computed(() => this.currentUserSignal()?.role === 'Admin');

  constructor() {
    this.loadUserFromStorage();
  }

  get accessToken(): string | null {
    return localStorage.getItem('access_token');
  }

  get refreshTokenValue(): string | null {
    return localStorage.getItem('refresh_token');
  }

  login(username: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { username, password }).pipe(
      tap(response => this.handleAuthSuccess(response))
    );
  }

  refreshToken(): Observable<AuthResponse> {
    const token = this.refreshTokenValue;
    if (!token) {
      this.logout();
      return throwError(() => new Error('No refresh token available'));
    }

    return this.http.post<AuthResponse>(`${this.apiUrl}/refresh`, { refreshToken: token }).pipe(
      tap({
        next: (response) => this.handleAuthSuccess(response),
        error: (err) => {
          console.error('Refresh token failed:', err);
          this.logout();
        }
      })
    );
  }

  logout(): void {
    const token = this.refreshTokenValue;
    if (token) {
      // Best effort logout on server
      this.http.post(`${this.apiUrl}/logout`, { refreshToken: token }).subscribe({
        next: () => {},
        error: () => {}
      });
    }

    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('username');
    localStorage.removeItem('role');
    this.currentUserSignal.set(null);
    this.router.navigate(['/login']);
  }

  private handleAuthSuccess(response: AuthResponse): void {
    localStorage.setItem('access_token', response.accessToken);
    localStorage.setItem('refresh_token', response.refreshToken);
    localStorage.setItem('username', response.username);
    localStorage.setItem('role', response.role);

    this.currentUserSignal.set({
      id: 0,
      username: response.username,
      role: response.role
    });
  }

  private loadUserFromStorage(): void {
    const username = localStorage.getItem('username');
    const role = localStorage.getItem('role');
    const token = localStorage.getItem('access_token');

    if (username && role && token) {
      this.currentUserSignal.set({
        id: 0,
        username,
        role
      });
    }
  }
}
