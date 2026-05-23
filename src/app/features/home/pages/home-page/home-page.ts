import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';


interface Slide {
  image: string; label: string;
  title: string; description: string;
  cta: string; link: string;
}

@Component({
  selector: 'app-home-page',
  standalone: false,
  templateUrl: './home-page.html',
  styleUrls: ['./home-page.scss'],
})
export class HomePage implements OnInit, OnDestroy {

  slides: Slide[] = [
    {
      image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1400',
      label: "Women's Collection",
      title: "Elevate Your Everyday",
      description: "Our latest minimalist silhouettes designed for the modern lifestyle.",
      cta: "SHOP WOMEN", link: "/products"
    },
    {
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1400',
      label: "Men's Collection",
      title: "Refined Tailoring",
      description: "Bridging traditional craftsmanship and contemporary silhouette.",
      cta: "SHOP MEN", link: "/products"
    },
  ];

  currentSlide = 0;
  private slideInterval: any;

  // Dynamic campaign banner properties
  campaignTag = 'LIMITED EDITION';
  campaignTitle = 'Summer Collection 2026';
  campaignDescription = 'Discover the essence of summer with our meticulously curated pieces, crafted for sun-drenched days and warm evenings.';
  campaignBtnText = 'EXPLORE CAMPAIGN';
  campaignBtnLink = '/products';

  newArrivals: any[] = [];
  bestSellers: any[] = [];
  testimonials: any[] = [];
  newArrivalsLoading = true;
  bestSellersLoading = true;

  private base = environment.apiUrl;

  constructor(private http: HttpClient, private router: Router) { }

  ngOnInit(): void {
    this.startAutoSlide();
    this.loadNewArrivals();
    this.loadBestSellers();
    this.loadTestimonials();
    this.loadDynamicContent();
  }

  ngOnDestroy(): void { clearInterval(this.slideInterval); }

  startAutoSlide(): void {
    this.slideInterval = setInterval(() => this.nextSlide(), 5000);
  }

  nextSlide(): void {
    this.currentSlide = (this.currentSlide + 1) % this.slides.length;
  }

  prevSlide(): void {
    this.currentSlide = (this.currentSlide - 1 + this.slides.length) % this.slides.length;
  }

  goToSlide(i: number): void { this.currentSlide = i; }

  navigateToCategory(slug: string): void {
    this.router.navigate(['/products'], { queryParams: { categorySlug: slug } });
  }

  goToProduct(slug: string): void {
    this.router.navigate(['/products', slug]);
  }

  getStars(n: number): number[] { return Array(n).fill(0); }

  private loadNewArrivals(): void {
    this.http.get<any>(`${this.base}/products/new-arrivals?limit=4`)
      .subscribe({
        next: r => { this.newArrivals = r.data; this.newArrivalsLoading = false; },
        error: () => { this.newArrivalsLoading = false; }
      });
  }

  private loadBestSellers(): void {
    this.http.get<any>(`${this.base}/products/best-sellers?limit=4`)
      .subscribe({
        next: r => { this.bestSellers = r.data; this.bestSellersLoading = false; },
        error: () => { this.bestSellersLoading = false; }
      });
  }

  private loadTestimonials(): void {
    this.http.get<any>(`${this.base}/testimonials`)
      .subscribe({
        next: r => { this.testimonials = (r.data || []).slice(0, 3); },
        error: () => { }
      });
  }

  private loadDynamicContent(): void {
    this.http.get<any>(`${this.base}/content/slides`)
      .subscribe({
        next: r => {
          if (r.data && r.data.length > 0) {
            this.slides = r.data;
            this.currentSlide = 0;
          }
        },
        error: () => console.warn("Could not load dynamic slides, using premium static fallbacks.")
      });

    this.http.get<any>(`${this.base}/content/campaign`)
      .subscribe({
        next: r => {
          if (r.data) {
            this.campaignTag = r.data.campaignTag;
            this.campaignTitle = r.data.campaignTitle;
            this.campaignDescription = r.data.campaignDescription;
            this.campaignBtnText = r.data.campaignBtnText;
            this.campaignBtnLink = r.data.campaignBtnLink;
          }
        },
        error: () => console.warn("Could not load dynamic campaign, using premium static fallbacks.")
      });
  }
}