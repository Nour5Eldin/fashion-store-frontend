import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Subject } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { FormControl } from '@angular/forms';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-product-listing-page',
  standalone: false,
  templateUrl: './product-listing-page.html',
  styleUrls: ['./product-listing-page.scss'],
})
export class ProductListingPage implements OnInit, OnDestroy {

  products: any[] = [];
  subcategories: any[] = [];
  loading = true;
  total = 0; totalPages = 0; currentPage = 1;

  categoryTitle = ''; categoryDesc = ''; bannerImage = '';
  showFilters = false;

  filters: any = {
    categoryId: '', subCategoryId: '',
    minPrice: null, maxPrice: null,
    search: '', sortBy: 'newest',
    isSale: false,
    page: 1, limit: 20,
  };

  private destroy$ = new Subject<void>();
  private searchControl = new FormControl('');
  private base = environment.apiUrl;

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router,
  ) { }

  ngOnInit(): void {
    this.route.queryParams.pipe(takeUntil(this.destroy$)).subscribe(params => {
      this.filters.categoryId = params['categoryId'] || '';
      this.filters.subCategoryId = params['subCategoryId'] || '';
      this.filters.search = params['search'] || '';
      this.filters.sortBy = params['sortBy'] || 'newest';
      this.filters.isSale = params['filter'] === 'sale';
      this.currentPage = Number(params['page']) || 1;
      this.filters.page = this.currentPage;
      this.loadProducts();
      if (this.filters.categoryId) this.loadSubcategories();
    });

    this.searchControl.valueChanges.pipe(
      debounceTime(300), distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(() => this.applyFilters());
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }

  loadProducts(): void {
    this.loading = true;
    const params: any = {};
    if (this.filters.categoryId) params['categoryId'] = this.filters.categoryId;
    if (this.filters.subCategoryId) params['subCategoryId'] = this.filters.subCategoryId;
    if (this.filters.search) params['search'] = this.filters.search;
    if (this.filters.minPrice) params['minPrice'] = this.filters.minPrice;
    if (this.filters.maxPrice) params['maxPrice'] = this.filters.maxPrice;
    if (this.filters.sortBy) params['sortBy'] = this.filters.sortBy;
    if (this.filters.isSale) params['filter'] = 'sale';
    params['page'] = this.currentPage;
    params['limit'] = this.filters.limit;

    this.http.get<any>(`${this.base}/products`, { params }).subscribe({
      next: r => {
        this.products = r.data?.data || r.data || [];
        this.total = r.data?.total || 0;
        this.totalPages = r.data?.totalPages || 1;
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  loadSubcategories(): void {
    this.http.get<any>(`${this.base}/categories/sub`, {
      params: { categoryId: this.filters.categoryId }
    }).subscribe({ next: r => { this.subcategories = r.data || []; } });
  }

  applyFilters(): void {
    this.currentPage = 1;
    this.router.navigate([], { queryParams: this.buildQueryParams(), queryParamsHandling: 'merge' });
  }

  toggleSubcategory(id: string): void {
    this.filters.subCategoryId = this.filters.subCategoryId === id ? '' : id;
    this.applyFilters();
  }

  onSearchInput(): void { this.applyFilters(); }

  clearFilter(type: string): void {
    if (type === 'search') this.filters.search = '';
    if (type === 'price') { this.filters.minPrice = null; this.filters.maxPrice = null; }
    this.applyFilters();
  }

  clearAllFilters(): void {
    this.filters = { ...this.filters, subCategoryId: '', search: '', minPrice: null, maxPrice: null, sortBy: 'newest' };
    this.applyFilters();
  }

  goToPage(page: number): void {
    this.currentPage = page;
    this.filters.page = page;
    this.loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  goToProduct(slug: string): void { this.router.navigate(['/products', slug]); }

  get activeFilterCount(): number {
    let n = 0;
    if (this.filters.subCategoryId) n++;
    if (this.filters.search) n++;
    if (this.filters.minPrice || this.filters.maxPrice) n++;
    return n;
  }

  get activeSubcategoryName(): string {
    if (!this.filters.subCategoryId) return '';
    const sub = this.subcategories.find(s => s._id === this.filters.subCategoryId);
    return sub ? sub.title : '';
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  private buildQueryParams(): any {
    const p: any = {};
    if (this.filters.categoryId) p['categoryId'] = this.filters.categoryId;
    if (this.filters.subCategoryId) p['subCategoryId'] = this.filters.subCategoryId;
    if (this.filters.search) p['search'] = this.filters.search;
    if (this.filters.sortBy) p['sortBy'] = this.filters.sortBy;
    if (this.filters.isSale) p['filter'] = 'sale';
    if (this.filters.minPrice != null) p['minPrice'] = this.filters.minPrice;
    if (this.filters.maxPrice != null) p['maxPrice'] = this.filters.maxPrice;
    return p;
  }
}