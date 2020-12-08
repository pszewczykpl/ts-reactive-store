import { Action, Middleware } from "./types";

export function createLoggerMiddleware<TState, TAction extends Action = Action>(
  sink: (entry: { action: TAction; prev: Readonly<TState>; next: Readonly<TState> }) => void
): Middleware<TState, TAction> {
  return (api) => (next) => (action) => {
    const prev = api.getState();
    next(action);
    const nextState = api.getState();
    sink({ action, prev, next: nextState });
  };
}

export function createValidationMiddleware<TState, TAction extends Action = Action>(
  predicate: (action: TAction, state: Readonly<TState>) => boolean,
  onRejected?: (action: TAction) => void
): Middleware<TState, TAction> {
  return (api) => (next) => (action) => {
    if (!predicate(action, api.getState())) {
      if (onRejected) {
        onRejected(action);
      }
      return;
    }
    next(action);
  };
}
