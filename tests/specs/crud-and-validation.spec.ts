import {
  RESERVED_FILTER_TITLES,
  SAMPLE_TODOS,
} from '../data/todos';
import { expect, test } from '../fixtures/todo.fixture';

test.describe('Todo creation, validation, editing, and deletion', () => {
  test.beforeEach(async ({ todoPage }) => {
    await todoPage.goto();
  });

  test('hides list and footer controls when no todos exist', async ({ todoPage }) => {
    await expect(todoPage.todoItems).toHaveCount(0);
    await expect(todoPage.mainSection).toBeHidden();
    await expect(todoPage.footer).toBeHidden();
    await expect(todoPage.newTodoInput).toBeVisible();
  });

  test('preserves insertion order, clears input, and pluralizes remaining count', async ({
    todoPage,
  }) => {
    await todoPage.addTodos(SAMPLE_TODOS[0]);
    await expect(todoPage.newTodoInput).toHaveValue('');
    await todoPage.expectRemainingCount(1);

    await todoPage.addTodos(SAMPLE_TODOS[1], SAMPLE_TODOS[2]);
    await expect(todoPage.todoTitles).toHaveText([...SAMPLE_TODOS]);
    await todoPage.expectRemainingCount(3);
  });

  test('ignores whitespace-only input and trims surrounding whitespace', async ({
    todoPage,
  }) => {
    await todoPage.addTodos('', '   ', '\t  ');
    await expect(todoPage.todoItems).toHaveCount(0);
    await expect(todoPage.footer).toBeHidden();

    await todoPage.addTodos('   Trimmed task   ');
    await expect(todoPage.todoTitles).toHaveText(['Trimmed task']);
    await todoPage.expectRemainingCount(1);
  });

  test('edits a todo via Enter and Blur, and restores original text on Escape', async ({
    todoPage,
  }) => {
    await todoPage.addTodos('Draft spec', 'Verify build');

    await todoPage.editTodo('Draft spec', '  Finalize spec  ', 'Enter');
    await expect(todoPage.todoTitles).toHaveText(['Finalize spec', 'Verify build']);

    await todoPage.editTodo('Verify build', 'Verify production build', 'Blur');
    await expect(todoPage.todoTitles).toHaveText([
      'Finalize spec',
      'Verify production build',
    ]);

    await todoPage.cancelEdit('Finalize spec', 'Aborted change');
    await expect(todoPage.todoTitles).toHaveText([
      'Finalize spec',
      'Verify production build',
    ]);

    // Ensure cancelled draft text does not linger on the next edit session.
    const firstItem = todoPage.todoItem('Finalize spec');
    await firstItem.getByTestId('todo-title').dblclick();
    await expect(todoPage.todoEditInput(firstItem)).toHaveValue('Finalize spec');
    await todoPage.todoEditInput(firstItem).press('Escape');
  });

  test('deletes todo when edited to empty or whitespace-only', async ({ todoPage }) => {
    await todoPage.addTodos('Keep me', 'Remove via empty edit');

    await todoPage.editTodo('Remove via empty edit', '   ', 'Enter');
    await expect(todoPage.todoTitles).toHaveText(['Keep me']);
    await todoPage.expectRemainingCount(1);

    await todoPage.editTodo('Keep me', '', 'Blur');
    await expect(todoPage.todoItems).toHaveCount(0);
    await expect(todoPage.mainSection).toBeHidden();
    await expect(todoPage.footer).toBeHidden();
  });

  test('deletes targeted todo via hover action without affecting siblings', async ({
    todoPage,
  }) => {
    await todoPage.addTodos(...SAMPLE_TODOS);

    await todoPage.deleteTodo(SAMPLE_TODOS[1]);
    await expect(todoPage.todoTitles).toHaveText([SAMPLE_TODOS[0], SAMPLE_TODOS[2]]);
    await todoPage.expectRemainingCount(2);

    await todoPage.deleteTodo(SAMPLE_TODOS[0]);
    await todoPage.deleteTodo(SAMPLE_TODOS[2]);
    await expect(todoPage.todoItems).toHaveCount(0);
    await expect(todoPage.mainSection).toBeHidden();
    await expect(todoPage.footer).toBeHidden();
  });

  test('distinguishes exact titles from prefix matches and filter link names', async ({
    todoPage,
  }) => {
    await todoPage.addTodos(...RESERVED_FILTER_TITLES, 'Review', 'Review API');

    await todoPage.toggleTodo('Active');
    await todoPage.toggleTodo('Review');

    await expect(todoPage.todoToggle(todoPage.todoItem('Active'))).toBeChecked();
    await expect(todoPage.todoToggle(todoPage.todoItem('Review'))).toBeChecked();
    await expect(todoPage.todoToggle(todoPage.todoItem('Review API'))).not.toBeChecked();

    await todoPage.deleteTodo('Review');
    await expect(todoPage.todoTitles).toHaveText([
      ...RESERVED_FILTER_TITLES,
      'Review API',
    ]);
  });

  test('isolates duplicate todo titles when toggled, edited, or deleted by index', async ({
    todoPage,
  }) => {
    await todoPage.addTodos('Buy milk', 'Buy milk', 'Buy milk');

    await todoPage.toggleTodoAt(1);
    await expect(todoPage.todoToggle(todoPage.todoItemAt(0))).not.toBeChecked();
    await expect(todoPage.todoToggle(todoPage.todoItemAt(1))).toBeChecked();
    await expect(todoPage.todoToggle(todoPage.todoItemAt(2))).not.toBeChecked();

    await todoPage.editTodoAt(2, 'Buy oat milk');
    await expect(todoPage.todoTitles).toHaveText([
      'Buy milk',
      'Buy milk',
      'Buy oat milk',
    ]);

    await todoPage.deleteTodoAt(0);
    await expect(todoPage.todoTitles).toHaveText(['Buy milk', 'Buy oat milk']);
    await expect(todoPage.todoToggle(todoPage.todoItemAt(0))).toBeChecked();
    await todoPage.expectRemainingCount(1);
  });
});
