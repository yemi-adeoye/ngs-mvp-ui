import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, EventEmitter, inject, Input, Output, signal } from '@angular/core';
import { CommentDetail, CommentWithPostStats, PostDetail, PostItem, SocialService } from '../../../core/services/impl/social';
import { JsonPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time-pipe';
import { ClockService } from '../../../core/services/impl/clock-service';
import { VideoPreviewer } from '../../posts/video-previewer/video-previewer';
import { PhotoPreviewer } from '../../posts/photo-previewer/photo-previewer';
import { MediaRecording, MediaType } from '../../../models/media';
import { PhotoRecording } from '../../posts/photo-capture/photo-capture';
import { AudioPreviewer } from '../../posts/audio-previewer/audio-previewer';
import { Comment } from '../../comments/comment/comment';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'ngs-feed-component',
  imports: [RelativeTimePipe, RouterLink, VideoPreviewer, PhotoPreviewer, AudioPreviewer, Comment, ReactiveFormsModule],
  templateUrl: './feed-component.html',
  styleUrl: './feed-component.scss',
  // changeDetection: ChangeDetectionStrategy.OnPush
})
export class FeedComponent {

  // constructor(private cdr: ChangeDetectorRef) {

  // }

  private readonly socialService = inject(SocialService)
  clock = inject(ClockService)

  media = signal<(MediaRecording | PhotoRecording)[]>([])

  commentMediaUploads = signal<Map<number, (MediaRecording | PhotoRecording)>>(new Map())


  @Input()
  feeds: PostItem[] | null = null

  @Output()
  commentCreated = new EventEmitter<CommentWithPostStats>();

  resizeTextArea(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement
    const maxHeight = 180

    textarea.style.height = 'auto'

    const newHeight = Math.min(textarea.scrollHeight, maxHeight)
    textarea.style.height = `${newHeight}px`;
    textarea.style.overflowY = textarea.scrollHeight > maxHeight ? 'auto' : 'hidden'
  }

  getCommentMediaById(id: number): MediaRecording | PhotoRecording | undefined {
    return this.commentMediaUploads().get(id)
  }



  handleMediaDelete($event: string) {
    throw new Error('Method not implemented.');
  }

  async handleFileSelect(event: Event, postId: number) {
    const input = event.target as HTMLInputElement
    const files = Array.from(input.files ?? [])
    if (!files.length) {
      return;
    }

    const file = files[0]

    const url = URL.createObjectURL(file);
    const fileType = this.getFileType(file.type);
    let media: MediaRecording | PhotoRecording | null = null;

    switch (fileType?.toUpperCase()) {
      case MediaType.image:
        media = {
          blob: file,
          id: crypto.randomUUID(),
          url,
          type: 'IMAGE'
        }
        break;

      case MediaType.audio: {
        try {
          const duration = await this.getAudioDuration(file);

          if (!Number.isFinite(duration) || duration > 60) {
            console.error(`${file.name} exceeds the 60-second limit`);
            return
          }

          const url = URL.createObjectURL(file);

          media = {
            blob: file,
            id: crypto.randomUUID(),
            url,
            duration: Math.floor(duration),
            type: 'AUDIO'
          };

        } catch (error) {
          console.error(`Unable to process ${file.name}`, error);
        }

        break;
      }
      case MediaType.video: {
        try {
          const duration = await this.getVideoDuration(file);

          if (duration > 60) {
            console.error(`${file.name} exceeds the 60-second limit`);
            return;
          }

          const url = URL.createObjectURL(file);

          media = {
            blob: file,
            id: crypto.randomUUID(),
            url,
            duration: Math.floor(duration),
            type: 'VIDEO'
          };

        } catch (error) {
          console.error(`Unable to process ${file.name}`, error);
        }

      }
        break;

      default:
        console.error('Unknown media format!')
    }

    if (media) {
      this.commentMediaUploads().set(postId, media)
    }
  }

  commentHasMedia(id: number): boolean {
    return this.commentMediaUploads().has(id)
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

  handleCommentSendButtonClick(content: string, postId: number, elemRef: HTMLTextAreaElement) {
    const comment = new FormData()

    comment.append('content', content)
    comment.append('postId', postId.toString())

    const relatedMedia = this.getCommentMediaById(postId)

    if (relatedMedia?.blob) {
      const fileName = relatedMedia.blob.type.startsWith('video') ? "blob.webm" : "blob"
      comment.append('media', relatedMedia.blob, fileName)
    }

    this.socialService.createComment(comment).subscribe({
      next: (res) => {
        // do clean up
        console.timeEnd('Comment Request')

        console.log(this.commentMediaUploads())
        this.commentMediaUploads().delete(postId);
        console.log(this.commentMediaUploads())

        elemRef.value = ''

        console.log(res)

        // append comment to feed
        this.commentCreated.emit(res)

      },
      error: (err) => {
        console.log(err)
      }
    })
  }
}
