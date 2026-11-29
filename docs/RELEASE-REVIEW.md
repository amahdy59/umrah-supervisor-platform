# Publication review — 29 November 2026

The owner requested publication after Codex completes editorial source checks and engineering verification, with owner review after deployment. Codex signs off only the checks it actually performs. Source verification is not qualified scholarly certification; browser automation is not research with real pilgrims.

## Content changes and evidence

| Area | Publication decision | Direct reading |
| --- | --- | --- |
| Women's Ihram colours | Removed an unsupported general restriction on white clothing. Explain that there is no required uniform or colour. | [Ibn Baz: attire](https://binbaz.org.sa/fatwas/5222/صفة-لباس-المراة-المحرمة) |
| Socks | Replaced a compilation dependency with a specific published fatwa. | [Ibn Baz: socks](https://binbaz.org.sa/fatwas/6454/ما-حكم-لبس-المحرمة-للشراب-الجورب) |
| Walking during Sa'i | Added direct reading for women's normal walking. | [Ibn Baz: women's Sa'i](https://binbaz.org.sa/fatwas/15751/كيفية-سعي-المراة) |
| Menstruation after completed Tawaf | Linked the particular scenario rather than an unavailable compilation. | [Ibn Baz: Sa'i after Tawaf](https://binbaz.org.sa/fatwas/6682/ما-حكم-السعي-للمراة-الحايض) |
| Trimming hair | Distinguished the hadith on trimming from the fatwa describing the amount and timing. Removed an exact centimetre requirement. | [Ibn Baz: trimming](https://binbaz.org.sa/fatwas/12413/حكم-قص-المراة-شعرها-للنسك-وغيره) |
| Hijab | Replaced the unverified eight-condition compilation checklist with attributed guidance and direct reading. | [Ibn Baz: hijab](https://binbaz.org.sa/fatwas/11283/ما-هي-شروط-الحجاب-الشرعي) |
| Cemetery visits | Show both published positions; distinguish religious permission from actual site access. | [Ibn Baz](https://binbaz.org.sa/fatwas/2498/حكـم-زيارة-النسـاء-للقبـور), [Dar al-Ifta](https://www.dar-alifta.org/ar/fatwa/details/13492/حكم-زيارة-النساء-للقبور) |
| Forgetful Ihram restrictions | Attribute the no-penalty view to the linked fatwa instead of claiming a majority without evidence. | [Ibn Baz](https://binbaz.org.sa/fatwas/12392/ما-يلزم-المحرم-اذا-غطى-راسه-جاهلا-او-ناسيا) |
| Unexpected bleeding | Avoid classifying bleeding by timing or assumed travel stress alone. Direct personal cases to appropriate scholarly and clinical advice. | Existing linked hadith remains visible in each card. |
| Zain | Replaced a broken visitor portal with an official operator product card. No unverified price is published. | [Operator PDF](https://digital-new-app.sa.zain.com/web/v1/media/file?name=app-1-prod-visitor-40-packages-product-card.pdf) |

Every women's guidance entry and situational fiqh ruling now has direct reading and none depends on the unavailable compilation. Legacy broadcast material still labels that compilation's availability accurately; this release does not claim to have revalidated every older operational statement elsewhere in the platform.

## Content ownership and maintenance

The **site publisher** owns factual updates; the site owner reviews after publication. The machine-readable register is `content/review-register.json`. Review prices and services before every departure and within 30 days, and religious links within 90 days. Current deadlines are 27 December 2026 for prices, 28 December 2026 for services and 27 February 2027 for religious source links.

Run `npm run content:check` for policy/deadline validation and `npm run content:links` for HTTP reachability. The normal `npm run check` includes policy validation. Quote expiry uses Saudi local time; expired numbers disappear until refreshed. A reachable page does not prove the statement is correct. Read the page before renewing a factual review date. HTTP 403/406/429, timeouts and anti-bot responses require a browser/source check; they do not by themselves prove the reference is broken. Generated reports are saved under ignored `output/content-review/`.

## Usability protocol for owner-led pilgrim review

Actual participant sessions completed in this release: **0**. Invite 3–5 pilgrims, including an older visitor, someone with low digital confidence and an assistive-technology user where possible. Use their own devices, including an inexpensive Android phone and an iPhone. Do not record passports, medical information or private profile details. Ask consent before observing or recording.

Ask each participant to:

1. Find the four-stage “Start here” path and open the packing checklist.
2. Find the Miqat guidance, answer one readiness question and open its source.
3. Compare a visitor SIM's price, data and validity; explain how to avoid an unwanted postpaid agreement.
4. Find what to do when the hotel room has no power and identify the adapter illustration.
5. Switch shopping searches to Madinah and find a pharmacy search.
6. Find a useful phrase in Arabic or another offered language and show it to a helper.
7. Distinguish emergency services from health advice and tourism complaints without making a test call.
8. After installation, turn on airplane mode and reopen the guide.
9. Advance Tawaf twice, switch to Sa’i, then return and confirm both counters kept their progress. Undo a mistaken tap and explain the resulting lap number.
10. Save the photo pack, close the app, then reopen in airplane mode and find an unvisited gate photo. Repeat after installing an app update online.

Use the following anonymised record for each session; leave the outcome blank until observed:

| Participant alias | Device / OS / browser | Language / accessibility settings | Task | Independent / assisted / blocked | Time | Observed problem | Follow-up / retest |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Pending | | | | | | | |

Prioritise an older visitor and a low-cost Android device; include iPhone offline installation and a screen-reader user where available. Investigate any lost counter progress, inaccessible action, misleading completion message or unavailable saved guide before the next trip.

Qualified scholarly review should record reviewer name and qualifications, date, the exact release reviewed, sources consulted, differing views considered and corrections required. Review the ritual sequence, completion prompts, women's guidance and all quiz scenarios. Keep sign-off pending until the reviewer explicitly supplies it; opening source links or passing automated checks is not approval.

Record device, interface language, independent completion, assistance needed, time to find the answer, confusing wording and any accessibility barrier. Fix blockers and repeat the affected tasks. Store anonymised findings in this document. Participant feedback, owner review and qualified scholarly approval remain pending; the owner explicitly chose to review after deployment.

## Engineering evidence

Release checks, browser screenshots and live deployment results are recorded in the repository README. Automated scans cover selected states and do not establish full WCAG conformance. The release keeps five main navigation destinations; the learning path links to existing tools rather than copying their content.

Editorial source-matching and technical release checks completed by Codex on 29 November 2026: 113 unit tests, 10 browser tests, browser/Functions type checks, build, policy checks and dependency audit passed. All nine learning actions were exercised; selected Arabic/mobile/light and English/desktop/dark states passed Axe scans, and keyboard disclosure activation was verified. Source HTTP probes found no confirmed 404/410 after replacing Zain; 24 bot/timeout responses remain recorded as manual-check notes, not successful validations. No qualified human approval or actual participant session is claimed.

Production deployment [c41bec61](https://c41bec61.umrah-supervisor.pages.dev) uses application source commit `486e922` on `main`. The public site passed all 12 deployment checks. Live phone-width checks confirmed the correct hotel topic, zero horizontal overflow, 19/19 cached core files and offline navigation from the learning path to an Indonesian phrase. The owner may now conduct the deferred content review against the published version and direct sources above.
