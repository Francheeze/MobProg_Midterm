import AsyncStorage from '@react-native-async-storage/async-storage';
import { Incident, IncidentDraft } from '../store/types';

const REPORTS_KEY = 'reports';

export async function getIncidents(): Promise<Incident[]> {
  const json = await AsyncStorage.getItem(REPORTS_KEY);
  return json ? JSON.parse(json) : [];
}

export async function saveIncident(draft: IncidentDraft): Promise<Incident> {
  const items = await getIncidents();
  const saved = { ...draft, id: draft.id ?? String(Date.now()) } as Incident;

  const next = draft.id
    ? items.map(i => (i.id === saved.id ? { ...i, ...saved } : i))
    : [saved, ...items];

  await AsyncStorage.setItem(REPORTS_KEY, JSON.stringify(next));
  return saved;
}

export async function deleteIncident(id: string): Promise<void> {
  const items = await getIncidents();
  await AsyncStorage.setItem(
    REPORTS_KEY,
    JSON.stringify(items.filter(i => i.id !== id))
  );
}