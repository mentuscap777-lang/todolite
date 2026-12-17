import {
  Component,
  DOCUMENT,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HealthService } from './services/health.service';
import { TaskService } from './services/task.service';
import { Task } from './models/task.model';

export type TaskFilter = 'all' | 'pending' | 'completed';

const THEME_STORAGE_KEY = 'todolite-theme';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private readonly healthService = inject(HealthService);
  private readonly taskService = inject(TaskService);
  private readonly document = inject(DOCUMENT);

  protected readonly title = signal('TodoLite');
  protected readonly apiStatus = signal('loading');
  protected readonly tasks = signal<Task[]>([]);
  protected readonly newTaskTitle = signal('');
  protected readonly validationError = signal('');
  protected readonly filter = signal<TaskFilter>('all');
  protected readonly isDarkMode = signal(false);
  protected readonly editingTaskId = signal<number | null>(null);
  protected readonly editingTitle = signal('');

  protected readonly pendingCount = computed(
    () => this.tasks().filter((task) => !task.completed).length
  );

  protected readonly completedCount = computed(
    () => this.tasks().filter((task) => task.completed).length
  );

  protected readonly filteredTasks = computed(() => {
    const activeFilter = this.filter();
    const allTasks = this.tasks();

    if (activeFilter === 'pending') {
      return allTasks.filter((task) => !task.completed);
    }
    if (activeFilter === 'completed') {
      return allTasks.filter((task) => task.completed);
    }
    return allTasks;
  });

  ngOnInit(): void {
    this.restoreTheme();

    this.healthService.getHealth().subscribe({
      next: (response) => {
        this.apiStatus.set(response.status);
      },
      error: () => {
        this.apiStatus.set('error');
      },
    });

    this.loadTasks();
  }

  protected toggleTheme(): void {
    const nextDark = !this.isDarkMode();
    this.isDarkMode.set(nextDark);
    this.applyTheme(nextDark);
    this.persistTheme(nextDark);
  }

  protected setFilter(filter: TaskFilter): void {
    this.filter.set(filter);
  }

  protected onTitleChange(value: string): void {
    this.newTaskTitle.set(value);
    if (this.validationError() && value.trim().length > 0) {
      this.validationError.set('');
    }
  }

  protected addTask(): void {
    const trimmedTitle = this.newTaskTitle().trim();
    if (!trimmedTitle) {
      this.validationError.set('El título no puede estar vacío.');
      return;
    }

    this.validationError.set('');
    this.taskService.createTask(trimmedTitle).subscribe({
      next: (created) => {
        this.tasks.update((current) => [...current, created]);
        this.newTaskTitle.set('');
      },
    });
  }

  protected toggleTask(task: Task): void {
    this.taskService.updateTaskCompleted(task.id, !task.completed).subscribe({
      next: (updated) => {
        this.tasks.update((current) =>
          current.map((item) => (item.id === updated.id ? updated : item))
        );
      },
    });
  }

  protected startEdit(task: Task): void {
    this.validationError.set('');
    this.editingTaskId.set(task.id);
    this.editingTitle.set(task.title);
  }

  protected onEditTitleChange(value: string): void {
    this.editingTitle.set(value);
    if (this.validationError() && value.trim().length > 0) {
      this.validationError.set('');
    }
  }

  protected saveEdit(task: Task): void {
    const trimmedTitle = this.editingTitle().trim();
    if (!trimmedTitle) {
      this.validationError.set('El título no puede estar vacío.');
      return;
    }

    this.validationError.set('');
    this.taskService.updateTaskTitle(task.id, trimmedTitle).subscribe({
      next: (updated) => {
        this.tasks.update((current) =>
          current.map((item) => (item.id === updated.id ? updated : item))
        );
        this.editingTaskId.set(null);
        this.editingTitle.set('');
      },
    });
  }

  protected cancelEdit(): void {
    this.editingTaskId.set(null);
    this.editingTitle.set('');
    this.validationError.set('');
  }

  protected deleteTask(id: number): void {
    this.taskService.deleteTask(id).subscribe({
      next: () => {
        this.tasks.update((current) =>
          current.filter((item) => item.id !== id)
        );
        if (this.editingTaskId() === id) {
          this.cancelEdit();
        }
      },
    });
  }

  protected clearCompleted(): void {
    if (this.completedCount() === 0) {
      return;
    }

    this.taskService.clearCompletedTasks().subscribe({
      next: () => {
        this.tasks.update((current) =>
          current.filter((item) => !item.completed)
        );
        const activeEditId = this.editingTaskId();
        if (
          activeEditId !== null &&
          !this.tasks().some((item) => item.id === activeEditId)
        ) {
          this.cancelEdit();
        }
      },
    });
  }

  private loadTasks(): void {
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.tasks.set(tasks);
      },
    });
  }

  private restoreTheme(): void {
    try {
      const saved = this.document.defaultView?.localStorage?.getItem(
        THEME_STORAGE_KEY
      );
      const dark = saved === 'dark';
      this.isDarkMode.set(dark);
      this.applyTheme(dark);
    } catch {
      this.applyTheme(false);
    }
  }

  private persistTheme(dark: boolean): void {
    try {
      this.document.defaultView?.localStorage?.setItem(
        THEME_STORAGE_KEY,
        dark ? 'dark' : 'light'
      );
    } catch {
      // Ignore storage failures in restricted environments.
    }
  }

  private applyTheme(dark: boolean): void {
    this.document.documentElement.setAttribute(
      'data-theme',
      dark ? 'dark' : 'light'
    );
  }
}
