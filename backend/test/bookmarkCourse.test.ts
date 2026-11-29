import { describe, it, expect, vi } from "vitest";
import {
  bookmarkCourse,
  unbookmarkCourse,
} from "../src/modules/courses/services/bookmarkCourse.service";
import { getBookmarkedCourses } from "../src/modules/courses/services/getBookmarkedCourses.service";

describe("bookmarkCourse", () => {
  it("cria um bookmark para um curso existente", async () => {
    const repository = {
      findCourse: vi.fn().mockResolvedValue({ id: "course-1" }),
      upsertBookmark: vi.fn().mockResolvedValue({}),
    };

    await bookmarkCourse("user-1", "course-1", repository);

    expect(repository.findCourse).toHaveBeenCalledWith({
      select: { id: true },
      where: { id: "course-1" },
    });

    expect(repository.upsertBookmark).toHaveBeenCalledWith({
      where: { userId_courseId: { userId: "user-1", courseId: "course-1" } },
      create: { userId: "user-1", courseId: "course-1" },
      update: {},
    });
  });

  it("rejeita bookmark para curso inexistente", async () => {
    const repository = {
      findCourse: vi.fn().mockResolvedValue(null),
      upsertBookmark: vi.fn().mockResolvedValue({}),
    };

    await expect(
      bookmarkCourse("user-1", "missing-course", repository),
    ).rejects.toThrow("Curso não encontrado.");

    expect(repository.upsertBookmark).not.toHaveBeenCalled();
  });
});

describe("unbookmarkCourse", () => {
  it("remove o bookmark do usuário para o curso informado", async () => {
    const repository = {
      deleteBookmark: vi.fn().mockResolvedValue({ count: 1 }),
    };

    await unbookmarkCourse("user-1", "course-1", repository);

    expect(repository.deleteBookmark).toHaveBeenCalledWith({
      where: { userId: "user-1", courseId: "course-1" },
    });
  });
});

describe("getBookmarkedCourses", () => {
  it("retorna os cursos favoritados formatados com isBookmarked true e avaliação do usuário", async () => {
    const repository = {
      findBookmarks: vi.fn().mockResolvedValue([
        {
          course: {
            id: "course-1",
            thumbnail: "https://example.com/thumb.jpg",
            title: "Lógica de Programação",
            provider: "Curso em Vídeo",
            level: "Iniciante",
            externalUrl: "https://example.com/course-1",
            tags: ["Lógica", 123, "Algoritmos"],
            ratings: [{ rating: 5, comment: "Excelente", matchedProfile: true }],
          },
        },
        {
          course: {
            id: "course-2",
            thumbnail: "https://example.com/thumb-2.jpg",
            title: "SQL na Prática",
            provider: "YouTube",
            level: "Intermediário",
            externalUrl: "https://example.com/course-2",
            tags: null,
            ratings: [],
          },
        },
      ]),
    };

    const result = await getBookmarkedCourses("user-1", repository);

    expect(repository.findBookmarks).toHaveBeenCalledWith("user-1");
    expect(result).toEqual({
      courses: [
        {
          id: "course-1",
          thumbnail: "https://example.com/thumb.jpg",
          title: "Lógica de Programação",
          provider: "Curso em Vídeo",
          level: "Iniciante",
          external_url: "https://example.com/course-1",
          tags: ["Lógica", "Algoritmos"],
          isBookmarked: true,
          userRating: { rating: 5, comment: "Excelente", matchedProfile: true },
        },
        {
          id: "course-2",
          thumbnail: "https://example.com/thumb-2.jpg",
          title: "SQL na Prática",
          provider: "YouTube",
          level: "Intermediário",
          external_url: "https://example.com/course-2",
          tags: [],
          isBookmarked: true,
          userRating: null,
        },
      ],
    });
  });

  it("retorna lista vazia quando o usuário não tem favoritos", async () => {
    const repository = {
      findBookmarks: vi.fn().mockResolvedValue([]),
    };

    const result = await getBookmarkedCourses("user-1", repository);

    expect(result).toEqual({ courses: [] });
  });
});