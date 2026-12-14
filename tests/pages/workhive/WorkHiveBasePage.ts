import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Shared navigation and footer elements present across WorkHive pages.
 */
export class WorkHiveBasePage {
  readonly page: Page;
  readonly navbar: Locator;
  readonly homeLink: Locator;
  readonly aboutLink: Locator;
  readonly categoriesLink: Locator;
  readonly contactLink: Locator;
  readonly loginLink: Locator;
  readonly signUpLink: Locator;
  readonly mobileMenuButton: Locator;
  readonly footer: Locator;
  readonly termsOfServiceLink: Locator;
  readonly joinProviderFooterLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.navbar = page.locator('#navbar-user');
    this.homeLink = this.navbar.getByRole('link', { name: 'Home', exact: true });
    this.aboutLink = this.navbar.getByRole('link', { name: 'About', exact: true });
    this.categoriesLink = this.navbar.getByRole('link', { name: 'Categories', exact: true });
    this.contactLink = this.navbar.getByRole('link', { name: 'Contact', exact: true });
    this.loginLink = page.getByRole('link', { name: 'Login', exact: true });
    this.signUpLink = page.getByRole('link', { name: 'Sign Up', exact: true });
    this.mobileMenuButton = page.getByRole('button', { name: 'Open main menu' });
    this.footer = page.getByRole('contentinfo');
    this.termsOfServiceLink = this.footer.getByRole('link', { name: 'Terms of Service' });
    this.joinProviderFooterLink = this.footer
      .getByRole('link', { name: 'Join as Provider' })
      .first();
  }

  async openMobileMenu(): Promise<void> {
    await expect(this.mobileMenuButton).toBeVisible();
    await this.mobileMenuButton.click();
  }

  async expectFooterVisible(): Promise<void> {
    await expect(this.footer).toBeVisible();
    await expect(this.footer.getByText(/WorkHive™\. All Rights Reserved/i)).toBeVisible();
  }
}
