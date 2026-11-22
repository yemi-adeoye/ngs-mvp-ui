import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PhotoPreviewer } from './photo-previewer';

describe('ImagePreviewer', () => {
  let component: PhotoPreviewer;
  let fixture: ComponentFixture<PhotoPreviewer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PhotoPreviewer],
    }).compileComponents();

    fixture = TestBed.createComponent(PhotoPreviewer);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
