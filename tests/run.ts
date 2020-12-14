import * as assert from "assert";
import {
  Action,
  Store,
  createInitialHistory,
  createLoggerMiddleware,
  createSelector,
  createValidationMiddleware,
  redoAction,
  undoAction,
  withHistory,
} from "../src";

let passed = 0;
let failed = 0;

function test(name: string, fn: () => void): void {
  try {
    fn();
    passed += 1;
    console.log("[PASS] " + name);
  } catch (err) {
    failed += 1;
    const msg = err instanceof Error ? err.message : String(err);
    console.log("[FAIL] " + name + ": " + msg);
  }
}

interface CounterState {
  count: number;
  label: string;
}

type CounterAction =
  | { type: "INC"; amount: number }
  | { type: "SET_LABEL"; label: string }
  | Action;

function counterReducer(state: Readonly<CounterState>, action: CounterAction): CounterState {
  if (action.type === "INC") {
    return { ...state, count: state.count + (action as { type: "INC"; amount: number }).amount };
  }
  if (action.type === "SET_LABEL") {
    return { ...state, label: (action as { type: "SET_LABEL"; label: string }).label };
  }
  return state as CounterState;
}
