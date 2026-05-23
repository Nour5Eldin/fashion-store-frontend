import { Component, OnInit, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { AppState, loadUser } from './store/app.state';
import { Observable } from 'rxjs';
import { LoadingService } from './core/services/loading.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.scss'
})
export class App implements OnInit {
   isLoading$: Observable<boolean>;
  constructor(private _store: Store<AppState>, private loadingService: LoadingService) {
    this.isLoading$ = this.loadingService.isLoading$;
  }
  ngOnInit(): void {
    this._store.dispatch(loadUser());
  }
}
