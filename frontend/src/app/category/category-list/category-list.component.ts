import { Component, inject, signal, OnInit } from '@angular/core';
import { CategoryService } from '../../core/services/category.service';
import { AuthService } from '../../core/services/auth.service';
import { Category, CreateCategoryDto } from '../../core/models/category';
import { CategoryFormComponent } from '../category-form/category-form.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [CategoryFormComponent, ConfirmDialogComponent],
  template: `
    <div class="flex flex-col gap-8 font-sans">
      <!-- Page Header -->
      <div class="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div class="flex flex-col gap-1">
          <h2 class="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Categories</h2>
          <p class="text-sm text-slate-500 dark:text-slate-400">Manage and organize your product catalog taxonomy.</p>
        </div>
        @if (isAdmin()) {
          <button
            (click)="openCreateModal()"
            class="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 transition-all rounded-xl shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-4 h-4">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            <span>Add Category</span>
          </button>
        }
      </div>

      <!-- Categories Table Container -->
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl overflow-hidden shadow-sm">
        @if (isLoading()) {
          <div class="p-16 flex flex-col items-center justify-center gap-4">
            <svg class="animate-spin h-10 w-10 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span class="text-sm font-medium text-slate-500">Loading categories...</span>
          </div>
        } @else if (categories().length === 0) {
          <div class="p-16 flex flex-col items-center justify-center gap-4 text-center">
            <div class="p-4 bg-indigo-50 dark:bg-indigo-950/20 rounded-full text-indigo-600 dark:text-indigo-400">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-8 h-8">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9.568 3H5.25A2.25 2.25 0 0 0 3 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581a1.44 1.44 0 0 0 2.037 0l6.182-6.182a1.44 1.44 0 0 0 0-2.036l-9.58-9.582A2.25 2.25 0 0 0 9.568 3Z" />
              </svg>
            </div>
            <div class="flex flex-col gap-1">
              <h4 class="text-lg font-bold text-slate-900 dark:text-white">No categories found</h4>
              <p class="text-sm text-slate-500 dark:text-slate-400 max-w-sm">Get started by creating your first product category taxonomy.</p>
            </div>
            @if (isAdmin()) {
              <button
                (click)="openCreateModal()"
                class="px-4 py-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100/80 transition-colors rounded-xl cursor-pointer"
              >
                Create Category
              </button>
            }
          </div>
        } @else {
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800/80">
                  <th class="px-6 py-4.5 text-xs font-bold tracking-wider text-slate-400 uppercase w-1/4">Name</th>
                  <th class="px-6 py-4.5 text-xs font-bold tracking-wider text-slate-400 uppercase w-1/2">Description</th>
                  <th class="px-6 py-4.5 text-xs font-bold tracking-wider text-slate-400 uppercase w-1/6 text-center">Products</th>
                  @if (isAdmin()) {
                    <th class="px-6 py-4.5 text-xs font-bold tracking-wider text-slate-400 uppercase w-1/6 text-right">Actions</th>
                  }
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                @for (cat of categories(); track cat.id) {
                  <tr class="hover:bg-slate-50/30 dark:hover:bg-slate-800/20 transition-colors">
                    <td class="px-6 py-4.5 text-slate-900 dark:text-white font-semibold">{{ cat.name }}</td>
                    <td class="px-6 py-4.5 text-slate-500 dark:text-slate-400 truncate max-w-md">
                      {{ cat.description || 'No description provided.' }}
                    </td>
                    <td class="px-6 py-4.5 text-center">
                      <span class="inline-flex px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {{ cat.productCount ?? 0 }}
                      </span>
                    </td>
                    @if (isAdmin()) {
                      <td class="px-6 py-4.5 text-right">
                        <div class="flex items-center justify-end gap-2">
                          <button
                            (click)="openEditModal(cat)"
                            class="p-2 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                            title="Edit Category"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4">
                              <path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                            </svg>
                          </button>
                          <button
                            (click)="triggerDelete(cat)"
                            class="p-2 text-slate-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-colors cursor-pointer"
                            title="Delete Category"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4">
                              <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    }
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>

      <!-- Nested Form Modal -->
      <app-category-form
        [isOpen]="isFormModalOpen()"
        [category]="selectedCategory()"
        (close)="closeFormModal()"
        (save)="handleSave($event)"
      />

      <!-- Nested Confirmation Dialog -->
      <app-confirm-dialog
        [isOpen]="isConfirmDialogOpen()"
        title="Delete Category"
        [message]="deleteWarningMessage()"
        (cancel)="closeConfirmDialog()"
        (confirm)="handleDelete()"
      />
    </div>
  `
})
export class CategoryListComponent implements OnInit {
  private readonly categoryService = inject(CategoryService);
  private readonly authService = inject(AuthService);

  readonly categories = signal<Category[]>([]);
  readonly isLoading = signal<boolean>(false);

  // Modal control signals
  readonly isFormModalOpen = signal<boolean>(false);
  readonly selectedCategory = signal<Category | null>(null);

  // Confirmation dialog signals
  readonly isConfirmDialogOpen = signal<boolean>(false);
  readonly categoryToDelete = signal<Category | null>(null);
  readonly deleteWarningMessage = signal<string>('');

  readonly isAdmin = this.authService.isAdmin;

  ngOnInit() {
    this.loadCategories();
  }

  loadCategories() {
    this.isLoading.set(true);
    this.categoryService.getAll().subscribe({
      next: (data) => {
        this.categories.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error fetching categories:', err);
        this.isLoading.set(false);
      }
    });
  }

  openCreateModal() {
    this.selectedCategory.set(null);
    this.isFormModalOpen.set(true);
  }

  openEditModal(cat: Category) {
    this.selectedCategory.set(cat);
    this.isFormModalOpen.set(true);
  }

  closeFormModal() {
    this.isFormModalOpen.set(false);
    this.selectedCategory.set(null);
  }

  handleSave(dto: CreateCategoryDto) {
    const selected = this.selectedCategory();
    this.isFormModalOpen.set(false);

    if (selected) {
      this.categoryService.update(selected.id, dto).subscribe({
        next: () => {
          this.loadCategories();
          this.selectedCategory.set(null);
        },
        error: (err) => console.error('Error updating category:', err)
      });
    } else {
      this.categoryService.create(dto).subscribe({
        next: () => {
          this.loadCategories();
        },
        error: (err) => console.error('Error creating category:', err)
      });
    }
  }

  triggerDelete(cat: Category) {
    this.categoryToDelete.set(cat);
    this.deleteWarningMessage.set(`Are you sure you want to delete category "${cat.name}"? This action cannot be undone.`);
    this.isConfirmDialogOpen.set(true);
  }

  closeConfirmDialog() {
    this.isConfirmDialogOpen.set(false);
    this.categoryToDelete.set(null);
  }

  handleDelete() {
    const cat = this.categoryToDelete();
    this.isConfirmDialogOpen.set(false);

    if (cat) {
      this.categoryService.delete(cat.id).subscribe({
        next: () => {
          this.loadCategories();
          this.categoryToDelete.set(null);
        },
        error: (err) => console.error('Error deleting category:', err)
      });
    }
  }
}
