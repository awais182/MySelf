import React, {useEffect, useMemo, useState} from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useTheme} from '../context/ThemeContext';
import AppIcon from './AppIcon';

const WEEK_DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function toDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseDate(value) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export default function DatePickerModal({visible, value, onClose, onSelect}) {
  const {theme} = useTheme();
  const styles = createStyles(theme);
  const selectedDate = useMemo(() => parseDate(value), [value]);
  const [visibleMonth, setVisibleMonth] = useState(
    () => new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
  );

  useEffect(() => {
    if (visible) {
      setVisibleMonth(
        new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
      );
    }
  }, [selectedDate, visible]);

  const days = useMemo(() => {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPreviousMonth = new Date(year, month, 0).getDate();
    const cells = [];

    for (let index = 0; index < 42; index += 1) {
      if (index < firstWeekday) {
        cells.push({
          day: daysInPreviousMonth - firstWeekday + index + 1,
          date: new Date(year, month - 1, daysInPreviousMonth - firstWeekday + index + 1),
          outside: true,
        });
      } else if (index < firstWeekday + daysInMonth) {
        const day = index - firstWeekday + 1;
        cells.push({day, date: new Date(year, month, day), outside: false});
      } else {
        const day = index - firstWeekday - daysInMonth + 1;
        cells.push({day, date: new Date(year, month + 1, day), outside: true});
      }
    }

    return cells;
  }, [visibleMonth]);

  const changeMonth = offset => {
    setVisibleMonth(
      current =>
        new Date(current.getFullYear(), current.getMonth() + offset, 1),
    );
  };

  const chooseDate = date => {
    onSelect(toDateString(date));
    onClose();
  };

  const today = new Date();
  const todayString = toDateString(today);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View>
              <Text style={styles.eyebrow}>Achievement date</Text>
              <Text style={styles.title}>
                {MONTHS[visibleMonth.getMonth()]} {visibleMonth.getFullYear()}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close date picker">
              <AppIcon name="close" size={18} color={theme.muted} />
            </TouchableOpacity>
          </View>

          <View style={styles.navigation}>
            <TouchableOpacity
              style={styles.navigationButton}
              onPress={() => changeMonth(-1)}
              accessibilityRole="button"
              accessibilityLabel="Previous month">
              <AppIcon name="chevron" size={17} color={theme.text} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.todayButton}
              onPress={() => {
                setVisibleMonth(
                  new Date(today.getFullYear(), today.getMonth(), 1),
                );
                chooseDate(today);
              }}
              accessibilityRole="button">
              <Text style={styles.todayText}>Today</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.navigationButton}
              onPress={() => changeMonth(1)}
              accessibilityRole="button"
              accessibilityLabel="Next month">
              <View style={styles.nextChevron}>
                <AppIcon name="chevron" size={17} color={theme.text} />
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.weekRow}>
            {WEEK_DAYS.map((day, index) => (
              <Text key={`${day}-${index}`} style={styles.weekDay}>
                {day}
              </Text>
            ))}
          </View>

          <View style={styles.calendar}>
            {days.map(cell => {
              const dateString = toDateString(cell.date);
              const selected = dateString === value;
              const isToday = dateString === todayString;
              return (
                <TouchableOpacity
                  key={dateString}
                  style={[
                    styles.dayButton,
                    selected && styles.dayButtonSelected,
                    isToday && !selected && styles.dayButtonToday,
                  ]}
                  onPress={() => chooseDate(cell.date)}
                  accessibilityRole="button"
                  accessibilityLabel={dateString}
                  accessibilityState={{selected}}>
                  <Text
                    style={[
                      styles.dayText,
                      cell.outside && styles.dayTextOutside,
                      selected && styles.dayTextSelected,
                    ]}>
                    {cell.day}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.helper}>
            Tap a date to add it to your achievement.
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      justifyContent: 'flex-end',
      backgroundColor: theme.overlay,
    },
    card: {
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 28,
      backgroundColor: theme.surface,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    eyebrow: {
      color: theme.primary,
      fontSize: 11,
      fontWeight: '800',
      textTransform: 'uppercase',
      letterSpacing: 0.8,
    },
    title: {
      color: theme.text,
      fontSize: 22,
      fontWeight: '900',
      marginTop: 3,
    },
    closeButton: {
      width: 38,
      height: 38,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.surfaceAlt,
      borderRadius: 19,
    },
    navigation: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 16,
      marginBottom: 12,
    },
    navigationButton: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.surfaceAlt,
      borderRadius: 12,
    },
    nextChevron: {
      transform: [{rotate: '180deg'}],
    },
    todayButton: {
      paddingHorizontal: 15,
      paddingVertical: 9,
      backgroundColor: theme.primarySoft,
      borderRadius: 11,
    },
    todayText: {
      color: theme.primary,
      fontSize: 12,
      fontWeight: '800',
    },
    weekRow: {
      flexDirection: 'row',
      marginBottom: 5,
    },
    weekDay: {
      flex: 1,
      color: theme.muted,
      fontSize: 10,
      fontWeight: '800',
      textAlign: 'center',
    },
    calendar: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    dayButton: {
      width: `${100 / 7}%`,
      aspectRatio: 1,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 18,
    },
    dayButtonSelected: {
      backgroundColor: theme.primary,
    },
    dayButtonToday: {
      borderWidth: 1,
      borderColor: theme.primary,
    },
    dayText: {
      color: theme.text,
      fontSize: 13,
      fontWeight: '700',
    },
    dayTextOutside: {
      color: theme.muted,
      opacity: 0.45,
    },
    dayTextSelected: {
      color: '#FFFFFF',
      fontWeight: '900',
    },
    helper: {
      color: theme.muted,
      fontSize: 11,
      textAlign: 'center',
      marginTop: 12,
    },
  });
