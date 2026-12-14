import { expect, type Locator, type Page } from '@playwright/test';
import { WorkHiveBasePage } from './WorkHiveBasePage';

/**
 * Page Object Model for the Forgot Password page (`/forgetpassword`).
 */
export class ForgotPasswordPage extends WorkHiveBasePage {
  readonly heading: Locator;
  readonly emailInput: Locator;
  readonly sendResetCodeButton: Locator;
  readonly requiredMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Forget Your Password?' });
    this.emailInput = page.getByRole('textbox', { name: /enter Your Email/i });
    this.sendResetCodeButton = page.getByRole('button', { name: 'Send reset code' });
    this.requiredMessage = page.getByText('Required', { exact: true });
  }

  async goto(): Promise<void> {
    await this.page.goto('/forgetpassword');
    await expect(this.heading).toBeVisible();
    await expect(this.page).toHaveTitle('Forget Password');
  }

  async submitEmpty(): Promise<void> {
    await this.sendResetCodeButton.click();
  }
}
