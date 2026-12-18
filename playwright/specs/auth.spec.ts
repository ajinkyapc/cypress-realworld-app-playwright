import { expect, test } from "../fixtures";
import { submitBankAccount } from "../pages/bank-account-form";

test("redirects a signed-out visitor from the personal feed to sign-in", async ({ page }) => {
  await page.goto("/personal");
  await expect(page).toHaveURL("/signin");
  await expect(page.getByTestId("signin-submit")).toBeVisible();
});

test("rejects an incorrect password", async ({ page, signIn, seededUsers }) => {
  await signIn.open();
  await signIn.submit(seededUsers.sender.username, "incorrect-password");
  await expect(page.getByTestId("signin-error")).toHaveText("Username or password is invalid");
  await expect(page).toHaveURL("/signin");
});

test("signs out and protects the personal feed again", async ({ page, signedIn }) => {
  await page.getByTestId("sidenav-signout").click();
  await expect(page).toHaveURL("/signin");

  await page.goto("/personal");
  await expect(page).toHaveURL("/signin");
  await expect(page.getByTestId("signin-submit")).toBeVisible();
});

test("registers a user and completes bank account onboarding", async ({ page, signIn }) => {
  const username = "playwright-visitor";
  const password = "playwright-password";
  await page.goto("/signup");
  await expect(page.getByTestId("signup-title")).toBeVisible();
  await page.getByTestId("signup-first-name").locator("input").fill("Taylor");
  await page.getByTestId("signup-last-name").locator("input").fill("Rivera");
  await page.getByTestId("signup-username").locator("input").fill(username);
  await page.getByTestId("signup-password").locator("input").fill(password);
  await page.getByTestId("signup-confirmPassword").locator("input").fill(password);
  await page.getByTestId("signup-submit").click();
  await expect(page).toHaveURL("/signin");

  await signIn.submit(username, password);
  const dialog = page.getByTestId("user-onboarding-dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByTestId("user-onboarding-next").click();
  await expect(dialog.getByTestId("user-onboarding-dialog-title")).toHaveText(
    "Create Bank Account"
  );
  await submitBankAccount(page, "Onboarding Bank");
  await expect(dialog.getByTestId("user-onboarding-dialog-title")).toHaveText("Finished");
  await dialog.getByTestId("user-onboarding-next").click();
  await expect(dialog).toBeHidden();
  await expect(page.getByTestId("transaction-list")).toBeVisible();
  await page.getByTestId("sidenav-bankaccounts").click();
  await expect(page.getByTestId("bankaccount-list")).toContainText("Onboarding Bank");
});
