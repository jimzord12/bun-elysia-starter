import { Elysia } from "elysia";
import type { AuthGuard } from "@/features/auth";
import {
  PROBLEM_CONTENT_TYPE,
  type Problem,
  problemDto,
  toProblem,
  validationProblem,
} from "@/lib/errors";
import { requestIdOf } from "@/lib/request-context";
import { assertNever } from "@/lib/result";
import {
  createTodoBody,
  parseTodoListQuery,
  todoDto,
  todoPageDto,
  todoParams,
  toTodoDto,
  updateTodoBody,
} from "./todos.schema";
import type { TodoInvalidTitle, TodosService } from "./todos.service";

const notFound = (request: Request): Problem =>
  toProblem(
    { status: 404, code: "todo-not-found", title: "Todo not found" },
    request,
    requestIdOf(request),
  );

const invalidTitle = (error: TodoInvalidTitle, request: Request): Problem =>
  validationProblem(
    [{ path: "title", message: error.message }],
    request,
    requestIdOf(request),
  );

/**
 * Routes do HTTP only: validate, call the service, and map its Result to a
 * status. Every error status is declared in the route's `response`, so it is
 * typed for clients and appears in the OpenAPI document.
 *
 * The guard requires a session and supplies `userId`. A todo that belongs to
 * someone else is reported as 404, the same as one that does not exist.
 */
export const todosRoutes = (service: TodosService, guard: AuthGuard) =>
  new Elysia({ name: "todos", prefix: "/v1/todos" })
    .use(guard)
    .post(
      "/",
      {
        body: createTodoBody,
        response: { 201: todoDto, 401: problemDto, 422: problemDto },
      },
      async ({ body, request, set, status, userId }) => {
        const result = await service.create(userId, body);
        if (result.ok) return status(201, toTodoDto(result.value));
        set.headers["content-type"] = PROBLEM_CONTENT_TYPE;
        return status(422, invalidTitle(result.error, request));
      },
    )
    .get(
      "/",
      { response: { 200: todoPageDto, 401: problemDto, 422: problemDto } },
      async ({ request, set, status, userId }) => {
        const query = parseTodoListQuery(new URL(request.url));
        if (!query.ok) {
          set.headers["content-type"] = PROBLEM_CONTENT_TYPE;
          return status(
            422,
            validationProblem(query.error, request, requestIdOf(request)),
          );
        }
        const page = await service.list({ ...query.value, userId });
        return {
          items: page.items.map(toTodoDto),
          nextOffset: page.nextOffset,
        };
      },
    )
    .get(
      "/:id",
      {
        params: todoParams,
        response: { 200: todoDto, 401: problemDto, 404: problemDto },
      },
      async ({ params, request, set, status, userId }) => {
        const result = await service.get(userId, params.id);
        if (result.ok) return toTodoDto(result.value);
        set.headers["content-type"] = PROBLEM_CONTENT_TYPE;
        return status(404, notFound(request));
      },
    )
    .patch(
      "/:id",
      {
        params: todoParams,
        body: updateTodoBody,
        response: {
          200: todoDto,
          401: problemDto,
          404: problemDto,
          422: problemDto,
        },
      },
      async ({ params, body, request, set, status, userId }) => {
        const result = await service.update(userId, params.id, {
          ...(body.title === undefined ? {} : { title: body.title }),
          ...(body.completed === undefined
            ? {}
            : { completed: body.completed }),
        });
        if (result.ok) return toTodoDto(result.value);
        set.headers["content-type"] = PROBLEM_CONTENT_TYPE;
        const error = result.error;
        switch (error.type) {
          case "not_found":
            return status(404, notFound(request));
          case "invalid_title":
            return status(422, invalidTitle(error, request));
          default:
            return assertNever(error);
        }
      },
    )
    .delete(
      "/:id",
      {
        params: todoParams,
        response: {
          204: todoParams.optional(),
          401: problemDto,
          404: problemDto,
        },
      },
      async ({ params, request, set, status, userId }) => {
        const result = await service.remove(userId, params.id);
        if (result.ok) return status(204, undefined);
        set.headers["content-type"] = PROBLEM_CONTENT_TYPE;
        return status(404, notFound(request));
      },
    );
