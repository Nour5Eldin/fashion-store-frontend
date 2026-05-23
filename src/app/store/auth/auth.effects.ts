import { inject, Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { Router } from "@angular/router";
import { HttpClient } from "@angular/common/http";
import { of } from "rxjs";
import { switchMap, map, catchError, tap } from "rxjs/operators";
import * as AuthActions from "./auth.actions";
import { TokenStorageService } from "../../core/services/token-storage.service";
import { NotificationService } from "../../core/services/notification.service";
import { API } from "../../core/config/api.config";
import { ApiResponse, AuthResult, User } from "../../core/models/api-response.model";

@Injectable()
export class AuthEffects {
    private actions$ = inject(Actions);
    private http = inject(HttpClient);
    private tokenStorage = inject(TokenStorageService);
    private notification = inject(NotificationService);
    private router = inject(Router);
    constructor() { }
    
    register$ = createEffect(() => {
        return this.actions$.pipe(
            ofType(AuthActions.register),
            switchMap(action => {
                const { type, ...body } = action;
                return this.http.post<ApiResponse<AuthResult>>(
                    API.AUTH.REGISTER, body
                ).pipe(
                    map(res => {
                        this.saveTokens(res.data);
                        return AuthActions.registerSuccess({ result: res.data });
                    }),
                    catchError(err => of(
                        AuthActions.registerFailure({
                            error: err.error?.message || "Registration failed."
                        })
                    ))
                );
            })
        )
    });

    registerSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.registerSuccess),
            tap(() => {
                this.notification.success("Welcome! Account created successfully.");
                this.router.navigate(["/"]);
            })
        ),
        { dispatch: false }
    );

    login$ = createEffect(() => {
        return this.actions$.pipe(
            ofType(AuthActions.login),
            switchMap(action => {
                const { type, ...body } = action;
                return this.http.post<ApiResponse<AuthResult>>(
                    API.AUTH.LOGIN, body
                ).pipe(
                    map(res => {
                        this.saveTokens(res.data);
                        return AuthActions.loginSuccess({ result: res.data });
                    }),
                    catchError(err => of(
                        AuthActions.loginFailure({
                            error: err.error?.message || "Login failed."
                        })
                    ))
                );
            })
        )
    });

    loginSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.loginSuccess),
            tap(() => {
                this.notification.success("Welcome back!");
                const returnUrl = history.state?.returnUrl || "/";
                this.router.navigate([returnUrl]);
            })
        ),
        { dispatch: false }
    );

    logout$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.logout),
            tap(() => {
                this.tokenStorage.clearAll();
                this.notification.info("You have been logged out.");
                this.router.navigate(["/"]);
            })
        ),
        { dispatch: false }
    );

    loadUser$ = createEffect(() => {
        return this.actions$.pipe(
            ofType(AuthActions.loadUser),
            switchMap(() => {
                const token = this.tokenStorage.getAccessToken();
                if (!token) {
                    return of(AuthActions.loadUserFailure());
                }
                return this.http.get<ApiResponse<User>>(API.AUTH.ME).pipe(
                    map(res => AuthActions.loadUserSuccess({ user: res.data })),
                    catchError(() => of(AuthActions.loadUserFailure()))
                );
            })
        )
    });

    private saveTokens(result: AuthResult): void {
        this.tokenStorage.setAccessToken(result.tokens.accessToken);
        this.tokenStorage.setRefreshToken(result.tokens.refreshToken);
        this.tokenStorage.setUser(result.user);
    }
}