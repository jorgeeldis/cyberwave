import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  // Store the information here
  private savedData: string = '';

  // Save info method
  setData(data: string): void {
    this.savedData = data;
  }

  // Retrieve info method
  getData(): string {
    return this.savedData;
  }
}
