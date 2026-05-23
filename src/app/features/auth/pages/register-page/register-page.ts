import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators, AbstractControl } from "@angular/forms";
import { Store } from "@ngrx/store";
import { AppState } from "../../../../store/app.state";
import { register } from "../../../../store/auth/auth.actions";
import { selectAuthLoading, selectAuthError } from "../../../../store/auth/auth.selectors";

@Component({
  selector: "app-register-page",
  standalone: false,
  templateUrl: "./register-page.html",
  styleUrls: ["./register-page.scss"],
})
export class RegisterPage implements OnInit {
  form!: FormGroup;
  showPassword = false;
  loading$: any;
  error$: any;

  constructor(
    private fb: FormBuilder,
    private store: Store<AppState>,
  ) { }

  ngOnInit(): void {
    this.loading$ = this.store.select(selectAuthLoading);
    this.error$ = this.store.select(selectAuthError);

    this.form = this.fb.group({
      name: ["", [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(60),
      ]],
      email: ["", [Validators.required, Validators.email]],
      password: ["", [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-zA-Z])(?=.*\d)/),
      ]],
      confirmPassword: ["", [Validators.required]],
      agreeToTerms: [false, Validators.requiredTrue]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(group: AbstractControl) {
    const pw = group.get("password")?.value;
    const cpw = group.get("confirmPassword")?.value;
    if (pw && cpw && pw !== cpw) {
      group.get("confirmPassword")?.setErrors({ mismatch: true });
    }
    return null;
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { confirmPassword, agreeToTerms, ...dto } = this.form.value;
    this.store.dispatch(register(dto));
  }

  f(name: string) { return this.form.get(name); }
  get passwordControl() { return this.form.get("password"); }
}