import { Component, inject, Input } from '@angular/core';
import { PostItem, SocialService } from '../../../core/services/impl/social';
import { JsonPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time-pipe';
import { ClockService } from '../../../core/services/impl/clock-service';
import { VideoPreviewer } from '../../posts/video-previewer/video-previewer';
import { PhotoPreviewer } from '../../posts/photo-previewer/photo-previewer';

@Component({
  selector: 'ngs-feed-component',
  imports: [RelativeTimePipe, RouterLink, VideoPreviewer, PhotoPreviewer],
  templateUrl: './feed-component.html',
  styleUrl: './feed-component.scss',
})
export class FeedComponent {

  private readonly socialService = inject(SocialService)
  clock = inject(ClockService)


  @Input()
  feed: PostItem | null = null

  resizeTextArea(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement
    const maxHeight = 180

    textarea.style.height = 'auto'

    const newHeight = Math.min(textarea.scrollHeight, maxHeight)
    textarea.style.height = `${newHeight}px`;
    textarea.style.overflowY = textarea.scrollHeight > maxHeight ? 'auto' : 'hidden'
  }

  handleMediaButtonClick() {
    // this.mediaMode.set('picker')
  }

  handleCommentSendButtonClick(postId: number) {
    const comment = new FormData()
    comment.append('content', "some text")
    comment.append('postId', postId.toString())
    this.socialService.createComment(comment).subscribe({
      next: (res) => {
        console.log(res)
      },
      error: (err) => {
        console.log(err)
      }
    })
  }
}
