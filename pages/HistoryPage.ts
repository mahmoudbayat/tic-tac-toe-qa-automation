import { Page, Locator, expect } from '@playwright/test';

export class HistoryPage {
    readonly page: Page;
    readonly historyHeading: Locator;
    readonly dateColumnHeader: Locator;
    readonly difficultyColumnHeader: Locator;
    readonly resultColumnHeader: Locator;
    readonly clearHistoryButton: Locator;
    readonly historyRows: Locator;

    constructor(page: Page) {
        this.page = page;
        this.historyHeading = page.getByRole('heading', { name: 'Game History' });
        this.dateColumnHeader = page.getByText('DATE');
        this.difficultyColumnHeader = page.getByText('DIFFICULTY');
        this.resultColumnHeader = page.getByText('RESULT');
        this.clearHistoryButton = page.getByRole('button', { name: 'Clear History' });
        this.historyRows = page.locator('tr, [class*="row"]').filter({ hasText: /Win|Loss|Draw/ });
    }

    async assertHistoryVisible() {
        await expect(this.historyHeading).toBeVisible();
        await expect(this.dateColumnHeader).toBeVisible();
        await expect(this.difficultyColumnHeader).toBeVisible();
        await expect(this.resultColumnHeader).toBeVisible();
    }

    async clearHistory() {
        await this.clearHistoryButton.click();
    }

    async assertRowCount(count: number) {
        await expect(this.historyRows).toHaveCount(count);
    }

    async assertHistoryContains(result: 'Win' | 'Loss' | 'Draw') {
        await expect(this.page.getByText(result).first()).toBeVisible();
    }

    async getRowCount(): Promise<number> {
        return await this.historyRows.count();
    }
}