import { test as base, expect } from '@playwright/test';
import { WORKHIVE_BASE_URL } from '../data/workhive';
import { CategoriesPage } from '../pages/workhive/CategoriesPage';
import { ContactUsPage } from '../pages/workhive/ContactUsPage';
import { ForgotPasswordPage } from '../pages/workhive/ForgotPasswordPage';
import { HomePage } from '../pages/workhive/HomePage';
import { JoinProviderPage } from '../pages/workhive/JoinProviderPage';
import { LoginPage } from '../pages/workhive/LoginPage';
import { ProviderProfilePage } from '../pages/workhive/ProviderProfilePage';
import { RegisterPage } from '../pages/workhive/RegisterPage';
import { ServiceProvidersPage } from '../pages/workhive/ServiceProvidersPage';

interface WorkHiveFixtures {
  pageErrors: string[];
  consoleErrors: string[];
  homePage: HomePage;
  categoriesPage: CategoriesPage;
  serviceProvidersPage: ServiceProvidersPage;
  providerProfilePage: ProviderProfilePage;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  forgotPasswordPage: ForgotPasswordPage;
  joinProviderPage: JoinProviderPage;
  contactUsPage: ContactUsPage;
}

/**
 * Custom Playwright test fixture providing WorkHive Page Objects and runtime error tracking.
 */
export const test = base.extend<WorkHiveFixtures>({
  baseURL: WORKHIVE_BASE_URL,

  pageErrors: async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => {
      errors.push(`pageerror: ${err.message}`);
    });

    await use(errors);
    expect(errors, 'Expected no uncaught page errors').toEqual([]);
  },

  consoleErrors: async ({ page }, use) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    await use(errors);
  },

  homePage: async ({ page, pageErrors: _pageErrors }, use) => {
    await use(new HomePage(page));
  },

  categoriesPage: async ({ page, pageErrors: _pageErrors }, use) => {
    await use(new CategoriesPage(page));
  },

  serviceProvidersPage: async ({ page, pageErrors: _pageErrors }, use) => {
    await use(new ServiceProvidersPage(page));
  },

  providerProfilePage: async ({ page, pageErrors: _pageErrors }, use) => {
    await use(new ProviderProfilePage(page));
  },

  loginPage: async ({ page, pageErrors: _pageErrors }, use) => {
    await use(new LoginPage(page));
  },

  registerPage: async ({ page, pageErrors: _pageErrors }, use) => {
    await use(new RegisterPage(page));
  },

  forgotPasswordPage: async ({ page, pageErrors: _pageErrors }, use) => {
    await use(new ForgotPasswordPage(page));
  },

  joinProviderPage: async ({ page, pageErrors: _pageErrors }, use) => {
    await use(new JoinProviderPage(page));
  },

  contactUsPage: async ({ page, pageErrors: _pageErrors }, use) => {
    await use(new ContactUsPage(page));
  },
});

export { expect };
