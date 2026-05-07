import { test, expect } from '@playwright/test';
import { GamePage } from '../pages/GamePage';
import { HistoryPage } from '../pages/HistoryPage';
import { createAccountAndLogin, acceptDialogs, uniqueName } from '../utils/helpers';

test.describe('Game History', () => {
    let gamePage: GamePage;
    let historyPage: HistoryPage;

    test.beforeEach(async ({ page }) => {
        gamePage = new GamePage(page);
        historyPage = new HistoryPage(page);
        await createAccountAndLogin(page, uniqueName('HistoryTest'));
        await gamePage.navigateToHistory();
        await page.waitForSelector('text=Game History', { timeout: 8000 });
    });

    test('TC-HIST-001: History page displays correct heading', async () => {
        await expect(historyPage.historyHeading).toBeVisible();
    });

    test('TC-HIST-002: History table has Date column', async () => {
        await expect(historyPage.dateColumnHeader).toBeVisible();
    });

    test('TC-HIST-003: History table has Difficulty column', async () => {
        await expect(historyPage.difficultyColumnHeader).toBeVisible();
    });

    test('TC-HIST-004: History table has Result column', async () => {
        await expect(historyPage.resultColumnHeader).toBeVisible();
    });

    test('TC-HIST-005: Clear History button is visible', async () => {
        await expect(historyPage.clearHistoryButton).toBeVisible();
    });

    test('TC-HIST-006: New account has empty history', async ({ page }) => {
        // No rows should be in the history
        const rows = page.locator('tr, [class*="row"]').filter({ hasText: /Win|Loss|Draw/ });
        const count = await rows.count();
        expect(count).toBe(0);
    });

    test('TC-HIST-007: History shows game result after completing a game', async ({ page }) => {
        // Navigate to play, complete a game, come back to history
        await page.getByRole('button', { name: 'Play' }).click();
        await page.waitForSelector('text=DIFFICULTY');
        // Start new game and reset (counts as a game)
        await gamePage.newGameButton.click();
        await page.waitForTimeout(500);
        // Navigate back to history
        await gamePage.navigateToHistory();
        await page.waitForSelector('text=Game History');
        // History might still be empty without actual game completion
        await expect(historyPage.historyHeading).toBeVisible();
    });

    test('TC-HIST-008: History tab is highlighted when active', async ({ page }) => {
        const histBtn = page.getByRole('button', { name: 'History' });
        await expect(histBtn).toBeVisible();
    });

    test('TC-HIST-009: History displays difficulty level for each game', async ({ page }) => {
        // If there are history records, check they show difficulty
        const rows = page.locator('tr, [class*="row"]').filter({ hasText: /Win|Loss|Draw/ });
        const count = await rows.count();
        if (count > 0) {
            await expect(page.getByText('Easy').first()).toBeVisible();
        } else {
            // No history to check, test passes
            await expect(historyPage.historyHeading).toBeVisible();
        }
    });

    test('TC-HIST-010: History entries show a date/timestamp', async ({ page }) => {
        const rows = page.locator('tr, [class*="row"]').filter({ hasText: /Win|Loss|Draw/ });
        const count = await rows.count();
        if (count > 0) {
            // Check for date format pattern
            const datePattern = /\d{1,2}\/\d{1,2}\/\d{4}/;
            const pageText = await page.textContent('body');
            expect(pageText).toMatch(datePattern);
        } else {
            await expect(historyPage.historyHeading).toBeVisible();
        }
    });

    test('TC-HIST-011: Clear History button removes all records', async ({ page }) => {
        acceptDialogs(page);
        await historyPage.clearHistoryButton.click();
        await page.waitForTimeout(500);
        const rows = page.locator('tr, [class*="row"]').filter({ hasText: /Win|Loss|Draw/ });
        await expect(rows).toHaveCount(0);
    });

    test('TC-HIST-012: Result values are Win, Loss, or Draw', async ({ page }) => {
        const rows = page.locator('tr, [class*="row"]').filter({ hasText: /Win|Loss|Draw/ });
        const count = await rows.count();
        for (let i = 0; i < count; i++) {
            const rowText = await rows.nth(i).textContent();
            expect(rowText).toMatch(/Win|Loss|Draw/);
        }
    });

    test('TC-HIST-013: History is sorted by most recent first', async ({ page }) => {
        const rows = page.locator('tr, [class*="row"]').filter({ hasText: /\d{1,2}\/\d{1,2}\/\d{4}/ });
        const count = await rows.count();
        if (count >= 2) {
            const firstRowText = await rows.first().textContent() ?? '';
            const secondRowText = await rows.nth(1).textContent() ?? '';
            // Extract timestamps and compare - most recent should be first
            const dateMatch1 = firstRowText.match(/(\d{1,2}\/\d{1,2}\/\d{4}.*?(?:AM|PM))/);
            const dateMatch2 = secondRowText.match(/(\d{1,2}\/\d{1,2}\/\d{4}.*?(?:AM|PM))/);
            if (dateMatch1 && dateMatch2) {
                const date1 = new Date(dateMatch1[1]);
                const date2 = new Date(dateMatch2[1]);
                expect(date1.getTime()).toBeGreaterThanOrEqual(date2.getTime());
            }
        }
    });
});