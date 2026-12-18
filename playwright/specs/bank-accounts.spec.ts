import { expect, test } from "../fixtures";
import { submitBankAccount } from "../pages/bank-account-form";

test("creates and soft-deletes a bank account", async ({ page, signedIn }) => {
  const bankName = "Playwright Test Bank";
  await page.getByTestId("sidenav-bankaccounts").click();
  await page.getByTestId("bankaccount-new").click();
  await expect(page).toHaveURL("/bankaccounts/new");
  await submitBankAccount(page, bankName);
  await expect(page).toHaveURL("/bankaccounts");

  const list = page.getByTestId("bankaccount-list");
  const account = list.getByTestId(/^bankaccount-list-item-/).filter({ hasText: bankName });
  await expect(account).toBeVisible();
  await account.getByTestId("bankaccount-delete").click();
  await expect(account).toContainText("(Deleted)");
  await expect(account.getByTestId("bankaccount-delete")).toBeHidden();
});
