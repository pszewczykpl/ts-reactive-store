import { Action, Reducer } from "./types";

export interface HistoryState<TState> {
  past: Array<Readonly<TState>>;
  present: TState;
  future: Array<Readonly<TState>>;
}

export const UNDO_ACTION = "@@history/UNDO";
export const REDO_ACTION = "@@history/REDO";

export function undoAction(): Action {
  return { type: UNDO_ACTION };
}

export function redoAction(): Action {
  return { type: REDO_ACTION };
}

export function createInitialHistory<TState>(initialPresent: TState): HistoryState<TState> {
  return {
    past: [],
    present: initialPresent,
    future: [],
  };
}

export function withHistory<TState, TAction extends Action = Action>(
  reducer: Reducer<TState, TAction>,
  maxHistory: number = 50
): Reducer<HistoryState<TState>, TAction | Action> {
  return (state, action) => {
    if (action.type === UNDO_ACTION) {
      if (state.past.length === 0) {
        return { ...state };
      }
      const previous = state.past[state.past.length - 1];
      const newPast = state.past.slice(0, -1);
      return {
        past: newPast,
        present: previous as TState,
        future: [state.present, ...state.future],
      };
    }

    if (action.type === REDO_ACTION) {
      if (state.future.length === 0) {
        return { ...state };
      }
      const nextPresent = state.future[0];
      const newFuture = state.future.slice(1);
      return {
        past: [...state.past, state.present],
        present: nextPresent as TState,
        future: newFuture,
      };
    }

    const nextPresent = reducer(state.present, action as TAction);
    if (Object.is(nextPresent, state.present)) {
      return state as HistoryState<TState>;
    }

    const nextPast = [...state.past, state.present].slice(-maxHistory);
    return {
      past: nextPast,
      present: nextPresent,
      future: [],
    };
  };
}
