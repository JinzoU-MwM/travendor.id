export function unstable_cache<TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => TResult | Promise<TResult>,
  _keys?: unknown[],
  _options?: Record<string, unknown>,
) {
  return (...args: TArgs) => fn(...args);
}

export function revalidateTag(_tag: string) {
  return;
}

export function revalidatePath(_path: string) {
  return;
}
