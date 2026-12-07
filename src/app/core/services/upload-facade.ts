import { inject, Injectable } from '@angular/core';
import { defer, map, Observable, switchMap, throwError } from 'rxjs';
import { VErrorMessages } from '../erros/error-messages';
import { IAppError } from '../interfaces/common/app-error';
import { TUploadContentType } from '../interfaces/upload/upload-policy';
import { VUploadFileSchema } from '../schemas/common-schemas';
import { CUploadHttpService } from './upload-http-service';

/** Field of `IAppError.errors` that holds why a file was refused before reaching the API. */
export const VUploadFileField = 'file';

/**
 * Uploads files straight to the storage: asks the API for a presigned URL, sends the file there,
 * and gives back the `key` to attach to a resource (an event's `flyerKey`).
 */
@Injectable({ providedIn: 'root' })
export class CUploadFacade {
  private readonly VUploadHttp = inject(CUploadHttpService);

  /**
   * Emits the file's `key` once it is in the storage. A file the API would refuse (type or size)
   * fails right away with an `InvalidParameters` error on the `file` field, without any request.
   */
  MUpload(VFile: File): Observable<string> {
    return defer(() => {
      const VProblem = FGetFileProblem(VFile);
      if (VProblem !== null) {
        return throwError(() => FInvalidFileError(VProblem));
      }

      return this.VUploadHttp.MCreateUploadUrl({
        contentType: VFile.type as TUploadContentType,
        size: VFile.size,
      }).pipe(
        switchMap((VUpload) =>
          this.VUploadHttp.MPutFile(VUpload.uploadUrl, VFile).pipe(map(() => VUpload.key)),
        ),
      );
    });
  }
}

/** Why the API would refuse the file, or `null` when it is accepted. */
export function FGetFileProblem(VFile: File): string | null {
  const VResult = VUploadFileSchema.safeParse({ type: VFile.type, size: VFile.size });
  return VResult.success ? null : (VResult.error.issues[0]?.message ?? null);
}

function FInvalidFileError(VProblem: string): IAppError {
  return {
    status: 0,
    code: 'InvalidParameters',
    message: VErrorMessages.InvalidParameters,
    errors: { [VUploadFileField]: [VProblem] },
  };
}
