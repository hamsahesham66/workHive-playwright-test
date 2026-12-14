import { expect, test } from '../../fixtures/workhive.fixture';

test.describe('WorkHive Navigation, Home & Service Browsing', () => {
  test('TC-04/TC-05: loads Home page with categories, features, testimonials, and FAQs', async ({
    homePage,
    consoleErrors,
  }) => {
    await homePage.gotoAndWaitForData();
    await homePage.expectAllSectionsLoaded();

    await homePage.expandFaq('How do I book a service?');
    await expect(homePage.page.getByText(/Booking is simple!/i)).toBeVisible();

    expect(consoleErrors, 'Expected zero console errors on Home page').toEqual([]);
  });

  test('TC-01: navigates across public pages from navbar and footer', async ({
    homePage,
    consoleErrors,
  }) => {
    await homePage.gotoAndWaitForData();

    await homePage.aboutLink.click();
    await expect(homePage.page).toHaveURL(/\/about$/);
    await expect(homePage.page.getByRole('heading', { name: 'Who We Are' })).toBeVisible();

    await homePage.categoriesLink.click();
    await expect(homePage.page).toHaveURL(/\/categories$/);
    await expect(
      homePage.page.getByRole('heading', { name: 'Everything Your Home Needs.' })
    ).toBeVisible();

    await homePage.contactLink.click();
    await expect(homePage.page).toHaveURL(/\/contactUs$/);
    await expect(homePage.page.getByRole('button', { name: 'Submit' })).toBeVisible();

    await homePage.termsOfServiceLink.click();
    await expect(homePage.page).toHaveURL(/\/userPolicy$/);
    await expect(homePage.page.getByRole('heading', { name: 'Policy for Clients' })).toBeVisible();

    expect(consoleErrors, 'Expected zero console errors during public navigation').toEqual([]);
  });

  test('browses category -> service providers -> provider profile and redirects unauthenticated booking to Login', async ({
    categoriesPage,
    serviceProvidersPage,
    providerProfilePage,
    loginPage,
    consoleErrors,
  }) => {
    await categoriesPage.goto();
    await categoriesPage.expectAllCategoriesVisible();
    await categoriesPage.openFirstProviderList();

    await serviceProvidersPage.expectProvidersLoaded();
    await serviceProvidersPage.openFirstProviderProfile();

    await providerProfilePage.expectProfileLoaded();
    await providerProfilePage.clickFirstBookService();

    await expect(loginPage.page).toHaveURL(/\/login$/);
    await expect(loginPage.heading).toBeVisible();
    expect(consoleErrors, 'Expected zero console errors while browsing providers').toEqual([]);
  });

  test('TC-03: toggles mobile hamburger menu at 375x812 viewport', async ({
    page,
    homePage,
    consoleErrors,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/about');

    await homePage.openMobileMenu();
    await expect(homePage.homeLink).toBeVisible();
    await expect(homePage.aboutLink).toBeVisible();
    await expect(homePage.categoriesLink).toBeVisible();
    await expect(homePage.contactLink).toBeVisible();
    await expect(homePage.loginLink).toBeVisible();
    await expect(homePage.signUpLink).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test.fixme('TC-02: unknown route should render a custom 404 page with navigation', async ({
    page,
    homePage,
  }) => {
    await page.goto('/nonexistent-page-404');
    // Currently renders React Router default "Unexpected Application Error! 404 Not Found"
    await expect(homePage.homeLink).toBeVisible();
  });
});
