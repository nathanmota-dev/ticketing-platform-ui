import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CFooter } from './core/components/footer/footer';
import { CNavbar } from './core/components/navbar/navbar';

@Component({
  imports: [CFooter, CNavbar, RouterOutlet],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class CApp {}
