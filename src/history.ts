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
