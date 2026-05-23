import { Component } from "@angular/core";
import { Store } from "@ngrx/store";
import { AppState } from "../../../../store/app.state";
import { logout } from "../../../../store/auth/auth.actions";

@Component({
  selector: "app-admin-sidebar",
  standalone: false,
  templateUrl: "./sidebar.html",
  styleUrls: ["./sidebar.scss"],
})
export class AdminSidebar {

  navItems = [
    { icon: "📊", label: "Dashboard", route: "/admin/dashboard" },
    { icon: "👕", label: "Products", route: "/admin/products" },
    { icon: "📂", label: "Categories", route: "/admin/categories" },
    { icon: "📦", label: "Orders", route: "/admin/orders" },
    { icon: "⭐", label: "Testimonials", route: "/admin/testimonials" },
    { icon: "💬", label: "Reviews", route: "/admin/reviews" },
    { icon: "🖥️", label: "Content Mgmt", route: "/admin/content" },
    { icon: "🔍", label: "Review Analytics", route: "/admin/review-analytics" },
    { icon: "📈", label: "Sales Reports", route: "/admin/reports" },
  ];

  constructor(private store: Store<AppState>) { }

  onLogout(): void {
    this.store.dispatch(logout());
  }
}
