import React, {useState} from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import ScreenHeader from '../components/ScreenHeader';
import AppIcon from '../components/AppIcon';
import {useTheme} from '../context/ThemeContext';
import {clearAchievements} from '../storage/achievementStorage';

const themes = [
  {value: 'light', label: 'Light', icon: 'sun'},
  {value: 'dark', label: 'Dark', icon: 'moon'},
  {value: 'system', label: 'System', icon: 'system'},
];

export default function SettingsScreen({onNavigate}) {
  const {theme, settings, error, updateSettings, resetSettings} = useTheme();
  const [busy, setBusy] = useState(false);
  const styles = createStyles(theme);

  const confirmClearData = () => {
    Alert.alert(
      'Clear all achievements?',
      'This permanently removes every milestone saved on this device.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Clear data',
          style: 'destructive',
          onPress: async () => {
            setBusy(true);
            try {
              await clearAchievements();
              Alert.alert('Data cleared', 'Your achievement timeline is empty.');
            } catch (storageError) {
              Alert.alert(
                'Could not clear data',
                storageError instanceof Error
                  ? storageError.message
                  : 'Please try again in a moment.',
              );
            } finally {
              setBusy(false);
            }
          },
        },
      ],
    );
  };

  const confirmResetSettings = () => {
    Alert.alert(
      'Reset settings?',
      'Your achievements will stay untouched.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Reset',
          onPress: async () => {
            setBusy(true);
            try {
              await resetSettings();
            } catch (storageError) {
              Alert.alert(
                'Could not reset settings',
                storageError instanceof Error
                  ? storageError.message
                  : 'Please try again in a moment.',
              );
            } finally {
              setBusy(false);
            }
          },
        },
      ],
    );
  };

  return (
    <View style={styles.page}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => onNavigate('More')}
        accessibilityRole="button"
        accessibilityLabel="Back to More">
        <View style={styles.backIcon}>
          <AppIcon name="chevron" size={16} color={theme.primary} />
        </View>
        <Text style={styles.backLabel}>More</Text>
      </TouchableOpacity>

      <ScreenHeader
        eyebrow="Make it yours"
        title="Settings"
        subtitle="Shape MySelf around the way you reflect."
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

      <Text style={styles.sectionTitle}>Appearance</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Theme</Text>
        <Text style={styles.cardDescription}>
          Choose a look that feels right for you.
        </Text>
        <View style={styles.themeGrid}>
          {themes.map(option => {
            const selected = settings.theme === option.value;
            return (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.themeOption,
                  selected && styles.themeOptionSelected,
                ]}
                onPress={() => updateSettings({theme: option.value})}
                accessibilityRole="radio"
                accessibilityState={{selected}}>
                <ThemeIcon
                  name={option.icon}
                  selected={selected}
                  theme={theme}
                />
                <Text
                  style={[
                    styles.themeLabel,
                    selected && styles.themeLabelSelected,
                  ]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <Text style={styles.sectionTitle}>Experience</Text>
      <View style={styles.card}>
        <SettingRow
          title="Daily reflections"
          description="Show a gentle message on Home."
          value={settings.showReflections}
          onValueChange={value => updateSettings({showReflections: value})}
          theme={theme}
        />
        <SettingRow
          title="Compact achievement cards"
          description="Fit more moments on the screen."
          value={settings.compactCards}
          onValueChange={value => updateSettings({compactCards: value})}
          theme={theme}
          isLast
        />
      </View>

      <Text style={styles.sectionTitle}>Privacy & data</Text>
      <View style={styles.card}>
        <View style={styles.privacyRow}>
          <View style={styles.privacyIcon}>
            <AppIcon name="check" size={20} color={theme.primary} />
          </View>
          <View style={styles.rowCopy}>
            <Text style={styles.rowTitle}>Local-only by design</Text>
            <Text style={styles.rowDescription}>
              Your achievements never leave this device.
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={[styles.actionRow, busy && styles.disabled]}
          onPress={confirmResetSettings}
          disabled={busy}>
          <View style={styles.rowCopy}>
            <Text style={styles.rowTitle}>Reset preferences</Text>
            <Text style={styles.rowDescription}>
              Restore the original app settings.
            </Text>
          </View>
          <AppIcon name="chevron" size={15} color={theme.muted} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionRow, styles.dangerRow, busy && styles.disabled]}
          onPress={confirmClearData}
          disabled={busy}>
          <View style={styles.rowCopy}>
            <Text style={[styles.rowTitle, styles.dangerText]}>
              Clear achievements
            </Text>
            <Text style={styles.rowDescription}>
              Permanently remove every saved moment.
            </Text>
          </View>
          <AppIcon name="chevron" size={15} color={theme.danger} />
        </TouchableOpacity>
      </View>

      <View style={styles.about}>
        <Text style={styles.appName}>MySelf</Text>
        <Text style={styles.version}>Version 1.0 · Built for your journey</Text>
      </View>
      </ScrollView>
    </View>
  );
}

function SettingRow({title, description, value, onValueChange, theme, isLast}) {
  const styles = createStyles(theme);
  return (
    <View style={[styles.settingRow, isLast && styles.lastRow]}>
      <View style={styles.rowCopy}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowDescription}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{false: theme.border, true: theme.primary}}
        thumbColor={theme.surface}
        accessibilityLabel={title}
      />
    </View>
  );
}

function ThemeIcon({name, selected, theme}) {
  const styles = createStyles(theme);
  const color = selected ? theme.primary : theme.muted;
  return (
    <View style={styles.themeIconWrap}>
      {name === 'sun' ? (
        <>
          <View style={[styles.sunCore, {backgroundColor: color}]} />
          {[0, 45, 90, 135].map(rotation => (
            <View
              key={rotation}
              style={[
                styles.sunRay,
                {
                  backgroundColor: color,
                  transform: [{rotate: `${rotation}deg`}],
                },
              ]}
            />
          ))}
        </>
      ) : null}
      {name === 'moon' ? (
        <View style={[styles.moon, {borderColor: color}]} />
      ) : null}
      {name === 'system' ? (
        <>
          <View style={[styles.systemScreen, {borderColor: color}]} />
          <View style={[styles.systemStand, {backgroundColor: color}]} />
        </>
      ) : null}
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
      paddingBottom: 38,
      backgroundColor: theme.background,
    },
    backButton: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      marginBottom: 18,
      paddingVertical: 6,
      paddingRight: 10,
    },
    backIcon: {
      marginRight: 5,
      transform: [{rotate: '180deg'}],
    },
    backLabel: {
      color: theme.primary,
      fontSize: 14,
      fontWeight: '700',
    },
    sectionTitle: {
      color: theme.text,
      fontSize: 18,
      fontWeight: '800',
      marginBottom: 12,
      marginTop: 8,
    },
    card: {
      paddingHorizontal: 16,
      paddingVertical: 17,
      marginBottom: 20,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 20,
    },
    cardTitle: {
      color: theme.text,
      fontSize: 15,
      fontWeight: '800',
    },
    cardDescription: {
      color: theme.muted,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 4,
    },
    themeGrid: {
      flexDirection: 'row',
      gap: 8,
      marginTop: 16,
    },
    themeOption: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: 13,
      backgroundColor: theme.surfaceAlt,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 14,
    },
    themeOptionSelected: {
      backgroundColor: theme.primarySoft,
      borderColor: theme.primary,
    },
    themeIconWrap: {
      width: 28,
      height: 28,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sunCore: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    sunRay: {
      position: 'absolute',
      width: 2,
      height: 24,
      borderRadius: 1,
    },
    moon: {
      width: 18,
      height: 18,
      borderWidth: 2,
      borderRadius: 9,
      borderRightColor: 'transparent',
      transform: [{rotate: '-35deg'}],
    },
    systemScreen: {
      width: 22,
      height: 16,
      borderWidth: 2,
      borderRadius: 3,
    },
    systemStand: {
      position: 'absolute',
      width: 10,
      height: 2,
      bottom: 2,
      borderRadius: 1,
    },
    themeLabel: {
      color: theme.muted,
      fontSize: 11,
      fontWeight: '700',
      marginTop: 5,
    },
    themeLabelSelected: {
      color: theme.primary,
    },
    settingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    lastRow: {
      borderBottomWidth: 0,
      paddingBottom: 2,
    },
    rowCopy: {
      flex: 1,
      paddingRight: 12,
    },
    rowTitle: {
      color: theme.text,
      fontSize: 14,
      fontWeight: '750',
    },
    rowDescription: {
      color: theme.muted,
      fontSize: 11,
      lineHeight: 16,
      marginTop: 3,
    },
    privacyRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 4,
      paddingBottom: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    privacyIcon: {
      width: 38,
      height: 38,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
      backgroundColor: theme.primarySoft,
      borderRadius: 12,
    },
    actionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    dangerRow: {
      borderBottomWidth: 0,
      paddingBottom: 2,
    },
    dangerText: {
      color: theme.danger,
    },
    disabled: {
      opacity: 0.55,
    },
    errorBox: {
      padding: 13,
      marginBottom: 18,
      backgroundColor: theme.dangerSoft,
      borderRadius: 12,
    },
    errorText: {
      color: theme.danger,
      fontSize: 12,
      lineHeight: 18,
    },
    about: {
      alignItems: 'center',
      paddingVertical: 12,
    },
    appName: {
      color: theme.primary,
      fontSize: 16,
      fontWeight: '900',
    },
    version: {
      color: theme.muted,
      fontSize: 11,
      marginTop: 4,
    },
  });
