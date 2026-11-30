export type Todo = {
  readonly id: string;
  readonly title: string;
  readonly completed: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
};

export type TodoListQuery = {
  readonly limit: number;
  readonly offset: number;
  readonly completed?: boolean;
};

export type TodoPatch = {
  readonly title?: string;
  readonly completed?: boolean;
};

/**
 * Storage for todos. Each dialect has its own implementation, and
 * todos.repo.contract.ts holds the behaviour both must share.
 */
export type TodosRepo = {
  create(input: { title: string }): Promise<Todo>;
  findById(id: string): Promise<Todo | null>;
  /** Ordered by ascending ID, which is creation order. */
  list(query: TodoListQuery): Promise<Todo[]>;
  /** Returns the updated todo, or null when the ID does not exist. */
  update(id: string, patch: TodoPatch): Promise<Todo | null>;
  /** Returns false when the ID does not exist. */
  delete(id: string): Promise<boolean>;
};
