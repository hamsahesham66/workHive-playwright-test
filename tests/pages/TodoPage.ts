import { expect, type Locator, type Page } from '@playwright/test';

export type TodoFilter = 'All' | 'Active' | 'Completed';

export interface StoredTodo {
  id: string;
  title: string;
  completed: boolean;
}

export interface SeedTodoInput {
  id?: string;
  title: string;
  completed?: boolean;
}

const STORAGE_KEY = 'react-todos';

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Page Object Model for the Playwright TodoMVC application.
 */
export class TodoPage {
  readonly page: Page;
  readonly newTodoInput: Locator;
  readonly mainSection: Locator;
  readonly footer: Locator;
  readonly todoItems: Locator;
  readonly todoTitles: Locator;
  readonly todoCount: Locator;
  readonly toggleAllCheckbox: Locator;
  readonly clearCompletedButton: Locator;
  readonly filterLinks: Record<TodoFilter, Locator>;

  constructor(page: Page) {
    this.page = page;
    this.newTodoInput = page.getByRole('textbox', { name: 'What needs to be done?' });
    this.mainSection = page.locator('.main');
    this.footer = page.locator('.footer');
    this.todoItems = page.getByTestId('todo-item');
    this.todoTitles = page.getByTestId('todo-title');
    this.todoCount = page.getByTestId('todo-count');
    this.toggleAllCheckbox = page.getByLabel('Mark all as complete');
    this.clearCompletedButton = page.getByRole('button', { name: 'Clear completed' });
    this.filterLinks = {
      All: page.getByRole('link', { name: 'All', exact: true }),
      Active: page.getByRole('link', { name: 'Active', exact: true }),
      Completed: page.getByRole('link', { name: 'Completed', exact: true }),
    };
  }

  /**
   * Navigates to the TodoMVC app, optionally at a specific hash route.
   */
  async goto(hashRoute = ''): Promise<void> {
    const normalized = hashRoute.replace(/^#?\/?/, '');
    const target = normalized ? `#/${normalized}` : '';
    await this.page.goto(target);
  }

  /**
   * Adds one or more todo items by typing each title and pressing Enter.
   */
  async addTodos(...titles: string[]): Promise<void> {
    for (const title of titles) {
      await this.newTodoInput.fill(title);
      await this.newTodoInput.press('Enter');
    }
  }

  /**
   * Returns the todo list item matching an exact title (never filter links or substrings).
   */
  todoItem(title: string): Locator {
    const exactTitle = this.todoTitles.filter({
      hasText: new RegExp(`^${escapeRegExp(title)}$`),
    });
    return this.todoItems.filter({ has: exactTitle });
  }

  /**
   * Returns the todo list item at a zero-based index (safe for duplicate titles).
   */
  todoItemAt(index: number): Locator {
    return this.todoItems.nth(index);
  }

  todoToggle(item: Locator): Locator {
    return item.getByLabel('Toggle Todo');
  }

  todoDeleteButton(item: Locator): Locator {
    return item.getByRole('button', { name: 'Delete' });
  }

  todoEditInput(item: Locator): Locator {
    return item.getByLabel('Edit');
  }

  async toggleTodo(title: string): Promise<void> {
    await this.todoToggle(this.todoItem(title)).click();
  }

  async toggleTodoAt(index: number): Promise<void> {
    await this.todoToggle(this.todoItemAt(index)).click();
  }

  async toggleAll(): Promise<void> {
    await this.toggleAllCheckbox.click();
  }

  async deleteTodo(title: string): Promise<void> {
    await this.deleteItem(this.todoItem(title));
  }

  async deleteTodoAt(index: number): Promise<void> {
    await this.deleteItem(this.todoItemAt(index));
  }

  async editTodo(
    title: string,
    newTitle: string,
    commitWith: 'Enter' | 'Blur' = 'Enter',
  ): Promise<void> {
    await this.editItem(this.todoItem(title), newTitle, commitWith);
  }

  async editTodoAt(
    index: number,
    newTitle: string,
    commitWith: 'Enter' | 'Blur' = 'Enter',
  ): Promise<void> {
    await this.editItem(this.todoItemAt(index), newTitle, commitWith);
  }

  /**
   * Starts editing a todo, enters draft text, and cancels via Escape.
   */
  async cancelEdit(title: string, draftTitle: string): Promise<void> {
    const item = this.todoItem(title);
    await item.getByTestId('todo-title').dblclick();
    const editInput = this.todoEditInput(item);
    await editInput.fill(draftTitle);
    await editInput.press('Escape');
  }

  async filterBy(filter: TodoFilter): Promise<void> {
    await this.filterLinks[filter].click();
  }

  async clearCompleted(): Promise<void> {
    await this.clearCompletedButton.click();
  }

  /**
   * Seeds localStorage before the next navigation so tests can start from deterministic state.
   */
  async seedTodosBeforeLoad(todos: SeedTodoInput[]): Promise<void> {
    const normalized: StoredTodo[] = todos.map((todo, idx) => ({
      id: todo.id ?? `seed-${idx + 1}`,
      title: todo.title,
      completed: todo.completed ?? false,
    }));
    await this.page.addInitScript(
      ({ key, value }) => {
        window.localStorage.setItem(key, value);
      },
      { key: STORAGE_KEY, value: JSON.stringify(normalized) },
    );
  }

  /**
   * Seeds raw string content into localStorage before page load (for resilience/corruption tests).
   */
  async seedRawStorageBeforeLoad(rawValue: string): Promise<void> {
    await this.page.addInitScript(
      ({ key, value }) => {
        window.localStorage.setItem(key, value);
      },
      { key: STORAGE_KEY, value: rawValue },
    );
  }

  /**
   * Reads and parses the persisted todos from localStorage.
   */
  async getStoredTodos(): Promise<StoredTodo[]> {
    return this.page.evaluate((key) => {
      const raw = window.localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as StoredTodo[]) : [];
    }, STORAGE_KEY);
  }

  /**
   * Asserts that the todo counter displays the expected remaining items text.
   */
  async expectRemainingCount(count: number): Promise<void> {
    const label = count === 1 ? '1 item left' : `${count} items left`;
    await expect(this.todoCount).toHaveText(label);
  }

  private async deleteItem(item: Locator): Promise<void> {
    // Delete button is hidden until hover in CSS; hover first to mirror real user interaction.
    await item.hover();
    await this.todoDeleteButton(item).click();
  }

  private async editItem(
    item: Locator,
    newTitle: string,
    commitWith: 'Enter' | 'Blur',
  ): Promise<void> {
    await item.getByTestId('todo-title').dblclick();
    const editInput = this.todoEditInput(item);
    await editInput.fill(newTitle);
    if (commitWith === 'Enter') {
      await editInput.press('Enter');
    } else {
      await editInput.blur();
    }
  }
}
