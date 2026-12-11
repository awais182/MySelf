import React, {useEffect, useState} from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import ScreenHeader from '../components/ScreenHeader';
import DatePickerModal from '../components/DatePickerModal';
import AppIcon from '../components/AppIcon';
import {useTheme} from '../context/ThemeContext';
import {
  saveAchievement,
  updateAchievement,
} from '../storage/achievementStorage';
import {CATEGORIES, CATEGORY_DETAILS} from '../utils/achievement';

function todayString() {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60 * 1000)
    .toISOString()
    .slice(0, 10);
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T12:00:00`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export default function AddScreen({onNavigate, achievement}) {
  const {theme} = useTheme();
  const styles = createStyles(theme);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(todayString());
  const [category, setCategory] = useState('Personal');
  const [favorite, setFavorite] = useState(false);
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTitle(achievement?.title || '');
    setDescription(achievement?.description || '');
    setDate(achievement?.date || todayString());
    setCategory(achievement?.category || 'Personal');
    setFavorite(Boolean(achievement?.favorite));
  }, [achievement]);

  const save = async () => {
    const cleanTitle = title.trim();
    const cleanDescription = description.trim();

    if (!cleanTitle) {
      Alert.alert('A title is needed', 'What achievement would you like to add?');
      return;
    }
    if (!isValidDate(date)) {
      Alert.alert('Check the date', 'Choose a valid date from the calendar.');
      return;
    }

    setSaving(true);
    try {
      const item = {
        id:
          achievement?.id ||
          `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: cleanTitle,
        description: cleanDescription,
        date,
        category,
        favorite,
        createdAt: achievement?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      if (achievement) {
        await updateAchievement(item);
      } else {
        await saveAchievement(item);
      }
      setTitle('');
      setDescription('');
      setDate(todayString());
      setCategory('Personal');
      setFavorite(false);
      if (achievement) {
        Alert.alert('Achievement updated', 'Your story has been updated.', [
          {text: 'Back to story', onPress: () => onNavigate('Home')},
        ]);
      } else {
        Alert.alert(
          'Achievement saved',
          'A new milestone has joined your story.',
          [
            {text: 'Add another', style: 'cancel'},
            {text: 'View story', onPress: () => onNavigate('Home')},
          ],
        );
      }
    } catch (error) {
      Alert.alert(
        'Could not save',
        error instanceof Error
          ? error.message
          : 'Please try again in a moment.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScreenHeader
        eyebrow={achievement ? 'Refine your story' : 'A moment worth keeping'}
        title={achievement ? 'Edit achievement' : 'Add an achievement'}
        subtitle={
          achievement
            ? 'Update the details of this milestone.'
            : 'Big or small, it belongs in your story.'
        }
      />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <View style={styles.formCard}>
          <Text style={styles.label}>Achievement title</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Learned to cycle"
            placeholderTextColor={theme.muted}
            style={styles.input}
            maxLength={80}
          />

          <Text style={styles.label}>Description</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="What made this moment special?"
            placeholderTextColor={theme.muted}
            style={[styles.input, styles.textArea]}
            multiline
            textAlignVertical="top"
            maxLength={280}
          />
          <Text style={styles.characterCount}>{description.length}/280</Text>

          <Text style={styles.label}>Date</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setDatePickerVisible(true)}
            accessibilityRole="button"
            accessibilityLabel={`Selected date ${date}. Change date`}>
            <View>
              <Text style={styles.dateValue}>
                {new Intl.DateTimeFormat('en', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                }).format(new Date(`${date}T12:00:00`))}
              </Text>
              <Text style={styles.dateHint}>Tap to choose another date</Text>
            </View>
            <AppIcon name="chevron" size={16} color={theme.primary} />
          </TouchableOpacity>

          <Text style={styles.label}>Category</Text>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map(item => {
              const selected = item === category;
              const details = CATEGORY_DETAILS[item];
              return (
                <TouchableOpacity
                  key={item}
                  style={[
                    styles.categoryButton,
                    selected && {
                      borderColor: details.color,
                      backgroundColor: `${details.color}12`,
                    },
                  ]}
                  onPress={() => setCategory(item)}
                  accessibilityRole="radio"
                  accessibilityState={{selected}}>
                  <View
                    style={[
                      styles.categoryDot,
                      {backgroundColor: details.color},
                    ]}
                  />
                  <Text
                    style={[
                      styles.categoryText,
                      selected && {color: details.color},
                    ]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={[
              styles.favoriteRow,
              favorite && styles.favoriteRowSelected,
            ]}
            onPress={() => setFavorite(value => !value)}
            accessibilityRole="checkbox"
            accessibilityState={{checked: favorite}}>
            <AppIcon
              name="favorite"
              size={22}
              color={favorite ? theme.accent : theme.muted}
            />
            <View style={styles.favoriteCopy}>
              <Text style={styles.favoriteTitle}>Mark as a favorite</Text>
              <Text style={styles.favoriteDescription}>
                Keep this moment close at hand.
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={save}
          disabled={saving}
          accessibilityRole="button">
          <Text style={styles.saveText}>
            {saving
              ? 'Saving...'
              : achievement
                ? 'Update Achievement'
                : 'Save Achievement'}
          </Text>
        </TouchableOpacity>
        <Text style={styles.privateNote}>Stored only on this device.</Text>
      </ScrollView>
      <DatePickerModal
        visible={datePickerVisible}
        value={date}
        onClose={() => setDatePickerVisible(false)}
        onSelect={setDate}
      />
    </KeyboardAvoidingView>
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
  formCard: {
    padding: 18,
    backgroundColor: theme.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.border,
  },
  label: {
    color: theme.text,
    fontSize: 13,
    fontWeight: '750',
    marginBottom: 8,
  },
  input: {
    height: 50,
    paddingHorizontal: 14,
    marginBottom: 18,
    color: theme.text,
    backgroundColor: theme.surfaceAlt,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    fontSize: 14,
  },
  textArea: {
    height: 108,
    paddingTop: 14,
    marginBottom: 2,
  },
  dateButton: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    marginBottom: 18,
    backgroundColor: theme.surfaceAlt,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
  },
  dateValue: {
    color: theme.text,
    fontSize: 14,
    fontWeight: '750',
  },
  dateHint: {
    color: theme.muted,
    fontSize: 10,
    marginTop: 3,
  },
  characterCount: {
    color: theme.muted,
    fontSize: 10,
    textAlign: 'right',
    marginBottom: 17,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 7,
  },
  categoryText: {
    color: theme.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  saveButton: {
    alignItems: 'center',
    paddingVertical: 16,
    marginTop: 18,
    backgroundColor: theme.primary,
    borderRadius: 15,
  },
  saveButtonDisabled: {
    opacity: 0.65,
  },
  saveText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  privateNote: {
    color: theme.muted,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 10,
  },
    favoriteRow: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      marginTop: 10,
      backgroundColor: theme.surfaceAlt,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 13,
    },
    favoriteRowSelected: {
      backgroundColor: theme.warningSoft,
      borderColor: theme.accent,
    },
    favoriteCopy: {
      flex: 1,
    },
    favoriteTitle: {
      color: theme.text,
      fontSize: 13,
      fontWeight: '750',
    },
    favoriteDescription: {
      color: theme.muted,
      fontSize: 11,
      marginTop: 2,
    },
  });
