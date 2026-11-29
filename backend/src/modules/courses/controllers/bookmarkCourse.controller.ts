import { FastifyReply, FastifyRequest } from "fastify";
import { auth, ensureDevelopmentUser } from "../../../lib/auth";
import { AppError } from "../../../shared/errors/AppError";
import { bookmarkCourse, unbookmarkCourse } from "../services/bookmarkCourse.service";

interface BookmarkCourseRequest {
  Params: {
    courseId: string;
  };
}

async function resolveUserId(
  request: FastifyRequest,
  unauthenticatedMessage: string,
): Promise<string> {
  const headers = new Headers();
  for (const [key, value] of Object.entries(request.headers)) {
    if (typeof value === "string") headers.set(key, value);
    else if (Array.isArray(value)) headers.set(key, value.join(","));
  }

  const session = await auth.api.getSession({ headers });
  if (!session && process.env.NODE_ENV === "production") {
    throw new AppError(unauthenticatedMessage, 401);
  }

  return session?.user.id ?? (await ensureDevelopmentUser());
}

export async function bookmarkCourseController(
  request: FastifyRequest<BookmarkCourseRequest>,
  reply: FastifyReply,
): Promise<FastifyReply> {
  const courseId = request.params.courseId?.trim();
  if (!courseId) {
    throw new AppError("Curso inválido.", 400);
  }

  const userId = await resolveUserId(
    request,
    "É necessário estar autenticado para salvar cursos.",
  );

  try {
    await bookmarkCourse(userId, courseId);
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Curso não encontrado.") {
      throw new AppError(error.message, 404);
    }
    throw error;
  }

  return reply.status(201).send({ saved: true });
}

export async function unbookmarkCourseController(
  request: FastifyRequest<BookmarkCourseRequest>,
  reply: FastifyReply,
): Promise<FastifyReply> {
  const courseId = request.params.courseId?.trim();
  if (!courseId) {
    throw new AppError("Curso inválido.", 400);
  }

  const userId = await resolveUserId(
    request,
    "É necessário estar autenticado para remover cursos dos favoritos.",
  );

  await unbookmarkCourse(userId, courseId);

  return reply.status(200).send({ saved: false });
}
