import { TestBed } from '@angular/core/testing';
import { ArtSupplyService } from './artsupply.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('ArtSupplyService', () => {
  let service: ArtSupplyService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
    });
    service = TestBed.inject(ArtSupplyService);
  });

  fit('Frontend_should_create_artsupply_service', () => {
    expect(service).toBeTruthy();
  });
});
