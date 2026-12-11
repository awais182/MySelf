import React from 'react';
import {
  Image,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {useTheme} from '../context/ThemeContext';

export default function ScreenHeader({eyebrow, title, subtitle}) {
  const {theme} = useTheme();
  const {width} = useWindowDimensions();
  const compact = width < 380;
  const styles = createStyles(theme, compact);
  const statusBarHeight =
    Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 0;

  return (
    <View
      style={[
        styles.container,
        {paddingTop: statusBarHeight + (compact ? 10 : 12)},
      ]}>
      <View style={styles.headingRow}>
        <View style={styles.headingCopy}>
          {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
          <Text style={styles.title}>{title}</Text>
        </View>
        <Image
          source={require('../assets/LOGO.png')}
          style={styles.logo}
          accessibilityLabel="MySelf logo"
        />
      </View>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const createStyles = (theme, compact) =>
  StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 14,
    backgroundColor: theme.background,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headingCopy: {
    flex: 1,
  },
  eyebrow: {
    color: theme.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  title: {
    color: theme.text,
    fontSize: compact ? 23 : 26,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  logo: {
    width: compact ? 38 : 42,
    height: compact ? 38 : 42,
    marginLeft: 10,
    borderRadius: 12,
  },
  subtitle: {
    color: theme.muted,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 5,
  },
  });
