import assert from 'node:assert/strict';
import test from 'node:test';
import type { CourseRecommendation } from '../../../shared/api/coursesApi';
import {
  applyBookmarkChange,
  applyRatingChange,
  buildSavedCourseIds,
} from './courseBookmarks';

function makeCourse(overrides: Partial<CourseRecommendation> = {}): CourseRecommendation {
  return {
    id: 'course-1',
    thumbnail: 'https://example.com/thumb.png',
    title: 'Lógica de Programação',
    provider: 'Curso em Vídeo',
    level: 'Iniciante',
    external_url: 'https://example.com/course-1',
    tags: ['Lógica'],
    isBookmarked: false,
    userRating: null,
    ...overrides,
  };
}

test('buildSavedCourseIds combina cursos marcados em recomendados e lista de favoritos', () => {
  const recommended = [
    makeCourse({ id: 'c1', isBookmarked: true }),
    makeCourse({ id: 'c2', isBookmarked: false }),
  ];
  const bookmarked = [makeCourse({ id: 'c3', isBookmarked: true })];

  const savedIds = buildSavedCourseIds(recommended, bookmarked);

  assert.deepEqual([...savedIds].sort(), ['c1', 'c3']);
});

test('applyBookmarkChange adiciona aos favoritos no topo sem duplicar e marca nos recomendados', () => {
  const c1 = makeCourse({ id: 'c1', isBookmarked: false });
  const c2 = makeCourse({ id: 'c2', isBookmarked: true });

  const result = applyBookmarkChange([c1, c2], [c2], c1, true);

  assert.equal(result.recommended[0].isBookmarked, true);
  assert.deepEqual(
    result.bookmarked.map((c) => c.id),
    ['c1', 'c2'],
  );
  assert.equal(result.bookmarked[0].isBookmarked, true);
  assert.equal(result.savedIds.has('c1'), true);
  assert.equal(result.savedIds.has('c2'), true);
});

test('applyBookmarkChange remove dos favoritos e desmarca nos recomendados', () => {
  const c1 = makeCourse({ id: 'c1', isBookmarked: true });
  const c2 = makeCourse({ id: 'c2', isBookmarked: true });

  const result = applyBookmarkChange([c1, c2], [c1, c2], c1, false);

  assert.equal(result.recommended[0].isBookmarked, false);
  assert.deepEqual(
    result.bookmarked.map((c) => c.id),
    ['c2'],
  );
  assert.equal(result.savedIds.has('c1'), false);
  assert.equal(result.savedIds.has('c2'), true);
});

test('applyRatingChange atualiza apenas o curso avaliado', () => {
  const c1 = makeCourse({ id: 'c1' });
  const c2 = makeCourse({ id: 'c2' });
  const rating = { rating: 5, comment: 'Ótimo', matchedProfile: true };

  const updated = applyRatingChange([c1, c2], 'c1', rating);

  assert.deepEqual(updated[0].userRating, rating);
  assert.equal(updated[1].userRating, null);
});
