import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { FAuthErrorInterceptor } from './core/interceptors/auth-error-interceptor';
import { FCredentialsInterceptor } from './core/interceptors/credentials-interceptor';
import { FErrorInterceptor } from './core/interceptors/error-interceptor';
import { CAuthFacade } from './core/services/auth-facade';
import { VAppRoutes } from './app.routes';

export const VAppConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(VAppRoutes),
    provideHttpClient(
      withFetch(),
      // FErrorInterceptor goes first: it wraps the others, which still see the raw HttpErrorResponse.
      withInterceptors([FErrorInterceptor, FCredentialsInterceptor, FAuthErrorInterceptor]),
    ),
    // Knows who is logged in before the first navigation, so the guards don't flash the wrong page.
    provideAppInitializer(() => inject(CAuthFacade).MRestoreSession()),
  ],
};
