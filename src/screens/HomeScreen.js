import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import AchievementCard from '../components/AchievementCard';
import ScreenHeader from '../components/ScreenHeader';
import AppIcon from '../components/AppIcon';
import {useTheme} from '../context/ThemeContext';
import {
  deleteAchievement,
  getAchievements,
  updateAchievement,
} from '../storage/achievementStorage';
import {
  CATEGORY_DETAILS,
  formatAchievementDate,
  getAchievementLevel,
  getFavoriteCategory,
} from '../utils/achievement';

const reflections = [
  'Look how far you have come.',
  'Every achievement matters.',
  'Your journey is unique.',
  'Celebrate your progress.',
];

export default function HomeScreen({onNavigate, onEditAchievement}) {
  const {theme, settings} = useTheme();
  const styles = createStyles(theme);
  const [achievements, setAchievements] = useState([]);
  const [search, setSearch] = useState('');
  const [sortNewest, setSortNewest] = useState(true);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [selected, setSelected] = useState(null);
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
          : 'Could not load your achievements.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAchievements();
  }, [loadAchievements]);

  const visibleAchievements = useMemo(() => {
    const query = search.trim().toLowerCase();
    return achievements
      .filter(item => !favoritesOnly || item.favorite)
      .filter(
        item =>
          !query ||
          item.title.toLowerCase().includes(query) ||
          item.description?.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query),
      )
      .sort((a, b) =>
        sortNewest
          ? b.date.localeCompare(a.date)
          : a.date.localeCompare(b.date),
      );
  }, [achievements, favoritesOnly, search, sortNewest]);

  const level = getAchievementLevel(achievements.length);
  const reflection = reflections[achievements.length % reflections.length];
  const favoriteCategory = getFavoriteCategory(achievements);
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  const thisYear = achievements.filter(item =>
    item.date.startsWith(String(currentYear)),
  ).length;
  const thisMonth = achievements.filter(item => {
    const date = new Date(`${item.date}T12:00:00`);
    return (
      date.getFullYear() === currentYear &&
      date.getMonth() === currentMonth
    );
  }).length;
  const favoriteCount = achievements.filter(item => item.favorite).length;

  const toggleFavorite = async item => {
    try {
      const updated = {...item, favorite: !item.favorite};
      await updateAchievement(updated);
      setAchievements(current =>
        current.map(value => (value.id === item.id ? updated : value)),
      );
      if (selected?.id === item.id) {
        setSelected(updated);
      }
    } catch (storageError) {
      Alert.alert(
        'Could not update favorite',
        storageError instanceof Error
          ? storageError.message
          : 'Please try again in a moment.',
      );
    }
  };

  const confirmDelete = item => {
    Alert.alert(
      'Delete this achievement?',
      'This moment will be removed from your story.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAchievement(item.id);
              setAchievements(current =>
                current.filter(value => value.id !== item.id),
              );
              setSelected(null);
            } catch (storageError) {
              Alert.alert(
                'Could not delete',
                storageError instanceof Error
                  ? storageError.message
                  : 'Please try again in a moment.',
              );
            }
          },
        },
      ],
    );
  };

  return (
    <View style={styles.page}>
      <ScreenHeader
        eyebrow="MySelf"
        title="My achievements"
        subtitle={
          settings.showReflections
            ? reflection
            : 'Every moment is part of your story.'
        }
      />
      <FlatList
        data={visibleAchievements}
        keyExtractor={item => item.id}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <>
            <View style={styles.heroCard}>
              <View style={styles.heroGlow} />
              <View style={styles.heroCopy}>
                <Text style={styles.heroLabel}>Your current level</Text>
                <Text style={styles.heroTitle}>{level.name}</Text>
                <Text style={styles.heroHint}>
                  {level.next
                    ? `${achievements.length} moments · next: ${level.next}`
                    : `${achievements.length} moments · highest level`}
                </Text>
              </View>
              <View style={styles.heroCount}>
                <Text style={styles.heroNumber}>{achievements.length}</Text>
                <Text style={styles.heroCountLabel}>total</Text>
              </View>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    {width: `${Math.min(level.progress * 100, 100)}%`},
                  ]}
                />
              </View>
            </View>

            <View style={styles.statsRow}>
              <StatCard
                value={String(thisYear)}
                label="This year"
                accent={theme.primary}
              />
              <StatCard
                value={String(thisMonth)}
                label="This month"
                accent={theme.accent}
              />
              <StatCard
                value={favoriteCategory}
                label="Top category"
                accent={theme.success}
              />
            </View>

            <View style={styles.monthlyCard}>
              <View style={styles.monthlyIcon}>
                <AppIcon name="trophy" size={22} color={theme.accent} />
              </View>
              <View style={styles.monthlyCopy}>
                <Text style={styles.monthlyTitle}>Your monthly rhythm</Text>
                <Text style={styles.monthlyText}>
                  You added {thisMonth}{' '}
                  {thisMonth === 1 ? 'achievement' : 'achievements'} this month.
                </Text>
              </View>
              <Text style={styles.monthlyCount}>{thisMonth}</Text>
            </View>

            <View style={styles.listHeader}>
              <View>
                <Text style={styles.sectionTitle}>Your story</Text>
                <Text style={styles.sectionSubtitle}>
                  {visibleAchievements.length}{' '}
                  {visibleAchievements.length === 1 ? 'moment' : 'moments'}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => onNavigate('Add')}
                accessibilityRole="button">
                <Text style={styles.addButtonText}>＋ Add new</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.toolsRow}>
              <View style={styles.searchBox}>
                <AppIcon name="search" size={19} color={theme.muted} />
                <TextInput
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Search your moments"
                  placeholderTextColor={theme.muted}
                  style={styles.searchInput}
                  accessibilityLabel="Search achievements"
                />
                {search ? (
                  <TouchableOpacity
                    onPress={() => setSearch('')}
                    accessibilityRole="button"
                    accessibilityLabel="Clear search">
                    <Text style={styles.clearButton}>×</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
              <TouchableOpacity
                style={[
                  styles.filterButton,
                  favoritesOnly && styles.filterButtonActive,
                ]}
                onPress={() => setFavoritesOnly(value => !value)}
                accessibilityRole="button"
                accessibilityState={{selected: favoritesOnly}}>
                <AppIcon
                  name="favorite"
                  size={19}
                  color={favoritesOnly ? theme.accent : theme.muted}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.sortRow}>
              <Text style={styles.resultLabel}>
                {favoritesOnly
                  ? `${favoriteCount} favorite${favoriteCount === 1 ? '' : 's'}`
                  : 'All achievements'}
              </Text>
              <TouchableOpacity
                style={styles.sortButton}
                onPress={() => setSortNewest(value => !value)}
                accessibilityRole="button">
                <Text style={styles.sortText}>
                  {sortNewest ? 'Newest ↓' : 'Oldest ↑'}
                </Text>
              </TouchableOpacity>
            </View>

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
        renderItem={({item}) => (
          <AchievementCard
            achievement={item}
            compact={settings.compactCards}
            onPress={() => setSelected(item)}
            onToggleFavorite={toggleFavorite}
          />
        )}
        ListEmptyComponent={
          !loading && !error ? (
            <View style={styles.emptyState}>
              <AppIcon
                name={favoritesOnly ? 'favorite' : 'trophy'}
                size={34}
                color={theme.accent}
              />
              <Text style={styles.emptyTitle}>
                {search
                  ? 'No matching moments'
                  : favoritesOnly
                    ? 'No favorites yet'
                    : 'Your story starts here'}
              </Text>
              <Text style={styles.emptyText}>
                {search
                  ? 'Try another word or clear your search.'
                  : favoritesOnly
                    ? 'Tap the star on an achievement to keep it close.'
                    : 'Add your first achievement and begin celebrating your journey.'}
              </Text>
            </View>
          ) : null
        }
      />

      <Modal
        visible={selected !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelected(null)}>
        {selected ? (
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <View style={styles.modalTop}>
                <View
                  style={[
                    styles.modalSymbol,
                    {
                      backgroundColor:
                        CATEGORY_DETAILS[selected.category]?.color ||
                        theme.primary,
                    },
                  ]}>
                  <Text style={styles.modalSymbolText}>
                    {CATEGORY_DETAILS[selected.category]?.symbol || 'MY'}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setSelected(null)}
                  accessibilityRole="button"
                  accessibilityLabel="Close achievement details">
                  <Text style={styles.closeButtonText}>×</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.modalCategory}>{selected.category}</Text>
              <Text style={styles.modalTitle}>{selected.title}</Text>
              <Text style={styles.modalDate}>
                {formatAchievementDate(selected.date)}
              </Text>
              {selected.description ? (
                <Text style={styles.modalDescription}>
                  {selected.description}
                </Text>
              ) : null}
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.modalFavorite}
                  onPress={() => toggleFavorite(selected)}>
                  <View style={styles.modalFavoriteContent}>
                    <AppIcon
                      name="favorite"
                      size={16}
                      color={selected.favorite ? theme.accent : theme.primary}
                    />
                    <Text
                      style={[
                        styles.modalFavoriteText,
                        selected.favorite && styles.modalFavoriteActive,
                      ]}>
                      {selected.favorite ? 'Favorite' : 'Add favorite'}
                    </Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalEdit}
                  onPress={() => {
                    const item = selected;
                    setSelected(null);
                    onEditAchievement(item);
                  }}>
                  <Text style={styles.modalEditText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalDelete}
                  onPress={() => confirmDelete(selected)}>
                  <Text style={styles.modalDeleteText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ) : null}
      </Modal>
    </View>
  );
}

function StatCard({value, label, accent}) {
  const {theme} = useTheme();
  const styles = createStyles(theme);
  return (
    <View style={styles.statCard}>
      <View style={[styles.statDot, {backgroundColor: accent}]} />
      <Text style={styles.statValue} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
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
    heroCard: {
      position: 'relative',
      padding: 20,
      paddingBottom: 27,
      marginBottom: 12,
      backgroundColor: theme.primaryDark,
      borderRadius: 24,
      overflow: 'hidden',
    },
    heroGlow: {
      position: 'absolute',
      width: 180,
      height: 180,
      right: -75,
      top: -80,
      borderRadius: 90,
      backgroundColor: 'rgba(255,255,255,0.08)',
    },
    heroCopy: {
      paddingRight: 80,
    },
    heroLabel: {
      color: '#DDD9FF',
      fontSize: 11,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.8,
    },
    heroTitle: {
      color: '#FFFFFF',
      fontSize: 28,
      fontWeight: '900',
      marginTop: 3,
    },
    heroHint: {
      color: '#DDD9FF',
      fontSize: 12,
      marginTop: 4,
    },
    heroCount: {
      position: 'absolute',
      right: 18,
      top: 17,
      width: 68,
      height: 68,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(255,255,255,0.14)',
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.22)',
      borderRadius: 34,
    },
    heroNumber: {
      color: '#FFFFFF',
      fontSize: 25,
      fontWeight: '900',
    },
    heroCountLabel: {
      color: '#DDD9FF',
      fontSize: 10,
    },
    progressTrack: {
      position: 'absolute',
      left: 20,
      right: 20,
      bottom: 14,
      height: 4,
      backgroundColor: 'rgba(255,255,255,0.18)',
      borderRadius: 2,
    },
    progressFill: {
      height: 4,
      backgroundColor: theme.accent,
      borderRadius: 2,
    },
    statsRow: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 12,
    },
    statCard: {
      flex: 1,
      minWidth: 0,
      padding: 12,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 15,
    },
    statDot: {
      width: 7,
      height: 7,
      marginBottom: 8,
      borderRadius: 4,
    },
    statValue: {
      color: theme.text,
      fontSize: 17,
      fontWeight: '900',
    },
    statLabel: {
      color: theme.muted,
      fontSize: 10,
      marginTop: 2,
    },
    monthlyCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 14,
      marginBottom: 24,
      backgroundColor: theme.warningSoft,
      borderWidth: 1,
      borderColor: theme.accent,
      borderRadius: 17,
    },
    monthlyIcon: {
      width: 38,
      height: 38,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 11,
      backgroundColor: theme.surface,
      borderRadius: 12,
    },
    monthlyCopy: {
      flex: 1,
    },
    monthlyTitle: {
      color: theme.text,
      fontSize: 13,
      fontWeight: '800',
    },
    monthlyText: {
      color: theme.muted,
      fontSize: 11,
      marginTop: 2,
    },
    monthlyCount: {
      color: theme.accent,
      fontSize: 24,
      fontWeight: '900',
    },
    listHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    sectionTitle: {
      color: theme.text,
      fontSize: 21,
      fontWeight: '900',
    },
    sectionSubtitle: {
      color: theme.muted,
      fontSize: 11,
      marginTop: 2,
    },
    addButton: {
      paddingHorizontal: 12,
      paddingVertical: 9,
      backgroundColor: theme.primary,
      borderRadius: 12,
    },
    addButtonText: {
      color: '#FFFFFF',
      fontSize: 12,
      fontWeight: '800',
    },
    toolsRow: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 10,
    },
    searchBox: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 13,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 14,
    },
    searchInput: {
      flex: 1,
      height: 48,
      color: theme.text,
      fontSize: 14,
      paddingHorizontal: 8,
    },
    clearButton: {
      color: theme.muted,
      fontSize: 22,
    },
    filterButton: {
      width: 48,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 14,
    },
    filterButtonActive: {
      backgroundColor: theme.warningSoft,
      borderColor: theme.accent,
    },
    sortRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    resultLabel: {
      color: theme.muted,
      fontSize: 11,
      fontWeight: '700',
    },
    sortButton: {
      paddingHorizontal: 10,
      paddingVertical: 7,
      backgroundColor: theme.primarySoft,
      borderRadius: 10,
    },
    sortText: {
      color: theme.primary,
      fontSize: 11,
      fontWeight: '800',
    },
    state: {
      paddingVertical: 20,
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
    emptyState: {
      alignItems: 'center',
      paddingHorizontal: 30,
      paddingVertical: 34,
    },
    emptyTitle: {
      color: theme.text,
      fontSize: 18,
      fontWeight: '900',
      marginTop: 8,
    },
    emptyText: {
      color: theme.muted,
      fontSize: 13,
      lineHeight: 20,
      textAlign: 'center',
      marginTop: 6,
    },
    modalBackdrop: {
      flex: 1,
      justifyContent: 'flex-end',
      backgroundColor: theme.overlay,
    },
    modalCard: {
      padding: 22,
      paddingBottom: 30,
      backgroundColor: theme.surface,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
    },
    modalTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    modalSymbol: {
      width: 48,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 15,
    },
    modalSymbolText: {
      color: '#FFFFFF',
      fontSize: 11,
      fontWeight: '900',
    },
    closeButton: {
      width: 38,
      height: 38,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.surfaceAlt,
      borderRadius: 19,
    },
    closeButtonText: {
      color: theme.muted,
      fontSize: 24,
    },
    modalCategory: {
      color: theme.primary,
      fontSize: 11,
      fontWeight: '900',
      textTransform: 'uppercase',
      marginTop: 18,
    },
    modalTitle: {
      color: theme.text,
      fontSize: 25,
      fontWeight: '900',
      marginTop: 5,
    },
    modalDate: {
      color: theme.muted,
      fontSize: 12,
      marginTop: 5,
    },
    modalDescription: {
      color: theme.text,
      fontSize: 14,
      lineHeight: 21,
      marginTop: 16,
    },
    modalActions: {
      flexDirection: 'row',
      gap: 8,
      marginTop: 24,
    },
    modalFavorite: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: 13,
      backgroundColor: theme.primarySoft,
      borderRadius: 12,
    },
    modalFavoriteText: {
      color: theme.primary,
      fontSize: 12,
      fontWeight: '800',
      marginLeft: 6,
    },
    modalFavoriteContent: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    modalFavoriteActive: {
      color: theme.accent,
    },
    modalEdit: {
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 13,
      backgroundColor: theme.surfaceAlt,
      borderRadius: 12,
    },
    modalEditText: {
      color: theme.text,
      fontSize: 12,
      fontWeight: '800',
    },
    modalDelete: {
      alignItems: 'center',
      paddingHorizontal: 14,
      paddingVertical: 13,
      backgroundColor: theme.dangerSoft,
      borderRadius: 12,
    },
    modalDeleteText: {
      color: theme.danger,
      fontSize: 12,
      fontWeight: '800',
    },
  });
