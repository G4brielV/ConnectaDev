import type { CourseRecommendation } from '../../../shared/api/coursesApi';

export type CourseRatingValue = CourseRecommendation['userRating'];

export interface BookmarkToggleResult {
  recommended: CourseRecommendation[];
  bookmarked: CourseRecommendation[];
  savedIds: Set<string>;
}

/** Reúne os IDs favoritados a partir das recomendações e da lista de favoritos. */
export function buildSavedCourseIds(
  recommended: readonly CourseRecommendation[],
  bookmarked: readonly CourseRecommendation[],
): Set<string> {
  const ids = new Set<string>();
  for (const course of recommended) {
    if (course.isBookmarked) {
      ids.add(course.id);
    }
  }
  for (const course of bookmarked) {
    ids.add(course.id);
  }
  return ids;
}

/** Mantém recomendados, favoritos e conjunto de IDs sincronizados após favoritar/desfavoritar. */
export function applyBookmarkChange(
  recommended: readonly CourseRecommendation[],
  bookmarked: readonly CourseRecommendation[],
  targetCourse: CourseRecommendation,
  saved: boolean,
): BookmarkToggleResult {
  const updatedCourse: CourseRecommendation = { ...targetCourse, isBookmarked: saved };

  const nextRecommended = recommended.map((course) =>
    course.id === targetCourse.id ? { ...course, isBookmarked: saved } : course,
  );

  const withoutTarget = bookmarked.filter((course) => course.id !== targetCourse.id);
  const nextBookmarked = saved ? [updatedCourse, ...withoutTarget] : withoutTarget;

  return {
    recommended: nextRecommended,
    bookmarked: nextBookmarked,
    savedIds: buildSavedCourseIds(nextRecommended, nextBookmarked),
  };
}

/** Propaga uma nova/editada avaliação para qualquer lista onde o curso apareça. */
export function applyRatingChange(
  courses: readonly CourseRecommendation[],
  courseId: string,
  userRating: CourseRatingValue,
): CourseRecommendation[] {
  return courses.map((course) =>
    course.id === courseId ? { ...course, userRating } : course,
  );
}
