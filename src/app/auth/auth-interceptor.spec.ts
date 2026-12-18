import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { environment } from '../../environments/environment';
import { Auth } from './auth';
import { authInterceptor } from './auth-interceptor';

describe('authInterceptor', () => {
  function preparer(jeton: string | null) {
    TestBed.configureTestingModule({
      providers: [
        { provide: Auth, useValue: { jeton: signal(jeton) } },
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    return {
      http: TestBed.inject(HttpClient),
      ctrl: TestBed.inject(HttpTestingController),
    };
  }

  it('ajoute Authorization: Bearer sur notre API Babel', () => {
    const { http, ctrl } = preparer('jeton-babel-123');
    http.get(`${environment.appApiUrl}/moi`).subscribe();

    const req = ctrl.expectOne(`${environment.appApiUrl}/moi`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer jeton-babel-123');
    req.flush({});
    ctrl.verify();
  });

  it('ne fuit pas le jeton vers une origine externe', () => {
    const { http, ctrl } = preparer('jeton-babel-123');
    http.get('https://externe.example/test').subscribe();

    const req = ctrl.expectOne('https://externe.example/test');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
    ctrl.verify();
  });
});
