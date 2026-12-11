import React, {useCallback, useState} from 'react';
import {StatusBar, StyleSheet, View} from 'react-native';
import BottomTabs from './src/navigation/BottomTabs';
import SplashScreen from './src/components/SplashScreen';
import {ThemeProvider, useTheme} from './src/context/ThemeContext';

function AppContent() {
  const [ready, setReady] = useState(false);
  const completeSplash = useCallback(() => setReady(true), []);
  const {theme} = useTheme();

  return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>
      <StatusBar
        backgroundColor={theme.background}
        barStyle={theme.mode === 'dark' ? 'light-content' : 'dark-content'}
      />
      {ready ? <BottomTabs /> : <SplashScreen onComplete={completeSplash} />}
    </View>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
