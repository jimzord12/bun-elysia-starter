/**
 * The one error shape this API returns: RFC 9457 problem details, plus the
 * request ID so a client report can be matched to the logs.
 */
export type FieldIssue = {
  readonly path: string;
  readonly message: string;
};

type Problem = {
  readonly type: string;
  readonly title: string;
  readonly status: number;
  readonly detail?: string;
  readonly instance: string;
  readonly requestId: string;
  readonly errors?: readonly FieldIssue[];
};

export type ProblemInput = {
  status: number;
  title: string;
  /** Stable identifier for the kind of problem, used as the last segment of `type`. */
  code: string;
  detail?: string;
  errors?: readonly FieldIssue[];
};

const PROBLEM_CONTENT_TYPE = "application/problem+json";

function toProblem(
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
    ...(input.errors === undefined ? {} : { errors: input.errors }),
  };
}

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
