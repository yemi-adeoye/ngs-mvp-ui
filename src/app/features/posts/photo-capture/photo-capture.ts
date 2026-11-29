import { Component, ElementRef, EventEmitter, Output, signal, ViewChild } from '@angular/core';
import { CAPTURED, IDLE, MediaState } from '../../../models/media.state';
import { MediaMode } from '../content-editor/content-editor';
import { MediaType } from '../../../models/media';

export interface PhotoRecording {
  blob: Blob | null,
  id: string
  url: string,
  type: 'IMAGE'
}

@Component({
  selector: 'ngs-photo-capture',
  imports: [],
  templateUrl: './photo-capture.html',
  styleUrl: './photo-capture.scss',
})
export class PhotoCapture {
  @Output()
  mediaMode: EventEmitter<MediaMode> = new EventEmitter()

  @Output()
  photoComplete: EventEmitter<PhotoRecording> = new EventEmitter();

  @ViewChild('camera')
  cameraElementRef!: ElementRef<HTMLVideoElement>

  @ViewChild('capturedPhoto')
  capturedPhotoElementRef!: ElementRef<HTMLCanvasElement>


  @ViewChild('camera')
  set cameraElement(element: ElementRef<HTMLVideoElement> | undefined) {
    if (element) {
      void this.attachCamera(element);
    }
  }

  private mediaStream: MediaStream | null = null;
  controlState = signal<MediaState>(IDLE);
  photoUrl = signal<string>('');

  capturedPhoto: PhotoRecording = {
    blob: null,
    id: '',
    url: '',
    type: 'IMAGE'
  };



  handleCloseButtonClick() {
    this.mediaMode.emit('picker')
  }

  async ngAfterViewInit(): Promise<void> {
    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: true
      });

      if (this.cameraElementRef) {
        await this.attachCamera(this.cameraElementRef);
      }

    } catch (error) {
      console.error('Unable to initialize camera', error);
    }
  }

  ngOnDestroy(): void {
    this.mediaStream?.getTracks().forEach(track => track.stop());


  }

  handleCameraButtonClick() {
    switch (this.controlState()) {
      case CAPTURED:
        this.controlState.set(IDLE)
        this.photoUrl.set('')
        this.capturedPhoto = {
          blob: null,
          id: '',
          url: '',
          type: 'IMAGE'
        }

        break;
      case IDLE:
        this.capturePhoto()

        break;
      default:
        console.error('Invalid control state!')
    }
  }

  handleUsePhotoButtonClick() {
    this.mediaMode.emit(null)
    this.photoComplete.emit(this.capturedPhoto)
  }

  capturePhoto(): void {

    const video = this.cameraElementRef.nativeElement
    const canvas = this.capturedPhotoElementRef.nativeElement

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    const context = canvas.getContext('2d')

    if (!context) {
      console.error('Unable to obtain canvas context');
      return;
    }

    context?.drawImage(video, 0, 0, canvas.width, canvas.height)

    canvas.toBlob((blob) => {
      if (!blob) {
        console.error('Unable to capture photo')
        return
      }

      if (this.photoUrl()) {
        URL.revokeObjectURL(this.photoUrl());
      }

      this.photoUrl.set(URL.createObjectURL(blob))

      this.capturedPhoto = {
        id: crypto.randomUUID(),
        blob,
        url: this.photoUrl(),
        type: 'IMAGE'
      };

      this.controlState.set(CAPTURED)
    }, 'image/jpeg', 0.9)
  }


  private async attachCamera(
    element: ElementRef<HTMLVideoElement>
  ): Promise<void> {
    if (!this.mediaStream) return;

    element.nativeElement.srcObject = this.mediaStream;

    try {
      await element.nativeElement.play();
    } catch (error) {
      console.error('Unable to play camera stream', error);
    }
  }


}
