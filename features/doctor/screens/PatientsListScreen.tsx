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
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { EmptyState, SearchBar, Skeleton } from '@/shared/ui';
import { usePatients } from '@/features/doctor/hooks/usePatients';
import { PatientListItem } from '@/features/doctor/components/PatientListItem';
import type { PatientInfo } from '@/features/doctor/types/doctor.types';

function PatientSkeleton({ colors }: { colors: any }) {
  return (
    <View style={[skelStyles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Skeleton.Circle size={44} />
      <View style={skelStyles.info}>
        <Skeleton width="55%" height={16} borderRadius={6} />
        <Skeleton width="70%" height={12} borderRadius={4} style={{ marginTop: 6 }} />
      </View>
      <Skeleton width={16} height={16} borderRadius={8} />
    </View>
  );
}

const skelStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: Spacing.sm,
  },
  info: { flex: 1, gap: 6 },
});

export default function PatientsListScreen() {
  const { colors } = useTheme();
  const [search, setSearch] = useState('');

  const { data: patients, isLoading, isError, refetch, isFetching } = usePatients();

  const filtered = useMemo(() => {
    if (!patients) return [];
    const safe = patients.filter((p) => !!p?.id); // drop malformed rows
    if (!search.trim()) {
      return [...safe].sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''));
    }
    const q = search.toLowerCase();
    return safe
      .filter(
        (p) =>
          (p.name ?? '').toLowerCase().includes(q) ||
          (p.email ?? '').toLowerCase().includes(q)
      )
      .sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''));
  }, [patients, search]);

  const renderItem = useCallback(({ item }: { item: PatientInfo }) => (
    <PatientListItem patient={item} />
  ), []);

  const keyExtractor = useCallback((item: PatientInfo) => item.id, []);
  const onRefresh = useCallback(() => { refetch(); }, [refetch]);

  const ListHeader = (
    <View>
      {/* Title row */}
      <View style={styles.titleRow}>
        <Text style={[Typography.h1, { color: colors.text }]}>My Patients</Text>
        {patients && (
          <View style={[styles.countBadge, { backgroundColor: colors.doctorLight }]}>
            <Ionicons name="people-outline" size={13} color={colors.doctor} />
            <Text style={[Typography.caption, { color: colors.doctor, fontFamily: 'Inter_700Bold' }]}>
              {patients.length}
            </Text>
          </View>
        )}
      </View>

      {/* Search */}
      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Search patients..."
        style={styles.search}
      />

      {/* Skeletons while loading */}
      {isLoading && (
        <>
          <PatientSkeleton colors={colors} />
          <PatientSkeleton colors={colors} />
          <PatientSkeleton colors={colors} />
          <PatientSkeleton colors={colors} />
        </>
      )}

      {/* Error */}
      {isError && !isLoading && (
        <View style={[styles.errorBox, { backgroundColor: colors.errorLight, borderColor: colors.error }]}>
          <Ionicons name="alert-circle-outline" size={16} color={colors.error} />
          <Text style={[Typography.bodySmall, { color: colors.error, flex: 1 }]}>
            Couldn't load patients
          </Text>
          <TouchableOpacity onPress={() => refetch()}>
            <Text style={[Typography.caption, { color: colors.error, fontFamily: 'Inter_600SemiBold' }]}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Count when data loaded */}
      {!isLoading && !isError && (
        <Text style={[Typography.caption, { color: colors.textTertiary, marginBottom: Spacing.sm }]}>
          {filtered.length} patient{filtered.length !== 1 ? 's' : ''}
          {search ? ` matching "${search}"` : ''}
        </Text>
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
          <RefreshControl refreshing={isFetching && !isLoading} onRefresh={onRefresh} tintColor={colors.doctor} colors={[colors.doctor]} />
        }
        ListEmptyComponent={
          !isLoading && !isError ? (
            <EmptyState
              icon="👥"
              title={search ? 'No patients found' : 'No patients yet'}
              message={
                search
                  ? `No patients match "${search}".`
                  : 'Patients will appear here once they book an appointment with you.'
              }
              actionLabel={search ? 'Clear Search' : undefined}
              onAction={search ? () => setSearch('') : undefined}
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing['2xl'],
    paddingBottom: Spacing.lg,
  },
  countBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  search: { marginBottom: Spacing.lg },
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
