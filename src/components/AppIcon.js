import React from 'react';
import {StyleSheet, View} from 'react-native';

export default function AppIcon({name, size = 22, color, strokeWidth = 1.8}) {
  const line = {
    borderColor: color,
    borderWidth: strokeWidth,
  };
  const box = {
    width: size,
    height: size,
  };

  return (
    <View style={[styles.icon, box]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {name === 'home' ? (
        <>
          <View style={[styles.homeRoof, styles.homeRoofOpen, line]} />
          <View style={[styles.homeBody, styles.homeBodyOpen, line]} />
          <View
            style={[
              styles.homeDoor,
              {borderColor: color, borderWidth: strokeWidth},
            ]}
          />
        </>
      ) : null}
      {name === 'add' ? (
        <>
          <View
            style={[
              styles.addLine,
              {backgroundColor: color, height: strokeWidth},
            ]}
          />
          <View
            style={[
              styles.addLine,
              styles.addVertical,
              {backgroundColor: color, width: strokeWidth},
            ]}
          />
        </>
      ) : null}
      {name === 'journey' ? (
        <>
          <View
            style={[
              styles.journeyLine,
              {borderColor: color, borderWidth: strokeWidth},
            ]}
          />
          <View
            style={[
              styles.journeyDot,
              {backgroundColor: color, left: size * 0.12, top: size * 0.12},
            ]}
          />
          <View
            style={[
              styles.journeyDot,
              {backgroundColor: color, right: size * 0.12, bottom: size * 0.12},
            ]}
          />
        </>
      ) : null}
      {name === 'more' ? (
        <>
          {[0.18, 0.5, 0.82].map(position => (
            <View
              key={position}
              style={[
                styles.moreDot,
                {
                  backgroundColor: color,
                  left: size * position - size * 0.07,
                  top: size * 0.43,
                },
              ]}
            />
          ))}
        </>
      ) : null}
      {name === 'settings' ? (
        <>
          <View style={[styles.settingsRing, line]} />
          <View
            style={[
              styles.settingsCenter,
              {backgroundColor: color, width: size * 0.22, height: size * 0.22},
            ]}
          />
          {[0, 45, 90, 135].map(rotation => (
            <View
              key={rotation}
              style={[
                styles.settingsTooth,
                {
                  backgroundColor: color,
                  transform: [{rotate: `${rotation}deg`}],
                  top: size * 0.04,
                  left: size * 0.43,
                },
              ]}
            />
          ))}
        </>
      ) : null}
      {name === 'info' ? (
        <>
          <View style={[styles.circle, line]} />
          <View
            style={[
              styles.infoDot,
              {backgroundColor: color, top: size * 0.23},
            ]}
          />
          <View
            style={[
              styles.infoStem,
              {backgroundColor: color, top: size * 0.43},
            ]}
          />
        </>
      ) : null}
      {name === 'privacy' ? (
        <>
          <View style={[styles.shield, line]} />
          <View
            style={[
              styles.check,
              {borderColor: color, borderBottomWidth: strokeWidth, borderRightWidth: strokeWidth},
            ]}
          />
        </>
      ) : null}
      {name === 'rate' ? (
        <View
          style={[
            styles.star,
            {
              borderColor: color,
              borderWidth: strokeWidth,
              transform: [{rotate: '45deg'}],
            },
          ]}
        />
      ) : null}
      {name === 'calendar' ? (
        <>
          <View style={[styles.calendarBody, line]} />
          <View
            style={[
              styles.calendarHeader,
              {borderColor: color, borderBottomWidth: strokeWidth},
            ]}
          />
          <View
            style={[
              styles.calendarRing,
              {backgroundColor: color, left: size * 0.26},
            ]}
          />
          <View
            style={[
              styles.calendarRing,
              {backgroundColor: color, right: size * 0.26},
            ]}
          />
        </>
      ) : null}
      {name === 'search' ? (
        <>
          <View style={[styles.searchRing, line]} />
          <View
            style={[
              styles.searchHandle,
              {backgroundColor: color, transform: [{rotate: '45deg'}]},
            ]}
          />
        </>
      ) : null}
      {name === 'favorite' ? (
        <>
          <View
            style={[
              styles.bookmark,
              {
                borderColor: color,
                borderWidth: strokeWidth,
              },
            ]}
          />
          <View
            style={[
              styles.bookmarkFold,
              {
                borderBottomColor: color,
                borderRightColor: color,
                borderBottomWidth: strokeWidth,
                borderRightWidth: strokeWidth,
              },
            ]}
          />
        </>
      ) : null}
      {name === 'chevron' ? (
        <View
          style={[
            styles.chevron,
            {
              borderColor: color,
              borderRightWidth: strokeWidth,
              borderBottomWidth: strokeWidth,
              transform: [{rotate: '-45deg'}],
            },
          ]}
        />
      ) : null}
      {name === 'close' ? (
        <>
          <View
            style={[
              styles.closeLine,
              {backgroundColor: color, transform: [{rotate: '45deg'}]},
            ]}
          />
          <View
            style={[
              styles.closeLine,
              {backgroundColor: color, transform: [{rotate: '-45deg'}]},
            ]}
          />
        </>
      ) : null}
      {name === 'check' ? (
        <View
          style={[
            styles.check,
            {
              borderColor: color,
              borderBottomWidth: strokeWidth,
              borderRightWidth: strokeWidth,
            },
          ]}
        />
      ) : null}
      {name === 'trophy' ? (
        <>
          <View style={[styles.trophyCup, line]} />
          <View
            style={[
              styles.trophyStem,
              {backgroundColor: color, width: strokeWidth},
            ]}
          />
          <View
            style={[
              styles.trophyBase,
              {backgroundColor: color, height: strokeWidth},
            ]}
          />
        </>
      ) : null}
      {name === 'category' ? (
        <>
          <View style={[styles.categoryCircle, line]} />
          <View
            style={[
              styles.categoryDot,
              {backgroundColor: color, right: size * 0.08, top: size * 0.08},
            ]}
          />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  icon: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeRoof: {
    position: 'absolute',
    width: '62%',
    height: '62%',
    top: '10%',
    transform: [{rotate: '45deg'}],
    borderRadius: 2,
  },
  homeRoofOpen: {
    borderBottomWidth: 0,
  },
  homeBody: {
    position: 'absolute',
    width: '52%',
    height: '48%',
    bottom: '10%',
    borderRadius: 2,
  },
  homeBodyOpen: {
    borderTopWidth: 0,
  },
  homeDoor: {
    position: 'absolute',
    width: '16%',
    height: '25%',
    bottom: '10%',
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
  addLine: {
    position: 'absolute',
    width: '58%',
  },
  addVertical: {
    height: '58%',
  },
  journeyLine: {
    position: 'absolute',
    width: '68%',
    height: '68%',
    borderRadius: 999,
    borderLeftColor: 'transparent',
  },
  journeyDot: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  moreDot: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  settingsRing: {
    width: '58%',
    height: '58%',
    borderRadius: 999,
  },
  settingsCenter: {
    position: 'absolute',
    borderRadius: 999,
  },
  settingsTooth: {
    position: 'absolute',
    width: '14%',
    height: '92%',
    borderRadius: 2,
  },
  circle: {
    width: '72%',
    height: '72%',
    borderRadius: 999,
  },
  infoDot: {
    position: 'absolute',
    width: 3,
    height: 3,
    borderRadius: 2,
  },
  infoStem: {
    position: 'absolute',
    width: 2,
    height: '28%',
    borderRadius: 1,
  },
  shield: {
    width: '68%',
    height: '76%',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  check: {
    position: 'absolute',
    width: '28%',
    height: '16%',
    transform: [{rotate: '45deg'}],
  },
  bookmark: {
    width: '52%',
    height: '68%',
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    borderBottomWidth: 0,
  },
  bookmarkFold: {
    position: 'absolute',
    width: '32%',
    height: '32%',
    bottom: '17%',
    transform: [{rotate: '45deg'}],
  },
  chevron: {
    width: '28%',
    height: '28%',
  },
  closeLine: {
    position: 'absolute',
    width: '58%',
    height: 1.5,
    borderRadius: 1,
  },
  calendarBody: {
    width: '72%',
    height: '68%',
    borderRadius: 4,
  },
  calendarHeader: {
    position: 'absolute',
    width: '72%',
    height: '24%',
    top: '16%',
  },
  calendarRing: {
    position: 'absolute',
    width: 2,
    height: '18%',
    top: '10%',
    borderRadius: 1,
  },
  searchRing: {
    width: '48%',
    height: '48%',
    borderRadius: '50%',
    left: '-12%',
    top: '-12%',
  },
  searchHandle: {
    position: 'absolute',
    width: '42%',
    height: 2,
    right: '8%',
    bottom: '14%',
    borderRadius: 1,
  },
  trophyCup: {
    width: '58%',
    height: '44%',
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
  trophyStem: {
    position: 'absolute',
    height: '22%',
    bottom: '12%',
  },
  trophyBase: {
    position: 'absolute',
    width: '42%',
    bottom: '10%',
  },
  categoryCircle: {
    width: '68%',
    height: '68%',
    borderRadius: '50%',
  },
  categoryDot: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 3,
  },
});
