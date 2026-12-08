import { Incident, IncidentDraft } from '../store/types';
import { supabase } from './supabaseClient';

const TABLE = 'incidents';

// DB row -> app object
// (if your database column names differ, convert them here)
const fromRow = (r: any): Incident =>
  ({
    id: String(r.id),
    title: r.title,
    category: r.category,
    description: r.description,
    location: r.location,
    datetime: r.datetime,
    image: r.image ?? [],
    author: r.author,
  }) as Incident;

// app draft -> DB row
// (author is not sent: the database fills it from the logged-in user)
const toRow = (d: IncidentDraft) => ({
  title: d.title,
  category: d.category,
  description: d.description,
  location: d.location,
  datetime: d.datetime,
  image: d.image ?? [],
});

export async function getIncidents(): Promise<Incident[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('datetime', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(fromRow);
}

export async function saveIncident(draft: IncidentDraft): Promise<Incident> {
  // Edit: draft has an id. Create: no id, the database makes one.
  const query = draft.id
    ? supabase.from(TABLE).update(toRow(draft)).eq('id', draft.id)
    : supabase.from(TABLE).insert(toRow(draft));

  const { data, error } = await query.select().single();
  if (error) throw new Error(error.message);
  return fromRow(data);
}

export async function deleteIncident(id: string): Promise<void> {
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) throw new Error(error.message);
}