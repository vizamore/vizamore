# User flows

## 1. Visitor sends a visa enquiry (desktop)
1. Lands on the home page; the enquiry bar sits across the bottom of the hero with **Visas** selected.
2. Opens **Destination**: a search box and "Most popular" (Schengen Area, United States, United Kingdom, Canada, Japan, South Korea, Australia), then every country A–Z. Picks one.
3. Leaves **Purpose** on Tourist or switches to Business.
4. Enters a phone number; the country code defaults to +971 and can be changed.
5. **Get info** (coral). Missing or wrong fields are marked in place.
6. A dialog shows the reference and the number we'll call.
7. Continues in flow 3, or picks **Maybe later** (or closes the dialog): a confirmation image with the reference and their details downloads so they keep a record.

**Phone:** the same fields stack in a glass card under the photo, with three square tiles (Visas, Tours, Others) at the top and a floating tab bar at the bottom of the screen.

## 2. Visitor asks about a tour, flight, hotel or insurance
- **Tours:** pick several destinations (countries with tours first), then a from–till range on a two-month calendar.
- **Others > Flights:** round trip or one way; From and To suggest airports but accept any text; one date or a range.
- **Others > Hotels:** location, date range; the nights stepper and the dates stay in step.
- **Others > Insurance:** countries (Schengen first) and cover dates.
- From a tour page: the form is already set to that tour's countries and records the package.
- From "Get visa info" on a visa card: the page scrolls to the form with the destination filled in.

## 3. Create an account to track the enquiry
1. In the confirmation dialog (two columns on desktop: the reference on the left, the optional "Follow it online" form on the right): your name, email, nationality (searchable list of nationalities).
2. **Email me a code** sends a 6-digit code (valid 10 minutes).
3. Typing or pasting the sixth digit submits it. Wrong codes say how many tries are left; **Send a new code** unlocks after 60 seconds.
4. "You're all set" and **Go to my account**. A welcome email arrives with the reference.

## 4. Returning customer checks progress
1. **Track enquiry** in the header opens `/account/sign-in`.
2. Enters their email and the code.
3. `/account` lists each enquiry as a board row: reference, service, status, a five-stop progress line, the consultant's first name and the latest updates. Status changes also arrive by email.

## 5. Consultant works a lead
1. New-lead email arrives at the alert address with a link, or the consultant sees it at the top of **Your queue** on the overview.
2. Opens the lead: enquiry details, **Call** and **WhatsApp** buttons, customer account if any.
3. After the call: status to **Contacted** (customer emailed if they have an account), and an internal note.
4. Sends the quote or document list: status **Quote or documents sent**, plus an **Update to customer** message that shows in their account.
5. Moves to **In progress**, then **Completed**, or **Closed** if it went nowhere.

## 6. Team lead shares out leads
1. **Leads > Open**, filter **Assigned to: Unassigned**.
2. Shift-click a range of rows, choose a consultant in the bulk bar, **Assign**. Only people in their own team are offered.
3. Optional: an admin turns on automatic round-robin in **Portal settings**.

## 7. Marketing publishes a tour
1. **Tour packages > New tour**: title (web address fills in), summary, description in Markdown with preview.
2. Destination names, countries, holiday type, nights and days.
3. Main photo and gallery from the library or an upload (resized to WebP).
4. Itinerary days, included and not-included lists, price or "Ask for a quote".
5. Status **Published**, **Save and publish**; it appears on `/tours` at once.

## 8. HR hires and onboards
1. **Careers > New posting**, write it, set it to Open; it appears on `/careers`.
2. Applications arrive with an email to careers@; HR moves them through stages and downloads CVs.
3. **People > Add person**: details, department and team, portal access with a role, and "create mailbox" for a @vizamore.com address.
4. The one-time portal and mailbox passwords show once; HR shares them in person.
5. The new person signs in and must choose their own portal password.

## 9. Admin manages mail
1. **Mailboxes > New mailbox**, or from a person's record.
2. On a mailbox: rename, change storage, disable, reset the password, add extra addresses, or delete (type the address to confirm; mail is kept 30 days).
3. **Webmail settings**: organisation defaults with a lock per setting, and the signature template; **Apply to everyone's signature**.
4. Per mailbox: override unlocked settings and edit the sender identity. Roundcube applies everything at the next sign-in.

## 10. Someone leaves
1. **People >** person **> Mark as left**, optionally disabling their mailbox.
2. Portal access ends everywhere, their open leads return to the queue, and they stop being a team lead or department head.
3. Later, **Delete record permanently** if wanted; their history then shows "System".

## 11. Track an enquiry without an account
1. "Track my enquiry" in the header opens `/track`: one card with an **Email** / **Reference and phone** toggle (Email first).
2. Signed-up customers get a code by email. Others switch to Reference and phone and enter the reference from the confirmation and the phone number they gave.
3. On a match they land on their private tracking page: status board, updates, and the conversation with their consultant, where they can write and attach documents.
4. They can keep the link; staff can also email it to them.

## 12. Consultant sends a tracking link and talks to the customer
1. The consultant opens the lead and fills in the customer's name, email and nationality under **Contact details**.
2. **Email it** sends the private tracking link. **Copy link** puts it on the clipboard for WhatsApp.
3. Under **Messages and files** they write to the customer and attach checklists or forms. The customer is emailed, and gets a notification if they turned them on.
4. When the customer replies or uploads documents, the assigned consultant (or the sales inbox) is emailed with a link to the conversation.

## 13. Live updates on a phone
1. On phones the bottom tab bar is always on screen; pages reserve its height so nothing sits behind it. After signing up or signing in, the account page shows **Live updates on your application**.
2. **Turn on notifications** asks the browser for permission and registers the device. **Add to home screen** installs Vizamore as an app (on iPhone the card explains Share, then Add to Home Screen).
3. From then on, status changes and consultant messages arrive as notifications. Tapping one opens the right enquiry.

## 14. Arabic-speaking visitor
1. Taps the small "ع" toggle in the header (or opens a link to vizamore.com/ar).
2. The same page opens in Arabic, right to left; links, forms, dialogs, the tracking page and the account stay in Arabic.
3. Taps "EN" to go back to the same page in English.

## 15. Dark mode
1. Every visitor first sees the site in light mode.
2. The sun/moon toggle in the header switches to dark; the choice is remembered in that browser and applied before the first paint on later visits.
