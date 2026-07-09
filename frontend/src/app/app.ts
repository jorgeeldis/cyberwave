import { Component, signal, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { KioskStateService } from './core/services/kiosk_state.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrls: ['./app.scss']
})
export class App implements OnInit {
  private kiosk = inject(KioskStateService);

  ngOnInit() {
    this.kiosk.connect();
  }
}