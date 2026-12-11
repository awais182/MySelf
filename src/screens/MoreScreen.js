import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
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
  getAchievementLevel,
  getFavoriteCategory,
} from '../utils/achievement';

const privacySections = [
  {
    title: 'Privacy Policy',
    text:
      'Effective date: 11 December 2026\n\nThis Privacy Policy explains how MySelf handles information when you use the app. MySelf is designed to be private, simple, and local-first.',
  },
  {
    title: 'Information Stored by MySelf',
    text:
      'MySelf stores the achievement title, description, date, category, favorite status, and related app preferences that you enter. This information is saved only in local device storage. It is not sent to an app server, cloud service, or account.',
  },
  {
    title: 'Information We Do Not Collect',
    text:
      'MySelf does not require an account and does not knowingly collect your name, email address, phone number, contacts, photos, precise location, files, health information, payment details, or other personal information. The app does not use analytics, advertising identifiers, trackers, profiling, or data-sale services in its current release.',
  },
  {
    title: 'Device Storage and Control',
    text:
      'Your data remains on your device until you delete it or uninstall the app. You can remove individual achievements from the Home screen, clear all achievements from Settings, or reset app preferences. Uninstalling MySelf removes its locally stored app data from the device.',
  },
  {
    title: 'Permissions',
    text:
      'MySelf does not request any user-facing permissions for its core features. The app works offline and does not need access to your camera, microphone, contacts, location, photos, files, or device identifiers.',
  },
  {
    title: 'Advertising Library Status',
    text:
      'Google Mobile Ads software is included in the app build for future monetization readiness, but it is not initialized and no advertisements are shown in the current release. If advertising is enabled in a future version, Google may process technical information such as device identifiers, IP address, app interactions, and advertising diagnostics to deliver and measure ads, subject to your consent and applicable law.',
  },
  {
    title: 'Consent and Advertising Choices',
    text:
      'Before any advertising is activated, MySelf will obtain any consent or choices required by applicable law. Where available, you may be able to manage advertising personalization through your device or Google advertising settings. Enabling advertising will update this policy before it becomes active.',
  },
  {
    title: 'Third-Party Services',
    text:
      'The current app does not connect to third-party analytics or backend services. If advertising is enabled later, Google Mobile Ads and related Google services may process information as described in their own privacy policies. Those services are governed by their respective terms and privacy practices.',
  },
  {
    title: 'Children’s Privacy',
    text:
      'MySelf does not knowingly collect personal information from children. Because achievement data remains local to the device and no account is required, the app can be used without providing personal details. A parent or guardian should supervise any app use by a child.',
  },
  {
    title: 'Data Security',
    text:
      'MySelf uses device-local storage and does not transmit achievement information to external servers. No method of device storage is completely secure, so you should protect your device with an appropriate screen lock and keep your operating system updated.',
  },
  {
    title: 'Data Retention',
    text:
      'Achievement information is retained on your device until you delete it or uninstall MySelf. Settings remain until you reset them or uninstall the app.',
  },
  {
    title: 'Changes to This Policy',
    text:
      'This policy may be updated when app features, legal requirements, or advertising practices change. The effective date at the top will be revised, and the latest policy will be included in the app and published with future releases.',
  },
  {
    title: 'Contact',
    text:
      'For questions about this Privacy Policy or MySelf data practices, contact the developer through the app’s official Play Store listing or support channel.',
  },
];

export default function MoreScreen({onNavigate}) {
  const {theme} = useTheme();
  const styles = createStyles(theme);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null);

  const loadAchievements = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setAchievements(await getAchievements());
    } catch (storageError) {
      setError(
        storageError instanceof Error
          ? storageError.message
          : 'Could not load your statistics.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAchievements();
  }, [loadAchievements]);

  const level = getAchievementLevel(achievements.length);
  const currentYear = new Date().getFullYear();
  const thisYear = achievements.filter(item =>
    item.date.startsWith(String(currentYear)),
  ).length;
  const favoriteCount = achievements.filter(item => item.favorite).length;
  const categoryTotals = useMemo(() => {
    const totals = achievements.reduce((result, item) => {
      result[item.category] = (result[item.category] || 0) + 1;
      return result;
    }, {});

    return CATEGORIES.map(category => ({
      category,
      count: totals[category] || 0,
      color: CATEGORY_DETAILS[category].color,
    })).sort((a, b) => b.count - a.count);
  }, [achievements]);
  const maxCategoryCount = Math.max(
    1,
    ...categoryTotals.map(item => item.count),
  );

  return (
    <View style={styles.page}>
      <ScreenHeader
        eyebrow="A little perspective"
        title="More"
        subtitle="Your progress, patterns, and preferences."
      />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.levelCard}>
          <View style={styles.levelIcon}>
            <AppIcon name="trophy" size={25} color={theme.accent} />
          </View>
          <View style={styles.levelCopy}>
            <Text style={styles.levelLabel}>Achievement level</Text>
            <Text style={styles.levelTitle}>{level.name}</Text>
            <Text style={styles.levelText}>
              {level.next
                ? `${achievements.length} moments so far. Keep going toward ${level.next}.`
                : 'You have reached the highest level.'}
            </Text>
          </View>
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

        <Text style={styles.sectionTitle}>At a glance</Text>
        <View style={styles.statsGrid}>
          <StatCard
            value={String(achievements.length)}
            label="Total achievements"
            theme={theme}
          />
          <StatCard
            value={String(thisYear)}
            label="Added this year"
            theme={theme}
          />
          <StatCard
            value={getFavoriteCategory(achievements)}
            label="Favorite category"
            theme={theme}
          />
          <StatCard
            value={String(favoriteCount)}
            label="Favorite moments"
            theme={theme}
          />
        </View>

        <Text style={styles.sectionTitle}>Your categories</Text>
        <View style={styles.categoryCard}>
          {categoryTotals.map(item => (
            <View key={item.category} style={styles.categoryRow}>
              <View style={styles.categoryLabelRow}>
                <View
                  style={[
                    styles.categoryDot,
                    {backgroundColor: item.color},
                  ]}
                />
                <Text style={styles.categoryName}>{item.category}</Text>
                <Text style={styles.categoryCount}>{item.count}</Text>
              </View>
              <View style={styles.categoryTrack}>
                <View
                  style={[
                    styles.categoryFill,
                    {
                      width: `${(item.count / maxCategoryCount) * 100}%`,
                      backgroundColor: item.color,
                    },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>App</Text>
        <View style={styles.menuCard}>
          <MenuRow
            icon="settings"
            label="Settings"
            detail="Theme, display, and data controls"
            onPress={() => onNavigate('Settings')}
            theme={theme}
          />
          <MenuRow
            icon="info"
            label="About us"
            detail="Why this app exists"
            onPress={() => setModal('about')}
            theme={theme}
          />
          <MenuRow
            icon="privacy"
            label="Privacy policy"
            detail="Your data stays yours"
            onPress={() => setModal('privacy')}
            theme={theme}
          />
          <MenuRow
            icon="rate"
            label="Rate us"
            detail="Share your experience"
            onPress={() =>
              Alert.alert(
                'Thank you',
                'Your support means a lot. When MySelf is available on the Play Store, you can leave a rating there.',
              )
            }
            theme={theme}
            isLast
          />
        </View>

        <View style={styles.footerCard}>
          <Text style={styles.footerTitle}>Your story is yours.</Text>
          <Text style={styles.footerText}>
            MySelf keeps every milestone private, local, and ready whenever you
            want to reflect.
          </Text>
        </View>
      </ScrollView>

      <Modal
        visible={modal !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setModal(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {modal === 'privacy' ? 'Privacy policy' : 'About MySelf'}
            </Text>
            {modal === 'privacy' ? (
              <ScrollView
                style={styles.policyScroll}
                showsVerticalScrollIndicator={false}>
                {privacySections.map(section => (
                  <View key={section.title} style={styles.policySection}>
                    <Text style={styles.policyHeading}>{section.title}</Text>
                    <Text style={styles.policyText}>{section.text}</Text>
                  </View>
                ))}
              </ScrollView>
            ) : (
              <Text style={styles.modalText}>
                MySelf is a quiet place to remember the moments that moved your
                life forward. It was built for reflection, not comparison, and
                every achievement—big or small—belongs here.
              </Text>
            )}
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setModal(null)}
              accessibilityRole="button">
              <Text style={styles.modalButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function StatCard({value, label, theme}) {
  const styles = createStyles(theme);
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function MenuRow({icon, label, detail, onPress, theme, isLast}) {
  const styles = createStyles(theme);
  return (
    <TouchableOpacity
      style={[styles.menuRow, isLast && styles.menuRowLast]}
      onPress={onPress}
      accessibilityRole="button">
      <View style={styles.menuIcon}>
        <AppIcon name={icon} size={19} color={theme.primary} />
      </View>
      <View style={styles.menuCopy}>
        <Text style={styles.menuLabel}>{label}</Text>
        <Text style={styles.menuDetail}>{detail}</Text>
      </View>
      <AppIcon name="chevron" size={15} color={theme.muted} />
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
      paddingBottom: 38,
    },
    levelCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 18,
      marginBottom: 24,
      backgroundColor: theme.primaryDark,
      borderRadius: 21,
    },
    levelIcon: {
      width: 50,
      height: 50,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 14,
      backgroundColor: 'rgba(255,255,255,0.13)',
      borderRadius: 16,
    },
    levelCopy: {
      flex: 1,
    },
    levelLabel: {
      color: '#CFCBFF',
      fontSize: 10,
      fontWeight: '800',
      textTransform: 'uppercase',
      letterSpacing: 0.8,
    },
    levelTitle: {
      color: '#FFFFFF',
      fontSize: 23,
      fontWeight: '900',
      marginTop: 2,
    },
    levelText: {
      color: '#DAD7F3',
      fontSize: 12,
      lineHeight: 17,
      marginTop: 3,
    },
    state: {
      paddingVertical: 12,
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
    sectionTitle: {
      color: theme.text,
      fontSize: 18,
      fontWeight: '900',
      marginBottom: 12,
      marginTop: 4,
    },
    statsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
      marginBottom: 24,
    },
    statCard: {
      width: '48%',
      minHeight: 92,
      justifyContent: 'center',
      padding: 14,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 17,
    },
    statValue: {
      color: theme.primary,
      fontSize: 21,
      fontWeight: '900',
    },
    statLabel: {
      color: theme.muted,
      fontSize: 11,
      marginTop: 4,
    },
    categoryCard: {
      padding: 16,
      marginBottom: 24,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 18,
    },
    categoryRow: {
      marginBottom: 13,
    },
    categoryLabelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 7,
    },
    categoryDot: {
      width: 8,
      height: 8,
      marginRight: 8,
      borderRadius: 4,
    },
    categoryName: {
      flex: 1,
      color: theme.text,
      fontSize: 12,
      fontWeight: '700',
    },
    categoryCount: {
      color: theme.muted,
      fontSize: 11,
      fontWeight: '800',
    },
    categoryTrack: {
      height: 5,
      overflow: 'hidden',
      backgroundColor: theme.surfaceAlt,
      borderRadius: 3,
    },
    categoryFill: {
      height: 5,
      borderRadius: 3,
    },
    menuCard: {
      marginBottom: 22,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 19,
      overflow: 'hidden',
    },
    menuRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 15,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    menuRowLast: {
      borderBottomWidth: 0,
    },
    menuIcon: {
      width: 36,
      height: 36,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 11,
      backgroundColor: theme.primarySoft,
      borderRadius: 11,
    },
    menuCopy: {
      flex: 1,
    },
    menuLabel: {
      color: theme.text,
      fontSize: 14,
      fontWeight: '800',
    },
    menuDetail: {
      color: theme.muted,
      fontSize: 11,
      marginTop: 2,
    },
    footerCard: {
      alignItems: 'center',
      padding: 22,
      backgroundColor: theme.primarySoft,
      borderRadius: 20,
    },
    footerTitle: {
      color: theme.text,
      fontSize: 16,
      fontWeight: '900',
      marginTop: 6,
    },
    footerText: {
      color: theme.muted,
      fontSize: 12,
      lineHeight: 18,
      textAlign: 'center',
      marginTop: 5,
    },
    modalBackdrop: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      backgroundColor: theme.overlay,
    },
    modalCard: {
      width: '100%',
      padding: 22,
      backgroundColor: theme.surface,
      borderRadius: 22,
    },
    modalTitle: {
      color: theme.text,
      fontSize: 22,
      fontWeight: '900',
    },
    modalText: {
      color: theme.muted,
      fontSize: 14,
      lineHeight: 22,
      marginTop: 12,
    },
    policyScroll: {
      maxHeight: 430,
      marginTop: 10,
    },
    policySection: {
      marginTop: 12,
    },
    policyHeading: {
      color: theme.text,
      fontSize: 14,
      fontWeight: '900',
      marginBottom: 5,
    },
    policyText: {
      color: theme.muted,
      fontSize: 13,
      lineHeight: 20,
    },
    modalButton: {
      alignItems: 'center',
      paddingVertical: 13,
      marginTop: 20,
      backgroundColor: theme.primary,
      borderRadius: 12,
    },
    modalButtonText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '800',
    },
  });
