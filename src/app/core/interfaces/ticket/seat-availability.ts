/**
 * Whether a seat can be bought now. `available`: its ticket is free and in the batch on sale. `taken`: reserved or
 * sold. `not_on_sale`: no ticket yet, or its ticket is in a later batch.
 */
export type TSeatAvailability = 'available' | 'taken' | 'not_on_sale';
