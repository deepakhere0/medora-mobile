import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { EmptyState, SearchBar } from '@/shared/ui';
import { Skeleton } from '@/shared/ui';
import { useHealthRecords } from '@/features/patient/hooks/useHealthRecords';
import { RecordCard } from '@/features/patient/components/RecordCard';
import type { HealthRecord, HealthRecordType } from '@/features/patient/types/patient.types';

type FilterKey = 'all' | HealthRecordType;

type FilterConfig = {
  key: FilterKey;
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  color: string;
};

const FILTERS: FilterConfig[] = [
  { key: 'all',          label: 'All',           icon: 'albums-outline',         color: '#64748B' },
  { key: 'prescription', label: 'Prescriptions', icon: 'medical-outline',         color: '#059669' },
  { key: 'lab_report',   label: 'Lab Reports',   icon: 'flask-outline',           color: '#0066FF' },
  { key: 'diagnosis',    label: 'Diagnoses',     icon: 'clipboard-outline',       color: '#7C3AED' },
  { key: 'imaging',      label: 'Imaging',       icon: 'scan-outline',            color: '#0891B2' },
];

function RecordSkeleton({ colors }: { colors: any }) {
  return (
    <View style={[skeletonStyles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={skeletonStyles.row}>
        <Skeleton width={48} height={48} borderRadius={13} />
        <View style={skeletonStyles.content}>
          <Skeleton width="70%" height={16} borderRadius={6} />
          <Skeleton width="45%" height={13} borderRadius={5} style={{ marginTop: 6 }} />
          <Skeleton width="35%" height={12} borderRadius={4} style={{ marginTop: 4 }} />
        </View>
        <Skeleton width={72} height={24} borderRadius={20} />
      </View>
    </View>
  );
}

const skeletonStyles = StyleSheet.create({
  card: { borderRadius: 16, borderWidth: 1, marginBottom: Spacing.md },
  row: { flexDirection: 'row', alignItems: 'flex-start', padding: Spacing.lg, gap: Spacing.md },
  content: { flex: 1, gap: 6 },
});

export default function RecordsScreen() {
  const { colors } = useTheme();
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');
  const [search, setSearch] = useState('');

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

  const renderItem = useCallback(({ item }: { item: HealthRecord }) => <RecordCard record={item} />, []);
  const keyExtractor = useCallback((item: HealthRecord) => item.id, []);
  const onRefresh = useCallback(() => { refetch(); }, [refetch]);

  const ListHeader = (
    <View>
      <View style={styles.titleRow}>
        <Text style={[Typography.h1, { color: colors.text }]}>Health Records</Text>
      </View>

      {/* Search */}
      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Search records..."
        style={styles.search}
      />

      {/* Filter chips */}
      <View style={styles.filters}>
        {FILTERS.map((f) => {
          const isActive = activeFilter === f.key;
          return (
            <TouchableOpacity
              key={f.key}
              style={[
                styles.chip,
                {
                  backgroundColor: isActive ? `${f.color}18` : colors.surface,
                  borderColor: isActive ? f.color : colors.border,
                },
              ]}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setActiveFilter(f.key);
              }}
              activeOpacity={0.7}
            >
              <Ionicons name={f.icon} size={13} color={isActive ? f.color : colors.textTertiary} />
              <Text style={[
                Typography.caption,
                { color: isActive ? f.color : colors.textSecondary },
                isActive && { fontFamily: 'Inter_600SemiBold' },
              ]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Count */}
      {!isLoading && !isError && records && (
        <Text style={[Typography.caption, { color: colors.textTertiary, marginBottom: Spacing.md }]}>
          {filtered.length} record{filtered.length !== 1 ? 's' : ''}
        </Text>
      )}

      {isLoading && (
        <>
          <RecordSkeleton colors={colors} />
          <RecordSkeleton colors={colors} />
          <RecordSkeleton colors={colors} />
        </>
      )}

      {isError && !isLoading && (
        <View style={[styles.errorBox, { backgroundColor: colors.errorLight, borderColor: colors.error }]}>
          <Ionicons name="alert-circle-outline" size={16} color={colors.error} />
          <Text style={[Typography.bodySmall, { color: colors.error, flex: 1 }]}>
            Couldn't load records
          </Text>
          <TouchableOpacity onPress={() => refetch()}>
            <Text style={[Typography.caption, { color: colors.error, fontFamily: 'Inter_600SemiBold' }]}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <FlatList
        data={!isLoading && !isError ? filtered : []}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListHeaderComponent={ListHeader}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isFetching && !isLoading} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />
        }
        ListEmptyComponent={
          !isLoading && !isError ? (
            <EmptyState
              icon="📋"
              title="No records found"
              message={
                search
                  ? `No records match "${search}".`
                  : 'Your health records will appear here once shared by your doctor.'
              }
              actionLabel={search || activeFilter !== 'all' ? 'Clear Filters' : undefined}
              onAction={search || activeFilter !== 'all' ? () => { setSearch(''); setActiveFilter('all'); } : undefined}
              style={styles.emptyState}
            />
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  list: { paddingHorizontal: Spacing['2xl'], paddingBottom: Spacing['4xl'] },
  titleRow: { paddingTop: Spacing['2xl'], paddingBottom: Spacing.lg },
  search: { marginBottom: Spacing.lg },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  emptyState: { paddingVertical: Spacing['4xl'], flex: 0 },
});
