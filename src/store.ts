import {
  Action,
  Dispatch,
  EqualityFn,
  Listener,
  Middleware,
  Reducer,
  Unsubscribe,
} from "./types";

const defaultEquals = <T>(a: T, b: T): boolean => Object.is(a, b);

export class Store<TState, TAction extends Action = Action> {
  private state: TState;
  private readonly reducer?: Reducer<TState, TAction>;
  private readonly listeners: Array<Listener<Readonly<TState>>> = [];
  private readonly dispatchPipeline: Dispatch<TAction>;

  constructor(
    initialState: TState,
    reducer?: Reducer<TState, TAction>,
    middlewares: Array<Middleware<TState, TAction>> = []
  ) {
    this.state = initialState;
    this.reducer = reducer;

    const baseDispatch: Dispatch<TAction> = (action: TAction): void => {
      if (!this.reducer) {
        throw new Error("Cannot dispatch actions on a Store initialized without a reducer.");
      }
      const nextState = this.reducer(this.state, action);
      this.commit(nextState);
    };

    const api = {
      getState: (): Readonly<TState> => this.getState(),
      dispatch: (action: TAction): void => this.dispatch(action),
    };

    const chain = middlewares.map((mw) => mw(api));
    this.dispatchPipeline = chain.reduceRight<Dispatch<TAction>>(
      (next, mw) => mw(next),
      baseDispatch
    );
  }

  public getState(): Readonly<TState> {
    return this.state;
  }

  public setState(updater: TState | ((prev: Readonly<TState>) => TState)): void {
    const nextState =
      typeof updater === "function"
        ? (updater as (prev: Readonly<TState>) => TState)(this.state)
        : updater;
    this.commit(nextState);
  }

  public dispatch(action: TAction): void {
    this.dispatchPipeline(action);
  }

  public subscribe(listener: Listener<Readonly<TState>>): Unsubscribe {
    this.listeners.push(listener);
    let active = true;
    return (): void => {
      if (!active) {
        return;
      }
      active = false;
      const idx = this.listeners.indexOf(listener);
      if (idx !== -1) {
        this.listeners.splice(idx, 1);
      }
    };
  }

  public select<TSelected>(
    selector: (state: Readonly<TState>) => TSelected,
    listener: Listener<TSelected>,
    equals: EqualityFn<TSelected> = defaultEquals
  ): Unsubscribe {
    let lastSelected = selector(this.state);
    return this.subscribe((nextState) => {
      const nextSelected = selector(nextState);
      if (!equals(lastSelected, nextSelected)) {
        const prevSelected = lastSelected;
        lastSelected = nextSelected;
        listener(nextSelected, prevSelected);
      }
    });
  }

  private commit(nextState: TState): void {
    if (Object.is(this.state, nextState)) {
      return;
    }
    const prevState = this.state;
    this.state = nextState;
    for (const listener of this.listeners.slice()) {
      listener(this.state, prevState);
    }
  }
}
