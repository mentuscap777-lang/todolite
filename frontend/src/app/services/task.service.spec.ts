import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TaskService } from './task.service';
import { Task } from '../models/task.model';

describe('TaskService', () => {
  let service: TaskService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TaskService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should list tasks via GET /api/tasks', () => {
    const mockTasks: Task[] = [
      { id: 1, title: 'Buy milk', completed: false },
      { id: 2, title: 'Read docs', completed: true },
    ];
    let result: Task[] | undefined;

    service.getTasks().subscribe((tasks) => {
      result = tasks;
    });

    const req = httpTesting.expectOne('http://localhost:3000/api/tasks');
    expect(req.request.method).toBe('GET');
    req.flush(mockTasks);

    expect(result).toEqual(mockTasks);
  });

  it('should create a task via POST /api/tasks', () => {
    const created: Task = { id: 1, title: 'Write tests', completed: false };
    let result: Task | undefined;

    service.createTask('Write tests').subscribe((task) => {
      result = task;
    });

    const req = httpTesting.expectOne('http://localhost:3000/api/tasks');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ title: 'Write tests' });
    req.flush(created);

    expect(result).toEqual(created);
  });

  it('should update task completion via PATCH /api/tasks/:id', () => {
    const updated: Task = { id: 1, title: 'Write tests', completed: true };
    let result: Task | undefined;

    service.updateTaskCompleted(1, true).subscribe((task) => {
      result = task;
    });

    const req = httpTesting.expectOne('http://localhost:3000/api/tasks/1');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ completed: true });
    req.flush(updated);

    expect(result).toEqual(updated);
  });

  it('should update task title via PATCH /api/tasks/:id', () => {
    const updated: Task = { id: 1, title: 'Updated title', completed: false };
    let result: Task | undefined;

    service.updateTaskTitle(1, 'Updated title').subscribe((task) => {
      result = task;
    });

    const req = httpTesting.expectOne('http://localhost:3000/api/tasks/1');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ title: 'Updated title' });
    req.flush(updated);

    expect(result).toEqual(updated);
  });

  it('should delete a task via DELETE /api/tasks/:id', () => {
    let completed = false;

    service.deleteTask(1).subscribe(() => {
      completed = true;
    });

    const req = httpTesting.expectOne('http://localhost:3000/api/tasks/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });

    expect(completed).toBe(true);
  });

  it('should clear completed tasks via DELETE /api/tasks/completed', () => {
    let completed = false;

    service.clearCompletedTasks().subscribe(() => {
      completed = true;
    });

    const req = httpTesting.expectOne(
      'http://localhost:3000/api/tasks/completed'
    );
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });

    expect(completed).toBe(true);
  });
});
