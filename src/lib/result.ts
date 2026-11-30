/**
 * The return type for operations that can fail in an expected way.
 * Callers narrow with `if (!result.ok)`. Bugs and infrastructure failures
 * are thrown instead.
 */
export type Result<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

export const ok = <T>(value: T): { readonly ok: true; readonly value: T } => ({
  ok: true,
  value,
});

export const err = <E>(
  error: E,
): { readonly ok: false; readonly error: E } => ({ ok: false, error });

/**
 * Put in the default branch of a switch over a union. Fails type checking when a member is not handled.
 * @public
 */
export function assertNever(value: never): never {
  throw new Error(`Unhandled case: ${JSON.stringify(value)}`);
}
