import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useDispatch, useSelector } from 'react-redux';
import { C } from '../components/incidents/store';
import CategorySelector from '../components/CategorySelector';
import DescriptionInput from '../components/DescriptionInput';
import { IncidentCategory } from '../constants/incidents';
import { IncidentDetailsErrors, validateIncidentDetails } from '../services/validateIncident';
import { Header } from '../components/incidents/ui';
import LocationSelector from '../components/LocationSelector';
import PhotoSlots from '../components/incidents/PhotoSlots';
import PhotoSourceSheet from '../components/incidents/PhotoSourceSheet';
import { takeAllPendingPhotos } from '@/services/pendingPhoto';
import { keepPhoto } from '../services/keepPhoto';
import { fetchIncidentsRequest, saveIncidentRequest } from '../store/actions';
import { RootState } from '../store/reducers';
import { store } from '../store';
import { Incident, IncidentDraft } from '../store/types';

const MIN_IMAGES = 1;
const MAX_IMAGES = 3;

const empty: IncidentDraft = { title: '', category: '', description: '', location: '', datetime: '', image: [] };

const pad = (n: number) => String(n).padStart(2, '0');
const toText = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
const fromText = (t: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/.exec(t);
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : new Date();
};

export default function Report() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const dispatch = useDispatch<typeof store.dispatch>();
  const { items, error: incidentError } = useSelector((state: RootState) => state.incidents);
  const [f, setF] = useState<IncidentDraft>(empty);
  const [errors, setErrors] = useState<IncidentDetailsErrors>({});
  const [err, setErr] = useState('');
  const [photoErr, setPhotoErr] = useState('');
  const [saveError, setSaveError] = useState('');
  const [preparingPhotos, setPreparingPhotos] = useState(false);
  const [loadedIncidentId, setLoadedIncidentId] = useState<string | null>(null);
  const [pendingSave, setPendingSave] = useState<{
    draft: IncidentDraft;
    previousItems: Incident[];
  } | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const set = <K extends keyof IncidentDraft>(k: K) => (v: IncidentDraft[K]) =>
    setF(prev => ({ ...prev, [k]: v }));

  useEffect(() => {
    if (id) {
      dispatch(fetchIncidentsRequest());
    }
  }, [dispatch, id]);

  useEffect(() => {
    if (!id) {
      setF(empty);
      setLoadedIncidentId(null);
      return;
    }

    if (loadedIncidentId === id) return;

    const existing = items.find(item => item.id === id);
    if (existing) {
      setF({
        ...existing,
        image: Array.isArray(existing.image) ? existing.image : [existing.image],
      });
      setLoadedIncidentId(id);
    }
  }, [id, items, loadedIncidentId]);

  useEffect(() => {
    if (!pendingSave) return;

    if (incidentError) {
      setSaveError(incidentError);
      setPendingSave(null);
      return;
    }

    const { draft, previousItems } = pendingSave;
    const matchesDraft = (item: Incident) =>
      item.title === draft.title &&
      item.category === draft.category &&
      item.description === draft.description &&
      item.location === draft.location;
    const saved = draft.id
      ? items.some(item =>
          item.id === draft.id &&
          previousItems.find(previous => previous.id === item.id) !== item &&
          matchesDraft(item)
        )
      : items.some(item =>
          !previousItems.some(previous => previous.id === item.id) &&
          matchesDraft(item)
        );

    if (saved) {
      setPendingSave(null);
      router.replace('/dashboard' as any);
    }
  }, [incidentError, items, pendingSave, router]);

  useFocusEffect(
    useCallback(() => {
      const uris = takeAllPendingPhotos();
      if (uris.length > 0) {
        setF(prev => ({ ...prev, image: [...prev.image, ...uris].slice(0, MAX_IMAGES) }));
        setPhotoErr('');
      }
    }, [])
  );

const openPicker = () => {
  DateTimePickerAndroid.open({
    value: fromText(f.datetime),
    mode: 'date',
    maximumDate: new Date(),
    onValueChange: (_e, date) => {
      DateTimePickerAndroid.open({
        value: date,
        mode: 'time',
        onValueChange: (_e2, time) => {
          const d = new Date(date);
          d.setHours(time.getHours(), time.getMinutes());
          set('datetime')(toText(d));
        },
      });
    },
  });
};

  const pick = async () => {
    const remaining = MAX_IMAGES - f.image.length;
    if (remaining <= 0) return;
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: remaining,
      quality: 0.7,
  });
  if (!r.canceled) {
      set('image')([...f.image, ...r.assets.map(a => a.uri)].slice(0, MAX_IMAGES));
      setPhotoErr('');
    }
  };
  const removeImage = (uri: string) => set('image')(f.image.filter(u => u !== uri));

  const submit = async () => {
    if (preparingPhotos || pendingSave) return;

    const details = validateIncidentDetails((f.category || null) as IncidentCategory | null, f.description);
    setErrors(details);

    const titleMissing = !f.title.trim();
    setErr(titleMissing ? 'Add a title.' : '');

    const tooFewPhotos = f.image.length < MIN_IMAGES;
    setPhotoErr(tooFewPhotos ? `Attach at least ${MIN_IMAGES} photos.` : '');

    if (titleMissing || tooFewPhotos || Object.keys(details).length > 0) return;

    setSaveError('');
    setPreparingPhotos(true);
    try {
      const photos = await Promise.all(f.image.map(uri =>
        /^https?:\/\//i.test(uri) ? uri : keepPhoto(uri)
      ));
      const draft: IncidentDraft = {
        ...f,
        image: photos,
        datetime: f.datetime || new Date().toISOString().slice(0, 16).replace('T', ' '),
      };

      setPendingSave({ draft, previousItems: items });
      dispatch(saveIncidentRequest(draft));
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Could not prepare the photos.');
    } finally {
      setPreparingPhotos(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="Incident Report Form" back />
      <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">

<PhotoSlots
  photos={f.image}
  max={MAX_IMAGES}
  min={MIN_IMAGES}
  onAddPress={() => f.image.length < MAX_IMAGES && setSheetOpen(true)}
  onRemove={(i) => removeImage(f.image[i])}
/>
<Text style={{ textAlign: 'center', fontSize: 11, color: C.mute }}>
  {f.image.length}/{MAX_IMAGES} photos (minimum {MIN_IMAGES})
</Text>
{!!photoErr && <Text style={[s.err, { textAlign: 'center' }]}>{photoErr}</Text>}
        <Text style={s.label}>Title</Text>
        <TextInput style={s.input} value={f.title} onChangeText={set('title')} />
        <CategorySelector
                        value={(f.category || null) as IncidentCategory | null}
                        onChange={set('category')}
                        error={errors.category}
                      />
                      <DescriptionInput
                        value={f.description}
                        onChangeText={set('description')}
                        error={errors.description}
                      />

        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}><Text style={s.label}>Date & Time</Text>

            <Pressable style={s.input} onPress={openPicker}>
            <Text style={{ color: f.datetime ? C.ink : C.mute }}>{f.datetime || 'Select date & time'}</Text>
            </Pressable></View>

          <View style={{ flex: 1 }}>
  <LocationSelector value={f.location} onChange={set('location')} />
</View>
        </View>
        {!!err && <Text style={s.err}>{err}</Text>}
        {!!saveError && <Text style={s.err}>{saveError}</Text>}
        <Pressable
          style={[s.submit, (preparingPhotos || pendingSave) && s.submitDisabled]}
          onPress={submit}
          disabled={preparingPhotos || pendingSave !== null}>
          <Text style={s.submitTxt}>
            {preparingPhotos ? 'Preparing photos...' : pendingSave ? 'Saving...' : 'Submit report'}
          </Text>
        </Pressable>

        <PhotoSourceSheet
          visible={sheetOpen}
          onClose={() => setSheetOpen(false)}
          onCapture={() => { setSheetOpen(false); router.push('/camera' as any); }}
          onAttach={() => { setSheetOpen(false); pick(); }}
        />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  // Form
  label: { fontSize: 11, color: C.mute, marginTop: 14, marginBottom: 4 },
  input: {
    backgroundColor: '#e3e3e3',
    borderRadius: 6,
    padding: 10,
    fontSize: 13,
    justifyContent: 'center',
    minHeight: 40,
  },
  err: { color: '#b3261e', marginTop: 12 },

  // Photo slots (no longer used by this screen, safe to delete)
  photoRow: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  slot: {
    width: 96,
    height: 96,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: C.line,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  slotImg: { width: '100%', height: '100%' },

  // Submit button
  submit: {
    backgroundColor: C.navy,
    borderRadius: 6,
    padding: 14,
    alignItems: 'center',
    marginTop: 24,
  },
  submitDisabled: { opacity: 0.6 },
  submitTxt: { color: '#fff', fontWeight: '700' },
  });