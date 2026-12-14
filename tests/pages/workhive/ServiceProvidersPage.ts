import { expect, type Locator, type Page } from '@playwright/test';
import { WorkHiveBasePage } from './WorkHiveBasePage';

/**
 * Page Object Model for the Service Providers listing page (`/serviceProviders/:categoryId`).
 */
export class ServiceProvidersPage extends WorkHiveBasePage {
  readonly viewServicesLinks: Locator;

  constructor(page: Page) {
    super(page);
    this.viewServicesLinks = page.getByRole('link', { name: 'View Services' });
  }

  async expectProvidersLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/serviceProviders\/\d+$/);
    await expect(this.viewServicesLinks.first()).toBeVisible();
    expect(await this.viewServicesLinks.count()).toBeGreaterThan(0);
  }

  async openFirstProviderProfile(): Promise<void> {
    await this.viewServicesLinks.first().click();
  }
}
