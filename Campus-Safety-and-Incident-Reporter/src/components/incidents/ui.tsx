import { useRouter } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const C = {
  navy: '#0f2d55',
  yellow: '#f5c332',
  paper: '#e9e9e9',
  line: '#c9c9c9',
  ink: '#1c1c1c',
  mute: '#6b6b6b',
  bg: '#f4f5f7',
};

export function Header({ title, back }: { title: string; back?: boolean }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/dashboard'));
  return (
    <View style={[s.header, { paddingTop: insets.top + 12 }]}>
      {back && <Pressable onPress={goBack} accessibilityLabel="Back"><Text style={s.back}>‹</Text></Pressable>}
      <Text style={s.title}>{title}</Text>
    </View>
  );
}

export function Thumb({ uri, h = 120 }: { uri: string | string[] | null; h?: number }) {
  const src = Array.isArray(uri) ? uri[0] : uri;
  return src
    ? <Image source={{ uri: src }} style={{ height: h, width: '100%', borderRadius: 4 }} resizeMode="cover" />
    : <View style={[s.ph, { height: h }]}><Text style={s.phX}>✕</Text></View>;
}


const s = StyleSheet.create({
  header: { backgroundColor: C.navy, flexDirection: 'row', alignItems: 'center', padding: 16, gap: 10 },
  title: { color: '#fff', fontWeight: '700', fontSize: 18 },
  back: { color: '#fff', fontSize: 28, lineHeight: 28 },
  ph: { backgroundColor: '#d4d4d4', alignItems: 'center', justifyContent: 'center', borderRadius: 4 },
  phX: { fontSize: 40, color: '#aaa' },
});
