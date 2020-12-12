# TypeScript Reactive Store

A zero-dependency reactive state container written in TypeScript 3.9 for Node.js 12+. Includes typed reducers, fine-grained selector subscriptions, memoized derived selectors, composable middleware, and a time-travel undo/redo history enhancer.

## Features

- `Store<TState, TAction>` supporting both reducer `dispatch()` and direct `setState()`
- Fine-grained `store.select(selector, listener)` subscriptions with custom equality checks
- Memoized `createSelector` to avoid redundant derived calculations
- Composable middleware pipeline (`createLoggerMiddleware`, `createValidationMiddleware`)
- `withHistory` higher-order reducer for undo/redo time-travel debugging
