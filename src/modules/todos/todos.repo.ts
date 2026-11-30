export type Todo = {
  readonly id: string;
  /** The user who owns the todo. Every repo method is scoped to one owner. */
  readonly userId: string;
  readonly title: string;
  readonly completed: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
};

export type TodoListQuery = {
  readonly userId: string;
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
 *
 * Every method takes the owner's ID and behaves as if other users' todos do
 * not exist. That is what makes another user's todo a 404 and never a 403.
 */
export type TodosRepo = {
  create(input: { userId: string; title: string }): Promise<Todo>;
  findById(userId: string, id: string): Promise<Todo | null>;
  /** Ordered by ascending ID, which is creation order. */
  list(query: TodoListQuery): Promise<Todo[]>;
  /** Returns the updated todo, or null when the owner has no todo with that ID. */
  update(userId: string, id: string, patch: TodoPatch): Promise<Todo | null>;
  /** Returns false when the owner has no todo with that ID. */
  delete(userId: string, id: string): Promise<boolean>;
};
