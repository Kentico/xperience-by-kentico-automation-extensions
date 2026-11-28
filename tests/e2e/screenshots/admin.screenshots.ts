import { test } from "@playwright/test";
import { StepRegistryPage } from "../admin/stepRegistryPage";
import { capture } from "../shared/screenshot";

// README screenshots of this repository's administration UI, starting signed in. Drive them through
// the page objects the tests use.
test("automation process Step registry tab", async ({ page }) => {
  const registry = new StepRegistryPage(page);

  await registry.gotoViaNavigation();
  await registry.expectLoaded();

  await capture(page, "admin-step-registry", { fullHeight: 3000 });
});
