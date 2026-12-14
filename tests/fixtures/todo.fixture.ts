import { test as base, expect } from '@playwright/test';
import { TodoPage } from '../pages/TodoPage';

interface TodoFixtures {
  todoPage: TodoPage;
  runtimeErrors: string[];
}

/**
 * Custom test fixture that provides a TodoPage instance and automatically
 * fails tests if uncaught page errors or console errors occur.
 */
export const test = base.extend<TodoFixtures>({
  runtimeErrors: async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => {
      errors.push(`pageerror: ${err.message}`);
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(`console.error: ${msg.text()}`);
      }
    });

    await use(errors);
    expect(errors, 'Expected no uncaught page or console errors').toEqual([]);
  },

  todoPage: async ({ page, runtimeErrors: _runtimeErrors }, use) => {
    const todoPage = new TodoPage(page);
    await use(todoPage);
  },
});

export { expect };
