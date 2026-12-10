import { File } from 'expo-file-system';
import { Incident, IncidentDraft } from '../store/types';
import { supabase } from './supabaseClient';

const TABLE = 'incidents';
const PHOTO_BUCKET = 'incident-photos';
const SIGNED_URL_TTL_SECONDS = 60 * 60;

type IncidentRow = {
  id: string | number;
  title: string;
  category: string;
  description: string;
  location: string;
  datetime: string;
  image?: string[] | string | null;
  author?: string | null;
};

const contentTypes: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  heic: 'image/heic',
  heif: 'image/heif',
};

function imageList(value: IncidentRow['image']): string[] {
  if (Array.isArray(value)) return value.filter((image): image is string => typeof image === 'string');
  return typeof value === 'string' && value.length > 0 ? [value] : [];
}

function getStoragePath(uri: string): string | null {
  try {
    const pathname = new URL(uri).pathname;
    const markers = [
      `/storage/v1/object/sign/${PHOTO_BUCKET}/`,
      `/storage/v1/object/public/${PHOTO_BUCKET}/`,
    ];
    const marker = markers.find(value => pathname.includes(value));
    if (!marker) return null;
    return decodeURIComponent(pathname.slice(pathname.indexOf(marker) + marker.length));
  } catch {
    return null;
  }
}

async function getDisplayUri(path: string): Promise<string> {
  if (/^https?:\/\//i.test(path) || /^(file|content|blob):\/\//i.test(path)) return path;

  const objectPath = path.startsWith(`${PHOTO_BUCKET}/`)
    ? path.slice(PHOTO_BUCKET.length + 1)
    : path;
  const { data, error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .createSignedUrl(objectPath, SIGNED_URL_TTL_SECONDS);
  if (error) throw new Error(`Could not access incident photo: ${error.message}`);
  return data.signedUrl;
}

async function fromRow(row: IncidentRow): Promise<Incident> {
  const paths = imageList(row.image);
  const image = await Promise.all(paths.map(getDisplayUri));

  return {
    id: String(row.id),
    title: row.title,
    category: row.category,
    description: row.description,
    location: row.location,
    datetime: row.datetime,
    image,
    author: row.author ?? undefined,
  };
}

async function uploadPhoto(uri: string, userId: string): Promise<string> {
  const file = new File(uri);
  const filename = file.name;
  const extension = filename.match(/\.([a-z0-9]+)$/i)?.[1]?.toLowerCase();
  const contentType = (extension ? contentTypes[extension] : undefined) || file.type;
  if (!contentType || !contentType.startsWith('image/')) {
    throw new Error('The selected photo format is not supported.');
  }
  const safeExtension = extension && contentTypes[extension]
    ? extension
    : Object.keys(contentTypes).find(type => contentTypes[type] === contentType) ?? 'jpg';
  const objectPath = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${safeExtension}`;

  const { data, error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .upload(objectPath, await file.arrayBuffer(), {
      contentType,
      cacheControl: '3600',
      upsert: false,
    });

  if (error) throw new Error(`Could not upload incident photo: ${error.message}`);
  return data.path;
}

async function persistImages(images: string[]): Promise<string[]> {
  const paths: string[] = [];
  let userId: string | null = null;

  for (const image of images) {
    const existingPath = getStoragePath(image);
    if (existingPath) {
      paths.push(existingPath);
      continue;
    }

    if (/^https?:\/\//i.test(image) || !/^(file|content|blob):\/\//i.test(image)) {
      paths.push(image);
      continue;
    }

    if (!userId) {
      const { data, error } = await supabase.auth.getUser();
      if (error) throw new Error(`Could not identify the signed-in user: ${error.message}`);
      if (!data.user) throw new Error('Sign in before uploading incident photos.');
      userId = data.user.id;
    }

    paths.push(await uploadPhoto(image, userId));
  }

  return paths;
}

const toRow = (draft: IncidentDraft, image: string[]) => ({
  title: draft.title,
  category: draft.category,
  description: draft.description,
  location: draft.location,
  datetime: draft.datetime,
  image,
  ...(draft.author !== undefined ? { author: draft.author } : {}),
});

export async function getIncidents(): Promise<Incident[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('datetime', { ascending: false });
  if (error) throw new Error(error.message);
  return Promise.all((data ?? []).map(row => fromRow(row as IncidentRow)));
}

export async function saveIncident(draft: IncidentDraft): Promise<Incident> {
  const image = await persistImages(draft.image ?? []);
  const row = toRow(draft, image);

  const query = draft.id
    ? supabase.from(TABLE).update(row).eq('id', draft.id)
    : supabase.from(TABLE).insert(row);

  const { data, error } = await query.select().single();
  if (error) throw new Error(error.message);
  return fromRow(data as IncidentRow);
}

export async function deleteIncident(id: string): Promise<void> {
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) throw new Error(error.message);
}
