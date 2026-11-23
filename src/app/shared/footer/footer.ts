import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../core/config/site';
import { Icon } from '../icon/icon';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, Icon],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  readonly site = SITE;
  readonly year = new Date().getFullYear();

  toTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
