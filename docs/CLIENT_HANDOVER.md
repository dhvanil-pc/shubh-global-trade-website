# Handover: your website

For the owner. No technical knowledge needed. How each page of the panel works stands in [README.md](../README.md#using-the-admin-panel-sgt-admin), and the panel itself has **Help** at the bottom of the Dashboard.

## What you own

| What         | What it is                                                                                                                        |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| The website  | Home, products, services, our work, blog, about, contact, questions, request a quote, privacy                                     |
| SGT Admin    | The private panel where you read enquiries and change texts and photos. Ask your developer for its address, and do not publish it |
| The database | All your content and all enquiries, at Supabase                                                                                   |
| The code     | At GitHub. With it, any developer can work on the website                                                                         |

## Your accounts

Every account must be in **your** name, with **your** email address and **your** payment card. A developer gets an access of their own and never your password. Write passwords into a password manager, not into this file.

| Account                    | What it is for                                    | If you lose it                                           |
| -------------------------- | ------------------------------------------------- | -------------------------------------------------------- |
| Domain provider            | Your address on the internet, and your email      | The website and your email stop. The most important one  |
| Host (recommended: Render) | Runs the website                                  | The website stops                                        |
| Supabase                   | Content, photos, enquiries, your panel login      | Content and enquiries are gone, unless you have a backup |
| Resend                     | Sends you an email for each enquiry               | No emails. The enquiries are still in the panel          |
| GitHub                     | The code                                          | A developer needs another copy                           |
| Google account             | "Write with AI", Search Console, business profile | These stop                                               |

Turn on two-step login for all of them.

## What it costs

Read on 28 December 2026, in US dollars. Tax can come on top.

| What            | A month                                                                |
| --------------- | ---------------------------------------------------------------------- |
| Host (Render)   | $7                                                                     |
| Supabase        | $0 on the free plan. $25 on Pro, with a daily backup and no pausing    |
| Resend          | $0, up to 100 emails a day                                             |
| "Write with AI" | $0. Never add a payment card to that key                               |
| Domain          | A yearly fee. Your domain provider shows it. Turn on automatic renewal |

## What to do, and when

**Every day (5 minutes).** Open **Dashboard**. Under **Pending Enquiries**, call or write to each person, then press **Mark as Contacted**. To remember somebody for later, open the enquiry and set a follow-up.

**Every week.** Under **Enquiries**, open the tab **Follow-up**: what is due stands first. Check that a new enquiry also came by email.

**Every month (20 minutes).**

- Make a backup: [BACKUP_AND_RESTORE.md](BACKUP_AND_RESTORE.md).
- Send yourself a test message from the Contact page with your phone.
- Look at the website as a customer: are the phone numbers, opening hours and photos still right?
- Add photos of new work under **Our Work**.

**Every three months.** Ask your developer to install updates and to run the tests.

## The most common things

| I want to                       | Do this                                                                                                                                                                          |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Answer an enquiry               | **Enquiries**, press the person, then Call or WhatsApp. Choose the status: Contacted, Follow-up or Closed                                                                        |
| Get a list for Excel            | **Enquiries**, choose the dates, then **Export CSV**                                                                                                                             |
| Change the phone number         | **Website Settings**, open **Contact Details**, change it, **Save changes**. Then look at the page Contact under **SEO Settings**: the number stands in the words for Google too |
| Change the company logo         | **Website Settings**, open **Business Information**, **Replace** under **Company logo**, **Save changes**. A second box takes the logo with white letters for the blue parts     |
| Change opening hours            | **Website Settings**, open **Business Hours**, **Save changes**. Then the same page under **SEO Settings**                                                                       |
| Say who gets the enquiry emails | **Website Settings**, **Contact Details**, **Add email** (up to 3)                                                                                                               |
| Add a photo of finished work    | **Our Work**, **Add work photo**, choose the photo, fill in the words, turn the switch to "On website", **Add work photo**                                                       |
| Write a blog post               | **Blog**, **Add post**. Write and save as often as you like: it stays a draft. Then choose **Live**, or **Scheduled** with a day and time, and save                              |
| Add or change a product         | **Products**, **Add product**, or press the product. Look at **Live Preview**, then save                                                                                         |
| Take something off the website  | Turn its switch to "Hidden". Do not delete it: hidden things can come back                                                                                                       |
| Put things in another order     | Open the list, **Change order**, drag, **Save order**                                                                                                                            |
| Change your password            | Press your name at the bottom of the menu (**Admin Profile**), then **Change password**. Other devices are signed out                                                            |

## Something is wrong

| What you see                                     | What to do                                                                                                                    |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| The website does not open                        | Try with mobile data. If it still does not open, look at the account of the host: is a payment open? Then call your developer |
| The website shows old texts                      | Supabase may be paused. Sign in at supabase.com and press **Resume project**. Your texts come back by themselves              |
| The panel says "The page did not answer"         | The same. Nothing you saved is lost                                                                                           |
| "Not saved. Check your connection and try again" | Copy your text to a safe place, load the page again, paste it and save                                                        |
| You cannot sign in                               | After 5 wrong passwords, wait 15 minutes. A forgotten password is set again by your developer in Supabase                     |
| No emails, but enquiries are in the panel        | Look in the spam folder. Then ask your developer to look at Resend. Nothing is lost                                           |
| No enquiries at all for a long time              | Send a test message yourself. If it says that it was not sent, call your developer at once                                    |
| A text or item is gone                           | Press **Undo** if it still shows. If not: [BACKUP_AND_RESTORE.md](BACKUP_AND_RESTORE.md)                                      |
| Somebody may know your password                  | Change it at once under **Admin Profile**                                                                                     |

What to tell your developer: what you did, what you saw (a photo of the screen), and at what time. With the time, it can be found in the log.

## Whom to ask

| For                              | Ask                                                                  |
| -------------------------------- | -------------------------------------------------------------------- |
| Texts, photos, prices, enquiries | Do it yourself in the panel                                          |
| Anything else on the website     | Your developer. Write the name and number here: ____________________ |
| Bills and access of an account   | The support of that provider. Never the developer alone              |

A new developer starts with `README.md`, then the rules in `.claude/rules`.

## Never do this

- Never let the domain run out, and never move it without asking about your email first.
- Never delete the project at Supabase. It cannot be brought back, not even by Supabase.
- Never change or delete anything in the tables or the SQL Editor of Supabase without a backup from the same day.
- Never give your panel password to anybody. A second person gets a login of their own.
- Never send keys, passwords or a backup file by email or WhatsApp.
- Never write a claim that is not true: no certificate, warranty or number you cannot prove.
- Never let texts of "Write with AI" go online without reading them.
- Never use photos from the internet as your own work.

## Still open

- Your answers to [questions-for-owner.md](questions-for-owner.md).
- The website is not online yet: [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md).
