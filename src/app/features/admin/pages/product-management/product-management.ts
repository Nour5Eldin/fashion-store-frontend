import { Component, OnInit, OnDestroy } from "@angular/core";
import { Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";
import { AdminProductService } from "../../services/admin-product.service";
import { AdminCategoryService } from "../../services/admin-category.service";
import { NotificationService } from "../../../../core/services/notification.service";
import { Product, Category, PaginatedResponse } from "../../../../core/models/api-response.model";

@Component({
  selector: "app-product-management",
  standalone: false,
  templateUrl: "./product-management.html",
  styleUrls: ["./product-management.scss"],
})
export class ProductManagement implements OnInit, OnDestroy {

  products: Product[] = [];
  categories: Category[] = [];
  pagination: Partial<PaginatedResponse<Product>> = {};
  loading = true;
  showForm = false;
  editProduct: Product | null = null;

  filters = { page: 1, limit: 15, categoryId: "", isActive: "", search: "" };

  private destroy$ = new Subject<void>();

  constructor(
    private productSvc: AdminProductService,
    private categorySvc: AdminCategoryService,
    private notify: NotificationService,
  ) { }

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCategories(): void {
    this.categorySvc.getCategories()
      .pipe(takeUntil(this.destroy$))
      .subscribe(res => this.categories = res.data.data);
  }

  loadProducts(): void {
    this.loading = true;
    const params: any = { page: this.filters.page, limit: this.filters.limit };
    if (this.filters.categoryId) params.categoryId = this.filters.categoryId;
    if (this.filters.isActive !== "") params.isActive = this.filters.isActive;

    this.productSvc.getProducts(params)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: res => {
          this.products = res.data.data;
          this.pagination = res.data;
          this.loading = false;
        },
        error: () => { this.loading = false; },
      });
  }

  onToggleActive(product: Product): void {
    this.productSvc.toggleActive(product._id, !product.isActive)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: res => {
          this.products = this.products.map(p =>
            p._id === product._id ? res.data : p
          );
          this.notify.success(`Product ${res.data.isActive ? "activated" : "deactivated"}.`);
        },
        error: err => this.notify.error(err.error?.message || "Failed."),
      });
  }

  onDelete(id: string): void {
    if (!confirm("Delete this product?")) return;
    this.productSvc.deleteProduct(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.products = this.products.filter(p => p._id !== id);
          this.notify.success("Product deleted.");
        },
        error: err => this.notify.error(err.error?.message || "Failed."),
      });
  }

  onPageChange(page: number): void {
    this.filters.page = page;
    this.loadProducts();
  }

  openCreate(): void {
    this.editProduct = null;
    this.showForm = true;
  }

  openEdit(product: Product): void {
    this.editProduct = product;
    this.showForm = true;
  }

  onFormDone(): void {
    this.showForm = false;
    this.editProduct = null;
    this.loadProducts();
  }
}
