import React, {useEffect, useRef} from 'react';
import {
  Animated,
  Easing,
  Image,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import {useTheme} from '../context/ThemeContext';

export default function SplashScreen({onComplete}) {
  const {theme} = useTheme();
  const styles = createStyles(theme);
  const logoScale = useRef(new Animated.Value(0.72)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleTranslate = useRef(new Animated.Value(18)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const glowScale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 520,
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 6,
          tension: 65,
          useNativeDriver: true,
        }),
        Animated.timing(glowScale, {
          toValue: 1.32,
          duration: 900,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 420,
          useNativeDriver: true,
        }),
        Animated.timing(titleTranslate, {
          toValue: 0,
          duration: 520,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(taglineOpacity, {
        toValue: 1,
        duration: 420,
        useNativeDriver: true,
      }),
      Animated.delay(800),
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 0,
          duration: 280,
          useNativeDriver: true,
        }),
        Animated.timing(titleOpacity, {
          toValue: 0,
          duration: 280,
          useNativeDriver: true,
        }),
        Animated.timing(taglineOpacity, {
          toValue: 0,
          duration: 280,
          useNativeDriver: true,
        }),
      ]),
    ]).start(onComplete);
  }, [
    glowScale,
    logoOpacity,
    logoScale,
    onComplete,
    taglineOpacity,
    titleOpacity,
    titleTranslate,
  ]);

  return (
    <View style={styles.splash}>
      <StatusBar
        backgroundColor={theme.background}
        barStyle={theme.mode === 'dark' ? 'light-content' : 'dark-content'}
      />
      <Animated.View
        style={[
          styles.glow,
          {
            opacity: logoOpacity,
            transform: [{scale: glowScale}],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.logoWrap,
          {
            opacity: logoOpacity,
            transform: [{scale: logoScale}],
          },
        ]}>
        <Image
          source={require('../assets/LOGO.png')}
          style={styles.logo}
          accessibilityLabel="MySelf logo"
        />
      </Animated.View>
      <Animated.Text
        style={[
          styles.appName,
          {
            opacity: titleOpacity,
            transform: [{translateY: titleTranslate}],
          },
        ]}>
        MySelf
      </Animated.Text>
      <Animated.Text style={[styles.tagline, {opacity: taglineOpacity}]}>
        Celebrate your journey, one achievement at a time.
      </Animated.Text>
      <View style={styles.progressTrack}>
        <Animated.View
          style={[
            styles.progressFill,
            {
              opacity: taglineOpacity,
              transform: [{scaleX: glowScale}],
            },
          ]}
        />
      </View>
    </View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.background,
    paddingHorizontal: 34,
  },
  glow: {
    position: 'absolute',
    width: 178,
    height: 178,
    borderRadius: 89,
    backgroundColor: theme.primarySoft,
  },
  logoWrap: {
    width: 132,
    height: 132,
    borderRadius: 38,
    backgroundColor: theme.surface,
    shadowColor: '#322B65',
    shadowOpacity: 0.16,
    shadowRadius: 22,
    shadowOffset: {width: 0, height: 10},
    elevation: 12,
  },
  logo: {
    width: 132,
    height: 132,
    borderRadius: 38,
  },
  appName: {
    color: theme.text,
    fontSize: 38,
    fontWeight: '900',
    letterSpacing: -1,
    marginTop: 26,
  },
  tagline: {
    color: theme.muted,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 10,
  },
  progressTrack: {
    width: 112,
    height: 4,
    overflow: 'hidden',
    marginTop: 34,
    borderRadius: 2,
    backgroundColor: theme.border,
  },
  progressFill: {
    width: '100%',
    height: '100%',
    borderRadius: 2,
    backgroundColor: theme.primary,
  },
  });
