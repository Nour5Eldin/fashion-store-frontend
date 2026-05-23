import { Injectable } from "@angular/core";
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpErrorResponse } from "@angular/common/http";
import { Observable, throwError, BehaviorSubject } from "rxjs";
import { catchError, filter, switchMap, take } from "rxjs/operators";
import { TokenStorageService } from "../services/token-storage.service";
import { HttpClient } from "@angular/common/http";
import { API } from "../config/api.config";
import { Router } from "@angular/router";


@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  private isRefreshing = false;
  private refreshSubject = new BehaviorSubject<string | null>(null);

  constructor(
    private tokenStorage: TokenStorageService,
    private http: HttpClient,
    private router: Router,
  ) { }

  intercept(
    req: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {

    if (this.isPublicRoute(req.url)) {
      return next.handle(req);
    }

    const token = this.tokenStorage.getAccessToken();
    const authReq = token ? this.addToken(req, token) : req;

    return next.handle(authReq).pipe(
      catchError((error: HttpErrorResponse) => {

        if (error.status === 401 && !req.url.includes("/auth/refresh")) {
          return this.handle401(req, next);
        }

        return throwError(() => error);
      })
    );
  }


  private addToken(
    req: HttpRequest<unknown>,
    token: string
  ): HttpRequest<unknown> {
    return req.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    });
  }

  private handle401(
    req: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {

    if (this.isRefreshing) {
      return this.refreshSubject.pipe(
        filter(token => token !== null),
        take(1),
        switchMap(token => next.handle(this.addToken(req, token!)))
      );
    }

    this.isRefreshing = true;
    this.refreshSubject.next(null);

    const refreshToken = this.tokenStorage.getRefreshToken();

    if (!refreshToken) {
      this.logout();
      return throwError(() => new Error("No refresh token"));
    }

    return this.http.post<{ data: { accessToken: string } }>(
      API.AUTH.REFRESH,
      { refreshToken }
    ).pipe(
      switchMap(res => {
        const newToken = res.data.accessToken;
        this.tokenStorage.setAccessToken(newToken);
        this.isRefreshing = false;
        this.refreshSubject.next(newToken);
        return next.handle(this.addToken(req, newToken));
      }),
      catchError(err => {
        this.isRefreshing = false;
        this.logout();
        return throwError(() => err);
      })
    );
  }

  private isPublicRoute(url: string): boolean {
    const publicPatterns = [
      "/auth/login",
      "/auth/register",
      "/auth/forgot-password",
      "/auth/verify-otp",
      "/auth/reset-password",
      "/auth/refresh",
      "/products",
      "/categories",
      "/testimonials",
    ];
    const isGetRequest = true;
    return publicPatterns.some(p => url.includes(p));
  }

  private logout(): void {
    this.tokenStorage.clearAll();
    this.router.navigate(["/auth/login"]);
  }
}