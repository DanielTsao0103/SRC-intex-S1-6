# Our work navigation QA

**Verified findings, December 3 UTC.** Visitors could open **Our work** and then lose their place. Tab moved behind the panel, Escape lost the opener, and touch users had no direct Close control. Some captions crossed bright areas of a photograph. The team reproduced the focus problem from the footer at widths of 320, 390 and 1280 CSS pixels and from the desktop header.

The revised panel uses a native modal dialog. It keeps Close visible while the panel scrolls and adds shading behind the captions. The [local browser regression](../../prototype/verification/work-panel-browser.py) exercises both openers and all destinations against a local build with the default navigation.

## Repeat the local checks

Use a production build at 320 × 658, 844 × 390 and 1280 × 820 CSS pixels. The short landscape view matters because the destinations can require scrolling.

1. Open **Our work** from the header or compact menu, then repeat from the footer. Press Tab five times and Shift+Tab five times. Check that focus stays visible inside the panel throughout.
2. Press Escape. Check that focus returns to the opener or to the menu button if the compact menu has closed. Confirm the page can scroll again.
3. Reopen the panel, scroll its contents, then tap the visible Close control. Check the same focus and scrolling behavior. Look for horizontal overflow and inspect the captions against the brightest photo areas.
4. Open **Education**, **Basic human needs** and **Job creation** at each size. Confirm the page title identifies the selected destination and its main heading receives focus.

## Results and limits

**Verified locally.** Both entry points passed the forward and reverse keyboard sequences at all three sizes. All six combinations of opener and viewport passed the keyboard and touch return checks. The first action was fully visible in the short landscape view. Escape and touch dismissal restored focus and page scrolling. No horizontal overflow was observed. All nine destination checks reached the expected title and focused heading.

**Still open.** Repeat these checks on the hosted build after release. The viewport tests do not establish physical-device, screen-reader or WCAG acceptance. The caption finding still needs visual review across images and crops. This navigation work adds no data collection. No penetration testing was performed and the checks provide no security guarantee.
