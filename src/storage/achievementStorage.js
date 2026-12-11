import {NativeModules} from 'react-native';

const KEY = 'MYSELF_ACHIEVEMENTS';
const storage = NativeModules.MySelfStorage;

export const saveAchievement = async item => {
  const existing = await getAchievements();

  existing.unshift(item);

  await setStoredValue(JSON.stringify(existing));
};

export const getAchievements = async () => {
  const data = await getStoredValue();

  if (!data) {
    return [];
  }

  const achievements = JSON.parse(data);
  if (!Array.isArray(achievements)) {
    throw new Error('Saved achievements are not in a valid format.');
  }

  return achievements;
};

export const updateAchievement = async updatedItem => {
  const existing = await getAchievements();
  const updated = existing.map(item =>
    item.id === updatedItem.id ? updatedItem : item,
  );

  await setStoredValue(JSON.stringify(updated));
};

export const deleteAchievement = async id => {
  const existing = await getAchievements();
  await setStoredValue(
    JSON.stringify(existing.filter(item => item.id !== id)),
  );
};

export const clearAchievements = async () => {
  await setStoredValue(JSON.stringify([]));
};

async function getStoredValue() {
  if (!storage) {
    throw new Error('Local storage is unavailable on this device.');
  }

  return storage.getItem(KEY);
}

async function setStoredValue(value) {
  if (!storage) {
    throw new Error('Local storage is unavailable on this device.');
  }

  await storage.setItem(KEY, value);
}