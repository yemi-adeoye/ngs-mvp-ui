import { Service, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { MediaRecording, MediaType } from '../../../models/media';

export interface VideoRecording extends MediaRecording {

}

@Service()
export class VideoService {
  private videoOnlyStream = signal<MediaStream | null>(null)
  private recordingStream = signal<MediaStream | null>(null);

  private recorder: MediaRecorder | null = null;
  private blobChunks: Blob[] = []
  recordingStartTime = 0

  private readonly MAX_RECORDING_TIME = 60_000;

  recordingTimer: ReturnType<typeof setInterval> | null = null;

  private recordingCompleteSubject = new Subject<VideoRecording>();
  private currentRecordingId: string | null = null
  recordingComplete$ = this.recordingCompleteSubject.asObservable()

  async inititalize(): Promise<void> {

    const videoAudioStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        sampleRate: 48000,
        channelCount: 1
      },
      video: true
    })

    const videoOnlyStream = new MediaStream(
      videoAudioStream.getVideoTracks()
    );



    this.videoOnlyStream.set(videoOnlyStream)
    this.recordingStream.set(videoAudioStream);

    this.recorder = new MediaRecorder(videoAudioStream, {
      mimeType: 'video/webm;codecs=vp8,opus',
      videoBitsPerSecond: 2_500_000,
      audioBitsPerSecond: 128_000
    });

    this.recorder.addEventListener("dataavailable", (event: any) => {
      if (event.data.size > 0) {
        this.blobChunks.push(event.data);
      }
    });

    this.recorder.addEventListener('stop', () => {
      this.clearRecordingTimer();

      const blob = new Blob(this.blobChunks, { type: this.recorder?.mimeType })

      const duration = Math.floor((Date.now() - this.recordingStartTime) / 1000)

      const videoUrl = URL.createObjectURL(blob);

      this.recordingCompleteSubject.next({ id: this.currentRecordingId!, blob, duration, url: videoUrl, type: 'VIDEO' })
    }
    )

  }

  startRecording(id: string, onTimeUpdate: (elapsedSeconds: number) => void) {
    if (!this.recorder) {
      throw new Error('Video recorder has not been initialized!')
    }

    this.currentRecordingId = id

    this.blobChunks = []
    this.recordingStartTime = Date.now()

    this.recorder.start()

    this.recordingTimer = setInterval(() => {
      const elaspedSeconds = Math.floor((Date.now() - this.recordingStartTime) / 1000)
      onTimeUpdate(elaspedSeconds)
      this.enforceMaxRecordingTime()
    }, 250)

  }

  stopRecording() {
    if (!this.recorder) {
      throw new Error('Video recorder has not been initialized!')
    }

    this.recorder.stop()
  }

  get mediaStream() {
    return this.videoOnlyStream()
  }

  private enforceMaxRecordingTime(): void {
    if (Date.now() - this.recordingStartTime >= this.MAX_RECORDING_TIME && this.recorder?.state === 'recording') {
      this.recorder?.stop()
    }
  }

  private clearRecordingTimer(): void {
    if (this.recordingTimer) {
      clearInterval(this.recordingTimer)
      this.recordingTimer = null
    }
  }

  destroy(): void {
    this.clearRecordingTimer();
    if (this.recorder?.state === 'recording') {
      this.recorder.stop()
    }
    this.recordingStream()?.getTracks().forEach(track => track.stop());

    this.recordingStream.set(null)
    this.videoOnlyStream.set(null)

    this.recorder = null
    this.blobChunks = []
  }
}
