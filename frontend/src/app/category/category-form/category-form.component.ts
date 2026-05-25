import { Component, input, output, effect, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Category, CreateCategoryDto } from '../../core/models/category';

@Component({
  selector: 'app-category-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    @if (isOpen()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300 font-sans">
        <div class="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800/80 max-w-lg w-full overflow-hidden flex flex-col transform transition-all duration-300 scale-100">
          <!-- Modal Header -->
          <div class="h-16 flex items-center justify-between px-6 border-b border-slate-100 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/50">
            <h3 class="text-lg font-bold text-slate-950 dark:text-white">
              {{ category() ? 'Edit Category' : 'Create Category' }}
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
          <form [formGroup]="categoryForm" (ngSubmit)="onSubmit()" class="p-6 flex flex-col gap-6">
            <!-- Name Input -->
            <div class="flex flex-col gap-1.5">
              <label for="name" class="text-sm font-semibold text-slate-700 dark:text-slate-300">Category Name</label>
              <input
                id="name"
                type="text"
                formControlName="name"
                placeholder="e.g. Electronics"
                class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-2xl py-3 px-4 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm"
              />
              @if (categoryForm.get('name')?.touched && categoryForm.get('name')?.hasError('required')) {
                <span class="text-xs font-medium text-red-500 mt-1 pl-1">Category name is required</span>
              }
            </div>

            <!-- Description Input -->
            <div class="flex flex-col gap-1.5">
              <label for="description" class="text-sm font-semibold text-slate-700 dark:text-slate-300">Description</label>
              <textarea
                id="description"
                formControlName="description"
                rows="4"
                placeholder="Brief description of the category..."
                class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-2xl py-3 px-4 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm resize-none"
              ></textarea>
            </div>

            <!-- Form Actions -->
            <div class="flex justify-end gap-3 border-t border-slate-100 dark:border-slate-800/50 pt-5 mt-2">
              <button
                type="button"
                (click)="onClose()"
                class="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700/80 transition-colors rounded-xl border border-transparent cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                [disabled]="categoryForm.invalid"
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
export class CategoryFormComponent {
  private readonly fb = inject(FormBuilder);

  isOpen = input<boolean>(false);
  category = input<Category | null>(null);

  save = output<CreateCategoryDto>();
  close = output<void>();

  readonly categoryForm: FormGroup = this.fb.group({
    name: ['', [Validators.required]],
    description: ['']
  });

  constructor() {
    effect(() => {
      const cat = this.category();
      if (cat) {
        this.categoryForm.patchValue({
          name: cat.name,
          description: cat.description || ''
        });
      } else {
        this.categoryForm.reset({
          name: '',
          description: ''
        });
      }
    });
  }

  onClose() {
    this.close.emit();
  }

  onSubmit() {
    if (this.categoryForm.invalid) return;
    this.save.emit(this.categoryForm.value);
  }
}
