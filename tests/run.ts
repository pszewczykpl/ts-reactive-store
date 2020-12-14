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
