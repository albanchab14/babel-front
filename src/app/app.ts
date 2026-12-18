import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { InfosStore } from './api/infos';
import { Navbar } from './layout/navbar';
import { Toasts } from './ui/toasts';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar, Toasts],
  templateUrl: './app.html',
})
export class App {
  protected readonly infosStore = inject(InfosStore);
}
