import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'ngs-photo-previewer',
  imports: [],
  templateUrl: './photo-previewer.html',
  styleUrl: './photo-previewer.scss',
})
export class PhotoPreviewer {
  @Input()
  recordingId: string = crypto.randomUUID()

  @Input()
  photoUrl: string = ''

  @Output()
  delete: EventEmitter<string> = new EventEmitter()

  @Input()
  canDelete: boolean = false

  handleDelete() {
    this.delete.emit(this.recordingId)
  }
}
