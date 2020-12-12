# TypeScript Reactive Store

A zero-dependency reactive state container written in TypeScript 3.9 for Node.js 12+. Includes typed reducers, fine-grained selector subscriptions, memoized derived selectors, composable middleware, and a time-travel undo/redo history enhancer.

## Features

- `Store<TState, TAction>` supporting both reducer `dispatch()` and direct `setState()`
- Fine-grained `store.select(selector, listener)` subscriptions with custom equality checks
- Memoized `createSelector` to avoid redundant derived calculations
- Composable middleware pipeline (`createLoggerMiddleware`, `createValidationMiddleware`)
- `withHistory` higher-order reducer for undo/redo time-travel debugging

## Requirements

- Node.js 12+
- TypeScript 3.9

## Setup & Tests

```bash
npm install
npm run build
npm test
```

Example test output:

```
[PASS] Store dispatches actions, supports setState, and notifies fine-grained selectors
[PASS] createSelector memoizes derived computations until inputs change
[PASS] Middleware pipeline logs transitions and rejects invalid actions
[PASS] withHistory enhancer supports undo, redo, and clears redo stack on new action

Summary: 4 passed, 0 failed
```
