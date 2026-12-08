# Repositioning, 8 Dec 2026 (owner-approved)

**Decision.** India Maps stops being a school/GK map channel and makes pop maps for adults 18–35 in six pillars,
14 Shorts a week. profile.md, prompts/recipe.md, research/formats.json, market.json and channel.json's disclaimer
were rewritten the same day. Research: read this before routing any finding.

## Why

- **Our numbers.** 2 weeks, 8 subscribers, 50–1,300 views a Short. India-and-world Shorts reach ~1,150 median
  views; institutions and culture-syllabus Shorts (legislatures, high courts, dance forms, state birds, latitude
  lines, rail routes) 50–265.
- **The launch research was seeded from exam-prep channels** (Mihul Rawat, Ankit map, Gyano Trick, StudyIQ…), so
  the feed filled with syllabus lists. Exam-prep flops in last week's scan: "Dance forms for UPSC" 77 views, "How
  to draw Haryana map" 48.
- **Last week's top niche Shorts** (market scan of 8 Dec, `market-data:india-maps/market.json`) are adult pop:

| Short | Views | Channel subs | Pillar |
|---|---|---|---|
| Inspector Monkey, "Russia, India and Australia vs Every Country in North America" | 1,178,521 | 6,950 | what-if & scale |
| Inspector Monkey, "North America and Africa vs Every Country in Asia" | 944,977 | 6,950 | what-if & scale |
| KK Create, "Food from every state in Delhi" | 1,145,295 | 5.66M (not a breakout) | every state |
| Globe Gappe, "India Ka 22 Km Ka Gala: Chicken's Neck Ka Sach" | 470,583 | 585 | borders |
| Lathas Creations, "Famous Specialties of Tamil Nadu: Every Town" | 412,335 | 830 | every state |
| Farman Geo, "भारत और चिली अपनी जगह बदल लें तो क्या होगा?" | 404,009 | 6,590 | what-if |
| Geo Space, "What If India and USA Swapped Places?" | 361,170 | 14,700 | what-if |
| Ankit map, "Maggi, Kurkure Aur Parle-G Kis Desh Ke Hain?" | 325,668 | 62,200 | India vs the world |
| NABU, "The Richest Person in Every Indian State" | 294,654 | 1,840 | every state |
| Mihul Rawat, "Delimitation Statewise Seats division Explained" | 263,720 | 56,200 | debate |
| Map Mover, "भारत के पड़ोसी देशों के नक्शे में कौन-कौन से इलाके विवादित हैं?" | 222,144 | 16,200 | debate / borders |
| Sharp Scribe, "Freedom Fighters from Different States of India" | 191,379 | 2,030 | every state |
| VIPORK, "Then vs Now: The Fall of Great Empires" | 176,607 | 85,500 | through time |
| ANIMAP INDIA, beer and whiskey by state ("wait for West Bengal") | 147,689 | 472 | every state |

  Delimitation is also the lane's biggest long-video subject this week (Nalanda Dialogue 882K on 665 subs).

## The six pillars (format ids in research/formats.json)

| Pillar | Per week | Format ids |
|---|---|---|
| 1. Pop "every state" maps, numbered series ("Har State Ka #3") | 3 | `every_state` |
| 2. What-if and scale | 3 | `what_if_swap`, `size_battle` |
| 3. Borders and strategy | 2 | `borders_strategy` |
| 4. India against the world | 2 | `india_and_world`, `state_vs_country` (low) |
| 5. India through time | 2 | `india_through_time`, `state_formation` (low) |
| 6. Debates told safely | 2 | `sensitive_debate` |

## What changes for research

- **Stop feeding**: official symbols (animal, bird, tree, flower), legislatures and courts, latitude lines,
  culture-syllabus lists, rail routes, capitals or formation dates on their own. Feed topics of those kinds are
  left to expire; don't refresh them.
- **Sources for the new pillars** (profile.md): Finance Commission, RBI State Finances, MoSPI, Census, ECI and the
  Delimitation Commission, MEA (India's official position), PPAC (fuel prices), NFHS, state excise departments,
  Forbes and Hurun (wealth), company histories (brands).
- **A sensitive_debate topic** carries both sides' official figures as `facts` (each with its URL) and India's
  official position where a border is involved; its `angle` names the rule that decides it. A topic that can only
  be told from one side's numbers is not ours.
- **A what_if_swap topic** carries the real figures the swap rests on (areas, latitudes, coast lengths, sourced);
  the 5 Dec note that swap Shorts are "speculation, not ours" no longer holds when the premise is labelled and only
  geometry and sourced figures change.
- **Demand**: a `demand` video's views must be above its channel's subscribers (check-plan). "Food from every state
  in Delhi" (1.1M on 5.66M) fails that, so it is evidence here but not a `demand` reference.
- **Look**: cartoon country characters (countryball-style size battles) are queued as a weekly-loop look
  challenger (`cycle/backlog.json` `im-country-characters`), not the champion.
- **Searches**: market.json now asks for pop, what-if, size, border and debate searches (8, the schema's most), so
  the scan stops pulling exam-prep channels.
