import { describe, expect, it } from 'vitest';
import { selectPendingMigrations } from './migrate.ts';

describe('selectPendingMigrations', () => {
  it('returns unapplied SQL files in order', () => {
    expect(selectPendingMigrations(['0003_c.sql', '0001_a.sql', '0002_b.sql'], ['0001_a.sql'])).toEqual(
      ['0002_b.sql', '0003_c.sql'],
    );
  });

  it('returns nothing when all migrations are applied', () => {
    expect(selectPendingMigrations(['0001_a.sql'], ['0001_a.sql'])).toEqual([]);
  });

  it('ignores non-SQL files', () => {
    expect(selectPendingMigrations(['README.md', '0001_a.sql'], [])).toEqual(['0001_a.sql']);
  });
});
