import { Page, Locator, expect } from '@playwright/test';

export class ProfilePage {
    readonly page: Page;
    readonly profileHeading: Locator;
    readonly displayNameInput: Locator;
    readonly saveChangesButton: Locator;
    readonly deleteAccountButton: Locator;
    readonly createdDate: Locator;
    readonly winCount: Locator;
    readonly lossCount: Locator;
    readonly drawCount: Locator;

    constructor(page: Page) {
        this.page = page;
        this.profileHeading = page.getByRole('heading', { name: 'Your Profile' });
        this.displayNameInput = page.locator('input[type="text"]').first();
        this.saveChangesButton = page.getByRole('button', { name: 'Save Changes' });
        this.deleteAccountButton = page.getByRole('button', { name: 'Delete Account' });
        this.createdDate = page.locator('tr, .stat-row').filter({ hasText: 'Created' });
        this.winCount = page.locator('tr, .stat-row').filter({ hasText: 'Win' });
        this.lossCount = page.locator('tr, .stat-row').filter({ hasText: 'Loss' });
        this.drawCount = page.locator('tr, .stat-row').filter({ hasText: 'Draw' });
    }
    async updateDisplayName(newName: string) {
        await this.displayNameInput.clear();
        await this.displayNameInput.fill(newName);
        await this.saveChangesButton.click();
    }

    async deleteAccount() {
        await this.deleteAccountButton.click();
        // Confirm dialog
        await this.page.getByRole('button', { name: 'OK' }).click();
    }

    async assertProfileVisible() {
        await expect(this.profileHeading).toBeVisible();
        await expect(this.displayNameInput).toBeVisible();
        await expect(this.saveChangesButton).toBeVisible();
        await expect(this.deleteAccountButton).toBeVisible();
    }

    async assertStatsVisible() {
        await expect(this.page.getByText('Created')).toBeVisible();
        await expect(this.page.getByText('Win')).toBeVisible();
        await expect(this.page.getByText('Loss')).toBeVisible();
        await expect(this.page.getByText('Draw')).toBeVisible();
    }
}