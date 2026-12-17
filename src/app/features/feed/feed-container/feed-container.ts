import { Component, inject, signal } from '@angular/core';
import { ContentEditor } from '../../posts/content-editor/content-editor';
import { FeedComponent } from '../feed-component/feed-component';
import { CommentDetail, CommentWithPostStats, PostItem, SocialService } from '../../../core/services/impl/social';

@Component({
  selector: 'ngs-feed-container',
  imports: [ContentEditor, FeedComponent],
  templateUrl: './feed-container.html',
  styleUrl: './feed-container.scss',
})
export class FeedContainerComponent {

  socialService = inject(SocialService)

  feed = signal<PostItem[]>([])

  async ngOnInit() {
    this.socialService.getFeed().subscribe({
      next: (data) => {
        this.feed.set(data.feed)
        console.log(data.feed[0])
      },
      error: (err) => {
        console.error(err)
      }
    })
  }

  handleNewPost(newPost: PostItem) {
    this.feed.set([newPost, ...this.feed()])
  }

  handleNewComment(newComment: CommentWithPostStats) {
    this.feed().map(item => {
      if (item.post.postId === newComment.comment.postId) {
        item.stats = { ...item.stats, ...newComment.postStats }
        item.comments.push(newComment.comment)
      }
    })

    this.feed.set([...this.feed()])
  }
}

