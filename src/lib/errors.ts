import { z } from "zod";

/**
 * The one error shape this API returns: RFC 9457 problem details, plus the
 * request ID so a client report can be matched to the logs.
 */
const fieldIssue = z.object({ path: z.string(), message: z.string() });
export type FieldIssue = z.infer<typeof fieldIssue>;

/** Use as the schema of every error status a route declares. */
export const problemDto = z.object({
  type: z.string(),
  title: z.string(),
  status: z.number().int(),
  detail: z.string().optional(),
  instance: z.string(),
  requestId: z.string(),
  errors: z.array(fieldIssue).optional(),
});
export type Problem = z.infer<typeof problemDto>;

export type ProblemInput = {
  status: number;
  title: string;
  /** Stable identifier for the kind of problem, used as the last segment of `type`. */
  code: string;
  detail?: string;
  errors?: readonly FieldIssue[];
};

export const PROBLEM_CONTENT_TYPE = "application/problem+json";

/** Builds the body for an error a route returns with `status(code, toProblem(...))`. */
export function toProblem(
  input: ProblemInput,
  request: Request,
  requestId: string,
): Problem {
  return {
    type: `about:blank#${input.code}`,
    title: input.title,
    status: input.status,
    ...(input.detail === undefined ? {} : { detail: input.detail }),
    instance: new URL(request.url).pathname,
    requestId,
    ...(input.errors === undefined ? {} : { errors: [...input.errors] }),
  };
}

/** A complete error response, for the global error handler where no route schema applies. */
export function problemResponse(
  input: ProblemInput,
  request: Request,
  requestId: string,
): Response {
  return Response.json(toProblem(input, request, requestId), {
    status: input.status,
    headers: {
      "content-type": PROBLEM_CONTENT_TYPE,
      "x-request-id": requestId,
    },
  });
}

/** A validation failure found by a route's own checks, in the same shape the framework's validation produces. */
export function validationProblem(
  errors: readonly FieldIssue[],
  request: Request,
  requestId: string,
): Problem {
  return toProblem(
    {
      status: 422,
      code: "validation",
      title: "Validation failed",
      detail: "The request did not match the expected shape.",
      errors,
    },
    request,
    requestId,
  );
}

/**
 * Thrown by a guard when a route needs a signed-in user and there is none.
 * The global error handler turns it into a 401 problem response.
 */
export class UnauthenticatedError extends Error {
  override readonly name = "UnauthenticatedError";

  constructor() {
    super("Authentication required");
  }
}
