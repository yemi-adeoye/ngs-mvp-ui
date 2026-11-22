import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VideoPreviewer } from './video-previewer';

describe('VideoPreviewer', () => {
  let component: VideoPreviewer;
  let fixture: ComponentFixture<VideoPreviewer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VideoPreviewer],
    }).compileComponents();

    fixture = TestBed.createComponent(VideoPreviewer);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
