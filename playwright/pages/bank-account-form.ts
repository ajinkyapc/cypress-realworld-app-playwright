import type { Page } from "@playwright/test";

export async function submitBankAccount(page: Page, bankName: string) {
  const form = page.getByTestId("bankaccount-form");
  await form.getByTestId("bankaccount-bankName-input").locator("input").fill(bankName);
  await form.getByTestId("bankaccount-routingNumber-input").locator("input").fill("987654321");
  await form.getByTestId("bankaccount-accountNumber-input").locator("input").fill("123456789");
  await form.getByTestId("bankaccount-submit").click();
}
