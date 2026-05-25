import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';

import { Servico } from './servico';

describe('Servico', () => {
  let component: Servico;
  let fixture: ComponentFixture<Servico>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Servico],
      providers: [provideHttpClient()],
    }).compileComponents();

    fixture = TestBed.createComponent(Servico);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
