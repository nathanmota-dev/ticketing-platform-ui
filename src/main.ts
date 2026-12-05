import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { CApp } from './app/app';

bootstrapApplication(CApp, appConfig).catch((err) => console.error(err));
