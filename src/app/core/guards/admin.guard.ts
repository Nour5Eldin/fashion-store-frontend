import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { Store } from '@ngrx/store';
import { AppState, selectIsAdmin } from '../../store/app.state';
import { map, Observable, take } from 'rxjs';

@Injectable({ providedIn: "root" })
export class AdminGuard implements CanActivate{
  constructor(private store: Store<AppState>, private router: Router) { }
  canActivate(): Observable<boolean> {
    return this.store.select(selectIsAdmin).pipe(
      take(1),
      map(isAdmin => {
        if (isAdmin) return true;
        this.router.navigate(["/"])
        return false;
      })
      
    );
  }
    
  }