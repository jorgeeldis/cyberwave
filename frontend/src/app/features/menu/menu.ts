import { Component, OnInit, inject, signal, computed, effect, untracked, ViewChild, ElementRef } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { SoundService } from '../../core/services/sound.service';
import { MenuItem } from '../../core/models/models';
import { ApiService } from '../../core/services/api.service';
import { CartService } from '../../core/services/cart.service';
import { Router } from '@angular/router';
import { KioskStateService } from '../../core/services/kiosk_state.service';
import { DataService } from '../../core/services/interaction.service';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule],
  
  templateUrl: './menu.html',
  styleUrls: ['./menu.scss']
})
export class Menu implements OnInit {
  @ViewChild('gridCol') gridCol!: ElementRef<HTMLDivElement>;
  cartService = inject(CartService);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly api = inject(ApiService);
  showModal = signal(false);
  private allItems = signal<MenuItem[]>([]);
  code: string[] = [""];
  selectedSection = signal<string>('Promos');
  sections = ['Promos', 'Combos', 'Burgers', 'Extras', 'Beverages', 'Desserts'];
  private recentlyAdded = signal<Set<number>>(new Set());

  items = computed(() => {
    const section = this.selectedSection();
    return this.allItems().filter(
      item => item.section.toLowerCase() === section.toLowerCase()
    );
  });

  private readonly kioskState = inject(KioskStateService);

  constructor(public sound: SoundService, private dataservice: DataService) {
    effect(() => {
      const payload = this.kioskState.currentVoiceCommand();
      if (!payload) return;
      const cmd = payload.command;

      const sectionMap: Record<string, string> = {
        'burgers': 'Burgers', 'extras': 'Extras', 'beverages': 'Beverages',
        'desserts': 'Desserts', 'combos': 'Combos', 'promos': 'Promos',
      };
      if (sectionMap[cmd]) { this.selectedSection.set(sectionMap[cmd]); this.sound.playClickSound(); return; }

      if (cmd === 'go up')   { this.gridCol?.nativeElement.scrollBy({ top: -300, behavior: 'smooth' }); return; }
      if (cmd === 'go down') { this.gridCol?.nativeElement.scrollBy({ top:  300, behavior: 'smooth' }); return; }
      if (cmd === 'go back') { this.location.back(); return; }

      if (cmd === 'go to cart') { this.router.navigate(['/cart']); this.sound.playClickSound(); return; }
      if (cmd === 'clear cart') { this.cartService.clear(); return; }

      if (cmd.startsWith('add ')) {
        const name = cmd.slice(4);
        untracked(() => {
          const item = this.allItems().find(i => i.name.toLowerCase() === name);
          if (item) this.addToCart(item);
        });
        return;
      }

      if (cmd.startsWith('remove ')) {
        const name = cmd.slice(7);
        untracked(() => {
          const item = this.allItems().find(i => i.name.toLowerCase() === name);
          if (item) this.cartService.remove(item.id);
        });
        return;
      }

      if (cmd === 'continue to payment' || cmd === 'confirm order' || cmd === 'confirm') {
        this.router.navigate(['/order_summary']); this.sound.playClickSound(); return;
      }
      if (cmd === 'cancel order') {
        this.cartService.clear(); this.router.navigate(['/boot']); return;
      }
      if (cmd === 'cancel') {
        this.closeModal(); return;
      }
    });
  }

  ngOnInit(): void {
    this.kioskState.currentView.set('menu');
    this.api.menu().subscribe({
      next:  data => this.allItems.set(data),
      error: err  => console.error('Menu load failed', err)
    });
    if (this.dataservice.getData() == 'speak')
      console.log("SPEAK")
  }

  sectionChosen(section: string): void {
    this.selectedSection.set(section);
    this.sound.playClickSound()
  }

  isRecentlyAdded(itemId: number): boolean {
    return this.recentlyAdded().has(itemId);
  }

  goToCart(): void {
    this.router.navigate(['/cart']);
    this.sound.playClickSound()
  }

  addToCart(item: MenuItem): void {
    console.log(item)
    console.log(this.cartService.items())
    this.cartService.add(item);
    this.recentlyAdded.update(s => new Set(s).add(item.id));
    setTimeout(() => {
      this.recentlyAdded.update(s => { const n = new Set(s); n.delete(item.id); return n; });
    }, 1500);
    this.sound.playClickSound()
  }

  openModal(): void {
    this.api.staff().subscribe({
      next:  response => {console.log(response); this.showModal.set(true);},
      error: err  => console.error('Menu load failed', err)
    });
  }

  closeModal(): void { this.showModal.set(false); this.code[0] = ''; }

  backspace(): void { this.code[0] = this.code[0].slice(0, -1); }

  codeStaff(num: string) {
    this.api.staff().subscribe({
      next:  response => {console.log(response[0].code); this.showModal.set(true); if (this.code[0] == response[0].code)
      this.router.navigate(['/staff']);},
      error: err  => console.error('Menu load failed', err)
    });
    console.log(num)
    this.code[0] += num
    console.log(this.code)
  }
}
