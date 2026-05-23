import { Component, OnInit, OnDestroy } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import { Store } from "@ngrx/store";
import { Subject } from "rxjs";
import { AppState } from "../../../../store/app.state";
import { login } from "../../../../store/auth/auth.actions";
import {
  selectAuthLoading,
  selectAuthError,
} from "../../../../store/auth/auth.selectors";

@Component({
  selector: "app-login-page",
  standalone: false,
  templateUrl: "./login-page.html",
  styleUrls: ["./login-page.scss"],
})
export class LoginPage implements OnInit, OnDestroy {

  form!: FormGroup;
  showPassword = false;
  loading$ : any;
  error$: any;

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private store: Store<AppState>,
    private router: Router,
  ) { }

  ngOnInit(): void {
    this.loading$ = this.store.select(selectAuthLoading)
    this.error$ = this.store.select(selectAuthError)
    this.form = this.fb.group({
      mobile: ["", [Validators.required, Validators.minLength(11)]],
      password: ["", [Validators.required, Validators.minLength(8)]],
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { mobile, password } = this.form.value;
    this.store.dispatch(login({ mobile, password }));
  }

  get mobileControl() { return this.form.get("mobile"); }
  get passwordControl() { return this.form.get("password"); }
}
