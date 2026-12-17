import { Component, inject, Input } from '@angular/core';
import { CommentDetail } from '../../../core/services/impl/social';
import { RouterLink } from '@angular/router';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time-pipe';
import { ClockService } from '../../../core/services/impl/clock-service';
import { AudioPreviewer } from '../../posts/audio-previewer/audio-previewer';
import { VideoPreviewer } from '../../posts/video-previewer/video-previewer';
import { PhotoPreviewer } from '../../posts/photo-previewer/photo-previewer';

@Component({
  selector: 'ngs-comment',
  imports: [RouterLink, RelativeTimePipe, AudioPreviewer, VideoPreviewer, PhotoPreviewer],
  templateUrl: './comment.html',
  styleUrl: './comment.scss',
})
export class Comment {
  @Input()
  comment: CommentDetail | null = null

  clock = inject(ClockService)
}
