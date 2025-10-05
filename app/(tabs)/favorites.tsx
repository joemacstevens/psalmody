import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Link } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedSafeArea } from '@/components/themed-safe-area';
import { useUserStore } from '@/stores/user-store';
import { getPsalm, getFirstLine } from '@/lib/psalms';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function FavoritesScreen() {
  const favorites = useUserStore((s) => s.favorites);
  const toggleFavorite = useUserStore((s) => s.toggleFavorite);

  const data = favorites
    .map((id) => getPsalm(id))
    .filter(Boolean)
    .map((p) => ({ id: p!.id, first: getFirstLine(p!) }));

  return (
    <ThemedSafeArea style={styles.container}>
      <View style={styles.header}> 
        <ThemedText type="title" style={styles.headerTitle}>Favorites</ThemedText>
      </View>
      <FlatList
        data={data}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => {
          const p = getPsalm(item.id);
          const title = `Psalm ${item.id}`;
          const subtitle = p && p.title && !/^Psalm\s/i.test(p.title) ? p.title : undefined;
          return (
            <View style={styles.row}>
              <Link href={`/player/${item.id}`} asChild>
                <TouchableOpacity style={[styles.card, { flex: 1 }] }>
                  <ThemedText style={styles.psalmTitle}>{title}</ThemedText>
                  {subtitle ? <ThemedText style={styles.psalmSubtitle}>{subtitle}</ThemedText> : null}
                  <ThemedText numberOfLines={2}>{item.first}</ThemedText>
                </TouchableOpacity>
              </Link>
              <TouchableOpacity onPress={() => toggleFavorite(item.id)} style={styles.favBtn}>
                <IconSymbol name="bookmark.fill" size={24} color="#2563eb" />
              </TouchableOpacity>
            </View>
          );
        }}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        ListEmptyComponent={<ThemedText style={{ padding: 16 }}>No favorites yet.</ThemedText>}
        contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
      />
    </ThemedSafeArea>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingVertical: 8 },
  headerTitle: { textAlign: 'center' },
  row: { flexDirection: 'row', gap: 8, paddingHorizontal: 0 },
  card: {
    padding: 16,
    backgroundColor: 'white',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  psalmTitle: { fontSize: 18, fontWeight: '700', color: '#1A1A1A' },
  psalmSubtitle: { marginTop: 2, fontSize: 14, fontStyle: 'italic', color: '#666666' },
  favBtn: {
    height: '100%',
    paddingHorizontal: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)'
  },
});
