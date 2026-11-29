import { Component, inject, signal } from '@angular/core';
import { ContentEditor } from '../../posts/content-editor/content-editor';
import { FeedComponent } from '../feed-component/feed-component';
import { PostItem, SocialService } from '../../../core/services/impl/social';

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
    console.log(newPost)
    this.feed.set([newPost, ...this.feed()])
  }
}

