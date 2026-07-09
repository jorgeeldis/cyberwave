import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SoundService } from '../../core/services/sound.service';
import { CartService } from '../../core/services/cart.service';
import { ApiService } from '../../core/services/api.service';
import { DataService } from '../../core/services/interaction.service';

@Component({
  selector: 'app-thanks',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './thanks.html',
  styleUrls: ['./thanks.scss']
})
export class Thanks implements OnInit {
  private readonly router = inject(Router);
  private readonly sound = inject(SoundService);
  private readonly apiService = inject(ApiService);
  private readonly interaction = inject(DataService);
  cartService = inject(CartService);
  tableNumbers: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  ngOnInit(): void {
     setTimeout(() => {
      this.router.navigate(['/idle']);
      console.log('Navigating to idle screen...');
    }, 4000);
  }
}
