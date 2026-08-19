import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { AppState, loadUser } from './store/app.state';
import { Observable } from 'rxjs';
import { map, filter, startWith } from 'rxjs/operators';
import { Router, NavigationEnd } from '@angular/router';
import { LoadingService } from './core/services/loading.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.scss'
})
export class App implements OnInit {
  isLoading$: Observable<boolean>;
  isHomePage$: Observable<boolean>;
  isAdminPage$: Observable<boolean>;

  constructor(
    private _store: Store<AppState>,
    private loadingService: LoadingService,
    private router: Router
  ) {
    this.isLoading$ = this.loadingService.isLoading$;

    const urlStream$ = this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e: NavigationEnd) => e.urlAfterRedirects)
    );

    this.isHomePage$ = urlStream$.pipe(
      map(url => url === '/' || url === ''),
      startWith(this.router.url === '/' || this.router.url === '')
    );

    this.isAdminPage$ = urlStream$.pipe(
      map(url => url.startsWith('/admin')),
      startWith(this.router.url.startsWith('/admin'))
    );
  }

  ngOnInit(): void {
    this._store.dispatch(loadUser());
  }
}

