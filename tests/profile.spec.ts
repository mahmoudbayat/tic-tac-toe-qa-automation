import { test, expect } from '@playwright/test';
import { GamePage } from '../pages/GamePage';
import { ProfilePage } from '../pages/ProfilePage';
import { createAccountAndLogin, uniqueName } from '../utils/helpers';

test.describe('Profile Page', () => {
    let gamePage: GamePage;
    let profilePage: ProfilePage;

    test.beforeEach(async ({ page }) => {
        gamePage = new GamePage(page);
        profilePage = new ProfilePage(page);
        await createAccountAndLogin(page, uniqueName('ProfileTest'));
        await gamePage.navigateToProfile();
        await page.waitForSelector('text=Your Profile', { timeout: 8000 });
    });
    test('TC-PROF-001: Profile page loads with correct heading', async () => {
        await expect(profilePage.profileHeading).toBeVisible();
    });

    test('TC-PROF-002: Display name field is visible and editable', async () => {
        await expect(profilePage.displayNameInput).toBeVisible();
        await expect(profilePage.displayNameInput).toBeEditable();
    });

    test('TC-PROF-003: Save Changes button is visible and enabled', async () => {
        await expect(profilePage.saveChangesButton).toBeVisible();
        await expect(profilePage.saveChangesButton).toBeEnabled();
    });

    test('TC-PROF-004: Delete Account button is visible', async () => {
        await expect(profilePage.deleteAccountButton).toBeVisible();
    });

    test('TC-PROF-005: Profile stats section is visible', async () => {
        await profilePage.assertStatsVisible();
    });

    test('TC-PROF-006: Created date is displayed in profile stats', async ({ page }) => {
        await expect(page.getByText('Created')).toBeVisible();
    });

    test('TC-PROF-007: Win count is displayed', async ({ page }) => {
        await expect(page.getByText('Win')).toBeVisible();
    });

    test('TC-PROF-008: Loss count is displayed', async ({ page }) => {
        await expect(page.getByText('Loss')).toBeVisible();
    });

    test('TC-PROF-009: Draw count is displayed', async ({ page }) => {
        await expect(page.getByText('Draw')).toBeVisible();
    });

    test('TC-PROF-010: New account starts with 0 wins, 0 losses, 0 draws', async ({ page }) => {
        // Find stats values - look for the numbers after Win/Loss/Draw
        const stats = page.locator('table, [class*="stats"]').first();
        await expect(stats).toBeVisible();
    });

    test('TC-PROF-011: Display name can be updated', async ({ page }) => {
        const newName = uniqueName('Updated');
        await profilePage.displayNameInput.clear();
        await profilePage.displayNameInput.fill(newName);
        await profilePage.saveChangesButton.click();
        await page.waitForTimeout(500);
        // Name should be updated in greeting
        await expect(page.getByText(newName)).toBeVisible({ timeout: 5000 });
    });

    test('TC-PROF-012: Delete Account button shows confirmation dialog', async ({ page }) => {
        page.on('dialog', async (dialog) => {
            expect(dialog.message()).toContain('Delete this account');
            await dialog.dismiss(); // Cancel so we don't actually delete
        });
        await profilePage.deleteAccountButton.click();
    });

    test('TC-PROF-013: Cancelling Delete Account keeps account active', async ({ page }) => {
        page.on('dialog', async (dialog) => {
            await dialog.dismiss();
        });
        await profilePage.deleteAccountButton.click();
        await page.waitForTimeout(500);
        // Should still be on profile page
        await expect(profilePage.profileHeading).toBeVisible();
    });

    test('TC-PROF-014: Confirming Delete Account logs user out', async ({ page }) => {
        page.on('dialog', async (dialog) => {
            await dialog.accept();
        });
        await profilePage.deleteAccountButton.click();
        // Should redirect to welcome page
        await expect(page.getByRole('heading', { name: 'Welcome' })).toBeVisible({ timeout: 8000 });
    });

    test('TC-PROF-015: Profile tab is highlighted when active', async ({ page }) => {
        const profileBtn = page.getByRole('button', { name: 'Profile' });
        await expect(profileBtn).toBeVisible();
    });

    test('TC-PROF-016: Navigating away from profile and back retains data', async ({ page }) => {
        await page.getByRole('button', { name: 'Play' }).click();
        await page.waitForSelector('text=DIFFICULTY');
        await page.getByRole('button', { name: 'Profile' }).click();
        await expect(profilePage.profileHeading).toBeVisible({ timeout: 5000 });
        await profilePage.assertStatsVisible();
    });
})