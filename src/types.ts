export interface Action {
  type: string;
  payload?: unknown;
}

export type Reducer<TState, TAction extends Action = Action> = (
  state: Readonly<TState>,
  action: TAction
) => TState;

export type Listener<TValue> = (next: TValue, prev: TValue) => void;

export type Unsubscribe = () => void;

export type EqualityFn<T> = (a: T, b: T) => boolean;

export type Dispatch<TAction extends Action = Action> = (action: TAction) => void;

export interface MiddlewareApi<TState, TAction extends Action = Action> {
  getState: () => Readonly<TState>;
  dispatch: Dispatch<TAction>;
}

export type Middleware<TState, TAction extends Action = Action> = (
  api: MiddlewareApi<TState, TAction>
) => (next: Dispatch<TAction>) => Dispatch<TAction>;
