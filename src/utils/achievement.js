export const CATEGORIES = [
  'Education',
  'Career',
  'Travel',
  'Personal',
  'Health',
  'Family',
  'Finance',
];

export const CATEGORY_DETAILS = {
  Education: {symbol: 'ED', color: '#5B4AE8'},
  Career: {symbol: 'CA', color: '#3C7E80'},
  Travel: {symbol: 'TR', color: '#C66A40'},
  Personal: {symbol: 'PE', color: '#A54B82'},
  Health: {symbol: 'HE', color: '#2F8B68'},
  Family: {symbol: 'FA', color: '#D29133'},
  Finance: {symbol: 'FI', color: '#53753C'},
};

export function formatAchievementDate(dateString) {
  const date = new Date(`${dateString}T12:00:00`);
  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function getAchievementLevel(count) {
  if (count >= 50) {
    return {name: 'Legend', next: null, progress: 1};
  }
  if (count >= 26) {
    return {
      name: 'Champion',
      next: 'Legend',
      progress: (count - 25) / 25,
    };
  }
  if (count >= 11) {
    return {
      name: 'Achiever',
      next: 'Champion',
      progress: (count - 10) / 16,
    };
  }
  return {name: 'Explorer', next: 'Achiever', progress: count / 10};
}

export function getFavoriteCategory(achievements) {
  if (!achievements.length) {
    return 'Not yet';
  }

  const totals = achievements.reduce((counts, achievement) => {
    counts[achievement.category] = (counts[achievement.category] || 0) + 1;
    return counts;
  }, {});

  return Object.entries(totals).sort((a, b) => b[1] - a[1])[0][0];
}
