import { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, TextInput, TouchableOpacity, View, Text } from 'react-native';
import { Link, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedSafeArea } from '@/components/themed-safe-area';
import { usePsalmsSearch } from '@/hooks/use-psalms-search';
import { getPsalm, getFirstLine, getTitle, getThemes, getByTheme, getPsalmThemes, getAllPsalms } from '@/lib/psalms';
import { useUserStore } from '@/stores/user-store';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [theme, setTheme] = useState<string | null>(null);
  const { results, loading } = usePsalmsSearch(query, { debounceMs: 200, limit: 50 });
  const themeList = getThemes();
  const themed = useMemo(() => (theme && !query ? getByTheme(theme, { limit: 50 }) : []), [theme, query]);
  const allItems = useMemo(() =>
    getAllPsalms().map((p) => ({ id: p.id, title: getTitle(p), firstLine: getFirstLine(p), score: 0 })),
  []);
  const toggleFavorite = useUserStore((s) => s.toggleFavorite);
  const isFavorite = useUserStore((s) => s.isFavorite);
  const insets = useSafeAreaInsets();

  // Define theme colors for the filter pills
  const themeColors = {
    'Peace': '#E8F5E8',
    'Guidance': '#E3F2FD', 
    'Strength': '#FFF3E0',
    'Gratitude': '#F3E5F5',
    'Protection': '#E0F2F1',
    'Forgiveness': '#FFEBEE',
    'Anxiety': '#F1F8E9',
    'Hope': '#FFF8E1',
    'Joy': '#FFF3E0',
    'Comfort': '#E8EAF6'
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={24} color="#2563EB" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Find a Psalm</Text>
        <TouchableOpacity style={styles.bookmarkButton} onPress={() => router.push('/(tabs)/favorites')}>
          <IconSymbol name="bookmark" size={20} color="#2563EB" />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <IconSymbol name="magnifyingglass" size={18} color="#2563EB" />
          <TextInput
            placeholder="Search by keyword or number..."
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
            autoCapitalize="none"
            style={styles.searchInput}
            returnKeyType="search"
            clearButtonMode="while-editing"
            placeholderTextColor="#8A8A8A"
          />
        </View>
      </View>

      {/* Theme Filter Pills */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        contentContainerStyle={styles.filtersContainer}
        style={styles.filtersScrollView}
      >
        {themeList.slice(0, 8).map((t) => (
          <TouchableOpacity
            key={t}
            onPress={() => setTheme((prev) => (prev === t ? null : t))}
            style={[
              styles.filterPill,
              { backgroundColor: themeColors[t as keyof typeof themeColors] || '#F5F5F5' },
              theme === t && styles.filterPillActive
            ]}
          >
            <Text style={[
              styles.filterText,
              theme === t && styles.filterTextActive
            ]}>
              {t}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Psalm List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Searching...</Text>
        </View>
      ) : (
        <FlatList
          data={query ? results : theme ? themed : allItems}
          keyExtractor={(item) => String(item.id)}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => {
            const psalm = getPsalm(item.id);
            const title = `Psalm ${item.id}`;
            const subtitle = psalm && psalm.title && !/^Psalm\s/i.test(psalm.title) ? psalm.title : undefined;
            const first = psalm ? getFirstLine(psalm) : item.firstLine;
            const fav = isFavorite(item.id);
            const tags = getPsalmThemes(item.id);
            const primaryTag = tags?.[0];
            
            return (
              <View style={styles.psalmCard}>
                <Link href={`/player/${item.id}`} asChild>
                  <TouchableOpacity style={styles.psalmContent}>
                    <View style={styles.psalmHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.psalmTitle}>{title}</Text>
                        {subtitle ? <Text style={styles.psalmSubtitle}>{subtitle}</Text> : null}
                      </View>
                      <View style={styles.psalmActions}>
                        {primaryTag && (
                          <View style={[
                            styles.psalmTag,
                            { backgroundColor: themeColors[primaryTag as keyof typeof themeColors] || '#F5F5F5' }
                          ]}>
                            <Text style={styles.psalmTagText}>{primaryTag}</Text>
                          </View>
                        )}
                        <TouchableOpacity
                          onPress={() => toggleFavorite(item.id)}
                          style={styles.bookmarkButton}
                        >
                          <IconSymbol 
                            name={fav ? 'bookmark.fill' : 'bookmark'} 
                            size={20} 
                            color={fav ? '#2563EB' : '#8A8A8A'} 
                          />
                        </TouchableOpacity>
                      </View>
                    </View>
                    <Text style={styles.psalmText} numberOfLines={3}>
                      {first || '—'}
                    </Text>
                  </TouchableOpacity>
                </Link>
              </View>
            );
          }}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {query ? 'No results found.' : 'Pick a theme, or search by number/keyword.'}
              </Text>
            </View>
          }
          contentContainerStyle={styles.listContainer}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
    textAlign: 'center',
  },
  bookmarkButton: {
    padding: 8,
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1A1A1A',
  },
  filtersScrollView: {
    marginBottom: 20,
  },
  filtersContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 12,
    alignItems: 'flex-start',
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
    minWidth: 80,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  filterPillActive: {
    backgroundColor: '#2563EB',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    textAlign: 'center',
  },
  filterTextActive: {
    color: 'white',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#8A8A8A',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  psalmCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  psalmContent: {
    padding: 20,
  },
  psalmHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  psalmTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    marginRight: 12,
  },
  psalmSubtitle: {
    marginTop: 2,
    fontSize: 14,
    fontStyle: 'italic',
    color: '#666666',
  },
  psalmActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  psalmTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  psalmTagText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  psalmText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#4A4A4A',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#8A8A8A',
    textAlign: 'center',
  },
});
