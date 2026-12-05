export interface IEventVenue {
  name: string;
  city: string;
}

export interface IEventSummary {
  id: string;
  name: string;
  category: string;
  startsAt: string;
  venue: IEventVenue;
  flyerUrl: string | null;
  price: number | null;
}
