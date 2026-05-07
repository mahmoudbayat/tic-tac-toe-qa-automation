import {Page, Locator, expect} from "@playwright/test";


export class HomePage {
    readonly page: Page;
    readonly pageTitle: Locator;
    readonly welcomeHeading: Locator;
    readonly createAccountButton: Locator;
    readonly loginLink: Locator;
    readonly languageDropdown: Locator;
    readonly darkModeButton: Locator;
    readonly playerNameInput: Locator;
    readonly errorAuth : Locator;
    readonly duplicateAccount : Locator;
    constructor(page: Page) {
        this.page = page;
        this.pageTitle = page.getByRole('heading', { name: 'Tic-Tac-Toe' }).first();
        this.welcomeHeading = page.getByRole("heading", { name: "Welcome" });
        this.createAccountButton = page.getByRole("button", { name: "Create Account" });
        this.loginLink = page.getByRole('button', { name: 'Already have an account? Log in' });
        this.languageDropdown = page.getByRole('combobox');
        this.darkModeButton = page.getByRole('button', { name: 'Dark' })
        this.playerNameInput = page.getByPlaceholder('e.g. Sara')
        this.errorAuth = page.getByText('Please enter a name.')
        this.duplicateAccount = page.getByText('This name is already taken. Try logging in.')
    }

    async goto(){
        await this.page.goto('index.html')
        await this.page.waitForLoadState('networkidle');
    }

    async createAccount(name: string){
        await this.playerNameInput.fill(name)
        await this.createAccountButton.click()
    }

    async assertPageLogin(){
        await expect(this.pageTitle).toBeVisible()
        await expect(this.welcomeHeading).toBeVisible()
        await expect(this.createAccountButton).toBeVisible()
    }

    async assertValidationError(){
        await expect(this.errorAuth).toBeVisible()
    }
}

