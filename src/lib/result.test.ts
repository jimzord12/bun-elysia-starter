import { expect, test } from "bun:test";
import { type Result, err, ok } from "./result";

type DivideError = { type: "division_by_zero" };

const divide = (a: number, b: number): Result<number, DivideError> =>
  b === 0 ? err({ type: "division_by_zero" }) : ok(a / b);

test("a success carries its value", () => {
  const result = divide(6, 3);
  expect(result.ok).toBe(true);
  if (result.ok) expect(result.value).toBe(2);
});

test("a failure carries its tagged error", () => {
  const result = divide(1, 0);
  expect(result.ok).toBe(false);
  if (!result.ok) expect(result.error.type).toBe("division_by_zero");
});
