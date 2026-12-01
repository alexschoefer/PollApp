import { Component, output } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-delete-button',
  styleUrl: './delete-button.scss',
  templateUrl: './delete-button.html',
})
export class DeleteButton {

  delete = output<void>();

  onDelete() {
    this.delete.emit();
  }
}