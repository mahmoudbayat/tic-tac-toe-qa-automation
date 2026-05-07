import {test, expect} from "@playwright/test";
import {HomePage} from "../pages/HomePage";
import {GamePage} from "../pages/GamePage";
import {TEST_USER, uniqueName} from "../utils/helpers";


test.describe("Auth test", ()=>{
    let homePage: HomePage;
    let gamePage: GamePage;

    test.beforeEach(async ({page}) =>{
        homePage = new HomePage(page)
        gamePage = new GamePage(page);
        await homePage.goto()
    })


    test('test case 01 : login page loads', async ({page}) => {
        await homePage.assertPageLogin()
        await expect(page).toHaveTitle('Tic-Tac-Toe')
        await expect(homePage.createAccountButton).toBeVisible();
        await expect(homePage.loginLink).toBeVisible();
        await expect(homePage.welcomeHeading).toBeVisible();

    })

    test('test case 02: creat user correctly', async ({page}) => {
        await homePage.createAccount(TEST_USER.name)
        await expect(page.getByText(`Hello, ${TEST_USER.name}`)).toBeVisible();
    })

    test('test case 03: Create Account button is clickable', async () => {
        await expect(homePage.createAccountButton).toBeEnabled();
    });

    test('test case 04: Cannot create account with empty name', async ({ page }) => {
        await homePage.createAccountButton.click();
        // Should remain on welcome page or show error
        await expect(homePage.errorAuth).toBeVisible();
    });

    test('test case 05: "Already have an account" link is visible', async ({page}) => {
        await page.pause()
        await homePage.createAccount(TEST_USER.name)
        await gamePage.logOut()
        await homePage.createAccount(TEST_USER.name)
        await expect(homePage.duplicateAccount).toHaveText('This name is already taken. Try logging in.');
    });
    test('test case 06: Language dropdown is visible', async () => {
        await expect(homePage.languageDropdown).toBeVisible();
    });
    test('test case 07: Dark mode button is visible on welcome page', async () => {
        await expect(homePage.darkModeButton).toBeVisible();
    });

    test('test case 08: Player name input accepts special characters', async ({ page }) => {
        const specialName = 'Player_123@#@';
        await homePage.createAccount(specialName);
        await expect(page.getByText(`Hello, ${specialName}`)).toBeVisible({ timeout: 8000 });
    });
})