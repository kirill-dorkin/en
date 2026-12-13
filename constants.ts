export const POINTS_TO_REFILL = 10;

export const MAX_HEARTS = 5;

export const QUESTS = [20, 50, 100, 250, 500, 1000].map((value) => ({
  title: `Набрать ${value} очков`,
  value,
}));
