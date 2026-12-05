import { VExternalEnv } from './external-enviroment';

const VUrlBack = VExternalEnv.UrlBackProd;

export const VEnvironment = {
  Production: true,
  UrlBack: VUrlBack,
  ApiEndpoint: {
    AuthEndpoint: {
      Register: VUrlBack + '/auth/register',
      Login: VUrlBack + '/auth/login',
      Logout: VUrlBack + '/auth/logout',
      Me: VUrlBack + '/auth/me',
    },
    UserEndpoint: {
      List: VUrlBack + '/users',
      Create: VUrlBack + '/users',
      Get: VUrlBack + '/users/{id}',
      Update: VUrlBack + '/users/{id}',
      Delete: VUrlBack + '/users/{id}',
      Roles: VUrlBack + '/users/{id}/roles',
    },
    VenueEndpoint: {
      List: VUrlBack + '/venues',
      Create: VUrlBack + '/venues',
      Get: VUrlBack + '/venues/{id}',
      Update: VUrlBack + '/venues/{id}',
      Delete: VUrlBack + '/venues/{id}',
      CreateSection: VUrlBack + '/venues/{id}/sections',
      UpdateSection: VUrlBack + '/venues/{id}/sections/{sectionId}',
      DeleteSection: VUrlBack + '/venues/{id}/sections/{sectionId}',
    },
    EventEndpoint: {
      List: VUrlBack + '/events',
      Mine: VUrlBack + '/events/mine',
      Create: VUrlBack + '/events',
      Get: VUrlBack + '/events/{id}',
      Update: VUrlBack + '/events/{id}',
      Delete: VUrlBack + '/events/{id}',
      Publish: VUrlBack + '/events/{id}/publish',
      Cancel: VUrlBack + '/events/{id}/cancel',
    },
    TicketEndpoint: {
      List: VUrlBack + '/events/{eventId}/tickets',
      Create: VUrlBack + '/events/{eventId}/tickets',
      BySection: VUrlBack + '/events/{eventId}/tickets/sections/{sectionId}',
      Stream: VUrlBack + '/events/{eventId}/tickets/stream',
    },
    BookingEndpoint: {
      Create: VUrlBack + '/bookings',
      Mine: VUrlBack + '/bookings/me',
      Get: VUrlBack + '/bookings/{id}',
      Checkout: VUrlBack + '/bookings/{id}/checkout',
      Cancel: VUrlBack + '/bookings/{id}/cancel',
    },
    WaitingQueueEndpoint: {
      Join: VUrlBack + '/waiting-queue',
      Me: VUrlBack + '/waiting-queue/me',
    },
    UploadEndpoint: {
      Create: VUrlBack + '/uploads',
    },
    HealthEndpoint: {
      Get: VUrlBack + '/health',
    },
  },
};
