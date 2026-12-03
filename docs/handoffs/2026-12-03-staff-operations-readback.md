# Staff operations and verification

[Field review](https://trello.com/c/2QvOHKvw) · [Inquiry queue](https://trello.com/c/ZZreFJ2y) · [Status](https://trello.com/c/coaJRFwD)

## Which records drive the screen?

- **Field review** now lets a reviewer compare earlier private submissions with the current correction. Open a corrected visit and expand history. An earlier approval is identified with its own revision and review time. It does not approve a later correction or release any material publicly. A failed comparison can be retried without discarding a reason in progress.
- **Dashboard** shows connected inquiry counts. Sample funding and impact charts stay in the demo. Confirmed outcome and financial sources are still needed to show real program totals.
- **Email** links to New and Overdue inquiries. Admins can see aggregate outbox counts by status and the most recent creation time. That time describes a saved row only. No recipient, subject, message body or provider identifier is needed. No messages are sent or retried by opening the screen.

## Implementation and recovery

The visit history GET is scoped to the selected visit and revision. It keeps comparison data out of the initial queue request. A stale selection needs a fresh read of that visit. The outbox GET groups existing rows by status. Both resources use existing database permissions. During a mixed rollout, an older server may lack the detail request. Use the retry once the update has settled. The queue and unsaved decision remain usable.

The preceding build can be redeployed to withdraw the views. There is no database migration, review decision conversion, outbound worker or environment change in this patch.

## Local acceptance

Use new, disposable loopback fixtures with test data. Run the three PostgreSQL integration suites, the normal frontend verification runner, and the package boot checks. Test the following independently.

1. In two sessions submit a correction, inspect the earlier revision at 320 px, interrupt the history read, retry and compare the result after reload. `field-history-browser.py` also covers stale revision handling.
2. Run `inquiry-dashboard-browser.py` on an empty queue and again through synthetic intake and a saved change. Open the dashboard in a second session. Check a real zero for an empty queue and no dollar or outcome values when a source is absent.
3. Run `hosted-navigation-browser.py` for the three roles. Check filtered destinations and the Admin counts. Test status variants with fictional fixtures. Leave actual mail delivery off.

The combined local branch passed the three database suites with 5, 8 and 9 cases. The local correction comparison, retry, 320 px view, two sessions and ten lost-reply recoveries passed. These results do not establish a populated hosted outbox, message delivery or actual operational reviewer assignments.
