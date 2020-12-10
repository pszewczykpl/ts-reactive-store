export type Selector<TState, TResult> = (state: Readonly<TState>) => TResult;

export interface MemoizedSelector<TState, TResult> extends Selector<TState, TResult> {
  recomputations: () => number;
  reset: () => void;
}

export function createSelector<TState, T1, TResult>(
  s1: Selector<TState, T1>,
  combiner: (v1: T1) => TResult
): MemoizedSelector<TState, TResult>;
export function createSelector<TState, T1, T2, TResult>(
  s1: Selector<TState, T1>,
  s2: Selector<TState, T2>,
  combiner: (v1: T1, v2: T2) => TResult
): MemoizedSelector<TState, TResult>;
export function createSelector<TState, TResult>(
  ...args: Array<(...params: any[]) => any>
): MemoizedSelector<TState, TResult> {
  const combiner = args[args.length - 1];
  const inputSelectors = args.slice(0, -1) as Array<Selector<TState, unknown>>;

  let hasCache = false;
  let lastInputs: unknown[] = [];
  let lastResult: TResult;
  let computeCount = 0;

  const selector = ((state: Readonly<TState>): TResult => {
    const nextInputs = inputSelectors.map((fn) => fn(state));
    const unchanged =
      hasCache &&
      nextInputs.length === lastInputs.length &&
      nextInputs.every((val, i) => Object.is(val, lastInputs[i]));

    if (unchanged) {
      return lastResult;
    }

    lastInputs = nextInputs;
    lastResult = combiner(...nextInputs) as TResult;
    hasCache = true;
    computeCount += 1;
    return lastResult;
  }) as MemoizedSelector<TState, TResult>;

  selector.recomputations = (): number => computeCount;
  selector.reset = (): void => {
    hasCache = false;
    lastInputs = [];
    computeCount = 0;
  };

  return selector;
}
