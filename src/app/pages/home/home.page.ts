import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonItem, IonInput, IonList, IonLabel, IonButton
} from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { debounceTime, map, startWith } from 'rxjs/operators';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { SocialService, Post } from '../../core/services/social.service';
import { KpiService } from '../../core/metrics/kpi.service';
import { Observable, combineLatest } from 'rxjs';

@Component({
  standalone: true,
  selector: 'app-home',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonItem, IonInput, IonList, IonLabel, IonButton
  ],
  templateUrl: './home.page.html',
})
export class HomePage {

  search = new FormControl('');
  posts$ = this.social.getPosts();

  filtered$: Observable<Post[]> = combineLatest([
    this.posts$,
    this.search.valueChanges.pipe(startWith(''), debounceTime(300))
  ]).pipe(
    map(([posts, q]) => {
      const query = (q ?? '').toLowerCase();
      const res = posts.filter(p =>
        (p.title + p.body).toLowerCase().includes(query)
      ).slice(0, 24);

      this.kpi.setRenderItems(res.length);
      return res;
    })
  );

  constructor(
    private social: SocialService,
    private router: Router,
    public kpi: KpiService
  ) {}

  trackById(_: number, p: Post) {
    return p.id;
  }

  openPost(p: Post) {
    this.router.navigate(['/detail'], { queryParams: { id: p.id } });
  }

  goSettings() {
    this.router.navigate(['/settings']);
  }
}
