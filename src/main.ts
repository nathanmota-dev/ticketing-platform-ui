import { bootstrapApplication } from '@angular/platform-browser';
import { VAppConfig } from './app/app.config';
import { CApp } from './app/app';

bootstrapApplication(CApp, VAppConfig).catch((VError) => console.error(VError));
