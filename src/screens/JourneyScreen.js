import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import ScreenHeader from '../components/ScreenHeader';
import AppIcon from '../components/AppIcon';
import {useTheme} from '../context/ThemeContext';
import {getAchievements} from '../storage/achievementStorage';
import {
  CATEGORIES,
  CATEGORY_DETAILS,
  formatAchievementDate,
} from '../utils/achievement';

export default function JourneyScreen() {
  const {theme} = useTheme();
  const styles = createStyles(theme);
  const [achievements, setAchievements] = useState([]);
  const [year, setYear] = useState('All');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAchievements = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setAchievements(await getAchievements());
    } catch (storageError) {
      setError(
        storageError instanceof Error
          ? storageError.message
          : 'Could not load your journey.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAchievements();
  }, [loadAchievements]);

  const years = useMemo(
    () =>
      [...new Set(achievements.map(item => item.date.slice(0, 4)))].sort(
        (a, b) => b.localeCompare(a),
      ),
    [achievements],
  );

  const filtered = useMemo(
    () =>
      achievements
        .filter(item => year === 'All' || item.date.startsWith(year))
        .filter(item => category === 'All' || item.category === category)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [achievements, year, category],
  );

  const grouped = useMemo(() => {
    const groups = {};
    filtered.forEach(item => {
      const itemYear = item.date.slice(0, 4);
      groups[itemYear] = [...(groups[itemYear] || []), item];
    });
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  const earliestYear = years[years.length - 1];
  const latestYear = years[0];

  return (
    <View style={styles.page}>
      <ScreenHeader
        eyebrow="The path behind you"
        title="Your journey"
        subtitle="A timeline of moments that shaped you."
      />
      <FlatList
        data={grouped}
        keyExtractor={([itemYear]) => itemYear}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <>
            <View style={styles.summaryCard}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryNumber}>{achievements.length}</Text>
                <Text style={styles.summaryLabel}>moments</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryValue}>
                  {years.length ? `${earliestYear}–${latestYear}` : '—'}
                </Text>
                <Text style={styles.summaryLabel}>years covered</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryNumber}>
                  {new Set(achievements.map(item => item.category)).size}
                </Text>
                <Text style={styles.summaryLabel}>categories</Text>
              </View>
            </View>

            <View style={styles.filterHeader}>
              <Text style={styles.filterTitle}>Explore your timeline</Text>
              {(year !== 'All' || category !== 'All') && (
                <TouchableOpacity
                  onPress={() => {
                    setYear('All');
                    setCategory('All');
                  }}>
                  <Text style={styles.clearFilters}>Clear filters</Text>
                </TouchableOpacity>
              )}
            </View>

            <Text style={styles.filterLabel}>Year</Text>
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={['All', ...years]}
              keyExtractor={item => item}
              contentContainerStyle={styles.filterRow}
              renderItem={({item}) => (
                <FilterChip
                  label={item}
                  selected={year === item}
                  onPress={() => setYear(item)}
                  theme={theme}
                />
              )}
            />

            <Text style={styles.filterLabel}>Category</Text>
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={['All', ...CATEGORIES]}
              keyExtractor={item => item}
              contentContainerStyle={styles.filterRow}
              renderItem={({item}) => (
                <FilterChip
                  label={item}
                  selected={category === item}
                  onPress={() => setCategory(item)}
                  theme={theme}
                />
              )}
            />

            {loading ? (
              <View style={styles.state}>
                <ActivityIndicator color={theme.primary} />
              </View>
            ) : null}
            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity onPress={loadAchievements}>
                  <Text style={styles.retryText}>Try again</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </>
        }
        renderItem={({item: [itemYear, items]}) => (
          <View style={styles.yearGroup}>
            <View style={styles.yearMarker}>
              <View style={styles.yearDot} />
              <Text style={styles.yearText}>{itemYear}</Text>
              <Text style={styles.yearCount}>
                {items.length} {items.length === 1 ? 'moment' : 'moments'}
              </Text>
              <View style={styles.yearLine} />
            </View>
            {items.map(item => {
              const details =
                CATEGORY_DETAILS[item.category] || {
                  color: theme.primary,
                  symbol: 'MY',
                };
              return (
                <View key={item.id} style={styles.timelineItem}>
                  <View
                    style={[
                      styles.timelineDot,
                      {backgroundColor: details.color},
                    ]}
                  />
                  <View style={styles.timelineCard}>
                    <View style={styles.timelineTop}>
                      <View
                        style={[
                          styles.timelineSymbol,
                          {backgroundColor: details.color},
                        ]}>
                        <Text style={styles.timelineSymbolText}>
                          {details.symbol}
                        </Text>
                      </View>
                      <View style={styles.timelineCopy}>
                        <Text style={styles.timelineDate}>
                          {formatAchievementDate(item.date)}
                        </Text>
                        <Text style={styles.timelineTitle}>{item.title}</Text>
                      </View>
                      {item.favorite ? (
                        <Text style={styles.favorite}>★</Text>
                      ) : null}
                    </View>
                    {item.description ? (
                      <Text style={styles.timelineDescription}>
                        {item.description}
                      </Text>
                    ) : null}
                    <Text style={styles.timelineCategory}>
                      {item.category}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
        ListEmptyComponent={
          !loading && !error ? (
            <View style={styles.emptyState}>
              <AppIcon name="journey" size={34} color={theme.accent} />
              <Text style={styles.emptyTitle}>No moments in this view</Text>
              <Text style={styles.emptyText}>
                Try another filter or add a new achievement.
              </Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

function FilterChip({label, selected, onPress, theme}) {
  const styles = createStyles(theme);
  return (
    <TouchableOpacity
      style={[styles.chip, selected && styles.chipSelected]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{selected}}>
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    page: {
      flex: 1,
      backgroundColor: theme.background,
    },
    content: {
      paddingHorizontal: 20,
      paddingTop: 18,
      paddingBottom: 34,
    },
    summaryCard: {
      flexDirection: 'row',
      paddingVertical: 16,
      marginBottom: 24,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 18,
    },
    summaryItem: {
      flex: 1,
      alignItems: 'center',
      paddingHorizontal: 5,
    },
    summaryDivider: {
      width: 1,
      backgroundColor: theme.border,
    },
    summaryNumber: {
      color: theme.primary,
      fontSize: 20,
      fontWeight: '900',
    },
    summaryValue: {
      color: theme.primary,
      fontSize: 15,
      fontWeight: '900',
    },
    summaryLabel: {
      color: theme.muted,
      fontSize: 10,
      marginTop: 3,
    },
    filterHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 13,
    },
    filterTitle: {
      color: theme.text,
      fontSize: 18,
      fontWeight: '900',
    },
    clearFilters: {
      color: theme.primary,
      fontSize: 11,
      fontWeight: '800',
    },
    filterLabel: {
      color: theme.text,
      fontSize: 12,
      fontWeight: '800',
      marginBottom: 8,
    },
    filterRow: {
      paddingBottom: 15,
    },
    chip: {
      paddingHorizontal: 14,
      paddingVertical: 9,
      marginRight: 8,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 18,
    },
    chipSelected: {
      backgroundColor: theme.primary,
      borderColor: theme.primary,
    },
    chipText: {
      color: theme.muted,
      fontSize: 12,
      fontWeight: '700',
    },
    chipTextSelected: {
      color: '#FFFFFF',
    },
    state: {
      paddingVertical: 16,
    },
    errorBox: {
      padding: 14,
      marginBottom: 14,
      backgroundColor: theme.dangerSoft,
      borderRadius: 12,
    },
    errorText: {
      color: theme.danger,
      fontSize: 13,
    },
    retryText: {
      color: theme.danger,
      fontWeight: '800',
      marginTop: 8,
    },
    yearGroup: {
      marginBottom: 22,
    },
    yearMarker: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 10,
    },
    yearDot: {
      width: 11,
      height: 11,
      borderRadius: 6,
      backgroundColor: theme.primary,
    },
    yearText: {
      color: theme.primary,
      fontSize: 19,
      fontWeight: '900',
      marginLeft: 9,
    },
    yearCount: {
      color: theme.muted,
      fontSize: 10,
      marginLeft: 8,
    },
    yearLine: {
      flex: 1,
      height: 1,
      marginLeft: 12,
      backgroundColor: theme.border,
    },
    timelineItem: {
      flexDirection: 'row',
      paddingLeft: 4,
    },
    timelineDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      marginTop: 24,
      marginRight: 12,
    },
    timelineCard: {
      flex: 1,
      padding: 15,
      marginBottom: 10,
      backgroundColor: theme.surface,
      borderRadius: 17,
      borderWidth: 1,
      borderColor: theme.border,
    },
    timelineTop: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    timelineSymbol: {
      width: 38,
      height: 38,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 12,
    },
    timelineSymbolText: {
      color: '#FFFFFF',
      fontSize: 9,
      fontWeight: '900',
    },
    timelineCopy: {
      flex: 1,
      marginLeft: 11,
    },
    timelineDate: {
      color: theme.muted,
      fontSize: 10,
    },
    timelineTitle: {
      color: theme.text,
      fontSize: 16,
      fontWeight: '800',
      marginTop: 3,
    },
    favorite: {
      color: theme.accent,
      fontSize: 18,
    },
    timelineDescription: {
      color: theme.muted,
      fontSize: 13,
      lineHeight: 19,
      marginTop: 10,
    },
    timelineCategory: {
      color: theme.primary,
      fontSize: 10,
      fontWeight: '900',
      marginTop: 10,
      textTransform: 'uppercase',
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: 32,
    },
    emptyTitle: {
      color: theme.text,
      fontSize: 17,
      fontWeight: '900',
    },
    emptyText: {
      color: theme.muted,
      fontSize: 13,
      textAlign: 'center',
      marginTop: 6,
    },
  });
