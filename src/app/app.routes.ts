import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login-component/login-component';
import { RegisterComponent } from './features/auth/register-component/register-component';
import { RegisterSuccessComponent } from './features/auth/register-success-component/register-success-component';
import { VerifyEmailComponent } from './features/auth/verify-email-component/verify-email-component';
import { FeedComponent } from './features/feed/feed-component/feed-component';
import { AuthLayoutComponent } from './layout/auth-layout-component/auth-layout-component';
import { AuthenticatedLayoutComponent } from './layout/authenticated-layout-component/authenticated-layout-component';
import { authGuard } from './shared/guards/auth-guard';
import { publicGuard } from './shared/guards/public-guard';
import { registerSuccessGuard } from './shared/guards/register-success-guard-guard';
import { FeedContainerComponent } from './features/feed/feed-container/feed-container';
import { VideoPreviewer } from './features/posts/video-previewer/video-previewer';

export const routes: Routes = [
  {
    path: '',
    component: AuthLayoutComponent,
    children: [
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
      },
      {
        path: 'login',
        component: LoginComponent
      },
      {
        path: 'register',
        component: RegisterComponent
      },
      {
        path: 'verify',
        component: VerifyEmailComponent
      }
      ,
      {
        path: 'register-success',
        component: RegisterSuccessComponent,
        canActivate: [registerSuccessGuard]
      }
    ],
    canActivate: [publicGuard]
  },

  {
    path: 'app',
    component: AuthenticatedLayoutComponent,
    children: [
      {
        path: 'feed',
        component: FeedContainerComponent
      }, {
        path: '',
        pathMatch: 'full',
        redirectTo: 'feed'
      },
      {
        path: 'video',
        component: VideoPreviewer
      }

    ],
    canActivate: [authGuard]
  }
];
