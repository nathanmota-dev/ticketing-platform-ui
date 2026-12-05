import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { VEnvironment } from '../enviroments/environment';
import { FCredentialsInterceptor, FIsApiUrl } from './credentials-interceptor';

describe('FCredentialsInterceptor', () => {
  function FSetup() {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([FCredentialsInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    return {
      VHttpClient: TestBed.inject(HttpClient),
      VHttp: TestBed.inject(HttpTestingController),
    };
  }

  it('sends the cookie to the API', () => {
    const { VHttpClient, VHttp } = FSetup();
    VHttpClient.get(VEnvironment.ApiEndpoint.AuthEndpoint.Me).subscribe();
    expect(VHttp.expectOne(VEnvironment.ApiEndpoint.AuthEndpoint.Me).request.withCredentials).toBe(
      true,
    );
  });

  it("doesn't send the cookie to another host", () => {
    const { VHttpClient, VHttp } = FSetup();
    VHttpClient.put('https://bucket.example.com/upload', null).subscribe();
    expect(VHttp.expectOne('https://bucket.example.com/upload').request.withCredentials).toBe(
      false,
    );
  });

  it("doesn't match a host that only starts like the API", () => {
    expect(FIsApiUrl(VEnvironment.UrlBack + '/auth/me')).toBe(true);
    expect(FIsApiUrl(VEnvironment.UrlBack + '-evil/auth/me')).toBe(false);
  });
});
