import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../core/config/site';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  readonly site = SITE;
  readonly year = new Date().getFullYear();
}
