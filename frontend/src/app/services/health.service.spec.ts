import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { HealthService } from './health.service';

describe('HealthService', () => {
  let service: HealthService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(HealthService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should call GET http://localhost:3000/api/health and return status', () => {
    let result: { status: string } | undefined;

    service.getHealth().subscribe((response) => {
      result = response;
    });

    const req = httpTesting.expectOne('http://localhost:3000/api/health');
    expect(req.request.method).toBe('GET');
    req.flush({ status: 'ok' });

    expect(result).toEqual({ status: 'ok' });
  });
});
