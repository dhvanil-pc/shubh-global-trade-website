# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\admin.spec.ts >> a product is deleted only after a second question
- Location: tests\e2e\admin.spec.ts:969:5

# Error details

```
Error: expect(page).toHaveURL(expected) failed

Expected: "http://localhost:3101/sgtadmin/products?deleted=1"
Received: "http://localhost:3101/sgtadmin/products"
Timeout:  5000ms

Call log:
  - Expect "toHaveURL" with timeout 5000ms
    2 × locator resolved to <html lang="en-IN" class="oH9hya_variable antialiased">…</html>
      - unexpected value "http://localhost:3101/sgtadmin/products/database-only-product"
    11 × locator resolved to <html lang="en-IN" class="oH9hya_variable antialiased">…</html>
       - unexpected value "http://localhost:3101/sgtadmin/products"

```

```yaml
- banner:
  - link "SGT Admin, go to the dashboard":
    - /url: /sgtadmin
    - img "Shubh Global Trade"
    - text: SGT Admin
  - navigation "Admin":
    - paragraph: Overview
    - list:
      - listitem:
        - link "Dashboard":
          - /url: /sgtadmin
      - listitem:
        - link "Enquiries 1 new":
          - /url: /sgtadmin/enquiries
    - paragraph: Catalogue
    - list:
      - listitem:
        - link "Products":
          - /url: /sgtadmin/products
        - button "Show Product Range"
      - listitem:
        - link "Categories":
          - /url: /sgtadmin/categories
      - listitem:
        - link "Services":
          - /url: /sgtadmin/services
    - paragraph: Content
    - list:
      - listitem:
        - link "Projects":
          - /url: /sgtadmin/projects
      - listitem:
        - link "Clients":
          - /url: /sgtadmin/clients
      - listitem:
        - link "FAQs":
          - /url: /sgtadmin/faqs
    - paragraph: Settings
    - list:
      - listitem:
        - link "Website Settings":
          - /url: /sgtadmin/settings
      - listitem:
        - link "SEO Settings":
          - /url: /sgtadmin/seo
  - link "View Website":
    - /url: /
  - link "Admin Admin Profile":
    - /url: /sgtadmin/profile
  - button "Sign out"
  - button "Make the menu small" [expanded]
- main:
  - heading "Products" [level=1]
  - text: The systems you sell. Turn a switch off to hide one from visitors.
  - link "Add product":
    - /url: /sgtadmin/products/new
  - searchbox "Search products"
  - combobox "Category":
    - option "All categories" [selected]
    - option "No category"
  - group "Show products":
    - button "All (1)" [pressed]
    - button "On website (1)"
    - button "Hidden (0)"
  - status
  - list:
    - listitem:
      - text: No photo yet
      - heading "Database Only Product" [level=2]:
        - link "Database Only Product":
          - /url: /sgtadmin/products/database-only-product
      - paragraph: No category
      - link "1 model of Database Only Product":
        - /url: /sgtadmin/models?product=00000000-0000-4000-8000-0000000000aa
        - text: 1 model
      - switch "Show Database Only Product on the website" [checked]
      - link "View Database Only Product on the website":
        - /url: /products/database-only-product
        - text: View
      - link "Edit Database Only Product":
        - /url: /sgtadmin/products/database-only-product
        - text: Edit
  - status:
    - paragraph: The product was deleted.
    - button "Close message"
- alert: Products | SGT Admin
```

# Test source

```ts
  878  |   await page.setViewportSize({ width: 1280, height: 780 });
  879  | 
  880  |   await page.goto(`${SITE}/sgtadmin/settings`);
  881  |   await openSections(page);
  882  |   await expect(page.getByRole("switch", { name: "Show FAQs in the menu" })).not.toBeChecked();
  883  |   await page.getByRole("switch", { name: "Show FAQs in the menu" }).click();
  884  |   await page.getByRole("switch", { name: "Show Enquiries in the menu" }).click();
  885  |   await save();
  886  |   await expect(menu.getByRole("link")).toHaveCount(10);
  887  |   expect(await readWrites(request)).toMatchObject([
  888  |     { table: "site_settings", body: { hidden_menus: ["/admin/enquiries", "/admin/faqs"] } },
  889  |     { table: "site_settings", body: { hidden_menus: [] } },
  890  |   ]);
  891  | });
  892  | 
  893  | test("the password changes only with the current one", async ({ page, request }) => {
  894  |   await signIn(page);
  895  |   await page.goto(`${SITE}/sgtadmin/profile`);
  896  |   await forgetWrites(request);
  897  |   const fill = async (current: string, next: string, repeat = next) => {
  898  |     await page.getByLabel("Current password").fill(current);
  899  |     await page.getByLabel("New password", { exact: true }).fill(next);
  900  |     await page.getByLabel("New password again").fill(repeat);
  901  |     await page.getByRole("button", { name: "Change password" }).click();
  902  |   };
  903  |   await fill("stub-only", "long enough words", "something else");
  904  |   await expect(page.getByText("This is not the same as the new password.")).toBeVisible();
  905  |   await fill("not the password", "long enough words");
  906  |   await expect(page.getByText("The current password is not correct.")).toBeVisible();
  907  |   expect(await readWrites(request)).toEqual([]);
  908  |   await fill("stub-only", "long enough words");
  909  |   await expect(page.getByText("Your password is changed.")).toBeVisible();
  910  |   expect(await readWrites(request)).toMatchObject([
  911  |     { table: "login", body: { password: "long enough words" } },
  912  |   ]);
  913  | });
  914  | 
  915  | test("products get a category on the Categories page, with Undo", async ({ page, request }) => {
  916  |   const group = { id: "00000000-0000-4000-8000-0000000000cc", name: "Test Group", slug: "test-group" };
  917  |   await request.post(CONTROL, { data: { categories: [{ ...group, description: "", sort_order: 10 }] } });
  918  |   await signIn(page);
  919  |   await page.goto(`${SITE}/sgtadmin/categories`);
  920  |   await forgetWrites(request);
  921  |   await page.getByLabel(`Category for ${PRODUCT}`).selectOption(group.name);
  922  |   await expect(page.getByText(`${PRODUCT} is now in ${group.name}.`)).toBeVisible();
  923  |   await page.getByRole("button", { name: "Undo" }).click();
  924  |   await expect(page.getByText("Changed back.")).toBeVisible();
  925  | 
  926  |   await page.getByRole("button", { name: `Manage products in ${group.name}` }).click();
  927  |   await page.getByRole("checkbox", { name: new RegExp(PRODUCT) }).check();
  928  |   await page.getByRole("button", { name: "Save products" }).click();
  929  |   await expect(page.getByText(`${group.name} now has 1 product.`)).toBeVisible();
  930  |   expect((await readWrites(request)).map((write) => write.body)).toEqual([
  931  |     { category_id: group.id },
  932  |     { category_id: null },
  933  |     { category_id: group.id },
  934  |   ]);
  935  | });
  936  | 
  937  | test("editing shows a preview, warns about unsaved changes and saves", async ({ page, request }) => {
  938  |   await signIn(page);
  939  |   await page.goto(`${SITE}${EDIT}`);
  940  |   await forgetWrites(request);
  941  |   const preview = page.getByRole("region", { name: "Live Preview" });
  942  |   await expect(preview).toContainText("On website");
  943  |   await page.getByLabel("Name of the product").fill("Renamed Product");
  944  |   await expect(preview).toContainText("Renamed Product");
  945  |   // What is typed is not what visitors see yet, and the preview says so.
  946  |   await expect(preview).toContainText("Not saved yet");
  947  | 
  948  |   const question = page.getByRole("alertdialog", { name: "Leave without saving?" });
  949  |   await page.getByRole("link", { name: "All products" }).click();
  950  |   await question.getByRole("button", { name: "Stay on this page" }).click();
  951  |   await expect(question).toBeHidden();
  952  |   await expect(page).toHaveURL(`${SITE}/sgtadmin/products/database-only-product`);
  953  | 
  954  |   await page.getByLabel("Subtitle").fill("");
  955  |   await page.getByRole("button", { name: "Save changes" }).click();
  956  |   await expect(page.getByText("Not saved yet. Please check: Subtitle.")).toBeVisible();
  957  |   await page.getByLabel("Subtitle").fill("A new description.");
  958  |   await page.getByRole("button", { name: "Save changes" }).click();
  959  |   await expect(page.getByText("Saved. Visitors see the new version now.")).toBeVisible();
  960  |   const writes = await readWrites(request);
  961  |   expect(writes).toMatchObject([
  962  |     { method: "PATCH", table: "products", body: { name: "Renamed Product", slug: "database-only-product" } },
  963  |   ]);
  964  |   // The words in Google belong to SEO Settings: not in this form, and not touched by saving it.
  965  |   await expect(page.getByText("Title in Google")).toHaveCount(0);
  966  |   expect(JSON.stringify(writes)).not.toContain("seo_");
  967  | });
  968  | 
  969  | test("a product is deleted only after a second question", async ({ page, request }) => {
  970  |   await signIn(page);
  971  |   await page.goto(`${SITE}${EDIT}`);
  972  |   await forgetWrites(request);
  973  |   await page.getByRole("button", { name: "Delete product" }).click();
  974  |   await page.getByRole("button", { name: "Keep it" }).click();
  975  |   expect(await readWrites(request)).toEqual([]);
  976  |   await page.getByRole("button", { name: "Delete product" }).click();
  977  |   await page.getByRole("button", { name: "Yes, delete it" }).click();
> 978  |   await expect(page).toHaveURL(`${SITE}/sgtadmin/products?deleted=1`);
       |                      ^ Error: expect(page).toHaveURL(expected) failed
  979  |   await expect(page.getByText("The product was deleted.")).toBeVisible();
  980  |   expect(await readWrites(request)).toMatchObject([{ method: "DELETE", table: "products" }]);
  981  | });
  982  | 
  983  | const ai = (request: APIRequestContext, answer: unknown, status = 200, reason = "") =>
  984  |   request.post(CONTROL, {
  985  |     data: {
  986  |       ai: { status, reason, answer: typeof answer === "string" ? answer : JSON.stringify(answer) },
  987  |       aiRequests: [],
  988  |     },
  989  |   });
  990  | const readAiRequests = async (request: APIRequestContext) =>
  991  |   (await (await request.get(CONTROL)).json()).aiRequests as {
  992  |     key: string;
  993  |     body: { input: string; model: string; store: boolean };
  994  |   }[];
  995  | 
  996  | test("Write with AI shows its texts first, names what it added, and saves nothing", async ({
  997  |   page,
  998  |   request,
  999  | }) => {
  1000 |   await signIn(page);
  1001 |   await page.goto(`${SITE}${EDIT}`);
  1002 |   await forgetWrites(request);
  1003 |   await ai(request, {
  1004 |     shortDescription: "RO plant for hotels, 500 LPH.",
  1005 |     description: "Purifies 500 LPH (litres per hour).\n\n\nIt has a 2-year warranty.",
  1006 |   });
  1007 |   const short = page.getByRole("textbox", { name: "Subtitle" });
  1008 |   const full = page.getByLabel("Product Overview");
  1009 | 
  1010 |   await page.getByRole("button", { name: "Write with AI" }).click();
  1011 |   const words = page.getByLabel("Tell us about the product in a few words");
  1012 |   await expect(words).toBeFocused();
  1013 |   const problems = async () => (await new AxeBuilder({ page }).analyze()).violations.map(({ id }) => id);
  1014 |   expect(await problems()).toEqual([]);
  1015 |   await words.fill("call Ramesh 98765 43210");
  1016 |   await page.getByRole("button", { name: "Write text" }).click();
  1017 |   await expect(page.getByText("Take out the phone number or email address first.")).toBeVisible();
  1018 |   expect(await readAiRequests(request)).toEqual([]);
  1019 | 
  1020 |   await words.fill("હોટલ માટે RO plant, ૫૦૦ LPH");
  1021 |   await page.getByRole("button", { name: "Write text" }).click();
  1022 |   // First the owner reads. A text with something the owner did not say, or in place of another, is not ticked.
  1023 |   const review = page.getByRole("group", { name: "Choose what to use" });
  1024 |   await expect(review.getByText("Use it only if it is true: 2-year, warranty")).toBeVisible();
  1025 |   await expect(review.getByText("Now: Exists only in the test database.")).toBeVisible();
  1026 |   for (const box of await review.getByRole("checkbox").all()) await expect(box).not.toBeChecked();
  1027 |   await expect(review.getByRole("button", { name: "Use the ticked texts" })).toBeDisabled();
  1028 |   await expect(short).toHaveValue("Exists only in the test database.");
  1029 |   expect(await problems()).toEqual([]);
  1030 |   await review.getByRole("checkbox", { name: "Use the new Subtitle" }).check();
  1031 |   await review.getByRole("checkbox", { name: "Use the new Overview" }).check();
  1032 |   await review.getByRole("button", { name: "Use 2 texts" }).click();
  1033 |   await expect(page.getByText("2 texts were filled in. Read it, then save.")).toBeVisible();
  1034 |   expect(await problems()).toEqual([]);
  1035 |   await expect(words).toBeHidden();
  1036 |   await expect(short).toHaveValue("RO plant for hotels, 500 LPH.");
  1037 |   await expect(full).toHaveValue("Purifies 500 LPH (litres per hour).\n\nIt has a 2-year warranty.");
  1038 | 
  1039 |   const [sent] = await readAiRequests(request);
  1040 |   expect(sent.key).toBe("ai-stub");
  1041 |   expect(sent.body).toMatchObject({ model: "gemini-3.5-flash-lite", store: false });
  1042 |   expect(sent.body.input).toContain("હોટલ માટે RO plant");
  1043 |   expect(sent.body.input).toContain("Name: Database Only Product");
  1044 |   expect(JSON.stringify(sent.body)).not.toContain("Visitor");
  1045 | 
  1046 |   await page.getByRole("button", { name: "Undo" }).click();
  1047 |   await expect(page.getByText("Read it, then save.")).toBeHidden();
  1048 |   await expect(short).toHaveValue("Exists only in the test database.");
  1049 |   await expect(full).toHaveValue("");
  1050 |   expect(await readWrites(request)).toEqual([]);
  1051 | });
  1052 | 
  1053 | test("Write with AI answers a question, and the message goes when it is saved", async ({ page, request }) => {
  1054 |   await signIn(page);
  1055 |   await page.goto(`${SITE}/sgtadmin/faqs/new`);
  1056 |   await ai(request, { shortAnswer: "Yes, we do.", details: "We test the water at your place." });
  1057 |   await page.getByLabel("Question", { exact: true }).fill("Do you test water?");
  1058 |   await page.getByRole("button", { name: "Write with AI" }).click();
  1059 |   await page.getByRole("button", { name: "Write text" }).click();
  1060 |   await expect(page.getByText("Write a few words first.")).toBeVisible();
  1061 |   expect(await readAiRequests(request)).toEqual([]);
  1062 | 
  1063 |   await page.getByLabel("Your answer in a few words").fill("yes, at your place");
  1064 |   await page.getByRole("button", { name: "Write text" }).click();
  1065 |   await page.getByRole("button", { name: "Use this text" }).click();
  1066 |   await expect(page.getByLabel("Answer", { exact: true })).toHaveValue(
  1067 |     "Yes, we do.\n\nWe test the water at your place.",
  1068 |   );
  1069 |   const message = page.getByText("Read it, then save.");
  1070 |   await expect(message).toBeVisible();
  1071 |   await forgetWrites(request);
  1072 |   await page.getByRole("button", { name: "Add question" }).click();
  1073 |   await expect(message).toBeHidden();
  1074 |   await expect(page).toHaveURL(/sgtadmin\/faqs\?added=/);
  1075 |   expect(await readWrites(request)).toMatchObject([
  1076 |     { method: "POST", table: "faqs", body: { answer: "Yes, we do.\n\nWe test the water at your place." } },
  1077 |   ]);
  1078 | });
```