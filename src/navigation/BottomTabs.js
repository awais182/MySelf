import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

import HomeScreen from '../screens/HomeScreen';
import AddScreen from '../screens/AddScreen';
import JourneyScreen from '../screens/JourneyScreen';
import MoreScreen from '../screens/MoreScreen';
import SettingsScreen from '../screens/SettingsScreen';
import {useTheme} from '../context/ThemeContext';
import AppIcon from '../components/AppIcon';

const tabs = [
  {name: 'Home', icon: 'home'},
  {name: 'Add', icon: 'add'},
  {name: 'Journey', icon: 'journey'},
  {name: 'More', icon: 'more'},
];

export default function BottomTabs() {
  const [activeTab, setActiveTab] = React.useState('Home');
  const [editingAchievement, setEditingAchievement] = React.useState(null);
  const {theme} = useTheme();
  const {width} = useWindowDimensions();
  const compact = width < 380;
  const styles = createStyles(theme, compact);

  const navigate = name => {
    setActiveTab(name);
    if (name !== 'Add') {
      setEditingAchievement(null);
    }
  };
  const editAchievement = item => {
    setEditingAchievement(item);
    setActiveTab('Add');
  };
  const screen = {
    Home: (
      <HomeScreen
        onNavigate={navigate}
        onEditAchievement={editAchievement}
      />
    ),
    Add: (
      <AddScreen
        onNavigate={navigate}
        achievement={editingAchievement}
      />
    ),
    Journey: <JourneyScreen />,
    More: (
      <MoreScreen
        onNavigate={navigate}
        onEditAchievement={editAchievement}
      />
    ),
    Settings: <SettingsScreen onNavigate={navigate} />,
  }[activeTab];

  return (
    <View style={styles.root}>
      <View style={styles.screen}>{screen}</View>
      <View style={styles.tabBar}>
        {tabs.map(tab => {
          const focused = activeTab === tab.name;
          return (
            <TouchableOpacity
              key={tab.name}
              style={styles.tabItem}
              onPress={() => navigate(tab.name)}
              accessibilityRole="tab"
              accessibilityState={{selected: focused}}>
              <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
                <AppIcon
                  name={tab.icon}
                  size={compact ? 19 : 21}
                  color={focused ? theme.primary : theme.muted}
                  strokeWidth={1.8}
                />
              </View>
              <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>
                {tab.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const createStyles = (theme, compact) =>
  StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.background,
  },
  screen: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    paddingTop: compact ? 6 : 8,
    paddingBottom: compact ? 8 : 10,
    paddingHorizontal: 8,
    backgroundColor: theme.surface,
    borderTopWidth: 1,
    borderTopColor: theme.border,
    elevation: 12,
    shadowColor: '#272342',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: {width: 0, height: -4},
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 2,
  },
  tabLabel: {
    color: theme.muted,
    fontSize: 11,
    fontWeight: '700',
  },
  tabLabelActive: {
    color: theme.primary,
  },
  iconWrap: {
    width: compact ? 32 : 34,
    height: compact ? 26 : 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  iconWrapActive: {
    backgroundColor: theme.primarySoft,
  },
  });