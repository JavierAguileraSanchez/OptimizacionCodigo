import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonList, IonItem, IonLabel, IonButton
} from '@ionic/angular/standalone';
import { ActivatedRoute, Router } from '@angular/router';
import { SocialService } from '../../core/services/social.service';
import { Observable } from 'rxjs';

@Component({
  standalone: true,
  selector: 'app-detail',
  imports: [
    CommonModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonList, IonItem, IonLabel, IonButton
  ],
  templateUrl: './detail.page.html',
})
export class DetailPage {

  comments$: Observable<any[]>;

  constructor(
    route: ActivatedRoute,
    private router: Router,
    social: SocialService
  ) {
    const id = Number(route.snapshot.queryParamMap.get('id'));
    this.comments$ = social.getComments(id);
  }

  back() {
    this.router.navigate(['/home']);
  }
}
