import { Component, input, output, effect, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CategoryService } from '../../core/services/category.service';
import { Category } from '../../core/models/category';
import { Product, CreateProductDto } from '../../core/models/product';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    @if (isOpen()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300 font-sans">
        <div class="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800/80 max-w-2xl w-full overflow-hidden flex flex-col transform transition-all duration-300 scale-100 max-h-[90vh]">
          <!-- Modal Header -->
          <div class="h-16 flex items-center justify-between px-6 border-b border-slate-100 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/50 flex-shrink-0">
            <h3 class="text-lg font-bold text-slate-950 dark:text-white">
              {{ product() ? 'Edit Product' : 'Create Product' }}
            </h3>
            <button
              (click)="onClose()"
              class="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Modal Body / Form -->
          <form [formGroup]="productForm" (ngSubmit)="onSubmit()" class="p-6 flex flex-col gap-5 overflow-y-auto">
            <!-- Grid for Name & Category -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- Name -->
              <div class="flex flex-col gap-1.5">
                <label for="name" class="text-sm font-semibold text-slate-700 dark:text-slate-300">Product Name</label>
                <input
                  id="name"
                  type="text"
                  formControlName="name"
                  placeholder="e.g. Wireless Mouse"
                  class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-2xl py-3 px-4 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm"
                />
                @if (productForm.get('name')?.touched && productForm.get('name')?.hasError('required')) {
                  <span class="text-xs font-medium text-red-500 mt-1 pl-1">Product name is required</span>
                }
              </div>

              <!-- Category -->
              <div class="flex flex-col gap-1.5">
                <label for="categoryId" class="text-sm font-semibold text-slate-700 dark:text-slate-300">Category</label>
                <select
                  id="categoryId"
                  formControlName="categoryId"
                  class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-2xl py-3 px-4 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm cursor-pointer"
                >
                  <option value="" disabled selected>Select a Category</option>
                  @for (cat of categories(); track cat.id) {
                    <option [value]="cat.id">{{ cat.name }}</option>
                  }
                </select>
                @if (productForm.get('categoryId')?.touched && productForm.get('categoryId')?.hasError('required')) {
                  <span class="text-xs font-medium text-red-500 mt-1 pl-1">Category is required</span>
                }
              </div>
            </div>

            <!-- Description -->
            <div class="flex flex-col gap-1.5">
              <label for="description" class="text-sm font-semibold text-slate-700 dark:text-slate-300">Description</label>
              <textarea
                id="description"
                formControlName="description"
                rows="3"
                placeholder="Brief description of the product..."
                class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-2xl py-3 px-4 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm resize-none"
              ></textarea>
            </div>

            <!-- Grid for Price & Stock -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- Price -->
              <div class="flex flex-col gap-1.5">
                <label for="price" class="text-sm font-semibold text-slate-700 dark:text-slate-300">Price ($)</label>
                <input
                  id="price"
                  type="number"
                  step="0.01"
                  formControlName="price"
                  placeholder="0.00"
                  class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-2xl py-3 px-4 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm"
                />
                @if (productForm.get('price')?.touched && productForm.get('price')?.hasError('required')) {
                  <span class="text-xs font-medium text-red-500 mt-1 pl-1">Price is required</span>
                } @else if (productForm.get('price')?.touched && productForm.get('price')?.hasError('min')) {
                  <span class="text-xs font-medium text-red-500 mt-1 pl-1">Price must be greater than 0</span>
                }
              </div>

              <!-- Stock -->
              <div class="flex flex-col gap-1.5">
                <label for="stock" class="text-sm font-semibold text-slate-700 dark:text-slate-300">Stock Quantity</label>
                <input
                  id="stock"
                  type="number"
                  formControlName="stock"
                  placeholder="0"
                  class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-2xl py-3 px-4 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm"
                />
                @if (productForm.get('stock')?.touched && productForm.get('stock')?.hasError('required')) {
                  <span class="text-xs font-medium text-red-500 mt-1 pl-1">Stock is required</span>
                } @else if (productForm.get('stock')?.touched && productForm.get('stock')?.hasError('min')) {
                  <span class="text-xs font-medium text-red-500 mt-1 pl-1">Stock cannot be negative</span>
                }
              </div>
            </div>

            <!-- Image Upload Area -->
            <div class="flex flex-col gap-1.5">
              <label class="text-sm font-semibold text-slate-700 dark:text-slate-300">Product Image</label>
              <div class="flex items-center gap-4">
                @if (previewUrl() || product()?.imagePath) {
                  <div class="relative w-20 h-20 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 flex-shrink-0">
                    <img [src]="previewUrl() || 'http://localhost:5042' + product()?.imagePath" alt="Preview" class="w-full h-full object-cover" />
                    <button
                      type="button"
                      (click)="removeSelectedImage()"
                      class="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white rounded-full p-1 shadow-sm transition-colors cursor-pointer"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-3.5 h-3.5">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                }
                <div class="flex-1">
                  <label
                    for="imageFile"
                    class="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-500 rounded-2xl p-4 bg-slate-50/50 dark:bg-slate-800/40 cursor-pointer hover:bg-indigo-50/10 dark:hover:bg-indigo-950/10 transition-all text-center gap-1.5"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6 text-slate-400">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
                    </svg>
                    <span class="text-xs font-semibold text-slate-600 dark:text-slate-400">
                      {{ selectedFileName() || 'Upload new image (JPG, PNG, WEBP)' }}
                    </span>
                    <input
                      id="imageFile"
                      type="file"
                      accept="image/*"
                      (change)="onFileSelected($event)"
                      class="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            <!-- Form Actions -->
            <div class="flex justify-end gap-3 border-t border-slate-100 dark:border-slate-800/50 pt-5 mt-2 flex-shrink-0">
              <button
                type="button"
                (click)="onClose()"
                class="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700/80 transition-colors rounded-xl border border-transparent cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                [disabled]="productForm.invalid"
                class="px-5 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-600/50 active:bg-indigo-800 transition-colors rounded-xl shadow-sm cursor-pointer"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `
})
export class ProductFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly categoryService = inject(CategoryService);

  isOpen = input<boolean>(false);
  product = input<Product | null>(null);

  save = output<{ dto: CreateProductDto; imageFile: File | null }>();
  close = output<void>();

  readonly categories = signal<Category[]>([]);
  readonly selectedFile = signal<File | null>(null);
  readonly selectedFileName = signal<string>('');
  readonly previewUrl = signal<string>('');

  readonly productForm: FormGroup = this.fb.group({
    name: ['', [Validators.required]],
    description: [''],
    price: [0, [Validators.required, Validators.min(0.01)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    categoryId: ['', [Validators.required]]
  });

  constructor() {
    effect(() => {
      const prod = this.product();
      if (prod) {
        this.productForm.patchValue({
          name: prod.name,
          description: prod.description || '',
          price: prod.price,
          stock: prod.stock,
          categoryId: prod.categoryId
        });
      } else {
        this.productForm.reset({
          name: '',
          description: '',
          price: 0,
          stock: 0,
          categoryId: ''
        });
      }
      this.removeSelectedImage();
    });
  }

  ngOnInit() {
    this.categoryService.getAll().subscribe({
      next: (data) => this.categories.set(data),
      error: (err) => console.error('Error fetching categories for dropdown:', err)
    });
  }

  onClose() {
    this.close.emit();
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      this.selectedFile.set(file);
      this.selectedFileName.set(file.name);

      const reader = new FileReader();
      reader.onload = () => {
        this.previewUrl.set(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  removeSelectedImage() {
    this.selectedFile.set(null);
    this.selectedFileName.set('');
    this.previewUrl.set('');
  }

  onSubmit() {
    if (this.productForm.invalid) return;
    this.save.emit({
      dto: this.productForm.value,
      imageFile: this.selectedFile()
    });
  }
}
