import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { API } from "../config/api.config";
import { ApiResponse, AuthResult, User } from "../models/api-response.model";

@Injectable({ providedIn: "root" })
export class AuthService {

  constructor(private http: HttpClient) { }

  register(data: {
    name: string;
    mobile: string;
    email?: string;
    password: string;
    confirmPassword: string;
    gender: string;
    emailConsent?: boolean;
    guestCart?: any[];
  }): Observable<ApiResponse<AuthResult>> {
    return this.http.post<ApiResponse<AuthResult>>(
      API.AUTH.REGISTER, data
    );
  }

  login(data: {
    mobile: string;
    password: string;
    guestCart?: any[];
  }): Observable<ApiResponse<AuthResult>> {
    return this.http.post<ApiResponse<AuthResult>>(
      API.AUTH.LOGIN, data
    );
  }

  getMe(): Observable<User> {
    return this.http.get<ApiResponse<User>>(
      API.AUTH.ME
    ).pipe(map(res => res.data));
  }

  updateProfile(data: {
    name?: string;
    email?: string;
    gender?: string;
    emailConsent?: boolean;
  }): Observable<User> {
    return this.http.patch<ApiResponse<User>>(
      API.AUTH.PROFILE,
      data
    ).pipe(map(res => res.data));
  }

  changePassword(data: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }): Observable<void> {
    return this.http.patch<ApiResponse<null>>(
      API.AUTH.CHANGE_PASSWORD,
      data
    ).pipe(map(() => void 0));
  }

  uploadAvatar(file: File): Observable<User> {
    const formData = new FormData();
    formData.append("avatar", file);
    return this.http.post<ApiResponse<User>>(
      API.AUTH.AVATAR,
      formData
    ).pipe(map(res => res.data));
  }

  removeAvatar(): Observable<User> {
    return this.http.delete<ApiResponse<User>>(
      API.AUTH.AVATAR
    ).pipe(map(res => res.data));
  }

  forgotPassword(mobile: string): Observable<{ otp?: string }> {
    return this.http.post<ApiResponse<{ otp?: string }>>(
      API.AUTH.FORGOT_PASSWORD,
      { mobile }
    ).pipe(map(res => res.data));
  }

  verifyOtp(mobile: string, otp: string): Observable<{ verified: boolean }> {
    return this.http.post<ApiResponse<{ verified: boolean }>>(
      API.AUTH.VERIFY_OTP,
      { mobile, otp }
    ).pipe(map(res => res.data));
  }

  resetPassword(data: {
    mobile: string;
    otp: string;
    newPassword: string;
    confirmPassword: string;
  }): Observable<void> {
    return this.http.post<ApiResponse<null>>(
      API.AUTH.RESET_PASSWORD,
      data
    ).pipe(map(() => void 0));
  }
}