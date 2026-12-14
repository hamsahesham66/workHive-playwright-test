import { XSS_AND_SPECIAL_TITLES } from '../data/todos';
import { expect, test } from '../fixtures/todo.fixture';

test.describe('Todo persistence, security, stress, and storage resilience', () => {
  test('persists todos, completion state, and active hash route across reload', async ({
    todoPage,
    page,
  }) => {
    await todoPage.goto();
    await todoPage.addTodos('Persist active', 'Persist completed');
    await todoPage.toggleTodo('Persist completed');
    await todoPage.filterBy('Completed');

    await expect(page).toHaveURL(/#\/completed$/);
    await expect(todoPage.todoTitles).toHaveText(['Persist completed']);

    await page.reload();

    await expect(page).toHaveURL(/#\/completed$/);
    await expect(todoPage.todoTitles).toHaveText(['Persist completed']);
    await todoPage.expectRemainingCount(1);

    await todoPage.filterBy('All');
    await expect(todoPage.todoTitles).toHaveText(['Persist active', 'Persist completed']);

    const stored = await todoPage.getStoredTodos();
    expect(stored).toMatchObject([
      { title: 'Persist active', completed: false },
      { title: 'Persist completed', completed: true },
    ]);
  });

  test('syncs edits, deletions, and Clear completed immediately to localStorage', async ({
    todoPage,
  }) => {
    await todoPage.seedTodosBeforeLoad([
      { title: 'Alpha', completed: false },
      { title: 'Beta', completed: true },
      { title: 'Gamma', completed: false },
    ]);
    await todoPage.goto();

    await todoPage.editTodo('Alpha', 'Alpha updated');
    await todoPage.deleteTodo('Gamma');
    await todoPage.clearCompleted();

    await expect(todoPage.todoTitles).toHaveText(['Alpha updated']);
    const stored = await todoPage.getStoredTodos();
    expect(stored).toHaveLength(1);
    expect(stored[0]).toMatchObject({ title: 'Alpha updated', completed: false });
  });

  test('renders HTML, XSS payloads, and Unicode safely as plain text', async ({
    todoPage,
    page,
  }) => {
    await todoPage.goto();
    await todoPage.addTodos(...XSS_AND_SPECIAL_TITLES);

    await expect(todoPage.todoTitles).toHaveText([...XSS_AND_SPECIAL_TITLES]);
    const xssTriggered = await page.evaluate(
      () => (window as unknown as { __xssTriggered?: boolean }).__xssTriggered === true,
    );
    expect(xssTriggered).toBe(false);

    await page.reload();
    await expect(todoPage.todoTitles).toHaveText([...XSS_AND_SPECIAL_TITLES]);
  });

  test('handles rapid bulk creation of 25 items without dropping entries', async ({
    todoPage,
  }) => {
    const bulkTitles = Array.from({ length: 25 }, (_, i) => `Bulk task #${i + 1}`);
    await todoPage.goto();
    await todoPage.addTodos(...bulkTitles);

    await expect(todoPage.todoItems).toHaveCount(25);
    await expect(todoPage.todoTitles).toHaveText(bulkTitles);
    await todoPage.expectRemainingCount(25);
  });

  test('recovers gracefully when localStorage contains malformed JSON', async ({
    todoPage,
  }) => {
    test.fail(
      true,
      'Known app bug: demo.playwright.dev/todomvc throws uncaught SyntaxError and fails to render when localStorage has invalid JSON',
    );
    test.info().annotations.push({
      type: 'bug',
      description:
        'Uncaught JSON.parse SyntaxError on boot leaves .todoapp unrendered when localStorage["react-todos"] is "{bad-json"',
    });

    await todoPage.seedRawStorageBeforeLoad('{bad-json');
    await todoPage.goto();

    await expect(todoPage.newTodoInput).toBeVisible();
    await expect(todoPage.todoItems).toHaveCount(0);
  });

  test('recovers gracefully when localStorage contains non-array JSON', async ({
    todoPage,
  }) => {
    test.fail(
      true,
      'Known app bug: demo.playwright.dev/todomvc throws TypeError (todos.filter is not a function) when localStorage holds "{}"',
    );
    test.info().annotations.push({
      type: 'bug',
      description:
        'Uncaught TypeError: todos.filter is not a function blanks .todoapp when localStorage["react-todos"] is "{}"',
    });

    await todoPage.seedRawStorageBeforeLoad('{}');
    await todoPage.goto();

    await expect(todoPage.newTodoInput).toBeVisible();
    await expect(todoPage.todoItems).toHaveCount(0);
  });
});
