import { ApplicationConfig, APP_INITIALIZER } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';

import { routes } from './app.routes';
import { authInterceptor } from './interceptors/auth.interceptor';
import { AuthService } from './services/auth.service';

/**
 * APP_INITIALIZER: runs at app bootstrap. The challenge calls out
 * "User Service and app load to modularize the code" — this hook is
 * how Angular formally lets us run logic during application
 * initialization. We use it to hydrate the auth state from
 * localStorage *before* the router decides where to send the user.
 */
function initAuthFactory(_auth: AuthService) {
  return () => Promise.resolve();
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideAnimations(),
    {
      provide: APP_INITIALIZER,
      useFactory: initAuthFactory,
      deps: [AuthService],
      multi: true,
    },
  ],
};
