import { Component, EventEmitter, Output, Input, signal, ViewChild, ElementRef, computed } from '@angular/core';
import { IDLE, MediaState, PAUSED, PLAYED, PLAYING } from '../../../models/media.state';

@Component({
  selector: 'ngs-video-previewer',
  imports: [],
  templateUrl: './video-previewer.html',
  styleUrl: './video-previewer.scss',
})
export class VideoPreviewer {

  @Input()
  recordingId: string = crypto.randomUUID()

  @Output()
  delete: EventEmitter<string> = new EventEmitter()

  @Input()
  canDelete: boolean = false

  @Input()
  videoUrl: string = ''

  @ViewChild('videoPlayer')
  videoPlayerElementRef!: ElementRef<HTMLVideoElement>

  isMuted = signal<boolean>(false)
  playbackState = signal<MediaState>(IDLE)
  videoCurrentTime = signal<number>(0)

  playbackPercent = computed(() => {
    if (this.videoDuration == 0) {
      return 0;
    }
    return Math.round(this.videoCurrentTime() / this.videoDuration * 100)
  })

  videoDuration: number = 0;


  handleDelete() {
    if (this.videoUrl) {
      URL.revokeObjectURL(this.videoUrl)
      this.videoUrl = ''
    }
    this.delete.emit(this.recordingId)
  }

  handlePlayEnded() {
    this.playbackState.set(PLAYED)
  }

  handleMute() {
    this.isMuted.set(!this.isMuted())
    this.videoPlayerElementRef.nativeElement.muted = this.isMuted()
  }

  handleMetaDataLoad(videoPlayer: HTMLVideoElement) {
    console.log(videoPlayer.duration)
    this.videoDuration = (videoPlayer.duration)
  }

  handlePlayback() {
    switch (this.playbackState()) {
      case PLAYING:
        this.playbackState.set(PAUSED)
        this.videoPlayerElementRef.nativeElement.pause()
        break;
      case PLAYED:
        this.playbackState.set(PLAYING)
        this.videoPlayerElementRef.nativeElement.play()
        break;
      case PAUSED:
        this.playbackState.set(PLAYING)
        this.videoPlayerElementRef.nativeElement.play()
        break;
      case IDLE:
        this.videoPlayerElementRef.nativeElement.play()
        this.playbackState.set(PLAYING)
        break;
      default:
        throw new Error('Unknow playback state')
    }
  }

  handleVideoPlayerTimeUpdate() {
    const currentTime = Math.floor(this.videoPlayerElementRef.nativeElement.currentTime)
    this.videoCurrentTime.set(currentTime)
  }

  formatTime(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
  }
}
