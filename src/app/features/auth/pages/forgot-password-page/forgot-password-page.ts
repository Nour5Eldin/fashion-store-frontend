import { Component, OnInit, OnDestroy } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import { Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";
import { AuthService } from "../../../../core/services/auth.service";
import { NotificationService } from "../../../../core/services/notification.service";

type Step = "mobile" | "otp" | "reset" | "done";

@Component({
  selector: "app-forgot-password-page",
  standalone: false,
  templateUrl: "./forgot-password-page.html",
  styleUrls: ["./forgot-password-page.scss"],
})
export class ForgotPasswordPage implements OnInit, OnDestroy {

  step: Step = "mobile";
  loading = false;
  error = "";
  mobile = "";
  showPassword = false;
  showConfirm = false;

  // OTP
  otp: string[] = ["", "", "", "", "", ""];
  otpCountdown = 60;
  private timer: any;

  mobileForm!: FormGroup;
  resetForm!: FormGroup;

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private authApi: AuthService,
    private notification: NotificationService,
    private router: Router,
  ) { }

  ngOnInit(): void {
    this.mobileForm = this.fb.group({
      mobile: ["", [
        Validators.required,
        Validators.pattern(/^\+[1-9]\d{6,14}$/),
      ]],
    });

    this.resetForm = this.fb.group({
      newPassword: ["", [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-zA-Z])(?=.*\d)/),
      ]],
      confirmPassword: ["", [Validators.required]],
    });
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ─── Step 1: Send OTP ─────────────────────────────────────────────────────

  onSendOtp(): void {
    if (this.mobileForm.invalid) {
      this.mobileForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error = "";
    this.mobile = this.mobileForm.value.mobile;

    this.authApi.forgotPassword(this.mobile)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.loading = false;
          this.step = "otp";
          this.startCountdown();
        },
        error: err => {
          this.loading = false;
          this.error = err.error?.message || "Failed to send OTP.";
        },
      });
  }

  // ─── OTP Input ────────────────────────────────────────────────────────────

  onOtpInput(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    const val = input.value.replace(/\D/g, "").slice(-1);
    this.otp[index] = val;

    if (val && index < 5) {
      const next = document.getElementById(`otp-${index + 1}`);
      next?.focus();
    }
  }

  onOtpKeydown(event: KeyboardEvent, index: number): void {
    if (event.key === "Backspace" && !this.otp[index] && index > 0) {
      const prev = document.getElementById(`otp-${index - 1}`);
      prev?.focus();
    }
  }

  onOtpPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const pasted = event.clipboardData?.getData("text").replace(/\D/g, "").slice(0, 6) || "";
    pasted.split("").forEach((ch, i) => {
      if (i < 6) this.otp[i] = ch;
    });
  }

  get otpValue(): string { return this.otp.join(""); }

  startCountdown(): void {
    this.otpCountdown = 60;
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      this.otpCountdown--;
      if (this.otpCountdown <= 0) clearInterval(this.timer);
    }, 1000);
  }

  resendOtp(): void {
    if (this.otpCountdown > 0) return;
    this.onSendOtp();
  }

  // ─── Step 2: Verify OTP ───────────────────────────────────────────────────

  onVerifyOtp(): void {
    if (this.otpValue.length < 6) {
      this.error = "Please enter the 6-digit code.";
      return;
    }

    this.loading = true;
    this.error = "";

    this.authApi.verifyOtp(this.mobile, this.otpValue)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => { this.loading = false; this.step = "reset"; },
        error: err => {
          this.loading = false;
          this.error = err.error?.message || "Invalid OTP.";
        },
      });
  }

  // ─── Step 3: Reset Password ───────────────────────────────────────────────

  onResetPassword(): void {
    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    }

    const { newPassword, confirmPassword } = this.resetForm.value;

    if (newPassword !== confirmPassword) {
      this.error = "Passwords do not match.";
      return;
    }

    this.loading = true;
    this.error = "";

    this.authApi.resetPassword({
      mobile: this.mobile,
      otp: this.otpValue,
      newPassword,
      confirmPassword,
    }).pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => { this.loading = false; this.step = "done"; },
        error: err => {
          this.loading = false;
          this.error = err.error?.message || "Failed to reset password.";
        },
      });
  }

  goToLogin(): void {
    this.router.navigate(["/auth/login"]);
  }

  f(form: FormGroup, name: string) { return form.get(name); }
}