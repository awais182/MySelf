import {NativeModules} from 'react-native';

const KEY = 'MYSELF_SETTINGS';
const storage = NativeModules.MySelfStorage;

export async function getSettings() {
  if (!storage) {
    throw new Error('Settings storage is unavailable on this device.');
  }

  const value = await storage.getItem(KEY);
  if (!value) {
    return {};
  }

  const settings = JSON.parse(value);
  if (!settings || typeof settings !== 'object' || Array.isArray(settings)) {
    throw new Error('Saved settings are not in a valid format.');
  }

  return settings;
}

export async function saveSettings(settings) {
  if (!storage) {
    throw new Error('Settings storage is unavailable on this device.');
  }

  await storage.setItem(KEY, JSON.stringify(settings));
}
