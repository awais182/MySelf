import {
  getAchievementLevel,
  getFavoriteCategory,
} from '../src/utils/achievement';

describe('achievement helpers', () => {
  test.each([
    [0, 'Explorer', 'Achiever'],
    [10, 'Explorer', 'Achiever'],
    [11, 'Achiever', 'Champion'],
    [25, 'Achiever', 'Champion'],
    [26, 'Champion', 'Legend'],
    [50, 'Legend', null],
  ])(
    'maps %i achievements to %s',
    (count, expectedName, expectedNext) => {
      const level = getAchievementLevel(count);

      expect(level.name).toBe(expectedName);
      expect(level.next).toBe(expectedNext);
    },
  );

  test('returns the most common category', () => {
    const achievements = [
      {category: 'Career'},
      {category: 'Health'},
      {category: 'Career'},
    ];

    expect(getFavoriteCategory(achievements)).toBe('Career');
  });

  test('returns a friendly empty-state category', () => {
    expect(getFavoriteCategory([])).toBe('Not yet');
  });
});
