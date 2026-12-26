type Id = ReturnType<typeof setTimeout>;

/** Timers that can all be stopped at once when whatever started them goes away. */
export class Timers {
  private ids = new Set<Id>();

  later(ms: number, fn: () => void): Id {
    const id = setTimeout(() => {
      this.ids.delete(id);
      fn();
    }, ms);
    this.ids.add(id);
    return id;
  }

  clear(id: Id | undefined) {
    if (id === undefined) return;
    clearTimeout(id);
    this.ids.delete(id);
  }

  stop() {
    for (const id of this.ids) clearTimeout(id);
    this.ids.clear();
  }
}

export type TimerId = Id;
