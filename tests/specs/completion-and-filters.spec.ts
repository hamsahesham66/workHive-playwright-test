import { SAMPLE_TODOS } from '../data/todos';
import { expect, test } from '../fixtures/todo.fixture';

test.describe('Todo completion, toggle-all, clearing, and filtering', () => {
  test.beforeEach(async ({ todoPage }) => {
    await todoPage.goto();
    await todoPage.addTodos(...SAMPLE_TODOS);
  });

  test('toggles individual completion state, counter, and Clear completed button', async ({
    todoPage,
  }) => {
    await expect(todoPage.clearCompletedButton).toBeHidden();

    await todoPage.toggleTodo(SAMPLE_TODOS[0]);
    await expect(todoPage.todoItem(SAMPLE_TODOS[0])).toHaveClass(/completed/);
    await expect(todoPage.clearCompletedButton).toBeVisible();
    await todoPage.expectRemainingCount(2);

    await todoPage.toggleTodo(SAMPLE_TODOS[1]);
    await todoPage.toggleTodo(SAMPLE_TODOS[2]);
    await todoPage.expectRemainingCount(0);

    await todoPage.toggleTodo(SAMPLE_TODOS[0]);
    await expect(todoPage.todoItem(SAMPLE_TODOS[0])).not.toHaveClass(/completed/);
    await todoPage.expectRemainingCount(1);
  });

  test('synchronizes Mark all as complete checkbox in both directions', async ({
    todoPage,
  }) => {
    // Mixed state -> toggle-all marks remaining items complete instead of inverting.
    await todoPage.toggleTodo(SAMPLE_TODOS[0]);
    await expect(todoPage.toggleAllCheckbox).not.toBeChecked();

    await todoPage.toggleAll();
    await expect(todoPage.toggleAllCheckbox).toBeChecked();
    await todoPage.expectRemainingCount(0);
    for (const title of SAMPLE_TODOS) {
      await expect(todoPage.todoToggle(todoPage.todoItem(title))).toBeChecked();
    }

    // Second toggle-all unchecks every item.
    await todoPage.toggleAll();
    await expect(todoPage.toggleAllCheckbox).not.toBeChecked();
    await todoPage.expectRemainingCount(3);
    for (const title of SAMPLE_TODOS) {
      await expect(todoPage.todoToggle(todoPage.todoItem(title))).not.toBeChecked();
    }

    // Completing all items manually checks toggle-all; unchecking one unchecks it.
    for (const title of SAMPLE_TODOS) {
      await todoPage.toggleTodo(title);
    }
    await expect(todoPage.toggleAllCheckbox).toBeChecked();

    await todoPage.toggleTodo(SAMPLE_TODOS[1]);
    await expect(todoPage.toggleAllCheckbox).not.toBeChecked();
  });

  test('switches across All, Active, and Completed filters with matching URL and selection', async ({
    todoPage,
    page,
  }) => {
    await todoPage.toggleTodo(SAMPLE_TODOS[0]);

    await todoPage.filterBy('Active');
    await expect(page).toHaveURL(/#\/active$/);
    await expect(todoPage.filterLinks.Active).toHaveClass(/selected/);
    await expect(todoPage.todoTitles).toHaveText([SAMPLE_TODOS[1], SAMPLE_TODOS[2]]);

    await todoPage.filterBy('Completed');
    await expect(page).toHaveURL(/#\/completed$/);
    await expect(todoPage.filterLinks.Completed).toHaveClass(/selected/);
    await expect(todoPage.todoTitles).toHaveText([SAMPLE_TODOS[0]]);

    await todoPage.filterBy('All');
    await expect(page).toHaveURL(/#\/$/);
    await expect(todoPage.filterLinks.All).toHaveClass(/selected/);
    await expect(todoPage.todoTitles).toHaveText([...SAMPLE_TODOS]);
  });

  test('updates filtered views live when items are toggled or created inside a filter', async ({
    todoPage,
  }) => {
    await todoPage.toggleTodo(SAMPLE_TODOS[0]);

    // Completing an item while on Active removes it immediately from Active.
    await todoPage.filterBy('Active');
    await todoPage.toggleTodo(SAMPLE_TODOS[1]);
    await expect(todoPage.todoTitles).toHaveText([SAMPLE_TODOS[2]]);
    await todoPage.expectRemainingCount(1);

    // Uncompleting an item while on Completed removes it immediately from Completed.
    await todoPage.filterBy('Completed');
    await expect(todoPage.todoTitles).toHaveText([SAMPLE_TODOS[0], SAMPLE_TODOS[1]]);
    await todoPage.toggleTodo(SAMPLE_TODOS[0]);
    await expect(todoPage.todoTitles).toHaveText([SAMPLE_TODOS[1]]);
    await todoPage.expectRemainingCount(2);

    // Adding an active item while on Completed keeps it hidden here, but updates count and All.
    await todoPage.addTodos('Created while viewing Completed');
    await expect(todoPage.todoTitles).toHaveText([SAMPLE_TODOS[1]]);
    await todoPage.expectRemainingCount(3);

    await todoPage.filterBy('All');
    await expect(todoPage.todoTitles).toHaveText([
      ...SAMPLE_TODOS,
      'Created while viewing Completed',
    ]);
  });

  test('clears completed items while preserving active items', async ({ todoPage }) => {
    await todoPage.toggleTodo(SAMPLE_TODOS[0]);
    await todoPage.toggleTodo(SAMPLE_TODOS[2]);

    await todoPage.filterBy('Completed');
    await todoPage.clearCompleted();
    await expect(todoPage.todoItems).toHaveCount(0);
    await expect(todoPage.clearCompletedButton).toBeHidden();
    await todoPage.expectRemainingCount(1);

    await todoPage.filterBy('All');
    await expect(todoPage.todoTitles).toHaveText([SAMPLE_TODOS[1]]);
  });

  test('supports browser back and forward navigation across filter routes', async ({
    todoPage,
    page,
  }) => {
    await todoPage.toggleTodo(SAMPLE_TODOS[0]);

    await todoPage.filterBy('Active');
    await expect(todoPage.todoTitles).toHaveText([SAMPLE_TODOS[1], SAMPLE_TODOS[2]]);

    await todoPage.filterBy('Completed');
    await expect(todoPage.todoTitles).toHaveText([SAMPLE_TODOS[0]]);

    await page.goBack();
    await expect(page).toHaveURL(/#\/active$/);
    await expect(todoPage.todoTitles).toHaveText([SAMPLE_TODOS[1], SAMPLE_TODOS[2]]);

    await page.goForward();
    await expect(page).toHaveURL(/#\/completed$/);
    await expect(todoPage.todoTitles).toHaveText([SAMPLE_TODOS[0]]);
  });

  test('falls back to All filter on unknown hash route changes without stale filter state', async ({
    todoPage,
  }) => {
    test.fail(
      true,
      'Known app bug: same-document navigation from #/completed to an unknown hash leaves the filter stuck on Completed until full reload',
    );
    test.info().annotations.push({
      type: 'bug',
      description:
        'Missing catch-all hash route leaves previous filter state ("Completed") active when navigating to "#/nonexistent-route"',
    });

    await todoPage.toggleTodo(SAMPLE_TODOS[0]);
    await todoPage.filterBy('Completed');
    await expect(todoPage.todoTitles).toHaveText([SAMPLE_TODOS[0]]);

    await todoPage.goto('nonexistent-route');
    await expect(todoPage.filterLinks.All).toHaveClass(/selected/);
    await expect(todoPage.todoTitles).toHaveText([...SAMPLE_TODOS]);
  });
});
