import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { VEnvironment } from '../enviroments/environment';
import { IAppError } from '../interfaces/common/app-error';
import { VUploadPolicy } from '../interfaces/upload/upload-policy';
import { CUploadFacade, VUploadFileField } from './upload-facade';

const VEndpoint = VEnvironment.ApiEndpoint.UploadEndpoint;
const VUploadUrl = 'https://bucket.example.com/uploads/u1/f1.png?signature=abc';
const VKey = 'uploads/u1/f1.png';

describe('CUploadFacade', () => {
  function FSetup() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    return {
      VUpload: TestBed.inject(CUploadFacade),
      VHttp: TestBed.inject(HttpTestingController),
    };
  }

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('asks for a presigned URL, sends the file there and gives back the key', async () => {
    const { VUpload, VHttp } = FSetup();
    const VFile = new File(['image'], 'flyer.png', { type: 'image/png' });
    const VResult = firstValueFrom(VUpload.MUpload(VFile));

    const VCreate = VHttp.expectOne(VEndpoint.Create);
    expect(VCreate.request.method).toBe('POST');
    expect(VCreate.request.body).toEqual({ contentType: 'image/png', size: VFile.size });
    VCreate.flush({ uploadUrl: VUploadUrl, key: VKey, expiresAt: '2026-12-05T12:00:00Z' });

    const VPut = VHttp.expectOne(VUploadUrl);
    expect(VPut.request.method).toBe('PUT');
    expect(VPut.request.body).toBe(VFile);
    expect(VPut.request.headers.get('Content-Type')).toBe('image/png');
    VPut.flush(null);

    expect(await VResult).toBe(VKey);
  });

  it.each([
    ['a type the API refuses', new File(['x'], 'flyer.gif', { type: 'image/gif' })],
    ['an empty file', new File([], 'flyer.png', { type: 'image/png' })],
    ['a file over 10 MB', FFileOfSize(VUploadPolicy.MaxBytes + 1)],
  ])('refuses %s without any request', async (_VCase, VFile) => {
    const { VUpload, VHttp } = FSetup();
    const VError: IAppError = await firstValueFrom(VUpload.MUpload(VFile)).catch(
      (VCaught) => VCaught,
    );

    expect(VError.code).toBe('InvalidParameters');
    expect(VError.errors?.[VUploadFileField]?.length).toBe(1);
    VHttp.expectNone(VEndpoint.Create);
  });
});

function FFileOfSize(VSize: number): File {
  const VFile = new File(['x'], 'flyer.png', { type: 'image/png' });
  Object.defineProperty(VFile, 'size', { value: VSize });
  return VFile;
}
