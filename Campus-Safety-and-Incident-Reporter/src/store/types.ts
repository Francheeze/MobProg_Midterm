export type Incident = {
  id: string; title: string; category: string; description: string;
  location: string; datetime: string; image: string[];
  author?: string;
};

export type IncidentDraft = Omit<Incident, 'id'> & { id?: string };