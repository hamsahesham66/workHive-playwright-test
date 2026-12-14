import { expect, type Locator, type Page } from '@playwright/test';
import { EXPECTED_CATEGORIES } from '../../data/workhive';
import { WorkHiveBasePage } from './WorkHiveBasePage';

/**
 * Page Object Model for the Categories page (`/categories`).
 */
export class CategoriesPage extends WorkHiveBasePage {
  readonly heading: Locator;
  readonly showProvidersLinks: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Everything Your Home Needs.' });
    this.showProvidersLinks = page.getByRole('link', { name: 'Show Providers' });
  }

  async goto(): Promise<void> {
    const categoriesResPromise = this.page.waitForResponse(
      (res) => res.url().includes('/api/v1/categories') && res.request().method() === 'GET'
    );
    await this.page.goto('/categories');
    const categoriesRes = await categoriesResPromise;
    expect(categoriesRes.status()).toBe(200);
  }

  async expectAllCategoriesVisible(): Promise<void> {
    await expect(this.heading).toBeVisible();
    await expect(this.showProvidersLinks).toHaveCount(EXPECTED_CATEGORIES.length);
    for (const category of EXPECTED_CATEGORIES) {
      await expect(this.page.getByRole('heading', { name: category, exact: true })).toBeVisible();
    }
  }

  async openFirstProviderList(): Promise<void> {
    await this.showProvidersLinks.first().click();
  }
}
