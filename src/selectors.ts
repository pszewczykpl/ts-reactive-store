export type Selector<TState, TResult> = (state: Readonly<TState>) => TResult;

export interface MemoizedSelector<TState, TResult> extends Selector<TState, TResult> {
  recomputations: () => number;
  reset: () => void;
}
