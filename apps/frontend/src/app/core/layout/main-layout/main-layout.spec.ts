import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MainLayout } from './main-layout';

describe('MainLayout mobile navigation', () => {
  it('opens and closes the sidebar drawer without removing navigation from the DOM', async () => {
    const values = new Map<string, string>();
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => values.set(key, value)
      }
    });
    await TestBed.configureTestingModule({
      imports: [MainLayout],
      providers: [provideRouter([])]
    }).compileComponents();
    const fixture = TestBed.createComponent(MainLayout);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    expect(fixture.nativeElement.querySelector('app-sidebar')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.layout-sidebar').hasAttribute('inert')).toBe(true);
    component.toggleMenu();
    fixture.detectChanges();
    expect(component.menuOpen()).toBe(true);
    expect(fixture.nativeElement.querySelector('.layout-sidebar.open')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.layout-sidebar').hasAttribute('inert')).toBe(false);
    expect(fixture.nativeElement.querySelector('.sidebar-backdrop')).toBeTruthy();

    component.onEscape();
    fixture.detectChanges();
    expect(component.menuOpen()).toBe(false);
    expect(fixture.nativeElement.querySelector('.sidebar-backdrop')).toBeFalsy();
  });
});
