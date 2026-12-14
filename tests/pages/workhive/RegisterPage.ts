import { expect, type Locator, type Page } from '@playwright/test';
import { WorkHiveBasePage } from './WorkHiveBasePage';

/**
 * Page Object Model for the Sign Up / Register page (`/register`).
 */
export class RegisterPage extends WorkHiveBasePage {
  readonly heading: Locator;
  readonly userNameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly regionSelect: Locator;
  readonly maleRadio: Locator;
  readonly femaleRadio: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly termsCheckbox: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Sign Up!' });
    this.userNameInput = page.getByRole('textbox', { name: 'User Name' });
    this.emailInput = page.getByRole('textbox', { name: 'Email' });
    this.phoneInput = page.getByRole('textbox', { name: 'Phone' });
    this.regionSelect = page.getByRole('combobox');
    this.maleRadio = page.getByRole('radio', { name: 'Male', exact: true });
    this.femaleRadio = page.getByRole('radio', { name: 'Female', exact: true });
    this.passwordInput = page.getByRole('textbox', { name: 'Password', exact: true });
    this.confirmPasswordInput = page.getByRole('textbox', { name: 'Confirm Password' });
    this.termsCheckbox = page.getByRole('checkbox', { name: /I agree with the terms and/i });
    this.submitButton = page.getByRole('button', { name: 'submit' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/register');
    await expect(this.heading).toBeVisible();
    await expect(this.page).toHaveTitle('Register');
  }

  async acceptTermsAndSubmit(): Promise<void> {
    await this.termsCheckbox.check();
    await this.submitButton.click();
  }

  async expectRequiredFieldAlerts(): Promise<void> {
    await expect(this.page.getByText('name is required', { exact: true })).toBeVisible();
    await expect(this.page.getByText('email is required', { exact: true })).toBeVisible();
    await expect(this.page.getByText('phone is required', { exact: true })).toBeVisible();
    await expect(this.page.getByText('gender is required', { exact: true })).toBeVisible();
    await expect(this.page.getByText('password is required', { exact: true })).toBeVisible();
    await expect(this.page.getByText('Confirm Password is required', { exact: true })).toBeVisible();
  }
}
