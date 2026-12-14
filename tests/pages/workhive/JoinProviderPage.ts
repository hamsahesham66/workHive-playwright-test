import { expect, type Locator, type Page } from '@playwright/test';
import { EXPECTED_CATEGORIES } from '../../data/workhive';
import { WorkHiveBasePage } from './WorkHiveBasePage';

/**
 * Page Object Model for the Join as Provider multi-step wizard (`/joinProvider`).
 */
export class JoinProviderPage extends WorkHiveBasePage {
  readonly heading: Locator;
  readonly nextButton: Locator;
  readonly previousButton: Locator;
  readonly regionSelect: Locator;
  readonly workingCategorySelect: Locator;
  readonly submitApplicationButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Join as Service Provider' });
    this.nextButton = page.getByRole('button', { name: /Next/i });
    this.previousButton = page.getByRole('button', { name: /Previous/i });
    this.regionSelect = page.getByLabel(/Region of Work/i);
    this.workingCategorySelect = page.getByLabel(/Working Category/i);
    this.submitApplicationButton = page.getByRole('button', { name: /Submit Application/i });
  }

  async gotoAndWaitForCategories(): Promise<void> {
    const categoriesPromise = this.page.waitForResponse(
      (res) => res.url().includes('/api/v1/categories') && res.request().method() === 'GET'
    );
    await this.page.goto('/joinProvider');
    const categoriesRes = await categoriesPromise;
    expect(categoriesRes.status()).toBe(200);
    await expect(this.heading).toBeVisible();
  }

  async advanceSteps(count: number): Promise<void> {
    for (let i = 0; i < count; i++) {
      await this.nextButton.click();
    }
  }

  async expectWorkingCategoriesLoaded(): Promise<void> {
    await expect(this.workingCategorySelect).toBeVisible();
    const optionCount = await this.workingCategorySelect.locator('option').count();
    expect(optionCount).toBeGreaterThanOrEqual(EXPECTED_CATEGORIES.length);
    for (const category of EXPECTED_CATEGORIES) {
      await expect(this.workingCategorySelect).toContainText(category);
    }
  }
}
