import { PLATFORM_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { ResetPasswordComponent } from './reset-password.component';

describe('ResetPasswordComponent', () => {
  let fixture: ComponentFixture<ResetPasswordComponent>;
  let component: ResetPasswordComponent;
  let auth: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    sessionStorage.clear();
    window.history.replaceState({}, '', '/auth/reset-password#token=fragment-token');
    auth = jasmine.createSpyObj<AuthService>('AuthService', ['confirmPasswordReset']);
    auth.confirmPasswordReset.and.returnValue(of({ ok: true }));

    await TestBed.configureTestingModule({
      imports: [ResetPasswordComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    }).compileComponents();

    fixture = TestBed.createComponent(ResetPasswordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    sessionStorage.clear();
    window.history.replaceState({}, '', '/');
  });

  it('captures the fragment token and scrubs it before submitting', () => {
    expect(window.location.hash).toBe('');
    expect(window.location.href).not.toContain('fragment-token');
    component.form.setValue({ password: 'new-secret-456', confirmPassword: 'new-secret-456' });

    component.submit();
    fixture.detectChanges();

    expect(auth.confirmPasswordReset).toHaveBeenCalledWith('fragment-token', 'new-secret-456');
    expect(sessionStorage.getItem('fa:password-reset-token')).toBeNull();
    expect(fixture.nativeElement.querySelector('[data-testid="reset-password-success"]')).toBeTruthy();
  });

  it('uses new-password autocomplete for both password fields', () => {
    const inputs = fixture.nativeElement.querySelectorAll('input[type="password"]');
    expect(inputs.length).toBe(2);
    expect(Array.from(inputs).every((input: any) => input.autocomplete === 'new-password')).toBeTrue();
  });
});

describe('ResetPasswordComponent without a token', () => {
  const render = async (platform: 'browser' | 'server'): Promise<HTMLElement> => {
    sessionStorage.clear();
    window.history.replaceState({}, '', '/auth/reset-password');
    await TestBed.configureTestingModule({
      imports: [ResetPasswordComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: {} },
        { provide: PLATFORM_ID, useValue: platform },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(ResetPasswordComponent);
    fixture.detectChanges();
    return fixture.nativeElement;
  };

  afterEach(() => window.history.replaceState({}, '', '/'));

  it('does not call the link missing in the prerendered page, where no token can be read', async () => {
    const page = await render('server');

    expect(page.textContent).toContain('Checking your reset link…');
    expect(page.querySelector('[data-testid="reset-password-missing"]')).toBeNull();
    expect(page.querySelectorAll('a').length).toBe(0);
  });

  it('calls the link missing once the browser found no token, and offers a new one', async () => {
    const page = await render('browser');

    expect(page.textContent).not.toContain('Checking your reset link…');
    expect(page.querySelector('[data-testid="reset-password-missing"]')).not.toBeNull();
    expect(page.querySelector('a[href="/auth/forgot-password"]')?.textContent).toContain('Request a new link');
  });
});
