import { expect, type Locator, type Page } from '@playwright/test';
import { WorkHiveBasePage } from './WorkHiveBasePage';

/**
 * Page Object Model for a Service Provider's profile and services (`/providerProfile/:catId/:provId`).
 */
export class ProviderProfilePage extends WorkHiveBasePage {
  readonly detailsHeading: Locator;
  readonly reviewsHeading: Locator;
  readonly servicesHeading: Locator;
  readonly bookServiceLinks: Locator;

  constructor(page: Page) {
    super(page);
    this.detailsHeading = page.getByRole('heading', { name: 'Service provider Details' });
    this.reviewsHeading = page.getByRole('heading', { name: 'Reviews', exact: true });
    this.servicesHeading = page.getByRole('heading', { name: 'Services', exact: true });
    this.bookServiceLinks = page.getByRole('link', { name: 'Book the Service' });
  }

  async expectProfileLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/providerProfile\/\d+\/\d+$/);
    await expect(this.detailsHeading).toBeVisible();
    await expect(this.reviewsHeading).toBeVisible();
    await expect(this.servicesHeading).toBeVisible();
    await expect(this.bookServiceLinks.first()).toBeVisible();
    expect(await this.bookServiceLinks.count()).toBeGreaterThan(0);
  }

  async clickFirstBookService(): Promise<void> {
    await this.bookServiceLinks.first().click();
  }
}
