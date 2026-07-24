import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from '../../../app';
import { routes } from '../../../app.routes';

describe('Sidebar reports navigation', () => {
  it('navigates to /reports and renders the reports component after a real click', async () => {
    const values = new Map<string, string>();
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => values.set(key, value)
      }
    });
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)]
    }).compileComponents();

    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/dashboard');
    fixture.detectChanges();
    await fixture.whenStable();

    const links = [...fixture.nativeElement.querySelectorAll('app-sidebar a')] as HTMLAnchorElement[];
    expect(links.map(link => link.getAttribute('href'))).toEqual([
      '/dashboard', '/transactions', '/wallets', '/categories',
      '/goals', '/bills', '/reports', '/settings'
    ]);
    const reportsLink = links.find(link => link.getAttribute('href') === '/reports');
    expect(reportsLink).toBeTruthy();
    expect(reportsLink?.textContent).toContain('Relatórios');
    reportsLink!.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(router.url).toBe('/reports');
    expect(fixture.nativeElement.querySelector('app-reports-home')).toBeTruthy();
  });
});
