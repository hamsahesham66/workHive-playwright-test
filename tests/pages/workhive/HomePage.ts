import { expect, type Locator, type Page } from '@playwright/test';
import { EXPECTED_CATEGORIES, EXPECTED_FEATURES } from '../../data/workhive';
import { WorkHiveBasePage } from './WorkHiveBasePage';

/**
 * Page Object Model for the WorkHive Home landing page (`/`).
 */
export class HomePage extends WorkHiveBasePage {
  readonly heroHeading: Locator;
  readonly learnMoreLink: Locator;
  readonly joinProviderHeroLink: Locator;
  readonly testimonialsHeading: Locator;
  readonly faqsHeading: Locator;

  constructor(page: Page) {
    super(page);
    this.heroHeading = page.getByRole('heading', {
      name: /All Your Home Repairs In One Place/i,
    });
    this.learnMoreLink = page.getByRole('link', { name: 'Learn More', exact: true });
    this.joinProviderHeroLink = page
      .getByRole('link', { name: 'Join as Provider', exact: true })
      .first();
    this.testimonialsHeading = page.getByRole('heading', { name: 'Our Clients Love Us.' });
    this.faqsHeading = page.getByRole('heading', { name: 'You have Questions?' });
  }

  async gotoAndWaitForData(): Promise<void> {
    const categoriesResPromise = this.page.waitForResponse(
      (res) => res.url().includes('/api/v1/categories') && res.request().method() === 'GET'
    );
    const reviewsResPromise = this.page.waitForResponse(
      (res) => res.url().includes('/api/v1/reviews') && res.request().method() === 'GET'
    );

    await this.page.goto('/');

    const [categoriesRes, reviewsRes] = await Promise.all([
      categoriesResPromise,
      reviewsResPromise,
    ]);
    expect(categoriesRes.status(), 'GET /api/v1/categories should return 200').toBe(200);
    expect(reviewsRes.status(), 'GET /api/v1/reviews should return 200').toBe(200);
  }

  async expectAllSectionsLoaded(): Promise<void> {
    await expect(this.heroHeading).toBeVisible();
    await expect(this.learnMoreLink).toBeVisible();
    await expect(this.joinProviderHeroLink).toBeVisible();

    for (const category of EXPECTED_CATEGORIES) {
      await expect(this.page.getByRole('heading', { name: category, exact: true })).toBeVisible();
    }

    for (const feature of EXPECTED_FEATURES) {
      await expect(this.page.getByRole('heading', { name: feature, exact: true })).toBeVisible();
    }

    await expect(this.testimonialsHeading).toBeVisible();
    await expect(this.faqsHeading).toBeVisible();
    await this.expectFooterVisible();
  }

  async expandFaq(question: string): Promise<void> {
    const faqButton = this.page.getByRole('button', { name: question });
    await expect(faqButton).toBeVisible();
    await faqButton.click();
  }
}
