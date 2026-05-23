import { Injectable } from "@angular/core";

@Injectable({ providedIn: "root" })
export class TokenStorageService {

  private readonly ACCESS_KEY = "fs_access_token";
  private readonly REFRESH_KEY = "fs_refresh_token";
  private readonly USER_KEY = "fs_user";

  setAccessToken(token: string): void {
    localStorage.setItem(this.ACCESS_KEY, token);
  }

  getAccessToken(): string | null {
    return localStorage.getItem(this.ACCESS_KEY);
  }

  setRefreshToken(token: string): void {
    localStorage.setItem(this.REFRESH_KEY, token);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_KEY);
  }

  setUser(user: unknown): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  getUser<T>(): T | null {
    const user = localStorage.getItem(this.USER_KEY);
    return user ? JSON.parse(user) as T : null;
  }


  clearAll(): void {
    localStorage.removeItem(this.ACCESS_KEY);
    localStorage.removeItem(this.REFRESH_KEY);
    localStorage.removeItem(this.USER_KEY);
  }

  isLoggedIn(): boolean {
    return !!this.getAccessToken();
  }
}