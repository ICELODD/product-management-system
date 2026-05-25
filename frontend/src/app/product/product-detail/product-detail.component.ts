import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DecimalPipe, DatePipe } from '@angular/common';
import { ProductService } from '../../core/services/product.service';
import { Product } from '../../core/models/product';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [RouterLink, DecimalPipe, DatePipe],
  template: `
    <div class="flex flex-col gap-6 font-sans max-w-4xl mx-auto">
      <!-- Back Button -->
      <div class="flex">
        <a
          routerLink="/products"
          class="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-4 h-4">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
          </svg>
          <span>Back to Products</span>
        </a>
      </div>

      <!-- Detail Card Container -->
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl overflow-hidden shadow-sm flex flex-col md:flex-row min-h-[400px]">
        @if (isLoading()) {
          <div class="flex-1 flex flex-col items-center justify-center p-16 gap-4">
            <svg class="animate-spin h-10 w-10 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span class="text-sm font-medium text-slate-500">Loading product details...</span>
          </div>
        } @else if (product(); as prod) {
          <!-- Left: Image Section -->
          <div class="md:w-1/2 bg-slate-50 dark:bg-slate-950/40 flex items-center justify-center p-8 border-b md:border-b-0 md:border-r border-slate-100 dark:border-slate-800/60 min-h-[300px]">
            <div class="relative w-full h-full max-w-[280px] aspect-square rounded-2xl overflow-hidden shadow-md bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center">
              @if (prod.imagePath) {
                <img [src]="'http://localhost:5042' + prod.imagePath" alt="{{ prod.name }}" class="w-full h-full object-cover" />
              } @else {
                <div class="flex flex-col items-center justify-center p-6 text-slate-400 gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-16 h-16">
                    <path stroke-linecap="round" stroke-linejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                  </svg>
                  <span class="text-xs font-semibold">No Image Available</span>
                </div>
              }
            </div>
          </div>

          <!-- Right: Details Section -->
          <div class="md:w-1/2 p-8 flex flex-col gap-6">
            <!-- Taxonomy and Name -->
            <div class="flex flex-col gap-2">
              <span class="inline-flex px-3 py-1 text-xs font-bold rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 w-max uppercase tracking-wider font-semibold">
                {{ prod.categoryName }}
              </span>
              <h2 class="text-3xl font-extrabold text-slate-950 dark:text-white leading-tight tracking-tight mt-1">{{ prod.name }}</h2>
            </div>

            <!-- Price & Stock Status -->
            <div class="flex items-center gap-6 border-y border-slate-100 dark:border-slate-800/60 py-4.5">
              <div class="flex flex-col gap-0.5">
                <span class="text-xs text-slate-400 font-bold uppercase tracking-wider">Price</span>
                <span class="text-2xl font-black text-slate-900 dark:text-white">$ {{ prod.price | number:'1.2-2' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-slate-400 font-bold uppercase tracking-wider">Availability</span>
                @if (prod.stock > 0) {
                  <span class="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 font-semibold">
                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                    <span>In Stock ({{ prod.stock }})</span>
                  </span>
                } @else {
                  <span class="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-semibold">
                    <span class="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                    <span>Out of Stock</span>
                  </span>
                }
              </div>
            </div>

            <!-- Description -->
            <div class="flex flex-col gap-2">
              <span class="text-xs text-slate-400 font-bold uppercase tracking-wider">Description</span>
              <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                {{ prod.description || 'No product description was provided.' }}
              </p>
            </div>

            <!-- Timestamps -->
            <div class="mt-auto pt-6 border-t border-slate-100 dark:border-slate-800/40 text-xs text-slate-400 flex flex-col gap-1.5">
              <span class="flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-3.5 h-3.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
                <span>Created: {{ prod.createdAt | date:'medium' }}</span>
              </span>
              <span class="flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-3.5 h-3.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
                </svg>
                <span>Last Updated: {{ prod.updatedAt | date:'medium' }}</span>
              </span>
            </div>
          </div>
        }
      </div>
    </div>
  `
})
export class ProductDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly productService = inject(ProductService);

  readonly product = signal<Product | null>(null);
  readonly isLoading = signal<boolean>(false);

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const idStr = params.get('id');
      if (idStr) {
        const id = parseInt(idStr, 10);
        this.loadProduct(id);
      }
    });
  }

  loadProduct(id: number) {
    this.isLoading.set(true);
    this.productService.getById(id).subscribe({
      next: (data) => {
        this.product.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error fetching product detail:', err);
        this.isLoading.set(false);
      }
    });
  }
}
