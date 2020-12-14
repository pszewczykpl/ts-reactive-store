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

test("Store dispatches actions, supports setState, and notifies fine-grained selectors", () => {
  const store = new Store<CounterState, CounterAction>(
    { count: 0, label: "init" },
    counterReducer
  );

  const countChanges: number[] = [];
  const unsubscribe = store.select(
    (s) => s.count,
    (next) => countChanges.push(next)
  );

  store.dispatch({ type: "SET_LABEL", label: "updated" });
  assert.deepStrictEqual(countChanges, []);

  store.dispatch({ type: "INC", amount: 5 });
  store.setState((prev) => ({ ...prev, count: prev.count + 2 }));
  unsubscribe();
  store.dispatch({ type: "INC", amount: 10 });

  assert.deepStrictEqual(countChanges, [5, 7]);
  assert.strictEqual(store.getState().count, 17);
});
