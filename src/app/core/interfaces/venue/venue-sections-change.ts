import { IVenueSectionRequest } from './venue-section-request';

/** What changed in a venue's sections while editing it, saved with `CVenueFacade.MUpdateWithSections`. */
export interface IVenueSectionsChange {
  created: IVenueSectionRequest[];
  updated: { id: string; request: IVenueSectionRequest }[];
  removedIds: string[];
}
