import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import { C, Header, Thumb } from '../../components/incidents/ui';
import { deleteIncidentRequest, fetchIncidentsRequest } from '../../store/actions';
import { RootState } from '../../store/reducers';
import { store } from '../../store';

export default function IncidentDetail() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const dispatch = useDispatch<typeof store.dispatch>();
  const { items, loading, error } = useSelector((state: RootState) => state.incidents);
  const item = items.find(incident => incident.id === id);
  const [deletePending, setDeletePending] = useState(false);

  useEffect(() => {
    if (id && !item) dispatch(fetchIncidentsRequest());
  }, [dispatch, id, item]);

  useEffect(() => {
    if (!deletePending || loading) return;
    if (!item) {
      setDeletePending(false);
      if (router.canGoBack()) router.back();
      else router.replace('/report-history');
    } else if (error) {
      setDeletePending(false);
    }
  }, [deletePending, error, item, loading, router]);

  if (!item) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <Header title="Incident Report" back />
        {loading ? (
          <ActivityIndicator color={C.navy} style={s.status} />
        ) : (
          <View>
            {error && <Text style={s.error}>{error}</Text>}
            <Text style={s.missing}>{error ? 'Unable to load this incident.' : 'This incident no longer exists.'}</Text>
            {error && id && (
              <Pressable style={s.retry} onPress={() => dispatch(fetchIncidentsRequest())}>
                <Text style={s.retryText}>Try again</Text>
              </Pressable>
            )}
          </View>
        )}
      </View>
    );
  }

  const rows: [string, string][] = [
    ['Description', item.description],
    ['Category', item.category],
    ['Location', item.location],
    ['Date & Time', item.datetime],
    ['Reported by', item.author ?? '—'],
  ];
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="Incident Report" back />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={s.card}>
          <Text style={s.title}>{item.title}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.photos}>
            {item.image.filter(Boolean).length > 0 ? item.image.filter(Boolean).map((photo, index) => (
              <Image key={`${photo}-${index}`} source={{ uri: photo }} style={s.photo} resizeMode="cover" />
            )) : <Thumb uri={null} h={150} />}
          </ScrollView>
          {rows.map(([k, v]) => (
            <View key={k} style={{ marginTop: 14 }}><Text style={s.label}>{k}</Text><Text style={s.value}>{v || '—'}</Text></View>
          ))}
        </View>
        <Pressable style={s.edit} onPress={() => router.push({ pathname: '/report', params: { id: item.id } })}>
          <Text style={{ fontWeight: '600' }}>Edit</Text>
        </Pressable>
        <Pressable
          style={s.delete}
          disabled={loading}
          onPress={() => Alert.alert('Delete report?', 'This report will be permanently removed.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => {
              setDeletePending(true);
              dispatch(deleteIncidentRequest(item.id));
            } },
          ])}>
          <Text style={s.deleteText}>{loading ? 'Deleting…' : 'Delete report'}</Text>
        </Pressable>
        {error && <Text style={s.error}>{error}</Text>}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: '#fff6d6', borderWidth: 2, borderColor: C.yellow, borderRadius: 8, padding: 16 },
  title: { fontWeight: '700', fontSize: 18, textAlign: 'center', marginBottom: 12 },
  label: { fontSize: 11, color: C.mute, marginBottom: 4 }, value: { fontSize: 14, color: C.ink },
  edit: { backgroundColor: '#d9d9d9', borderRadius: 6, padding: 12, alignItems: 'center', marginTop: 20 },
  delete: { backgroundColor: '#fcebeb', borderWidth: 1, borderColor: '#f09595', borderRadius: 6, padding: 12, alignItems: 'center', marginTop: 10 },
  deleteText: { color: '#a32d2d', fontWeight: '600' },
  photos: { gap: 10 },
  photo: { width: 280, height: 150, borderRadius: 4, backgroundColor: C.line },
  missing: { textAlign: 'center', marginTop: 40, color: C.mute },
  status: { marginTop: 40 },
  error: { textAlign: 'center', color: '#a32d2d', marginTop: 20, paddingHorizontal: 16 },
  retry: { alignSelf: 'center', marginTop: 12, padding: 10 },
  retryText: { color: C.navy, fontWeight: '700' },
});
