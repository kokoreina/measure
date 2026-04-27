import { average, percentage } from './metrics.utils';

describe('metrics utils', () => {
  it('returns 0 when dividing by zero', () => {
    expect(percentage(5, 0)).toBe(0);
  });

  it('rounds percentages to two decimals', () => {
    expect(percentage(1, 3)).toBe(33.33);
  });

  it('averages only available values', () => {
    expect(average([80, null, 60, undefined])).toBe(70);
  });
});
