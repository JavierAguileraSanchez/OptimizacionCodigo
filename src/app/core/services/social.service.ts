import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { tap, shareReplay } from 'rxjs/operators';
import { KpiService } from '../metrics/kpi.service';

export type Post = { userId: number; id: number; title: string; body: string };
export type Comment = { postId: number; id: number; name: string; email: string; body: string };

@Injectable({ providedIn: 'root' })
export class SocialService {

  private posts$?: Observable<Post[]>;
  private commentsCache = new Map<number, Observable<Comment[]>>();

  constructor(private http: HttpClient, private kpi: KpiService) {}

  getPosts(): Observable<Post[]> {
    if (!this.posts$) {
      this.kpi.incCacheMiss();
      this.kpi.incHttp();

      this.posts$ = this.http
        .get<Post[]>('https://jsonplaceholder.typicode.com/posts')
        .pipe(
          shareReplay(1),
          tap(() => this.kpi.incCacheHit())
        );
    } else {
      this.kpi.incCacheHit();
    }
    return this.posts$;
  }

  getComments(postId: number): Observable<Comment[]> {
    if (!this.commentsCache.has(postId)) {
      this.kpi.incCacheMiss();
      this.kpi.incHttp();

      const req$ = this.http
        .get<Comment[]>(`https://jsonplaceholder.typicode.com/posts/${postId}/comments`)
        .pipe(
          shareReplay(1),
          tap(() => this.kpi.incCacheHit())
        );

      this.commentsCache.set(postId, req$);
    } else {
      this.kpi.incCacheHit();
    }

    return this.commentsCache.get(postId)!;
  }

  clearCache() {
    this.posts$ = undefined;
    this.commentsCache.clear();
  }
}
