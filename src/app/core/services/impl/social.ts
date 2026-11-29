import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Tags } from '../../../features/posts/content-editor/content-editor';
import environment from '../../../environment/environment';
import { Observable } from 'rxjs';

export interface MediaItem {
  url: string,
  category: string
  duration: number
}

export interface PostDetail {
  content: string | null,
  postId: number,
  userId: number
  createdAt: string,
  updatedAt: string
}

export interface CommentDetail {
  content: string | null,
  postId: number,
  userId: number
  createdAt: string,
  updatedAt: string,
  media: string,
  id: number
}

export interface TagItem {
  tag: string
}

export interface PostUser {
  firstName: string,
  lastName: string,
  displayName: string,
  club: string
  photoUrl: string | null
}

export interface PostItem {
  media: MediaItem[],
  tags: TagItem[]
  user: PostUser
  post: PostDetail
  comments: CommentDetail[]

}

export interface Feed {
  feed: PostItem[]
}

@Service()
export class SocialService {
  private readonly http = inject(HttpClient)

  getFeed(): Observable<Feed> {
    return this.http.get<Feed>(`${environment.BACKEND_URL}/feed`, { withCredentials: true })
  }

  getTags(): Observable<Tags> {
    return this.http.get<Tags>(`${environment.BACKEND_URL}/tag`, { withCredentials: true })
  }

  createPost(post: FormData): Observable<PostItem> {
    return this.http.post<PostItem>(`${environment.BACKEND_URL}/post`, post, { withCredentials: true })
  }

  createComment(comment: FormData): Observable<string> {
    return this.http.post<string>(`${environment.BACKEND_URL}/comment/`, comment, { withCredentials: true })
  }
}
