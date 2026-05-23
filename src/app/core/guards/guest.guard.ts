import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { AppState, selectIsLoggedIn } from '../../store/app.state';
import { map, Observable, take } from 'rxjs';

@Injectable({ providedIn: "root" })
export class GuestGuard implements CanActivate {
  constructor(private store: Store<AppState>, private router: Router) { }
  canActivate(): Observable<boolean> {
    return this.store.select(selectIsLoggedIn).pipe(
      take(1), map(isLoggedIn => {
        if (!isLoggedIn) return true;
        this.router.navigate(["/"]);
        return false;
      })
    )
  }

}
