import * as z from 'zod/mini';

/** One error message per field name. Empty object means valid. */
export type TFieldErrors<TField extends string = string> = Partial<Record<TField, string>>;

/**
 * Validates `VValue` against a Zod schema and keeps the first error message of each top-level field.
 */
export function FValidateSchema<TField extends string>(
  VSchema: z.ZodMiniType,
  VValue: unknown,
): TFieldErrors<TField> {
  const VResult = VSchema.safeParse(VValue);
  if (VResult.success) {
    return {};
  }

  const VErrors: TFieldErrors<TField> = {};
  for (const VIssue of VResult.error.issues) {
    const VField = VIssue.path[0];
    if (typeof VField === 'string' && !(VField in VErrors)) {
      VErrors[VField as TField] = VIssue.message;
    }
  }
  return VErrors;
}

/**
 * Combines client validation errors (shown only for touched fields, or all fields after submit)
 * with server-returned field errors (always shown until cleared on edit).
 */
export function FVisibleFieldErrors<TField extends string>(
  VClientErrors: TFieldErrors<TField>,
  VServerErrors: TFieldErrors<TField>,
  VTouched: ReadonlySet<TField>,
  VSubmitted: boolean,
): TFieldErrors<TField> {
  const VVisible: TFieldErrors<TField> = {};

  for (const [VKey, VMessage] of Object.entries(VClientErrors) as [TField, string | undefined][]) {
    if (VMessage && (VSubmitted || VTouched.has(VKey))) {
      VVisible[VKey] = VMessage;
    }
  }

  for (const [VKey, VMessage] of Object.entries(VServerErrors) as [TField, string | undefined][]) {
    if (VMessage) {
      VVisible[VKey] = VMessage;
    }
  }

  return VVisible;
}

/** Adds one or more fields to the touched set, keeping the same reference when nothing changed. */
export function FAddTouched<TField extends string>(
  VTouched: ReadonlySet<TField>,
  ...VFields: TField[]
): ReadonlySet<TField> {
  if (VFields.every((VField) => VTouched.has(VField))) {
    return VTouched;
  }
  const VNext = new Set(VTouched);
  for (const VField of VFields) {
    VNext.add(VField);
  }
  return VNext;
}

/** Removes one or more fields from an error map, keeping the same reference when none were set. */
export function FClearFieldError<TField extends string>(
  VErrors: TFieldErrors<TField>,
  ...VFields: TField[]
): TFieldErrors<TField> {
  if (VFields.every((VField) => !(VField in VErrors))) {
    return VErrors;
  }
  const VNext = { ...VErrors };
  for (const VField of VFields) {
    delete VNext[VField];
  }
  return VNext;
}
