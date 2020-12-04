import { Action, Reducer } from "./types";

export interface HistoryState<TState> {
  past: Array<Readonly<TState>>;
  present: TState;
  future: Array<Readonly<TState>>;
}
