import { Component, signal } from '@angular/core';
import { ContentEditor } from '../../posts/content-editor/content-editor';
import { FeedComponent } from '../feed-component/feed-component';
import { PostItem } from '../../../core/services/impl/social';

@Component({
  selector: 'ngs-feed-container',
  imports: [ContentEditor, FeedComponent],
  templateUrl: './feed-container.html',
  styleUrl: './feed-container.scss',
})
export class FeedContainerComponent {
  feed = signal<PostItem[]>([])

  handleNewPost(newPost: PostItem) {
    console.log(newPost)
    this.feed.set([newPost, ...this.feed()])
  }
}

