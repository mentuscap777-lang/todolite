import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { App } from './app';
import { Task } from './models/task.model';

describe('App', () => {
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  function flushInitialRequests(
    tasks: Task[] = [],
    healthOk = true
  ): void {
    const healthReq = httpTesting.expectOne('http://localhost:3000/api/health');
    if (healthOk) {
      healthReq.flush({ status: 'ok' });
    } else {
      healthReq.error(new ProgressEvent('error'));
    }

    const tasksReq = httpTesting.expectOne('http://localhost:3000/api/tasks');
    tasksReq.flush(tasks);
  }

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();

    fixture.detectChanges();
    flushInitialRequests();
  });

  it('should render TodoLite title and API: ok from /api/health', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    flushInitialRequests();

    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('TodoLite');
    expect(compiled.textContent).toContain('API: ok');
  });

  it('should render API: error when health request fails', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    flushInitialRequests([], false);

    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('API: error');
  });

  it('should list initial tasks and show dynamic pending counter', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    flushInitialRequests([
      { id: 1, title: 'Buy milk', completed: false },
      { id: 2, title: 'Walk dog', completed: true },
      { id: 3, title: 'Read book', completed: false },
    ]);

    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const items = compiled.querySelectorAll('li');
    expect(items.length).toBe(3);
    expect(items[0].textContent).toContain('Buy milk');
    expect(items[1].querySelector('.task-title')?.classList).toContain(
      'completed'
    );
    expect(
      compiled.querySelector('.pending-counter')?.textContent?.trim()
    ).toBe('2 pendientes');
  });

  it('should add a task when submitting a non-empty title', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    flushInitialRequests([]);
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector(
      'input[name="taskTitle"]'
    ) as HTMLInputElement;
    const form = compiled.querySelector('.add-form') as HTMLFormElement;

    input.value = 'Learn Angular';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    form.dispatchEvent(new Event('submit'));

    const postReq = httpTesting.expectOne('http://localhost:3000/api/tasks');
    expect(postReq.request.method).toBe('POST');
    expect(postReq.request.body).toEqual({ title: 'Learn Angular' });
    postReq.flush({ id: 1, title: 'Learn Angular', completed: false });

    await fixture.whenStable();
    fixture.detectChanges();

    const items = compiled.querySelectorAll('li');
    expect(items.length).toBe(1);
    expect(items[0].textContent).toContain('Learn Angular');
    expect(
      compiled.querySelector('.pending-counter')?.textContent?.trim()
    ).toBe('1 pendiente');
  });

  it('should prevent adding a task when title is empty or whitespace', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    flushInitialRequests([]);
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector(
      'input[name="taskTitle"]'
    ) as HTMLInputElement;
    const form = compiled.querySelector('.add-form') as HTMLFormElement;

    input.value = '   ';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    httpTesting.expectNone('http://localhost:3000/api/tasks');
    expect(compiled.querySelector('.validation-error')?.textContent).toContain(
      'El título no puede estar vacío'
    );
    expect(compiled.querySelectorAll('li').length).toBe(0);
  });

  it('should toggle task completion and apply completed class', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    flushInitialRequests([{ id: 1, title: 'Write tests', completed: false }]);
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const checkbox = compiled.querySelector(
      'li input[type="checkbox"]'
    ) as HTMLInputElement;

    checkbox.click();

    const patchReq = httpTesting.expectOne('http://localhost:3000/api/tasks/1');
    expect(patchReq.request.method).toBe('PATCH');
    expect(patchReq.request.body).toEqual({ completed: true });
    patchReq.flush({ id: 1, title: 'Write tests', completed: true });

    await fixture.whenStable();
    fixture.detectChanges();

    const span = compiled.querySelector('li .task-title');
    expect(span?.classList).toContain('completed');
    expect(checkbox.checked).toBe(true);
    expect(
      compiled.querySelector('.pending-counter')?.textContent?.trim()
    ).toBe('0 pendientes');
  });

  it('should delete a task when clicking Borrar', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    flushInitialRequests([{ id: 1, title: 'Delete me', completed: false }]);
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const deleteBtn = compiled.querySelector(
      'li .btn-delete'
    ) as HTMLButtonElement;
    expect(deleteBtn.textContent).toContain('Borrar');

    deleteBtn.click();

    const deleteReq = httpTesting.expectOne('http://localhost:3000/api/tasks/1');
    expect(deleteReq.request.method).toBe('DELETE');
    deleteReq.flush(null, { status: 204, statusText: 'No Content' });

    await fixture.whenStable();
    fixture.detectChanges();

    expect(compiled.querySelectorAll('li').length).toBe(0);
  });

  it('should filter tasks by Todas, Pendientes and Completadas', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    flushInitialRequests([
      { id: 1, title: 'Pending task', completed: false },
      { id: 2, title: 'Completed task', completed: true },
    ]);
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const filterButtons = Array.from(
      compiled.querySelectorAll('.filter-tab')
    ) as HTMLButtonElement[];

    expect(filterButtons.map((btn) => btn.textContent?.trim())).toEqual([
      'Todas',
      'Pendientes',
      'Completadas',
    ]);
    expect(compiled.querySelectorAll('li').length).toBe(2);

    filterButtons[1].click();
    fixture.detectChanges();
    let visibleTitles = Array.from(
      compiled.querySelectorAll('li .task-title')
    ).map((el) => el.textContent?.trim());
    expect(visibleTitles).toEqual(['Pending task']);

    filterButtons[2].click();
    fixture.detectChanges();
    visibleTitles = Array.from(compiled.querySelectorAll('li .task-title')).map(
      (el) => el.textContent?.trim()
    );
    expect(visibleTitles).toEqual(['Completed task']);

    filterButtons[0].click();
    fixture.detectChanges();
    expect(compiled.querySelectorAll('li').length).toBe(2);
  });

  it('should edit task title via PATCH /api/tasks/:id and reject empty edits', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    flushInitialRequests([{ id: 1, title: 'Original title', completed: false }]);
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const editBtn = compiled.querySelector('li .btn-edit') as HTMLButtonElement;
    editBtn.click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const editInput = compiled.querySelector(
      'input[name="editTaskTitle"]'
    ) as HTMLInputElement;
    const editForm = compiled.querySelector('.edit-form') as HTMLFormElement;

    editInput.value = '   ';
    editInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    editForm.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    httpTesting.expectNone('http://localhost:3000/api/tasks/1');
    expect(compiled.querySelector('.validation-error')?.textContent).toContain(
      'El título no puede estar vacío'
    );

    editInput.value = 'Edited title';
    editInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    editForm.dispatchEvent(new Event('submit'));

    const patchReq = httpTesting.expectOne('http://localhost:3000/api/tasks/1');
    expect(patchReq.request.method).toBe('PATCH');
    expect(patchReq.request.body).toEqual({ title: 'Edited title' });
    patchReq.flush({ id: 1, title: 'Edited title', completed: false });

    await fixture.whenStable();
    fixture.detectChanges();

    expect(compiled.querySelector('.edit-form')).toBeNull();
    expect(compiled.querySelector('li .task-title')?.textContent?.trim()).toBe(
      'Edited title'
    );
  });

  it('should disable Limpiar completadas when none completed and clear them when present', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    flushInitialRequests([
      { id: 1, title: 'Pending task', completed: false },
      { id: 2, title: 'Done task', completed: true },
    ]);
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const clearBtn = compiled.querySelector('.btn-clear') as HTMLButtonElement;
    expect(clearBtn.disabled).toBe(false);

    clearBtn.click();

    const deleteReq = httpTesting.expectOne(
      'http://localhost:3000/api/tasks/completed'
    );
    expect(deleteReq.request.method).toBe('DELETE');
    deleteReq.flush(null, { status: 204, statusText: 'No Content' });

    await fixture.whenStable();
    fixture.detectChanges();

    const remainingTitles = Array.from(
      compiled.querySelectorAll('li .task-title')
    ).map((el) => el.textContent?.trim());
    expect(remainingTitles).toEqual(['Pending task']);
    expect(clearBtn.disabled).toBe(true);
  });

  it('should toggle between light and dark mode', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    flushInitialRequests([]);
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const themeBtn = compiled.querySelector(
      '.theme-toggle'
    ) as HTMLButtonElement;
    const shell = compiled.querySelector('.app-shell') as HTMLElement;

    expect(shell.classList).not.toContain('theme-dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    themeBtn.click();
    fixture.detectChanges();

    expect(shell.classList).toContain('theme-dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(themeBtn.textContent).toContain('Modo claro');
  });
});
