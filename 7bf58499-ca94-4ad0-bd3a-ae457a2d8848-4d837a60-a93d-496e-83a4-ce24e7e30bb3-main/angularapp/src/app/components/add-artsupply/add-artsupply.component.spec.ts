import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddArtSupplyComponent } from './add-artsupply.component';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ArtSupplyService } from '../../services/artsupply.service';
import { Router } from '@angular/router';

describe('AddArtSupplyComponent', () => {
  let component: AddArtSupplyComponent;
  let fixture: ComponentFixture<AddArtSupplyComponent>;

  beforeEach(async () => {
    const artSupplySpy = jasmine.createSpyObj('ArtSupplyService', ['addArtSupply']);
    const routeSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [FormsModule, RouterTestingModule, HttpClientTestingModule],
      declarations: [AddArtSupplyComponent],
      providers: [
        { provide: ArtSupplyService, useValue: artSupplySpy },
        { provide: Router, useValue: routeSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AddArtSupplyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  fit('Frontend_should_create_addartsupply_component', () => {
    expect(component).toBeTruthy();
  });

  fit('Frontend_should_contain_add_new_art_supply_heading_in_the_addartsupply_component', () => {
    const componentHTML = fixture.debugElement.nativeElement.outerHTML;
    expect(componentHTML).toContain('Add New Art Supply');
  });
});
