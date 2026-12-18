import { expect, test } from "../fixtures";

for (const transaction of [
  { type: "payment", confirmation: "Paid", note: "Playwright lunch payment" },
  { type: "request", confirmation: "Requested", note: "Playwright lunch request" },
]) {
  test(`submits a ${transaction.type} and shows it in the personal feed`, async ({
    page,
    signedIn,
    seededUsers,
  }) => {
    const { recipient } = seededUsers;
    await page.getByTestId("nav-top-new-transaction").click();
    await page.getByTestId("user-list-search-input").fill(recipient.username);
    await page.getByTestId(`user-list-item-${recipient.id}`).click();
    await page.getByTestId("transaction-create-amount-input").locator("input").fill("5");
    await page
      .getByTestId("transaction-create-description-input")
      .locator("input")
      .fill(transaction.note);
    await page.getByTestId(`transaction-create-submit-${transaction.type}`).click();

    await expect(
      page.getByText(`${transaction.confirmation} $5.00 for ${transaction.note}`, { exact: true })
    ).toBeVisible();
    await page.getByTestId("new-transaction-return-to-transactions").click();
    await page.getByTestId("nav-personal-tab").click();
    await expect(page).toHaveURL("/personal");
    const item = page.getByTestId(/^transaction-item-/).filter({ hasText: transaction.note });
    await expect(item).toContainText(`${recipient.firstName} ${recipient.lastName}`);
  });
}
