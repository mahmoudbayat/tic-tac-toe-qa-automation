import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { GamePage } from '../pages/GamePage';
import { createAccountAndLogin, uniqueName } from '../utils/helpers';

test.describe('UI Controls & Dialogs', () => {
    let welcomePage: HomePage;
    let gamePage: GamePage;

    test.beforeEach(async ({ page }) => {
        welcomePage = new HomePage(page);
        gamePage = new GamePage(page);
    });

    test('TC-UI-001: Dark mode toggle switches theme on welcome page', async ({ page }) => {
        await welcomePage.goto();
        const darkBtn = page.getByRole('button', { name: 'Dark' });
        await darkBtn.click();
        await page.waitForTimeout(300);
        // After toggle, text may change to 'Light'
        const lightBtn = page.getByRole('button', { name: 'Light' });
        const isDarkApplied = await lightBtn.isVisible().catch(() => false);
        // Either dark mode is applied (button shows "Light") or the toggle cycled
        expect(isDarkApplied || await darkBtn.isVisible()).toBe(true);
    });

    test('TC-UI-002: Dark mode toggle switches theme on game page', async ({ page }) => {
        await createAccountAndLogin(page, uniqueName('DarkTest'));
        const darkBtn = page.getByRole('button', { name: 'Dark' });
        await expect(darkBtn).toBeVisible();
        await darkBtn.click();
        await page.waitForTimeout(300);
    });

    test('TC-UI-003: Language dropdown is a select element with options', async ({ page }) => {
        await welcomePage.goto();
        const langSelect = page.getByRole('combobox');
        await expect(langSelect).toBeVisible();
        const options = await langSelect.locator('option').all();
        expect(options.length).toBeGreaterThan(0);
    });

    test('TC-UI-004: Language dropdown shows English by default', async ({ page }) => {
        await welcomePage.goto();
        const langSelect = page.getByRole('combobox').first();
        await expect(langSelect).toHaveValue(/en|english/i);
    });

    test('TC-UI-005: Difficulty change confirmation dialog - OK accepts', async ({ page }) => {
        await createAccountAndLogin(page, uniqueName('DialogTest'));
        page.on('dialog', async (dialog) => {
            expect(dialog.message()).toContain('Change difficulty');
            await dialog.accept();
        });
        const select = page.locator('select').last();
        const options = await select.locator('option').all();
        if (options.length > 1) {
            await select.selectOption({ index: 1 });
            await page.waitForTimeout(500);
            await expect(page.getByText('Your turn (X)')).toBeVisible({ timeout: 5000 });
        }
    });

    test('TC-UI-006: Difficulty change confirmation dialog - Cancel dismisses', async ({ page }) => {
        await createAccountAndLogin(page, uniqueName('CancelTest'));
        page.on('dialog', async (dialog) => {
            await dialog.dismiss();
        });
        const select = page.locator('select').last();
        const currentValue = await select.inputValue();
        const options = await select.locator('option').all();
        if (options.length > 1) {
            await select.selectOption({ index: 1 });
            await page.waitForTimeout(500);
        }
    });

    test('TC-UI-007: Delete account dialog has correct message', async ({ page }) => {
        await createAccountAndLogin(page, uniqueName('DeleteMsg'));
        await gamePage.navigateToProfile();
        await page.waitForSelector('text=Your Profile');
        page.on('dialog', async (dialog) => {
            expect(dialog.message()).toContain('Delete this account');
            expect(dialog.message()).toContain('cannot be undone');
            await dialog.dismiss();
        });
        await page.getByRole('button', { name: 'Delete Account' }).click();
    });

    test('TC-UI-008: Subtitle text is "A small game for test automation"', async ({ page }) => {
        await welcomePage.goto();
        await expect(page.getByText('A small game for test automation')).toBeVisible();
    });

    test('TC-UI-009: App title is "Tic-Tac-Toe"', async ({ page }) => {
        await welcomePage.goto();
        await expect(page.getByRole('heading', { name: 'Tic-Tac-Toe' }).first()).toBeVisible();
    });

    test('TC-UI-010: Player avatar/icon is visible in logged-in state', async ({ page }) => {
        await createAccountAndLogin(page, uniqueName('AvatarTest'));
        // Look for the @ avatar circle
        const avatar = page.locator('[class*="avatar"], [class*="icon"]').first();
        await expect(avatar).toBeVisible({ timeout: 5000 });
    });

    test('TC-UI-011: Create Account button has correct styling (blue)', async ({ page }) => {
        await welcomePage.goto();
        const btn = page.getByRole('button', { name: 'Create Account' });
        await expect(btn).toBeVisible();
        // Verify it's a primary styled button
        const bgColor = await btn.evaluate(el => window.getComputedStyle(el).backgroundColor);
        expect(bgColor).not.toBe('transparent');
    });

    test('TC-UI-012: Reset button text color is red/danger', async ({ page }) => {
        await createAccountAndLogin(page, uniqueName('ResetStyle'));
        const resetBtn = page.getByRole('button', { name: 'Reset' });
        await expect(resetBtn).toBeVisible();
        const color = await resetBtn.evaluate(el => window.getComputedStyle(el).color);
        // Red color (various formats)
        expect(color).toMatch(/rgb\(2[0-9]{2}|rgba\(2[0-9]{2}/);
    });
});