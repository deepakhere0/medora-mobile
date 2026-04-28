import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  Pressable,
  RefreshControl,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Skeleton } from '@/shared/ui';
import { useReports } from '@/features/patient/hooks/useReports';
import { ReportCard } from '@/features/patient/components/ReportCard';
import type { Report, ReportType } from '@/features/patient/types/report';
import {
  RecordsHeader,
  RecordSearchBar,
  RecordFilterPills,
  UploadButton,
  UploadReportSheet,
  FilterItem,
} from '@/components/records';
import { FloatingNav, FloatingNavTab } from '@/components/dashboard';
import { COLORS, SHADOWS } from '@/constants/theme';

type FilterKey = 'all' | ReportType;

const FILTERS: FilterItem[] = [
  { key: 'all',          label: 'All',           icon: 'albums-outline',           color: COLORS.blue   },
  { key: 'prescription', label: 'Prescriptions', icon: 'medical-outline',          color: '#059669'     },
  { key: 'lab_test',     label: 'Lab Tests',     icon: 'flask-outline',            color: COLORS.blue   },
  { key: 'scan',         label: 'Scans',         icon: 'scan-outline',             color: COLORS.teal   },
  { key: 'report',       label: 'Reports',       icon: 'document-text-outline',    color: COLORS.textMid },
  { key: 'vaccination',  label: 'Vaccinations',  icon: 'shield-checkmark-outline', color: '#7C3AED'     },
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
  card:    { backgroundColor: COLORS.card, borderRadius: 18, marginBottom: 11, overflow: 'hidden', ...SHADOWS.card },
  row:     { flexDirection: 'row', alignItems: 'flex-start', padding: 14, gap: 12 },
  content: { flex: 1, gap: 6 },
});

export default function RecordsScreen() {
  const router = useRouter();
  const [activeFilter,    setActiveFilter]    = useState<FilterKey>('all');
  const [search,          setSearch]          = useState('');
  const [showSearch,      setShowSearch]      = useState(false);
  const [uploadSheetOpen, setUploadSheetOpen] = useState(false);

  const { data: reports = [], isLoading, isError, refetch, isFetching } = useReports(
    activeFilter === 'all' ? undefined : activeFilter
  );

  const filtered = useMemo(() => {
    let result = reports;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((r) =>
        (r.title ?? r.file_name ?? '').toLowerCase().includes(q) ||
        (r.doctor_name ?? '').toLowerCase().includes(q)
      );
    }
    return [...result].sort((a, b) => b.created_at.localeCompare(a.created_at));
  }, [reports, search]);

  const renderItem  = useCallback(({ item }: { item: Report }) => <ReportCard report={item} />, []);
  const keyExtract  = useCallback((item: Report) => item.id, []);
  const onRefresh   = useCallback(() => { refetch(); }, [refetch]);

  const totalCount     = reports.length;
  const isFilterActive = activeFilter !== 'all' || search.trim().length > 0;

  const handleUploadPress   = () => setUploadSheetOpen(true);
  const handleClearFilters  = () => { setActiveFilter('all'); setSearch(''); };
  const handleNavTab = (tab: FloatingNavTab) => {
    if (tab === 'home')              router.push('/(patient)/(tabs)/home' as any);
    else if (tab === 'appointments') router.push('/appointments' as any);
    else if (tab === 'find-doctor')  router.push('/find-doctor' as any);
    else if (tab === 'profile')      router.push('/(patient)/(tabs)/profile' as any);
  };

  return (
    <View style={styles.container}>
      {/* Header — always outside any FlatList */}
      <View style={styles.headerArea}>
        <RecordsHeader
          subtitle={
            !isLoading && !isError
              ? `${totalCount} document${totalCount !== 1 ? 's' : ''} stored`
              : undefined
          }
          showSearch={showSearch}
          onBack={() => router.push('/(patient)/(tabs)/home' as any)}
          onSearchToggle={() => setShowSearch(s => !s)}
        />

        {showSearch && (
          <RecordSearchBar
            value={search}
            onChangeText={setSearch}
            onClear={() => setSearch('')}
          />
        )}

        <RecordFilterPills
          filters={FILTERS}
          activeKey={activeFilter}
          onSelect={(key) => setActiveFilter(key as FilterKey)}
        />

        {isError && !isLoading && (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle-outline" size={16} color={COLORS.danger} />
            <Text style={styles.errorText}>Couldn't load records</Text>
            <Pressable onPress={() => refetch()} hitSlop={8}>
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Conditional content area */}
      {isLoading ? (
        <View style={styles.contentArea}>
          <RecordSkeleton />
          <RecordSkeleton />
          <RecordSkeleton />
        </View>
      ) : isError ? null : filtered.length === 0 ? (
        <ScrollView
          style={styles.contentArea}
          contentContainerStyle={styles.emptyScrollContent}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={onRefresh}
              tintColor={COLORS.blue}
              colors={[COLORS.blue]}
            />
          }
        >
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="folder-open-outline" size={34} color={COLORS.blue} />
            </View>
            <Text style={styles.emptyTitle}>
              {isFilterActive ? 'No records match' : 'No records found'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {search
                ? `No records match "${search}"`
                : 'Keep all your medical documents safe and organised in one place.'}
            </Text>
            <UploadButton
              variant="empty-cta"
              label={isFilterActive ? 'Clear Filters' : 'Upload First Record'}
              onPress={isFilterActive ? handleClearFilters : handleUploadPress}
            />
          </View>
        </ScrollView>
      ) : (
        <FlatList
          data={filtered}
          renderItem={renderItem}
          keyExtractor={keyExtract}
          style={styles.contentArea}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={onRefresh}
              tintColor={COLORS.blue}
              colors={[COLORS.blue]}
            />
          }
        />
      )}

      {totalCount > 0 && (
        <UploadButton variant="fab" onPress={handleUploadPress} />
      )}

      <FloatingNav active="records" onTab={handleNavTab} />

      <UploadReportSheet
        visible={uploadSheetOpen}
        onClose={() => setUploadSheetOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerArea: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
  },
  contentArea: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
    paddingTop: 4,
  },
  emptyScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 120,
    paddingHorizontal: 20,
  },

  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: '#FFF0F0',
    borderRadius: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.danger,
    fontWeight: '500',
  },
  retryText: {
    fontSize: 13,
    color: COLORS.danger,
    fontWeight: '700',
  },

  emptyState: {
    alignItems: 'center',
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 26,
    backgroundColor: COLORS.blue + '12',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textDark,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 260,
    marginBottom: 22,
  },
});
