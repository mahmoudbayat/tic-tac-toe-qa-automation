import { Page, Locator, expect } from '@playwright/test';

export class GamePage {
    readonly page: Page;
    readonly playButton: Locator;
    readonly profileButton: Locator;
    readonly historyButton: Locator;
    readonly logOutButton: Locator;
    readonly difficultySelect: Locator;
    readonly statusBar: Locator;
    readonly newGameButton: Locator;
    readonly getHintButton: Locator;
    readonly resetButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.logOutButton = page.getByRole('button', { name: 'Log Out' });
        this.playButton = page.getByRole('button', { name: 'Play' });
        this.profileButton = page.getByRole('button', { name: 'Profile' });
        this.historyButton = page.getByRole('button', { name: 'History' });
        this.difficultySelect = page.locator('select, [role="combobox"]').last();
        this.statusBar = page.locator('.status, [class*="status"]').first();
        this.newGameButton = page.getByRole('button', { name: 'New Game' });
        this.getHintButton = page.getByRole('button', { name: 'Get Hint' });
        this.resetButton = page.getByRole('button', { name: 'Reset' });
    }

    cell(index: number): Locator {
        return this.page.locator('button, [role="button"], td, .cell').nth(index);
    }

    get allCells(): Locator {
        // Target grid cells specifically - adjust selector to match actual DOM
        return this.page.locator('[class*="cell"], [class*="square"], [class*="tile"]');
    }

    async clickCell(index: number) {
        await this.allCells.nth(index).click();
    }

    async assertBoardVisible() {
        await expect(this.newGameButton).toBeVisible();
        await expect(this.resetButton).toBeVisible();
    }

    async assertStatusContains(text: string) {
        await expect(this.page.getByText(text)).toBeVisible();
    }

    async startNewGame() {
        await this.newGameButton.click();
    }

    async resetGame() {
        await this.resetButton.click();
    }

    async getHint() {
        await this.getHintButton.click();
    }
    async changeDifficulty(difficulty: 'Easy' | 'Medium' | 'Hard') {
        await this.difficultySelect.selectOption(difficulty);
        // Confirm dialog if appears
        const dialog = this.page.locator('[role="dialog"]');
        const okButton = this.page.getByRole('button', { name: 'OK' });
        if (await okButton.isVisible({ timeout: 2000 }).catch(() => false)) {
            await okButton.click();
        }
    }
    async navigateToProfile() {
        await this.profileButton.click();
    }

    async navigateToHistory() {
        await this.historyButton.click();
    }
    async logOut() {
        await this.logOutButton.click();
    }
}