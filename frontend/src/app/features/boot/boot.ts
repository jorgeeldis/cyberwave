import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-boot',
  standalone: true,
  templateUrl: './boot.html',
  styleUrls: ['./boot.scss']
})
export class Boot implements OnInit {
  private readonly router = inject(Router);

  ngOnInit(): void {
    setTimeout(() => {
      this.router.navigate(['/idle']);
      console.log('Navigating to idle screen...');
    }, 4000);
  }
}