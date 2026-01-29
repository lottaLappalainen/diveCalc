import { test, expect } from '@playwright/test';

test.describe('Dive Event Pro Routing & Page Rendering', () => {

  const pagesWithNavbar = [
    { path: '/competition', heading: 'Select competition', isLabel: true },
    { path: '/events', heading: 'Events' },
    { path: '/participants', heading: 'Participants' },
    { path: '/judges', heading: 'Judges' },
    { path: '/teams', heading: 'Teams' },
    { path: '/schedule', heading: 'Schedule' },
    { path: '/print', heading: 'Print' },
    { path: '/rulesets', heading: 'RuleSets' },
  ];

  const navbarLinks = [
    'Competition',
    'Events',
    'Participants',
    'Judges',
    'Teams',
    'Schedule',
    'Print',
    'Rulesets'
  ];

  for (const pageData of pagesWithNavbar) {
    test(`${pageData.path} page renders main content and shows navbar`, async ({ page }) => {
      // Navigate and wait for DOM content (avoids timeout on async pages)
      await page.goto(pageData.path, { waitUntil: 'domcontentloaded' });

      if (pageData.isLabel) {
        await expect(page.locator('label', { hasText: pageData.heading })).toBeVisible();
      } else {
        await expect(page.locator('h1', { hasText: pageData.heading })).toBeVisible();
      }

      // Check navbar exists
      const sidebar = page.locator('aside');
      await expect(sidebar).toBeVisible();

      // Check all main navbar links are visible
      for (const linkText of navbarLinks) {
        await expect(sidebar.locator(`text=${linkText}`)).toBeVisible();
      }
    });
  }
});

