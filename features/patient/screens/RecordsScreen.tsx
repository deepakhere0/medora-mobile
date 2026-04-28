import React, { useCallback, useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, Pressable, TextInput,
  RefreshControl, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Skeleton } from '@/shared/ui';
import { useHealthRecords } from '@/features/patient/hooks/useHealthRecords';
import { RecordCard } from '@/features/patient/components/RecordCard';
import type { HealthRecord, HealthRecordType } from '@/features/patient/types/patient.types';

const BLUE   = '#2A7EFF';
const PURPLE = '#7C5CFC';
const BG     = '#F4F6FB';
const CARD   = '#FFFFFF';
const DARK   = '#0F1828';
const MID    = '#5B6B8A';
const LIGHT  = '#8E99B0';
const XLIGHT = '#B0BAD0';

type FilterKey = 'all' | HealthRecordType;

const FILTERS: { key: FilterKey; label: string; icon: React.ComponentProps<typeof Ionicons>['name']; color: string }[] = [
  { key: 'all',          label: 'All',           icon: 'albums-outline',   color: BLUE    },
  { key: 'prescription', label: 'Prescriptions', icon: 'medical-outline',  color: PURPLE  },
  { key: 'lab_report',   label: 'Lab Tests',     icon: 'flask-outline',    color: BLUE    },
  { key: 'diagnosis',    label: 'Diagnoses',     icon: 'clipboard-outline',color: '#FF9F0A' },
  { key: 'imaging',      label: 'Scans',         icon: 'scan-outline',     color: '#5AC8FA' },
];

function RecordSkeleton() {
  return (
    <View style={skStyles.card}>
      <View style={skStyles.row}>
        <Skeleton width={48} height={48} borderRadius={13} />
        <View style={skStyles.content}>
          <Skeleton width="70%" height={14} borderRadius={5} />
          <Skeleton width="45%" height={12} borderRadius={4} style={{ marginTop: 6 }} />
          <Skeleton width="35%" height={12} borderRadius={4} style={{ marginTop: 4 }} />
        </View>
        <Skeleton width={72} height={22} borderRadius={11} />
      </View>
    </View>
  );
}

const skStyles = StyleSheet.create({
  card:    { backgroundColor: CARD, borderRadius: 18, marginBottom: 11, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 2 },
  row:     { flexDirection: 'row', alignItems: 'flex-start', padding: 14, gap: 12 },
  content: { flex: 1, gap: 6 },
});

export default function RecordsScreen() {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');
  const [search, setSearch]             = useState('');
  const [showSearch, setShowSearch]     = useState(false);

  const { data: records, isLoading, isError, refetch, isFetching } = useHealthRecords();

  const filtered = useMemo(() => {
    let result = records ?? [];
    if (activeFilter !== 'all') result = result.filter((r) => r.type === activeFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((r) =>
        r.title.toLowerCase().includes(q) || r.doctor_name.toLowerCase().includes(q)
      );
    }
    return result.sort((a, b) => b.date.localeCompare(a.date));
  }, [records, activeFilter, search]);

  const renderItem  = useCallback(({ item }: { item: HealthRecord }) => <RecordCard record={item} />, []);
  const keyExtract  = useCallback((item: HealthRecord) => item.id, []);
  const onRefresh   = useCallback(() => { refetch(); }, [refetch]);

  const totalCount  = records?.length ?? 0;

  const ListHeader = (
    <View>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Pressable
            style={styles.backRow}
            onPress={() => router.push('/(patient)/(tabs)/home' as any)}
          >
            <Ionicons name="arrow-back" size={16} color={LIGHT} />
            <Text style={styles.backLabel}>Dashboard</Text>
          </Pressable>
          <Text style={styles.pageTitle}>My Records</Text>
          {!isLoading && !isError && (
            <Text style={styles.pageSubtitle}>{totalCount} document{totalCount !== 1 ? 's' : ''} stored</Text>
          )}
        </View>
        <Pressable
          style={styles.searchBtn}
          onPress={() => setShowSearch(s => !s)}
        >
          <Ionicons name={showSearch ? 'close' : 'search-outline'} size={17} color={DARK} />
        </Pressable>
      </View>

      {/* Search bar (conditional) */}
      {showSearch && (
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={16} color={XLIGHT} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search records…"
            placeholderTextColor={XLIGHT}
            value={search}
            onChangeText={setSearch}
            autoFocus
          />
          {!!search && (
            <Pressable onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={16} color={XLIGHT} />
            </Pressable>
          )}
        </View>
      )}

      {/* Filter pills */}
      <FlatList
        horizontal
        data={FILTERS}
        keyExtractor={f => f.key}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterScrollContent}
        style={styles.filterScroll}
        renderItem={({ item: f }) => {
          const active = activeFilter === f.key;
          return (
            <Pressable
              style={[styles.filterPill, active && { backgroundColor: f.color, shadowColor: f.color, shadowOpacity: 0.35, shadowRadius: 6, elevation: 4 }]}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setActiveFilter(f.key);
              }}
            >
              <Ionicons name={f.icon} size={12} color={active ? '#fff' : LIGHT} />
              <Text style={[styles.filterPillText, active && { color: '#fff' }]}>{f.label}</Text>
            </Pressable>
          );
        }}
      />

      {/* Error box */}
      {isError && !isLoading && (
        <View style={styles.errorBox}>
          <Ionicons name="alert-circle-outline" size={16} color="#FF3B30" />
          <Text style={styles.errorText}>Couldn't load records</Text>
          <Pressable onPress={() => refetch()}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      )}

      {/* Skeletons */}
      {isLoading && (
        <>
          <RecordSkeleton />
          <RecordSkeleton />
          <RecordSkeleton />
        </>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={!isLoading && !isError ? filtered : []}
        renderItem={renderItem}
        keyExtractor={keyExtract}
        ListHeaderComponent={ListHeader}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={onRefresh}
            tintColor={BLUE}
            colors={[BLUE]}
          />
        }
        ListEmptyComponent={
          !isLoading && !isError ? (
            <View style={styles.emptyState}>
              <View style={[styles.emptyIcon, { backgroundColor: `${BLUE}12` }]}>
                <Ionicons name="folder-open-outline" size={34} color={BLUE} />
              </View>
              <Text style={styles.emptyTitle}>No records found</Text>
              <Text style={styles.emptySubtitle}>
                {search ? `No records match "${search}"` : 'Your health records will appear here once shared by your doctor.'}
              </Text>
              {(search || activeFilter !== 'all') && (
                <Pressable
                  style={styles.clearBtn}
                  onPress={() => { setSearch(''); setActiveFilter('all'); }}
                >
                  <Text style={styles.clearBtnText}>Clear Filters</Text>
                </Pressable>
              )}
            </View>
          ) : null
        }
      />

      {/* Floating Nav */}
      <View style={styles.floatingNav}>
        {NAV_ITEMS.map(item => {
          const active = item.id === 'book';
          return (
            <Pressable
              key={item.id}
              style={styles.navItem}
              onPress={() => item.route ? router.push(item.route as any) : undefined}
            >
              <View style={[styles.navIconWrap, active && { backgroundColor: BLUE, shadowColor: BLUE, shadowOpacity: 0.4, shadowRadius: 8, elevation: 4 }]}>
                <Ionicons
                  name={active ? item.iconActive : item.iconInactive}
                  size={20}
                  color={active ? '#fff' : LIGHT}
                />
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const NAV_ITEMS = [
  { id: 'home', iconActive: 'home'             as const, iconInactive: 'home-outline'             as const, route: '/(patient)/(tabs)/home' },
  { id: 'cal',  iconActive: 'calendar'          as const, iconInactive: 'calendar-outline'          as const, route: '/(patient)/(tabs)/appointments' },
  { id: 'book', iconActive: 'document-text'     as const, iconInactive: 'document-text-outline'     as const, route: null },
  { id: 'chat', iconActive: 'sparkles'          as const, iconInactive: 'sparkles-outline'          as const, route: '/(patient)/ai-chat' },
  { id: 'user', iconActive: 'person'            as const, iconInactive: 'person-outline'            as const, route: '/(patient)/(tabs)/profile' },
];

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: BG },
  listContent:  { paddingHorizontal: 20, paddingBottom: 120, paddingTop: Platform.OS === 'ios' ? 60 : 40 },

  /* Header */
  header:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 },
  backRow:      { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  backLabel:    { fontSize: 12, color: LIGHT, fontWeight: '600' },
  pageTitle:    { fontSize: 20, fontWeight: '800', color: DARK },
  pageSubtitle: { fontSize: 11, color: LIGHT, fontWeight: '500', marginTop: 1 },
  searchBtn:    { width: 38, height: 38, borderRadius: 13, backgroundColor: CARD, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2 },

  /* Search bar */
  searchBar:    { flexDirection: 'row', alignItems: 'center', backgroundColor: CARD, borderRadius: 14, paddingHorizontal: 14, height: 48, gap: 10, marginTop: 12, marginBottom: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  searchInput:  { flex: 1, fontSize: 14, color: DARK, fontWeight: '500' },

  /* Filter pills */
  filterScroll: { marginTop: 14, marginBottom: 18 },
  filterScrollContent: { gap: 8 },
  filterPill:   { flexDirection: 'row', alignItems: 'center', gap: 5, height: 32, borderRadius: 16, paddingHorizontal: 12, backgroundColor: CARD, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  filterPillText: { fontSize: 11, fontWeight: '700', color: LIGHT },

  /* Error */
  errorBox:     { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, backgroundColor: '#FFF0F0', borderRadius: 12, marginBottom: 14, borderWidth: 1, borderColor: '#FECACA' },
  errorText:    { flex: 1, fontSize: 13, color: '#FF3B30', fontWeight: '500' },
  retryText:    { fontSize: 13, color: '#FF3B30', fontWeight: '700' },

  /* Empty */
  emptyState:   { alignItems: 'center', paddingVertical: 40 },
  emptyIcon:    { width: 80, height: 80, borderRadius: 26, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  emptyTitle:   { fontSize: 16, fontWeight: '700', color: DARK, marginBottom: 6 },
  emptySubtitle: { fontSize: 13, color: LIGHT, fontWeight: '500', textAlign: 'center', lineHeight: 20, maxWidth: 260, marginBottom: 20 },
  clearBtn:     { height: 44, borderRadius: 22, paddingHorizontal: 24, backgroundColor: `${BLUE}15`, justifyContent: 'center' },
  clearBtnText: { fontSize: 13, fontWeight: '700', color: BLUE },

  /* Floating nav */
  floatingNav:  { position: 'absolute', bottom: 16, left: 16, right: 16, height: 68, borderRadius: 34, backgroundColor: 'rgba(255,255,255,0.92)', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 20, elevation: 12 },
  navItem:      { width: 48, height: 48, justifyContent: 'center', alignItems: 'center' },
  navIconWrap:  { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
});
