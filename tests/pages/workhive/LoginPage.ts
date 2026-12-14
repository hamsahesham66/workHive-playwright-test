import { expect, type Locator, type Page } from '@playwright/test';
import { WorkHiveBasePage } from './WorkHiveBasePage';

/**
 * Page Object Model for the Login page (`/login`).
 */
export class LoginPage extends WorkHiveBasePage {
  readonly heading: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly passwordToggleIcon: Locator;
  readonly forgotPasswordLink: Locator;
  readonly submitButton: Locator;
  readonly wrongCredentialsMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Sign In!' });
    this.emailInput = page.getByRole('textbox', { name: 'Email' });
    this.passwordInput = page.getByRole('textbox', { name: 'Password' });
    this.passwordToggleIcon = page.locator('form i');
    this.forgotPasswordLink = page.getByRole('link', { name: 'Forget Password?' });
    this.submitButton = page.getByRole('button', { name: 'submit' });
    this.wrongCredentialsMessage = page.getByText('Wrong email or password');
  }

  async goto(): Promise<void> {
    await this.page.goto('/login');
    await expect(this.heading).toBeVisible();
    await expect(this.page).toHaveTitle('Login');
  }

  async submitEmpty(): Promise<void> {
    await this.submitButton.click();
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async togglePasswordVisibility(): Promise<void> {
    await this.passwordToggleIcon.click();
  }

  alert(message: string): Locator {
    return this.page.getByRole('alert').filter({ hasText: new RegExp(`^${message}$`) });
  }
}
