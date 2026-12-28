import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '../../core/services/auth.service';
import { apiUrl } from '../../core/utils/api-base';
import { AdminUsersComponent } from './admin-users.component';

describe('AdminUsersComponent', () => {
  const member = {
    _id: 'u1',
    username: 'member',
    email: 'member@example.com',
    role: 'user',
    accessTier: 'free',
    prefs: { theme: 'dark' },
    stats: { xpTotal: 40 },
    billing: { providers: { polar: { customerId: 'cus_1' } } },
    coupons: [],
    solvedQuestionIds: ['js-debounce'],
    updatedAt: '2026-12-27T10:00:00.000Z',
  };
  let http: HttpTestingController;
  let component: AdminUsersComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { headers: () => undefined, user: () => null } },
      ],
    });
    component = TestBed.createComponent(AdminUsersComponent).componentInstance;
    http = TestBed.inject(HttpTestingController);
    component.load();
    http.expectOne(apiUrl('/admin/users')).flush([member]);
  });

  afterEach(() => http.verify());

  const row = () => component.users()[0];
  const sent = () => http.expectOne(apiUrl('/admin/users/u1'));

  it('sends only the edited fields, with the version of the record they come from', () => {
    row().bio = 'Writes about CSS';
    component.save(row());
    const bio = sent();
    expect(bio.request.body).toEqual({ bio: 'Writes about CSS', updatedAt: member.updatedAt });
    bio.flush({ ...member, bio: 'Writes about CSS', updatedAt: '2026-12-27T11:00:00.000Z' });
    expect(row().success).toBeTrue();

    row().statsText = '{ "xpTotal": 50 }';
    row().solvedText = 'js-debounce, js-throttle';
    component.save(row());
    expect(sent().request.body).toEqual({
      stats: { xpTotal: 50 },
      solvedQuestionIds: ['js-debounce', 'js-throttle'],
      updatedAt: '2026-12-27T11:00:00.000Z',
    });
  });

  it('sends nothing when nothing was edited', () => {
    component.save(row());
    expect([row().saving, row().error]).toEqual([false, 'Nothing has changed.']);
  });

  it('keeps the typed text when the record has moved on', () => {
    row().statsText = '{ "xpTotal": 50 }';
    component.save(row());
    sent().flush({ code: 'RECORD_CHANGED', error: 'This account has changed.' }, { status: 409, statusText: 'Conflict' });
    expect([row().saving, row().error, row().statsText]).toEqual([false, 'This account has changed.', '{ "xpTotal": 50 }']);
  });
});
