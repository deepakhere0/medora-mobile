import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
import { router } from 'expo-router';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { EmptyState, SearchBar } from '@/shared/ui';
import { Skeleton } from '@/shared/ui';
import { useDoctors } from '@/features/patient/hooks/useDoctors';
import { DoctorCard } from '@/features/patient/components/DoctorCard';
import type { DoctorListing } from '@/features/patient/types/patient.types';

const SPECIALTIES = ['All', 'General', 'Cardiology', 'Dermatology', 'Orthopedics', 'Pediatrics', 'Neurology', 'Gynecology', 'Ophthalmology'];

function DoctorSkeleton({ colors }: { colors: any }) {
  return (
    <View style={[skelStyles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={skelStyles.top}>
        <Skeleton.Circle size={56} />
        <View style={skelStyles.info}>
          <Skeleton width="60%" height={16} borderRadius={6} />
          <Skeleton width="40%" height={13} borderRadius={5} style={{ marginTop: 6 }} />
          <Skeleton width="55%" height={12} borderRadius={4} style={{ marginTop: 4 }} />
          <Skeleton width="70%" height={12} borderRadius={4} style={{ marginTop: 4 }} />
        </View>
      </View>
      <View style={[skelStyles.footer, { borderTopColor: colors.borderLight }]}>
        <Skeleton width={60} height={32} borderRadius={8} />
        <Skeleton width={70} height={36} borderRadius={12} />
      </View>
    </View>
  );
}

const skelStyles = StyleSheet.create({
  card: { borderRadius: 16, borderWidth: 1, marginBottom: Spacing.md, overflow: 'hidden' },
  top: { flexDirection: 'row', padding: Spacing.lg, gap: Spacing.md },
  info: { flex: 1, gap: 4 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.lg, borderTopWidth: 1 },
});

export default function FindDoctorScreen() {
  const { colors } = useTheme();
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchInput), 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const apiSpecialty = selectedSpecialty === 'All' ? undefined : selectedSpecialty;
  const apiSearch = debouncedSearch.trim() || undefined;

  const { data: doctors, isLoading, isError, refetch, isFetching } = useDoctors(apiSpecialty, apiSearch);

  React.useEffect(() => {
    if (doctors !== undefined) {
      console.log('Doctors API response:', JSON.stringify(doctors, null, 2));
    }
  }, [doctors]);

  const renderItem = useCallback(({ item }: { item: DoctorListing }) => <DoctorCard doctor={item} />, []);
  const keyExtractor = useCallback((item: DoctorListing) => item.id, []);
  const onRefresh = useCallback(() => { refetch(); }, [refetch]);

  const ListHeader = (
    <View>
      {/* Back + Title */}
      <View style={styles.header}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: colors.backgroundSecondary }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            router.back();
          }}
        >
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.titleBlock}>
          <Text style={[Typography.h1, { color: colors.text }]}>Find a Doctor</Text>
          <Text style={[Typography.bodySmall, { color: colors.textSecondary }]}>
            Search by name, specialty, or hospital
          </Text>
        </View>
      </View>

      {/* Search */}
      <SearchBar
        value={searchInput}
        onChangeText={setSearchInput}
        placeholder="Search doctors..."
        style={styles.search}
      />

      {/* Specialty chips */}
      <View style={styles.chips}>
        {SPECIALTIES.map((s) => {
          const isActive = selectedSpecialty === s;
          return (
            <TouchableOpacity
              key={s}
              style={[
                styles.chip,
                {
                  backgroundColor: isActive ? colors.primaryLight : colors.surface,
                  borderColor: isActive ? colors.primary : colors.border,
                },
              ]}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setSelectedSpecialty(s);
              }}
              activeOpacity={0.7}
            >
              <Text style={[
                Typography.caption,
                { color: isActive ? colors.primary : colors.textSecondary },
                isActive && { fontFamily: 'Inter_600SemiBold' },
              ]}>
                {s}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Count */}
      {!isLoading && !isError && doctors && (
        <Text style={[Typography.caption, { color: colors.textTertiary, marginBottom: Spacing.md }]}>
          {doctors.length} doctor{doctors.length !== 1 ? 's' : ''} found
        </Text>
      )}

      {/* Skeletons */}
      {isLoading && (
        <>
          <DoctorSkeleton colors={colors} />
          <DoctorSkeleton colors={colors} />
          <DoctorSkeleton colors={colors} />
        </>
      )}

      {/* Error */}
      {isError && !isLoading && (
        <View style={[styles.errorBox, { backgroundColor: colors.errorLight, borderColor: colors.error }]}>
          <Ionicons name="alert-circle-outline" size={16} color={colors.error} />
          <Text style={[Typography.bodySmall, { color: colors.error, flex: 1 }]}>
            Couldn't load doctors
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
        data={!isLoading && !isError ? doctors ?? [] : []}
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
              icon="👨‍⚕️"
              title="No doctors found"
              message={
                debouncedSearch || selectedSpecialty !== 'All'
                  ? 'Try adjusting your search or filters.'
                  : 'No doctors are currently available.'
              }
              actionLabel={debouncedSearch || selectedSpecialty !== 'All' ? 'Clear Filters' : undefined}
              onAction={
                debouncedSearch || selectedSpecialty !== 'All'
                  ? () => { setSearchInput(''); setSelectedSpecialty('All'); }
                  : undefined
              }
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
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md, paddingTop: Spacing['2xl'], paddingBottom: Spacing.lg },
  backBtn: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 4, flexShrink: 0 },
  titleBlock: { flex: 1, gap: 4 },
  search: { marginBottom: Spacing.lg },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.lg },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, borderWidth: 1.5 },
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
