import { describe, expect, it } from 'vitest';
import { normalizeProgressPhotoSet } from './progressResponse';

const analysis = {
  summary: 'Your shoulders look wider.',
  areas: [
    { area: 'Shoulders', change: 'better', note: 'Rounder.' },
    { area: 'Abs', change: 'magic', note: 'Unknown change.' },
  ],
  focus: 'Hanging leg raises.',
  photoTip: null,
  comparedWith: '2027-01-02T06:00:00Z',
  weightKg: 60.1,
  weightChangeKg: 0.7,
  workoutsSince: 9,
};

describe('normalizeProgressPhotoSet', () => {
  it('loads private photos through our own API', () => {
    const set = normalizeProgressPhotoSet({
      id: 'p1',
      frontImageUrl: '/progress/photos/p1/front',
      analysis,
    });
    expect(set).toMatchObject({
      frontImageUrl: '/api/progress/photos/p1/front',
      sideImageUrl: null,
      isPrivate: true,
      check: { weightChangeKg: 0.7, comparedWith: '2027-01-02T06:00:00Z' },
    });
    expect(set?.check?.areas.map(({ area }) => area)).toEqual(['Shoulders']);
  });

  it('keeps older public photos as they are', () => {
    const url = 'https://images.example.com/front.jpg';
    expect(
      normalizeProgressPhotoSet({ id: 'p1', frontImageUrl: url }),
    ).toMatchObject({ frontImageUrl: url, isPrivate: false, check: null });
  });
});
