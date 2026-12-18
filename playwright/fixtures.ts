import { expect, test as base } from "@playwright/test";
import { SignInPage } from "./pages/sign-in";
import { apiURL } from "./urls";

type SeededUser = { id: string; username: string; firstName: string; lastName: string };

export const test = base.extend<{
  seedDatabase: void;
  seededUsers: { sender: SeededUser; recipient: SeededUser };
  signIn: SignInPage;
  signedIn: void;
}>({
  seedDatabase: [
    async ({ request }, use) => {
      const response = await request.post(`${apiURL.origin}/testData/seed`);
      await expect(response, "Reset the Playwright database").toBeOK();
      await use();
    },
    { auto: true },
  ],
  seededUsers: async ({ request, seedDatabase }, use) => {
    const response = await request.get(`${apiURL.origin}/testData/users`);
    await expect(response, "Load seeded users").toBeOK();
    const { results }: { results: SeededUser[] } = await response.json();
    expect(results.length, "The suite requires two seeded users").toBeGreaterThanOrEqual(2);
    const [sender, recipient] = results;
    await use({ sender, recipient });
  },
  signIn: async ({ page }, use) => {
    await use(new SignInPage(page));
  },
  signedIn: async ({ page, signIn, seededUsers }, use) => {
    // The checked-in seed data uses the default development password.
    await signIn.open();
    await signIn.submit(seededUsers.sender.username, "s3cret");
    await expect(page).toHaveURL("/");
    await expect(page.getByTestId("sidenav-username")).toContainText(seededUsers.sender.username);
    await use();
  },
});

export { expect };
