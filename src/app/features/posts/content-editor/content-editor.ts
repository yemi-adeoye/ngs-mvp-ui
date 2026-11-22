import { Component, computed, ElementRef, EventEmitter, inject, Output, signal, ViewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { AudioRecording } from '../../../core/services/impl/audio-service';
import { PostItem, SocialService } from '../../../core/services/impl/social';
import { VideoRecording } from '../../../core/services/impl/video-service';
import { AudioCapture } from '../audio-capture/audio-capture';
import { AudioPreviewer } from '../audio-previewer/audio-previewer';
import { MediaPicker } from '../media-picker/media-picker';
import { PhotoCapture, PhotoRecording } from '../photo-capture/photo-capture';
import { PhotoPreviewer } from '../photo-previewer/photo-previewer';
import { VideoCapture } from '../video-capture/video-capture';
import { VideoPreviewer } from '../video-previewer/video-previewer';



export type MediaMode = 'audio' | 'photo' | 'video' | 'picker' | null
export interface Tags { id: number, name: string }
@Component({
  selector: 'ngs-content-editor',
  imports: [ReactiveFormsModule, VideoPreviewer, PhotoPreviewer, AudioCapture, AudioPreviewer, MediaPicker, PhotoCapture, VideoCapture],
  templateUrl: './content-editor.html',
  styleUrl: './content-editor.scss',
})
export class ContentEditor {
  audioRecordings = signal<AudioRecording[]>([])
  videoRecordings = signal<VideoRecording[]>([])
  photoRecordings = signal<PhotoRecording[]>([])


  mediaMode = signal<MediaMode>(null)

  totalMedia = computed<number>(() => this.audioRecordings().length + this.photoRecordings().length + this.videoRecordings().length)
  MAX_MEDIA_COUNT = 5

  postForm = new FormGroup({
    content: new FormControl(''),
    tags: new FormControl()

  })

  @ViewChild('mediaInput')
  mediaInput!: ElementRef<HTMLInputElement>;

  @Output()
  newPost: EventEmitter<PostItem> = new EventEmitter()

  // tags user has selected
  previewTags = signal<Tags[]>([])

  // tags fetched from the backend
  tags = signal<Tags[]>([])

  private socialService = inject(SocialService)


  ngOnInit(): void {
    this.socialService.getTags().subscribe((response) => {
      const tags = Array.isArray(response) ? response : []
      this.tags.set(tags)
      console.log(this.tags())
    })
  }

  handleMediaButtonClick() {
    this.mediaMode.set('picker')
  }

  handleMediaModeSelect(mediaMode: MediaMode) {

    this.mediaMode.set(mediaMode)

  }
  handleLibraryButtonClick() {
    this.mediaMode.set(null)
    this.mediaInput.nativeElement.click()

  }

  async handleFileSelect(event: Event) {
    const input = event.target as HTMLInputElement
    const files = Array.from(input.files ?? [])
    if (!files.length) {
      return;
    }
    const max = this.MAX_MEDIA_COUNT - this.totalMedia()
    if (max <= 0) {
      return
    }

    for (const file of files.slice(0, max)) {
      const url = URL.createObjectURL(file);
      const fileType = this.getFileType(file.type);
      switch (fileType?.toUpperCase()) {
        case 'IMAGE':
          this.handlePhotoRecordingUpdate({
            blob: file,
            id: crypto.randomUUID(),
            url
          })
          break;
        case 'AUDIO': {
          try {
            const duration = await this.getAudioDuration(file);

            if (!Number.isFinite(duration) || duration > 60) {
              console.error(`${file.name} exceeds the 60-second limit`);
              continue;
            }

            const url = URL.createObjectURL(file);

            this.handleAudioRecordingUpdate({
              blob: file,
              id: crypto.randomUUID(),
              url,
              duration: Math.floor(duration)
            });

          } catch (error) {
            console.error(`Unable to process ${file.name}`, error);
          }

          break;
        }
        case 'VIDEO': {
          try {
            const duration = await this.getVideoDuration(file);

            if (duration > 60) {
              console.error(`${file.name} exceeds the 60-second limit`);
              continue;
            }

            const url = URL.createObjectURL(file);

            this.handleVideoRecordingUpdate({
              blob: file,
              id: crypto.randomUUID(),
              url,
              duration: Math.floor(duration)
            });

          } catch (error) {
            console.error(`Unable to process ${file.name}`, error);
          }

        }
          break;

        default:
          console.error('Unknown media format!')
      }
    }
  }

  private getAudioDuration(file: File): Promise<number> {
    return new Promise((resolve, reject) => {
      const audio = new Audio();
      const url = URL.createObjectURL(file);

      audio.preload = 'metadata';

      audio.onloadedmetadata = () => {
        const duration = audio.duration;

        URL.revokeObjectURL(url);
        audio.remove();

        resolve(duration);
      };

      audio.onerror = () => {
        URL.revokeObjectURL(url);
        audio.remove();

        reject(new Error('Unable to read audio metadata'));
      };

      audio.src = url;
    });
  }

  private getVideoDuration(file: File): Promise<number> {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      const url = URL.createObjectURL(file);

      video.preload = 'metadata';

      video.onloadedmetadata = () => {
        const duration = video.duration;

        URL.revokeObjectURL(url);
        video.remove();

        resolve(duration);
      };

      video.onerror = () => {
        URL.revokeObjectURL(url);
        video.remove();

        reject(new Error('Unable to read video metadata'));
      };

      video.src = url;
    });
  }

  private getFileType(type: string): string | null {
    const prefix = type.split('/')

    if (!prefix.length) {
      return null;
    }

    return prefix[0];

  }

  handleTagDelete = (tagDeleted: number) => {
    const filtered = this.previewTags().filter(tag => tag.id != tagDeleted)
    this.previewTags.set(filtered)
  }

  handleAudioRecordingUpdate(recording: AudioRecording) {
    const without = this.audioRecordings().filter(rec => rec.id != recording.id)
    this.audioRecordings.set([...without, recording])

  }

  handleVideoRecordingUpdate(recording: VideoRecording) {
    const without = this.videoRecordings().filter(rec => rec.id != recording.id)
    this.videoRecordings.set([...without, recording])

  }

  handlePhotoRecordingUpdate(recording: PhotoRecording) {
    console.log(recording)
    const without = this.photoRecordings().filter(rec => rec.id != recording.id)
    this.photoRecordings.set([...without, recording])
    console.log(this.photoRecordings())
  }

  handlePostButtonClick() {

    const post: FormData = new FormData()

    const postFormContent = this.postForm.getRawValue()

    post.append('content', postFormContent.content!)

    this.combineMedia(post)



    this.previewTags().forEach(tag => post.append('tags', tag.id!.toString()))

    this.socialService.createPost(post).subscribe({
      next: (res) => {
        console.log(res)
        this.newPost.emit(res)

        // clean up
        this.contentCleanUp()
      },
      error: () => {

      }
    })

    console.log(post);
  }

  handleAudioItemDelete(id: string) {

    const updatedRecordings = this.audioRecordings().filter((item) => item.id !== id)
    this.audioRecordings.set(updatedRecordings)

    console.log(this.audioRecordings())
  }

  handleVideoItemDelete(id: string) {

    const updatedRecordings = this.videoRecordings().filter((item) => item.id !== id)
    this.videoRecordings.set(updatedRecordings)

  }

  handlePhotoItemDelete(id: string) {
    const updatedRecordings = this.photoRecordings().filter((item) => item.id !== id)
    this.photoRecordings.set(updatedRecordings)
  }

  private contentCleanUp() {
    this.postForm.reset()
    this.videoRecordings().forEach(item => URL.revokeObjectURL(item.url))
    this.audioRecordings().forEach(item => URL.revokeObjectURL(item.url))
    this.photoRecordings().forEach(item => URL.revokeObjectURL(item.url))

    this.photoRecordings.set([])
    this.audioRecordings.set([])
    this.videoRecordings.set([])
    this.previewTags.set([])
  }

  private combineMedia(post: FormData) {

    for (const video of this.videoRecordings()) {
      console.log(video.blob?.type)
    }
    const media = [
      ...this.audioRecordings(),
      ...this.videoRecordings(),
      ...this.photoRecordings()
    ];
    // TODO fix these extension issues properly
    media.forEach(item => {
      if (item.blob) {
        let filename = "blob"
        if (item.blob.type.startsWith('video')) {
          filename = 'blob.webm'
        }
        post.append('media', item.blob, filename);
      }
    });
  }

  populateSelectedTags = (event: Event) => {
    const select = event.target as HTMLSelectElement;
    const tagId = Number(select.value)

    // that's the description
    if (tagId == 0) {
      return
    }

    if (!this.tags()) {
      return
    }

    const selectedTag = this.tags().find(tag => tag.id === tagId)

    if (selectedTag && !this.previewTags().some(tag => tag.id === selectedTag.id)) {
      this.previewTags.set([...this.previewTags(), selectedTag])
    }

    select.value = '0'

  }

  resizeTextArea(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement
    const maxHeight = 180

    textarea.style.height = 'auto'

    const newHeight = Math.min(textarea.scrollHeight, maxHeight)
    textarea.style.height = `${newHeight}px`;
    textarea.style.overflowY = textarea.scrollHeight > maxHeight ? 'auto' : 'hidden'
  }
}
