# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\round-trip.spec.ts >> settings, words in Google and an enquiry travel both ways
- Location: tests\e2e\round-trip.spec.ts:229:5

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Your message was sent')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('Your message was sent') with timeout 5000ms
  - waiting for getByText('Your message was sent')

```

```yaml
- link "Skip to content":
  - /url: "#main"
- complementary "Contact details":
  - link "1 Test Road, Testnagar":
    - /url: https://www.google.com/maps/search/?api=1&query=1%20Test%20Road%2C%20Testnagar%2C%20Gujarat%20382421
  - link "+91 98000 00055":
    - /url: tel:+919800000055
- banner:
  - link "Database Water Company, home":
    - /url: /
    - img "Database Water Company"
  - navigation "Main":
    - list:
      - listitem:
        - link "Products":
          - /url: /products
      - listitem:
        - link "Services":
          - /url: /services
      - listitem:
        - link "Projects":
          - /url: /projects
      - listitem:
        - link "About":
          - /url: /about
      - listitem:
        - link "Contact":
          - /url: /contact
  - link "Request a quote":
    - /url: /request-a-quote
- main:
  - navigation "Breadcrumb":
    - list:
      - listitem:
        - link "Home":
          - /url: /
      - listitem: Contact
  - heading "Contact Database Water Company" [level=1]
  - paragraph: Call, message us on WhatsApp or send the form. You can also visit our shop in 1 Test Road, Testnagar.
  - link "Call +91 98000 00055":
    - /url: tel:+919800000055
  - link "WhatsApp us (opens WhatsApp)":
    - /url: https://wa.me/919800000002?text=Hello
  - region "Send us a message":
    - heading "Send us a message" [level=2]
    - text: Name
    - textbox "Name": Round Trip Person
    - text: Phone number
    - textbox "Phone number": 98765 43210
    - text: Email address (optional)
    - textbox "Email address (optional)"
    - text: How can we help?
    - textbox "How can we help?": Please call me.
    - alert:
      - paragraph: Your message was not sent
      - paragraph: Too many messages were sent from this connection. Please wait and try again, or call +91 98000 00055.
      - link "Call +91 98000 00055":
        - /url: tel:+919800000055
      - link "WhatsApp us (opens WhatsApp)":
        - /url: https://wa.me/919800000002?text=Hello
    - paragraph:
      - text: We use these details only to answer your enquiry. See our
      - link "privacy policy":
        - /url: /privacy
      - text: .
    - button "Send message"
  - region "Contact details":
    - heading "Contact details" [level=2]
    - term: Call us
    - definition:
      - link "+91 98000 00055":
        - /url: tel:+919800000055
    - term: Email
    - definition:
      - link "hello@example.com":
        - /url: mailto:hello@example.com
    - term: Visit our shop
    - definition:
      - text: 1 Test Road, Testnagar, Gujarat 382421
      - link "Get directions":
        - /url: https://www.google.com/maps/search/?api=1&query=1%20Test%20Road%2C%20Testnagar%2C%20Gujarat%20382421
    - term: When we are open
    - definition:
      - paragraph: Monday 10:00 AM to 5:00 PM
      - paragraph: Tuesday to Sunday Closed
- contentinfo:
  - img "Database Water Company"
  - paragraph: RO plants, water softeners and pressure pumps for Gandhinagar, Ahmedabad and Gujarat. GeM registered seller.
  - list:
    - listitem:
      - link "WhatsApp":
        - /url: https://wa.me/919800000002?text=Hello
  - navigation "Footer":
    - heading "Pages" [level=2]
    - list:
      - listitem:
        - link "Home":
          - /url: /
      - listitem:
        - link "Products":
          - /url: /products
      - listitem:
        - link "Services":
          - /url: /services
      - listitem:
        - link "Projects":
          - /url: /projects
      - listitem:
        - link "About":
          - /url: /about
      - listitem:
        - link "Contact":
          - /url: /contact
      - listitem:
        - link "FAQs":
          - /url: /faqs
      - listitem:
        - link "Request a quote":
          - /url: /request-a-quote
  - heading "Contact" [level=2]
  - list:
    - listitem:
      - link "+91 98000 00055":
        - /url: tel:+919800000055
    - listitem:
      - link "hello@example.com":
        - /url: mailto:hello@example.com
  - heading "Visit our shop" [level=2]
  - text: 1 Test Road, Testnagar, Gujarat 382421
  - link "Get directions":
    - /url: https://www.google.com/maps/search/?api=1&query=1%20Test%20Road%2C%20Testnagar%2C%20Gujarat%20382421
  - term: Monday
  - definition: 10:00 AM to 5:00 PM
  - term: Tuesday to Sunday
  - definition: Closed
  - paragraph: © 2026 Database Water Company
  - link "Privacy policy":
    - /url: /privacy
- alert
```

# Test source

```ts
  178 |   },
  179 |   {
  180 |     noun: "question",
  181 |     list: "faqs",
  182 |     fields: { Question: "Is this a round trip?", Answer: "Yes." },
  183 |     edit: "Question",
  184 |     path: "/faqs",
  185 |   },
  186 | ];
  187 | 
  188 | for (const { noun, list, hasPhoto, fields, edit, path } of KINDS)
  189 |   test(`a ${noun} is added, changed, hidden and deleted on the website too`, async ({ page }) => {
  190 |     const visitor = await asVisitor(page);
  191 |     const onSite = async (words: string, isThere: boolean) => {
  192 |       await visitor.goto(`${SITE}${path}`);
  193 |       const found = visitor.locator("main").getByText(words, { exact: false });
  194 |       if (isThere) await expect(found.first()).toBeAttached();
  195 |       else await expect(found).toHaveCount(0);
  196 |     };
  197 |     await page.goto(`${SITE}/sgtadmin/${list}/new`);
  198 |     await expect(page.getByRole("button", { name: `Add ${noun}` })).toBeEnabled();
  199 |     if (hasPhoto) await page.locator('input[type="file"]').setInputFiles(PHOTO);
  200 |     for (const [label, words] of Object.entries(fields))
  201 |       await page.getByLabel(label, { exact: true }).fill(words);
  202 |     await page.getByRole("switch", { name: "Show on the website" }).click();
  203 |     await page.getByRole("button", { name: `Add ${noun}` }).click();
  204 |     await expect(page.getByText("was added and is on the website.")).toBeVisible();
  205 |     const words = fields[edit];
  206 |     await onSite(words, true);
  207 | 
  208 |     await page
  209 |       .getByRole("link", { name: /^Edit / })
  210 |       .last()
  211 |       .click();
  212 |     await expect(page.getByLabel(edit, { exact: true })).toHaveValue(words);
  213 |     await page.getByLabel(edit, { exact: true }).fill("Changed on the way");
  214 |     await page.getByRole("button", { name: "Save changes" }).click();
  215 |     await expect(saved(page)).toBeVisible();
  216 |     await onSite("Changed on the way", true);
  217 |     await onSite(words, false);
  218 | 
  219 |     await page.getByRole("switch", { name: "Show on the website" }).click();
  220 |     await page.getByRole("button", { name: "Save changes" }).click();
  221 |     await expect(page.getByText("Saved. It is still hidden from visitors.")).toBeVisible();
  222 |     await onSite("Changed on the way", false);
  223 | 
  224 |     await deleteHere(page, noun);
  225 |     await expect(page.getByText(`The ${noun} was deleted.`)).toBeVisible();
  226 |     await expect(page.getByText("Changed on the way")).toHaveCount(0);
  227 |   });
  228 | 
  229 | test("settings, words in Google and an enquiry travel both ways", async ({ page }) => {
  230 |   const visitor = await asVisitor(page);
  231 |   await page.goto(`${SITE}/sgtadmin/settings`);
  232 |   await expect(page.locator("form fieldset").first()).toBeEnabled();
  233 |   await expect(page.getByText("Everything is saved")).toBeVisible();
  234 |   await page.getByText("Contact Details", { exact: true }).click();
  235 |   await page.getByLabel("Main phone number").fill("98000 00055");
  236 |   await page.getByRole("button", { name: "Save changes" }).click();
  237 |   await expect(page.getByText("The whole website shows the new details now.")).toBeVisible();
  238 |   await visitor.goto(`${SITE}/contact`);
  239 |   await expect(visitor.locator('a[href="tel:+919800000055"]').first()).toBeAttached();
  240 | 
  241 |   await page.goto(`${SITE}/sgtadmin/seo`);
  242 |   await page.getByRole("button", { name: "Edit About" }).click();
  243 |   await page.getByLabel("Title in Google").fill("About the round trip");
  244 |   await page.getByRole("button", { name: "Save changes" }).click();
  245 |   await expect(page.getByText("About is saved.")).toBeVisible();
  246 |   await visitor.goto(`${SITE}/about`);
  247 |   await expect(visitor).toHaveTitle("About the round trip");
  248 | 
  249 |   // The picture beside a shared link: one for a page, and one for every page without its own.
  250 |   const sharePicture = (path: string) => async () => {
  251 |     await visitor.goto(`${SITE}${path}`);
  252 |     return visitor.locator('meta[property="og:image"]').getAttribute("content");
  253 |   };
  254 |   await page.getByRole("button", { name: "Edit About" }).click();
  255 |   await page.locator('input[type="file"]').setInputFiles(PHOTO);
  256 |   await page.getByLabel("What does this photo show?").fill("A pool filter for the test");
  257 |   await page.getByRole("button", { name: "Save changes" }).click();
  258 |   await expect(page.getByRole("button", { name: "Edit About" })).toBeEnabled();
  259 |   await expect.poll(sharePicture("/about")).toContain("/_next/image?url=");
  260 |   await expect.poll(sharePicture("/contact")).toContain("/images/brand/share.jpg");
  261 |   await page.getByRole("button", { name: "Website", exact: true }).click();
  262 |   await page.locator('input[type="file"]').setInputFiles(PHOTO);
  263 |   await page.getByLabel("What does this photo show?").fill("The picture of the website");
  264 |   const code = "round-trip_0123456789_round-trip_0123456789";
  265 |   await page.getByLabel("Google code").fill(`<meta name="google-site-verification" content="${code}" />`);
  266 |   await page.getByRole("button", { name: "Save changes" }).click();
  267 |   await expect(page.getByText("Saved. New links use it now.")).toBeVisible();
  268 |   await expect.poll(sharePicture("/contact")).toContain("/_next/image?url=");
  269 |   await visitor.goto(SITE);
  270 |   await expect(visitor.locator('meta[name="google-site-verification"]')).toHaveAttribute("content", code);
  271 | 
  272 |   await visitor.goto(`${SITE}/contact`);
  273 |   await visitor.getByLabel("Name", { exact: true }).fill("Round Trip Person");
  274 |   await visitor.getByLabel("Phone number").fill("98765 43210");
  275 |   await visitor.locator("#contact-message").fill("Please call me.");
  276 |   await visitor.waitForTimeout(3500);
  277 |   await visitor.getByRole("button", { name: /^Send/ }).click();
> 278 |   await expect(visitor.getByText("Your message was sent")).toBeVisible();
      |                                                            ^ Error: expect(locator).toBeVisible() failed
  279 |   // On the dashboard the person leaves the list when marked, and Undo brings them back.
  280 |   await page.goto(`${SITE}/sgtadmin`);
  281 |   const waiting = page.getByRole("link", { name: "Open the enquiry from Round Trip Person" });
  282 |   const figure = page.getByRole("link", { name: /^New Enquiries 2 / });
  283 |   await expect(figure).toBeVisible();
  284 |   await page.getByRole("button", { name: "Mark as Contacted: Round Trip Person" }).click();
  285 |   await expect(page.getByText("Round Trip Person is marked as contacted.")).toBeVisible();
  286 |   await expect(waiting).toHaveCount(0);
  287 |   await expect(page.getByRole("link", { name: /^New Enquiries 1 / })).toBeVisible();
  288 |   await page.getByRole("button", { name: "Undo" }).click();
  289 |   await expect(waiting).toBeVisible();
  290 |   await expect(figure).toBeVisible();
  291 | 
  292 |   await page.goto(`${SITE}/sgtadmin/enquiries`);
  293 |   await page.getByRole("link", { name: "Round Trip Person", exact: true }).click();
  294 |   await page.getByRole("link", { name: "Open as a full page" }).click();
  295 |   await expect(page.getByRole("heading", { level: 1, name: "Round Trip Person" })).toBeVisible();
  296 |   await page.getByRole("button", { name: "Contacted" }).click();
  297 |   await expect(page.getByText('This enquiry is now marked "Contacted".')).toBeVisible();
  298 |   await expect(page.getByRole("navigation", { name: "Admin" }).getByText("1 new")).toBeAttached();
  299 | 
  300 |   // Notes: two of them, the newest first, one changed and one deleted.
  301 |   const draft = page.getByRole("textbox", { name: "New note" });
  302 |   const notes = page.getByRole("list", { name: "Saved notes" }).getByRole("listitem");
  303 |   for (const words of ["Wants 500 LPH", "Call on Monday"]) {
  304 |     await draft.fill(words);
  305 |     await page.getByRole("button", { name: "Save Note" }).click();
  306 |     await expect(notes.first()).toContainText(words);
  307 |     await expect(draft).toHaveValue("");
  308 |   }
  309 |   await expect(notes).toHaveCount(2);
  310 |   await notes.first().getByRole("button", { name: "Edit note" }).click();
  311 |   await page.getByRole("textbox", { name: "Change note" }).fill("Call on Tuesday");
  312 |   await page.getByRole("button", { name: "Save changes" }).click();
  313 |   await expect(notes.first()).toContainText(/Call on Tuesday.*\(edited\)/);
  314 |   await notes.last().getByRole("button", { name: "Delete note" }).click();
  315 |   await page.getByRole("button", { name: "Keep it" }).click();
  316 |   await expect(notes).toHaveCount(2);
  317 |   await notes.last().getByRole("button", { name: "Delete note" }).click();
  318 |   await page.getByRole("button", { name: "Yes, delete it" }).click();
  319 |   await expect(notes).toHaveCount(1);
  320 | 
  321 |   // Follow-up: a time that has passed is refused, then it is set, moved, removed and put back.
  322 |   const date = page.getByLabel("Date", { exact: true });
  323 |   await date.fill("2020-01-01");
  324 |   await page.getByRole("button", { name: "Schedule Follow-up" }).click();
  325 |   await expect(page.getByText("This time has passed. Choose a later one.")).toBeVisible();
  326 |   await date.fill("2099-03-05");
  327 |   await page.getByLabel("Time", { exact: true }).fill("16:30");
  328 |   await page.getByLabel("Note", { exact: true }).fill("Ask about the site visit");
  329 |   // Two forms hold words now. Leaving asks once, not twice.
  330 |   await draft.fill("Not saved");
  331 |   await page.getByRole("link", { name: "Back to Enquiries" }).click();
  332 |   await expect(page.getByRole("alertdialog", { name: "Leave without saving?" })).toHaveCount(1);
  333 |   await page.getByRole("button", { name: "Stay on this page" }).click();
  334 |   await draft.fill("");
  335 |   await page.getByRole("button", { name: "Schedule Follow-up" }).click();
  336 |   const followUp = page.getByRole("region", { name: "Schedule Follow-up" });
  337 |   await expect(followUp.getByText("5 Mar 2099, 4:30 PM")).toBeVisible();
  338 |   await expect(followUp.getByText("Ask about the site visit")).toBeVisible();
  339 |   await expect(page.getByRole("button", { name: "Follow-up", exact: true })).toHaveAttribute(
  340 |     "aria-pressed",
  341 |     "true",
  342 |   );
  343 |   await page.getByRole("button", { name: "Reschedule" }).click();
  344 |   await date.fill("2099-03-06");
  345 |   await page.getByRole("button", { name: "Save Follow-up" }).click();
  346 |   await expect(followUp.getByText("6 Mar 2099, 4:30 PM")).toBeVisible();
  347 |   await page.getByRole("button", { name: "Remove" }).click();
  348 |   await expect(page.getByText("The follow-up is removed.")).toBeVisible();
  349 |   await expect(date).toBeVisible();
  350 |   await page.getByRole("button", { name: "Undo" }).click();
  351 |   await expect(followUp.getByText("6 Mar 2099, 4:30 PM")).toBeVisible();
  352 | 
  353 |   const history = page.getByRole("region", { name: "Activity History" }).getByRole("listitem");
  354 |   const lines = [
  355 |     "Enquiry received",
  356 |     "Status updated to Contacted",
  357 |     "Status updated to New",
  358 |     "Status updated to Contacted",
  359 |     "Note added",
  360 |     "Note added",
  361 |     "Note edited",
  362 |     "Note deleted",
  363 |     "Follow-up scheduled for 5 Mar 2099, 4:30 PM",
  364 |     "Follow-up rescheduled to 6 Mar 2099, 4:30 PM",
  365 |     "Follow-up removed",
  366 |     "Follow-up scheduled for 6 Mar 2099, 4:30 PM",
  367 |   ];
  368 |   await expect(history).toHaveText(lines.map((line) => new RegExp(`^${line}`)));
  369 |   expect((await new AxeBuilder({ page }).analyze()).violations.map(({ id }) => id)).toEqual([]);
  370 | 
  371 |   // It is all there after loading again, and in the list, where a time that has passed stands out.
  372 |   await page.reload();
  373 |   await expect(history).toHaveCount(lines.length);
  374 |   await expect(notes).toHaveCount(1);
  375 |   const address = page.url();
  376 |   await page.goto(`${SITE}/sgtadmin/enquiries?status=follow_up`);
  377 |   await expect(page.getByText("Follow-up: 6 Mar 2099, 4:30 PM")).toBeVisible();
  378 |   const { enquiries } = (await (await page.request.get(`${CONTROL}?rows=enquiries`)).json()).tables;
```