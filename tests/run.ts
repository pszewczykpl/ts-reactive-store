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

test("createSelector memoizes derived computations until inputs change", () => {
  interface CartState {
    items: Array<{ price: number; qty: number }>;
    taxRate: number;
    note: string;
  }

  const selectSubtotal = createSelector(
    (s: Readonly<CartState>) => s.items,
    (items) => items.reduce((sum, item) => sum + item.price * item.qty, 0)
  );

  const selectTotal = createSelector(
    selectSubtotal,
    (s: Readonly<CartState>) => s.taxRate,
    (subtotal, taxRate) => Math.round(subtotal * (1 + taxRate) * 100) / 100
  );

  const items = [{ price: 20, qty: 2 }];
  const s1: CartState = { items, taxRate: 0.23, note: "first" };
  const s2: CartState = { items, taxRate: 0.23, note: "changed note only" };
  const s3: CartState = { items: [{ price: 20, qty: 3 }], taxRate: 0.23, note: "qty changed" };

  assert.strictEqual(selectTotal(s1), 49.2);
  assert.strictEqual(selectTotal(s2), 49.2);
  assert.strictEqual(selectTotal.recomputations(), 1);

  assert.strictEqual(selectTotal(s3), 73.8);
  assert.strictEqual(selectTotal.recomputations(), 2);
});

test("Middleware pipeline logs transitions and rejects invalid actions", () => {
  const logged: string[] = [];
  const rejected: string[] = [];

  const validator = createValidationMiddleware<CounterState, CounterAction>(
    (action) => action.type !== "INC" || (action as { type: "INC"; amount: number }).amount > 0,
    (action) => rejected.push(action.type)
  );
  const logger = createLoggerMiddleware<CounterState, CounterAction>(({ action, prev, next }) => {
    logged.push(action.type + ":" + String(prev.count) + "->" + String(next.count));
  });

  const store = new Store<CounterState, CounterAction>(
    { count: 1, label: "a" },
    counterReducer,
    [validator, logger]
  );

  store.dispatch({ type: "INC", amount: -3 });
  store.dispatch({ type: "INC", amount: 4 });

  assert.deepStrictEqual(rejected, ["INC"]);
  assert.deepStrictEqual(logged, ["INC:1->5"]);
  assert.strictEqual(store.getState().count, 5);
});

test("withHistory enhancer supports undo, redo, and clears redo stack on new action", () => {
  const store = new Store(
    createInitialHistory<CounterState>({ count: 0, label: "start" }),
    withHistory(counterReducer)
  );

  store.dispatch({ type: "INC", amount: 1 });
  store.dispatch({ type: "INC", amount: 2 });
  assert.strictEqual(store.getState().present.count, 3);

  store.dispatch(undoAction());
  assert.strictEqual(store.getState().present.count, 1);

  store.dispatch(redoAction());
  assert.strictEqual(store.getState().present.count, 3);

  store.dispatch(undoAction());
  store.dispatch({ type: "INC", amount: 10 });
  assert.strictEqual(store.getState().present.count, 11);
  assert.strictEqual(store.getState().future.length, 0);
});

console.log("\nSummary: " + String(passed) + " passed, " + String(failed) + " failed");
if (failed > 0) {
  process.exit(1);
}
