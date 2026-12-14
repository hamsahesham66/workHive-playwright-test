import { expect, type Locator, type Page ,type Response} from '@playwright/test';
import { WorkHiveBasePage } from './WorkHiveBasePage';

/**
 * Page Object Model for the Contact Us page (`/contactUs`).
 */
export class ContactUsPage extends WorkHiveBasePage {
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly commentInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);
    this.nameInput = page.getByRole('textbox', { name: 'Name' });
    this.emailInput = page.getByRole('textbox', { name: 'Email' });
    this.commentInput = page.getByRole('textbox', { name: 'Leave a comment...' });
    this.submitButton = page.getByRole('button', { name: 'Submit' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/contactUs');
    await expect(this.submitButton).toBeVisible();
  }

  async submitEmpty(): Promise<void> {
    await this.submitButton.click();
  }
  async submitEmptyAndWaitForResponse(): Promise<Response> {
    const responsePromise = this.page.waitForResponse(
      (response) =>
        response.url().includes('/api/v1/contactUs') &&
        response.request().method() === 'POST'
    );
    await this.submitButton.click();
    return responsePromise;
  }

}
