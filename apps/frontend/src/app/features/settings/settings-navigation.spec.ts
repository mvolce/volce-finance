import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from '../../app';
import { routes } from '../../app.routes';

describe('Settings navigation', () => {
  it('opens settings inside the main layout from the real sidebar', async () => {
    const values = new Map<string, string>();
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => values.set(key, value)
      }
    });
    await TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(routes)] }).compileComponents();
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/dashboard');
    fixture.detectChanges();
    await fixture.whenStable();
    const link = [...fixture.nativeElement.querySelectorAll('app-sidebar a')]
      .find((item: Element) => item.getAttribute('href') === '/settings') as HTMLAnchorElement;
    expect(link).toBeTruthy();
    link.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(router.url).toBe('/settings');
    expect(fixture.nativeElement.querySelector('app-settings-home')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('app-main-layout app-settings-home')).toBeTruthy();
  });
});
