import {Page} from "@playwright/test";
import {HomePage} from "../pages/HomePage";

export const TEST_USER = {
    name :  'TEST_USER',
    updatedName : 'TEST_UPDATED_NAME',
}


export async function createAccountAndLogin(page: Page, name = TEST_USER.name) {
    const welcomePage = new HomePage(page);
    await welcomePage.goto();
    await welcomePage.createAccount(name);
    // Wait for game page to load
    await page.waitForSelector('text=DIFFICULTY', { timeout: 10000 });
}

/**
 * Accepts a browser confirm/alert dialog automatically.
 */
export function acceptDialogs(page: Page) {
    page.on('dialog', async (dialog) => {
        await dialog.accept();
    });
}

/**
 * Dismisses a browser confirm/alert dialog automatically.
 */
export function dismissDialogs(page: Page) {
    page.on('dialog', async (dialog) => {
        await dialog.dismiss();
    });
}
export function uniqueName(base = 'Player'){
    return `${base}-${Date.now()}`;

}