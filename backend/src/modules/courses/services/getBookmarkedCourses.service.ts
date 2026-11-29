import { prisma } from "../../../lib/auth";
import {
  BookmarkedCoursesResponse,
  CourseRecommendation,
} from "../schemas/course.schemas";

function asStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

export interface BookmarkedCourseRecord {
  course: {
    id: string;
    thumbnail: string;
    title: string;
    provider: string;
    level: string;
    externalUrl: string;
    tags: unknown;
    ratings: {
      rating: number;
      comment: string | null;
      matchedProfile: boolean | null;
    }[];
  };
}

export interface GetBookmarkedCoursesRepository {
  findBookmarks: (userId: string) => Promise<BookmarkedCourseRecord[]>;
}

const defaultRepository: GetBookmarkedCoursesRepository = {
  findBookmarks: (userId) =>
    prisma.userCourseBookmark.findMany({
      where: {
        userId,
        course: { isActive: true },
      },
      orderBy: { createdAt: "desc" },
      select: {
        course: {
          select: {
            id: true,
            thumbnail: true,
            title: true,
            provider: true,
            level: true,
            externalUrl: true,
            tags: true,
            ratings: {
              where: { userId },
              select: { rating: true, comment: true, matchedProfile: true },
              take: 1,
            },
          },
        },
      },
    }),
};

export async function getBookmarkedCourses(
  userId: string,
  repository: GetBookmarkedCoursesRepository = defaultRepository,
): Promise<BookmarkedCoursesResponse> {
  const bookmarks = await repository.findBookmarks(userId);

  const courses: CourseRecommendation[] = bookmarks.map(({ course }) => ({
    id: course.id,
    thumbnail: course.thumbnail,
    title: course.title,
    provider: course.provider,
    level: course.level,
    external_url: course.externalUrl,
    tags: asStringArray(course.tags),
    isBookmarked: true,
    userRating: course.ratings[0] ?? null,
  }));

  return { courses };
}
