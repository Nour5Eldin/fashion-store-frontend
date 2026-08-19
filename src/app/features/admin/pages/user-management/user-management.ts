import { Component, OnInit, OnDestroy } from "@angular/core";
import { Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";
import { AdminUserService } from "../../services/admin-user.service";
import { NotificationService } from "../../../../core/services/notification.service";
import { User, PaginatedResponse } from "../../../../core/models/api-response.model";

@Component({
  selector: "app-user-management",
  standalone: false,
  templateUrl: "./user-management.html",
  styleUrls: ["./user-management.scss"],
})
export class UserManagement implements OnInit, OnDestroy {

  users: User[] = [];
  pagination: Partial<PaginatedResponse<User>> = {};
  loading = true;

  filters = { page: 1, role: "", isActive: "", search: "" };

  private destroy$ = new Subject<void>();

  constructor(
    private userSvc: AdminUserService,
    private notify: NotificationService,
  ) { }

  ngOnInit(): void { this.load(); }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  load(): void {
    this.loading = true;
    const opts: any = { page: this.filters.page, limit: 20 };
    if (this.filters.role) opts.role = this.filters.role;
    if (this.filters.isActive !== "") opts.isActive = this.filters.isActive;
    if (this.filters.search) opts.search = this.filters.search;

    this.userSvc.getUsers(opts)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: res => {
          this.users = res.data?.data || [];
          this.pagination = res.data || {};
          this.loading = false;
        },
        error: () => {
          this.users = [];
          this.loading = false;
        },
      });
  }

  onToggleActive(user: User): void {
    this.userSvc.toggleActive(user._id, !user.isActive)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: res => {
          this.users = this.users.map(u =>
            u._id === user._id ? res.data : u
          );
          this.notify.success(`User ${res.data.isActive ? "activated" : "deactivated"}.`);
        },
        error: err => this.notify.error(err.error?.message || "Failed."),
      });
  }

  onPageChange(page: number): void {
    this.filters.page = page;
    this.load();
  }

  getInitial(name: string): string {
    return name?.charAt(0)?.toUpperCase() || "?";
  }
}
