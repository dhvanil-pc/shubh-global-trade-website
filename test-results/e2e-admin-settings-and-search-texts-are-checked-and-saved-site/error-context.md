# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\admin.spec.ts >> settings and search texts are checked and saved
- Location: tests\e2e\admin.spec.ts:750:5

# Error details

```
Error: expect(locator).toBeFocused() failed

Locator:  getByLabel('Main phone number')
Expected: focused
Received: inactive
Timeout:  5000ms

Call log:
  - Expect "toBeFocused" getByLabel('Main phone number') with timeout 5000ms
  - waiting for getByLabel('Main phone number')
    14 × locator resolved to <input type="tel" id="phone" name="phone" data-slot="input" aria-invalid="true" aria-required="true" placeholder="Example: 98988 17740" aria-describedby="phone-hint phone-error" class="w-full min-w-0 rounded-control border border-input bg-white px-3 text-base text-ink transition-colors duration-150 placeholder:text-slate hover:border-slate disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:bg-error-soft h-(--field-height,3rem)"/>
       - unexpected value "inactive"

```

```yaml
- textbox "Main phone number" [invalid]:
  - /placeholder: "Example: 98988 17740"
  - text: "123"
```

# Test source

```ts
  665 |       [
  666 |         row.getByRole("heading", { name: "Visitor 03" }),
  667 |         row.getByLabel("Status of Visitor 03"),
  668 |         call,
  669 |         row.getByRole("link", { name: /^WhatsApp/ }),
  670 |       ].map(async (part) => (await part.boundingBox())!),
  671 |     );
  672 |     for (const [index, one] of parts.entries())
  673 |       for (const other of parts.slice(index + 1)) {
  674 |         const isApart =
  675 |           one.x + one.width <= other.x ||
  676 |           other.x + other.width <= one.x ||
  677 |           one.y + one.height <= other.y ||
  678 |           other.y + other.height <= one.y;
  679 |         expect(isApart, `${width}`).toBe(true);
  680 |       }
  681 |     const smallest = Math.min(...parts.slice(1).flatMap((part) => [part.width, part.height]));
  682 |     expect(smallest, `${width}`).toBeGreaterThanOrEqual(width < 1024 ? 44 : 36);
  683 |   }
  684 |   // Everywhere else the row opens the enquiry.
  685 |   const whole = (await row.boundingBox())!;
  686 |   await page.mouse.click(whole.x + 30, whole.y + whole.height - 5);
  687 |   await expect(page.getByRole("dialog", { name: "Visitor 03" })).toBeVisible();
  688 | 
  689 |   // The person who is waiting is on the first screen of the dashboard, also on a phone with a low window.
  690 |   await page.setViewportSize({ width: 390, height: 664 });
  691 |   await page.goto(`${SITE}/sgtadmin`);
  692 |   const first = (await main.getByRole("link", { name: "Call Visitor 01, +91 98765 43200" }).boundingBox())!;
  693 |   const bar = (await page.getByRole("navigation", { name: "Admin" }).boundingBox())!;
  694 |   expect(first.y + first.height).toBeLessThan(bar.y);
  695 | });
  696 | 
  697 | test("projects, clients and questions are saved", async ({ page, request }) => {
  698 |   await signIn(page);
  699 |   await forgetWrites(request);
  700 |   await page.goto(`${SITE}/sgtadmin/projects/new`);
  701 |   await page.getByRole("button", { name: "Add project" }).click();
  702 |   await expect(page.getByText("Add a photo.")).toBeVisible();
  703 |   await page.locator('input[type="file"]').setInputFiles("public/images/projects/pool-filter-valves.webp");
  704 |   await page.getByLabel("What does this photo show?").fill("Pool filter with red handles");
  705 |   await page.getByLabel("First line, in large letters").fill("Pool filter");
  706 |   await page.getByLabel("What you installed").fill("Two filter vessels");
  707 |   await page.getByRole("button", { name: "Add a new group" }).click();
  708 |   await expect(page.getByLabel("Name of the new group")).toBeFocused();
  709 |   await page.getByLabel("Name of the new group").fill("Pools");
  710 |   await page.getByLabel("Which part must stay in view?").selectOption("The top");
  711 |   await page.getByRole("button", { name: "Add project" }).click();
  712 |   await expect(page).toHaveURL(/\/sgtadmin\/projects\?/);
  713 | 
  714 |   await page.goto(`${SITE}/sgtadmin/clients/${ID}b2`);
  715 |   await page.getByLabel("Name of the client").fill("Renamed Client");
  716 |   await page.getByRole("button", { name: "Save changes" }).click();
  717 |   await expect(page.getByText("Saved.")).toBeVisible();
  718 | 
  719 |   await page.goto(`${SITE}/sgtadmin/faqs/${ID}b3`);
  720 |   await page.getByLabel("Page", { exact: true }).selectOption(PRODUCT);
  721 |   await page.getByLabel("Words of the link").fill("See this product");
  722 |   await page.getByRole("button", { name: "Save changes" }).click();
  723 |   await expect(page.getByText("Saved.")).toBeVisible();
  724 | 
  725 |   expect(await readWrites(request)).toMatchObject([
  726 |     {
  727 |       method: "POST",
  728 |       table: "projects",
  729 |       body: {
  730 |         headline: "Pool filter",
  731 |         group_name: "Pools",
  732 |         focus: "50% 0%",
  733 |         product_id: null,
  734 |         image: { alt: "Pool filter with red handles", width: 885, height: 590 },
  735 |       },
  736 |     },
  737 |     {
  738 |       method: "PATCH",
  739 |       table: "clients",
  740 |       body: { name: "Renamed Client", logo: { alt: "Renamed Client logo" } },
  741 |     },
  742 |     {
  743 |       method: "PATCH",
  744 |       table: "faqs",
  745 |       body: { link_href: "/products/database-only-product", link_label: "See this product" },
  746 |     },
  747 |   ]);
  748 | });
  749 | 
  750 | test("settings and search texts are checked and saved", async ({ page, request }) => {
  751 |   await signIn(page);
  752 |   await forgetWrites(request);
  753 |   await page.goto(`${SITE}/sgtadmin/settings`);
  754 |   // Every section starts closed.
  755 |   await expect(page.locator("form details")).toHaveCount(6);
  756 |   await expect(page.locator("form details[open]")).toHaveCount(0);
  757 |   await openSections(page);
  758 |   await expect(page.getByLabel("Main phone number")).toHaveValue("+91 98000 00001");
  759 |   await page.getByLabel("Main phone number").fill("123");
  760 |   await page.getByText("Contact Details", { exact: true }).click();
  761 |   await expect(page.getByLabel("Main phone number")).toBeHidden();
  762 |   await page.getByRole("button", { name: "Save changes" }).click();
  763 |   // The section with the mistake opens, and the box is ready to be corrected.
  764 |   await expect(page.getByText("Enter a valid phone number")).toBeVisible();
> 765 |   await expect(page.getByLabel("Main phone number")).toBeFocused();
      |                                                      ^ Error: expect(locator).toBeFocused() failed
  766 |   await page.getByLabel("Main phone number").fill("98000 00009");
  767 |   const box = (number: number) => page.getByLabel(`Email address ${number}`, { exact: true });
  768 |   const addEmail = page.getByRole("button", { name: "Add email" });
  769 |   await expect(box(1)).toHaveValue("inbox@example.com");
  770 |   await expect(box(2)).toHaveValue("second@example.com");
  771 |   // Three at most: then the button makes way for a sentence.
  772 |   await addEmail.click();
  773 |   await expect(box(3)).toBeFocused();
  774 |   await expect(addEmail).toBeHidden();
  775 |   await expect(page.getByText("You can add up to 3 email addresses.")).toBeVisible();
  776 |   await box(2).fill("not an address");
  777 |   await page.getByRole("button", { name: "Save changes" }).click();
  778 |   await expect(page.getByText("Enter a valid email address.")).toBeVisible();
  779 |   await page.getByRole("button", { name: "Remove email address 1" }).click();
  780 |   await expect(box(1)).toHaveValue("not an address");
  781 |   await box(1).fill("Owner@example.com");
  782 |   await box(2).fill("sales@example.com");
  783 |   await addEmail.click();
  784 |   await page.getByRole("switch", { name: "Open on Tuesday" }).click();
  785 |   await page.getByLabel("Tuesday, closing time").fill("13:00");
  786 |   await page.getByRole("button", { name: "Save changes" }).click();
  787 |   await expect(page.getByText("The whole website shows the new details now.")).toBeVisible();
  788 | 
  789 |   await page.goto(`${SITE}/sgtadmin/seo`);
  790 |   await page.getByRole("button", { name: "Edit About" }).click();
  791 |   await expect(page.getByLabel("Title in Google")).toHaveValue("Database about title");
  792 |   await page.getByLabel("Title in Google").fill("New about title");
  793 |   await page.getByRole("button", { name: "Save changes" }).click();
  794 |   await expect(page.getByText("About is saved.")).toBeVisible();
  795 | 
  796 |   expect(await readWrites(request)).toMatchObject([
  797 |     {
  798 |       table: "site_settings",
  799 |       body: {
  800 |         phone: "+919800000009",
  801 |         inquiry_emails: ["owner@example.com", "sales@example.com"],
  802 |         hours: {
  803 |           Monday: { opens: "10:00", closes: "17:00" },
  804 |           Tuesday: { opens: "10:00", closes: "13:00" },
  805 |           Sunday: null,
  806 |         },
  807 |       },
  808 |     },
  809 |     { table: "page_seo", body: { path: "/about", title: "New about title" } },
  810 |   ]);
  811 | });
  812 | 
  813 | test("SEO Settings: words of a product, and the codes of Google and Bing", async ({ page, request }) => {
  814 |   await signIn(page);
  815 |   await forgetWrites(request);
  816 |   await page.goto(`${SITE}/sgtadmin/seo`);
  817 |   const parts = page.getByRole("group", { name: "What to change" });
  818 |   await parts.getByRole("button", { name: "Services" }).click();
  819 |   await expect(page.getByText("There are no services yet.")).toBeVisible();
  820 |   await parts.getByRole("button", { name: "Products" }).click();
  821 |   await page.getByRole("button", { name: /^Edit / }).click();
  822 |   const title = page.getByLabel("Title in Google");
  823 |   const preview = page.getByRole("region", { name: "Live Preview" });
  824 |   // A long title is allowed, with a word of advice. Only a very long one is refused.
  825 |   await title.fill("x".repeat(71));
  826 |   await expect(page.getByText("Long. Google may cut it off")).toBeVisible();
  827 |   await title.fill("x".repeat(201));
  828 |   await page.getByRole("button", { name: "Save changes" }).click();
  829 |   await expect(page.getByText("Too long. Use 200 letters or fewer.")).toBeVisible();
  830 |   await title.fill("RO plant in Gandhinagar");
  831 |   await expect(preview.getByText("RO plant in Gandhinagar")).toHaveCount(2);
  832 |   await page.getByLabel("Text in Google").fill("");
  833 |   await expect(preview.getByText("Exists only in the test database.")).toHaveCount(2);
  834 |   await page.getByRole("button", { name: "Save changes" }).click();
  835 |   await expect(page.getByText(/ is saved\.$/)).toBeVisible();
  836 | 
  837 |   await parts.getByRole("button", { name: "Website" }).click();
  838 |   await page.getByLabel("Google code").fill("not a code");
  839 |   await page.getByRole("button", { name: "Save changes" }).click();
  840 |   await expect(page.getByText(/This is not a Google code/)).toBeVisible();
  841 |   // Another part of the page would lose the code, so it asks.
  842 |   await parts.getByRole("button", { name: "Pages" }).click();
  843 |   await page.getByRole("button", { name: "Stay on this page" }).click();
  844 |   const code = "abcdefghijklmnopqrstuvwxyz0123456789ABCDEFG";
  845 |   await page.getByLabel("Google code").fill(`<meta name="google-site-verification" content="${code}" />`);
  846 |   await page.getByRole("button", { name: "Save changes" }).click();
  847 |   await expect(page.getByText("Saved. New links use it now.")).toBeVisible();
  848 | 
  849 |   expect(await readWrites(request)).toMatchObject([
  850 |     { table: "products", body: { seo_title: "RO plant in Gandhinagar", seo_description: null } },
  851 |     { table: "site_settings", body: { share_image: null, google_code: code, bing_code: null } },
  852 |   ]);
  853 | });
  854 | 
  855 | test("menus are hidden and shown under Website Settings", async ({ page, request }) => {
  856 |   await signIn(page);
  857 |   await forgetWrites(request);
  858 |   await page.goto(`${SITE}/sgtadmin/settings`);
  859 |   await openSections(page);
  860 |   const menu = page.getByRole("navigation", { name: "Admin" });
  861 |   const save = async () => {
  862 |     await page.getByRole("button", { name: "Save changes" }).click();
  863 |     await expect(page.getByText("The whole website shows the new details now.")).toBeVisible();
  864 |   };
  865 |   await expect(menu.getByRole("link")).toHaveCount(10);
```