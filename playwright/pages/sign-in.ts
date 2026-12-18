import type { Page } from "@playwright/test";

export class SignInPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto("/signin");
  }

  async submit(username: string, password: string) {
    await this.page.getByTestId("signin-username").locator("input").fill(username);
    await this.page.getByTestId("signin-password").locator("input").fill(password);
    await this.page.getByTestId("signin-submit").click();
  }
}
