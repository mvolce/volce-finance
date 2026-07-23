import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SummaryGrid } from './summary-grid';

describe('SummaryGrid', () => {
  let component: SummaryGrid;
  let fixture: ComponentFixture<SummaryGrid>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SummaryGrid],
    }).compileComponents();

    fixture = TestBed.createComponent(SummaryGrid);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
