import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { VEnvironment } from '../enviroments/environment';
import { ICreateUploadRequest } from '../interfaces/upload/create-upload-request';
import { IUploadUrl } from '../interfaces/upload/upload-url';

/** HTTP calls of `/api/uploads`, and the `PUT` of the file to the storage's presigned URL. */
@Injectable({ providedIn: 'root' })
export class CUploadHttpService {
  private readonly VHttp = inject(HttpClient);
  private readonly VEndpoint = VEnvironment.ApiEndpoint.UploadEndpoint;

  MCreateUploadUrl(VRequest: ICreateUploadRequest): Observable<IUploadUrl> {
    return this.VHttp.post<IUploadUrl>(this.VEndpoint.Create, VRequest);
  }

  /** Sends the file to the storage, not the API: `FCredentialsInterceptor` sends no cookie to that host. */
  MPutFile(VUploadUrl: string, VFile: File): Observable<void> {
    return this.VHttp.put<void>(VUploadUrl, VFile, {
      headers: new HttpHeaders({ 'Content-Type': VFile.type }),
    });
  }
}
