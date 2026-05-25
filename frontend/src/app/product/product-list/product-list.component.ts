import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { ProductService } from '../../core/services/product.service';
import { AuthService } from '../../core/services/auth.service';
import { Product, ProductListItem, CreateProductDto } from '../../core/models/product';
import { ProductFormComponent } from '../product-form/product-form.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [RouterLink, DecimalPipe, ProductFormComponent, ConfirmDialogComponent],
  template: `
    <div class="flex flex-col gap-8 font-sans">
      <!-- Page Header -->
      <div class="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div class="flex flex-col gap-1">
          <h2 class="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Products</h2>
          <p class="text-sm text-slate-500 dark:text-slate-400">View, search, and manage your inventory items.</p>
        </div>
        @if (isAdmin()) {
          <button
            (click)="openCreateModal()"
            class="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 transition-all rounded-xl shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-4 h-4">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            <span>Add Product</span>
          </button>
        }
      </div>

      <!-- Search & Filter Controls -->
      <div class="flex flex-col sm:flex-row items-center gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-4 shadow-sm">
        <!-- Search Input -->
        <div class="relative w-full sm:max-w-md">
          <input
            type="text"
            [value]="searchQuery()"
            (input)="onSearchInput($event)"
            placeholder="Search products by name..."
            class="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 rounded-xl py-2.5 pl-10 pr-4 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm"
          />
          <div class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4.5 h-4.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.602 10.602Z" />
            </svg>
          </div>
        </div>
      </div>

      <!-- Products Grid/Table Card -->
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl overflow-hidden shadow-sm flex flex-col">
        @if (isLoading()) {
          <div class="p-16 flex flex-col items-center justify-center gap-4">
            <svg class="animate-spin h-10 w-10 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span class="text-sm font-medium text-slate-500">Loading products...</span>
          </div>
        } @else if (products().length === 0) {
          <div class="p-16 flex flex-col items-center justify-center gap-4 text-center">
            <div class="p-4 bg-indigo-50 dark:bg-indigo-950/20 rounded-full text-indigo-600 dark:text-indigo-400">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-8 h-8">
                <path stroke-linecap="round" stroke-linejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
              </svg>
            </div>
            <div class="flex flex-col gap-1">
              <h4 class="text-lg font-bold text-slate-900 dark:text-white">No products found</h4>
              <p class="text-sm text-slate-500 dark:text-slate-400 max-w-sm">
                {{ searchQuery() ? 'No products match your search query.' : 'Get started by adding your first product to the catalog.' }}
              </p>
            </div>
          </div>
        } @else {
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800/80">
                  <th class="px-6 py-4.5 text-xs font-bold tracking-wider text-slate-400 uppercase w-16">Image</th>
                  <th class="px-6 py-4.5 text-xs font-bold tracking-wider text-slate-400 uppercase">Product Name</th>
                  <th class="px-6 py-4.5 text-xs font-bold tracking-wider text-slate-400 uppercase">Category</th>
                  <th class="px-6 py-4.5 text-xs font-bold tracking-wider text-slate-400 uppercase text-right">Price</th>
                  <th class="px-6 py-4.5 text-xs font-bold tracking-wider text-slate-400 uppercase text-center">Stock</th>
                  <th class="px-6 py-4.5 text-xs font-bold tracking-wider text-slate-400 uppercase text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                @for (prod of products(); track prod.id) {
                  <tr class="hover:bg-slate-50/30 dark:hover:bg-slate-800/20 transition-colors">
                    <td class="px-6 py-3.5">
                      <div class="w-10 h-10 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 flex items-center justify-center flex-shrink-0 animate-fade-in">
                        @if (prod.imagePath) {
                          <img [src]="'http://localhost:5042' + prod.imagePath" alt="{{ prod.name }}" class="w-full h-full object-cover" />
                        } @else {
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5 text-slate-400">
                            <path stroke-linecap="round" stroke-linejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                          </svg>
                        }
                      </div>
                    </td>
                    <td class="px-6 py-3.5 text-slate-900 dark:text-white font-semibold">{{ prod.name }}</td>
                    <td class="px-6 py-3.5 text-slate-500 dark:text-slate-400">
                      <span class="inline-flex px-2 py-0.5 text-xs font-semibold rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {{ prod.categoryName }}
                      </span>
                    </td>
                    <td class="px-6 py-3.5 text-right font-bold text-slate-900 dark:text-white">$ {{ prod.price | number:'1.2-2' }}</td>
                    <td class="px-6 py-3.5 text-center">
                      @if (prod.stock > 0) {
                        <span class="inline-flex px-2.5 py-0.5 text-xs font-bold rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                          {{ prod.stock }}
                        </span>
                      } @else {
                        <span class="inline-flex px-2.5 py-0.5 text-xs font-bold rounded-full bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-semibold">
                          Out of stock
                        </span>
                      }
                    </td>
                    <td class="px-6 py-3.5 text-right font-medium">
                      <div class="flex items-center justify-end gap-1.5">
                        <a
                          [routerLink]="['/products', prod.id]"
                          class="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                          title="View Details"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                            <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                          </svg>
                        </a>
                        @if (isAdmin()) {
                          <button
                            (click)="openEditModal(prod)"
                            class="p-2 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                            title="Edit Product"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4">
                              <path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                            </svg>
                          </button>
                          <button
                            (click)="triggerDelete(prod)"
                            class="p-2 text-slate-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-colors cursor-pointer"
                            title="Delete Product"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4">
                              <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                            </svg>
                          </button>
                        }
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <!-- Pagination Footer Controls -->
          <div class="h-16 border-t border-slate-100 dark:border-slate-800/80 px-6 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
            <span class="text-xs text-slate-500 font-semibold">
              Showing {{ (currentPage() - 1) * pageSize() + 1 }} to {{ Math.min(currentPage() * pageSize(), totalCount()) }} of {{ totalCount() }} items
            </span>
            <div class="flex items-center gap-1">
              <button
                [disabled]="!hasPreviousPage()"
                (click)="goToPage(currentPage() - 1)"
                class="p-2 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
                </svg>
              </button>

              @for (p of pageNumbers(); track p) {
                <button
                  (click)="goToPage(p)"
                  [class]="p === currentPage() ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'"
                  class="w-9 h-9 border rounded-xl font-semibold text-xs transition-colors flex items-center justify-center cursor-pointer"
                >
                  {{ p }}
                </button>
              }

              <button
                [disabled]="!hasNextPage()"
                (click)="goToPage(currentPage() + 1)"
                class="p-2 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4">
                  <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                </svg>
              </button>
            </div>
          </div>
        }
      </div>

      <!-- Nested Form Modal -->
      <app-product-form
        [isOpen]="isFormModalOpen()"
        [product]="selectedProduct()"
        (close)="closeFormModal()"
        (save)="handleSave($event)"
      />

      <!-- Nested Confirmation Dialog -->
      <app-confirm-dialog
        [isOpen]="isConfirmDialogOpen()"
        title="Delete Product"
        [message]="deleteWarningMessage()"
        (cancel)="closeConfirmDialog()"
        (confirm)="handleDelete()"
      />
    </div>
  `
})
export class ProductListComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly authService = inject(AuthService);

  readonly products = signal<ProductListItem[]>([]);
  readonly isLoading = signal<boolean>(false);
  readonly searchQuery = signal<string>('');

  // Pagination signals
  readonly currentPage = signal<number>(1);
  readonly pageSize = signal<number>(10);
  readonly totalCount = signal<number>(0);
  readonly totalPages = signal<number>(0);
  readonly hasPreviousPage = signal<boolean>(false);
  readonly hasNextPage = signal<boolean>(false);
  readonly pageNumbers = signal<number[]>([]);

  // Modal control signals
  readonly isFormModalOpen = signal<boolean>(false);
  readonly selectedProduct = signal<Product | null>(null);

  // Confirmation dialog signals
  readonly isConfirmDialogOpen = signal<boolean>(false);
  readonly productToDelete = signal<ProductListItem | null>(null);
  readonly deleteWarningMessage = signal<string>('');

  readonly isAdmin = this.authService.isAdmin;
  readonly Math = Math;

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.isLoading.set(true);
    this.productService.getPaged(this.searchQuery(), this.currentPage(), this.pageSize()).subscribe({
      next: (data) => {
        this.products.set(data.items);
        this.totalCount.set(data.totalCount);
        this.totalPages.set(data.totalPages);
        this.hasPreviousPage.set(data.hasPreviousPage);
        this.hasNextPage.set(data.hasNextPage);
        this.isLoading.set(false);

        const pages = [];
        for (let i = 1; i <= data.totalPages; i++) {
          pages.push(i);
        }
        this.pageNumbers.set(pages);
      },
      error: (err) => {
        console.error('Error fetching products:', err);
        this.isLoading.set(false);
      }
    });
  }

  onSearchInput(event: Event) {
    const val = (event.target as HTMLInputElement).value;
    this.searchQuery.set(val);
    this.currentPage.set(1);
    this.loadProducts();
  }

  goToPage(page: number) {
    this.currentPage.set(page);
    this.loadProducts();
  }

  openCreateModal() {
    this.selectedProduct.set(null);
    this.isFormModalOpen.set(true);
  }

  openEditModal(item: ProductListItem) {
    this.isLoading.set(true);
    this.productService.getById(item.id).subscribe({
      next: (prod) => {
        this.selectedProduct.set(prod);
        this.isFormModalOpen.set(true);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error loading product details for editing:', err);
        this.isLoading.set(false);
      }
    });
  }

  closeFormModal() {
    this.isFormModalOpen.set(false);
    this.selectedProduct.set(null);
  }

  handleSave(event: { dto: CreateProductDto; imageFile: File | null }) {
    const selected = this.selectedProduct();
    this.isFormModalOpen.set(false);
    this.isLoading.set(true);

    if (selected) {
      this.productService.update(selected.id, event.dto).subscribe({
        next: (updatedProd) => {
          if (event.imageFile) {
            this.productService.uploadImage(selected.id, event.imageFile).subscribe({
              next: () => {
                this.loadProducts();
                this.selectedProduct.set(null);
              },
              error: (err) => {
                console.error('Error uploading product image:', err);
                this.loadProducts();
                this.selectedProduct.set(null);
              }
            });
          } else {
            this.loadProducts();
            this.selectedProduct.set(null);
          }
        },
        error: (err) => {
          console.error('Error updating product:', err);
          this.isLoading.set(false);
        }
      });
    } else {
      this.productService.create(event.dto).subscribe({
        next: (createdProd) => {
          if (event.imageFile) {
            this.productService.uploadImage(createdProd.id, event.imageFile).subscribe({
              next: () => {
                this.loadProducts();
              },
              error: (err) => {
                console.error('Error uploading product image:', err);
                this.loadProducts();
              }
            });
          } else {
            this.loadProducts();
          }
        },
        error: (err) => {
          console.error('Error creating product:', err);
          this.isLoading.set(false);
        }
      });
    }
  }

  triggerDelete(prod: ProductListItem) {
    this.productToDelete.set(prod);
    this.deleteWarningMessage.set(`Are you sure you want to delete product "${prod.name}"? This action is permanent and cannot be undone.`);
    this.isConfirmDialogOpen.set(true);
  }

  closeConfirmDialog() {
    this.isConfirmDialogOpen.set(false);
    this.productToDelete.set(null);
  }

  handleDelete() {
    const prod = this.productToDelete();
    this.isConfirmDialogOpen.set(false);

    if (prod) {
      this.productService.delete(prod.id).subscribe({
        next: () => {
          this.loadProducts();
          this.productToDelete.set(null);
        },
        error: (err) => console.error('Error deleting product:', err)
      });
    }
  }
}
