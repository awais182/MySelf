import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {useTheme} from '../context/ThemeContext';
import AppIcon from './AppIcon';
import {
  CATEGORY_DETAILS,
  formatAchievementDate,
} from '../utils/achievement';

export default function AchievementCard({
  achievement,
  compact,
  onPress,
  onToggleFavorite,
}) {
  const {theme} = useTheme();
  const styles = createStyles(theme, compact);
  const category = CATEGORY_DETAILS[achievement.category] || {
    color: theme.primary,
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.82}
      accessibilityRole="button"
      accessibilityLabel={`Open ${achievement.title}`}>
      <View style={[styles.symbol, {backgroundColor: category.color}]}>
        <AppIcon name="category" size={24} color="#FFFFFF" />
      </View>
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.category}>{achievement.category}</Text>
          <View style={styles.actions}>
            <Text style={styles.date}>
              {formatAchievementDate(achievement.date)}
            </Text>
            <TouchableOpacity
              style={styles.favoriteButton}
              onPress={event => {
                event.stopPropagation();
                onToggleFavorite?.(achievement);
              }}
              accessibilityRole="button"
              accessibilityLabel={
                achievement.favorite
                  ? 'Remove from favorites'
                  : 'Add to favorites'
              }>
              <AppIcon
                name="favorite"
                size={17}
                color={
                  achievement.favorite ? theme.accent : theme.muted
                }
              />
            </TouchableOpacity>
          </View>
        </View>
        <Text style={styles.title}>{achievement.title}</Text>
        {achievement.description ? (
          <Text style={styles.description} numberOfLines={3}>
            {achievement.description}
          </Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const createStyles = (theme, compact) =>
  StyleSheet.create({
  card: {
    flexDirection: 'row',
    padding: compact ? 12 : 16,
    marginBottom: 12,
    backgroundColor: theme.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: theme.border,
    shadowColor: theme.mode === 'dark' ? '#000000' : '#28243D',
    shadowOpacity: 0.055,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 4},
    elevation: 2,
  },
  symbol: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    paddingLeft: 13,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  category: {
    color: theme.primary,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  date: {
    color: theme.muted,
    fontSize: 11,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  favoriteButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 5,
  },
  title: {
    color: theme.text,
    fontSize: 17,
    fontWeight: '750',
    marginTop: 6,
  },
  description: {
    color: theme.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 5,
  },
  });
