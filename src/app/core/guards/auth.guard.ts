import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, GuardResult, MaybeAsync, Router, RouterStateSnapshot } from '@angular/router';
import { AppState, selectIsLoggedIn } from '../../store/app.state';
import { Store } from '@ngrx/store';
import { map, Observable, take } from 'rxjs';

@Injectable({ providedIn: "root" })
export class AuthGuard implements CanActivate {
  constructor(private store: Store<AppState>,
    private router: Router
  ){}
  canActivate(_route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {
    return this.store.select(selectIsLoggedIn).pipe(
      take(1), map(isLoggedIn => {
        if (isLoggedIn) return true;
        this.router.navigate(["/auth/login"], {
          state: { returnUrl: state.url },
        });
        return false;
      })
    )
  }
  
}
