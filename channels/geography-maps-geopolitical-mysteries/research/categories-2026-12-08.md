# Category re-label of the competitor scan (2026-12-08)

Owner-approved category plan, step 1. The 2026-11-17 niche scan (`git show origin/niche-data:geography-maps-geopolitical-mysteries.json`, 3,600 videos from 45 channels) re-labelled into the channel's new format ids.

## Method

- **Scope:** the scan's 3,049 Shorts (long videos keep their 2026-11-17 labels in `families.json`).
- **Off-niche dropped (1,034 Shorts):** six channels wholesale (two Roblox rant channels, a Portuguese comedy channel, a gangster-stories channel, two UPSC/exam-lecture and news channels). Title rules then dropped cricket/IPL, celebrities and YouTubers, animals, space sounds and sky events, music and 'what flags sound like', religion and gods, aviation explainers and other general trivia.
- **Labels (2,015 Shorts):** ordered title rules (regular expressions with English, Hindi/Hinglish and Spanish keywords); the first rule that matches wins. Order: map_experiment, flag_lookalikes, every_continent, shape_play, live-news keywords (geopolitics_news), 'your country', war_alt_history, war_contested, war_map_decides, war_empires, maps_through_time, name_mystery, scale_journey, india_states, world-scale what-ifs, your_country, why_shaped, what_if_world, comparisons (other), geopolitics_news, else other. Hashtags are stripped before matching. The rules were tuned over several passes by reading each family's top titles and the top 220 of `other`.
- **Numbers:** `workers/lib/research.ts` `familyTrends`, the same code `niche-research` uses: `medianOutlier` is views over the video's channel median, `hitRate` the share at 5x or more (`HIT = 5` in `workers/lib/niche.ts`), small channels (under 10K subscribers) counted twice; tier core at 1.5x or 20% hits, avoid under 0.7x; `recent30` and `crowding30` are the last 30 days' videos and channels; `gap` = core and 3 or fewer channels in 30 days.
- **Known label noise:** title rules misfile some titles (a one-country what-if can land in what_if_world; a few India-vs-Pakistan comparisons in other or war_map_decides; Indian partition titles in maps_through_time). Families with 10 or fewer Shorts (map_experiment, every_continent, war_alt_history) rest on 1-4 channels each, so their medians are one creator's results: read them as demand proof, not a forecast.

## All families

| family | Shorts | median outlier | hit rate (>=5x) | median views | tier | last 30 d | channels 30 d | gap |
|---|---|---|---|---|---|---|---|---|
| map_experiment | 10 | 28.2x | 80% | 292,523 | core | 10 | 1 | yes |
| your_country | 82 | 1.93x | 15% | 21,994 | core | 18 | 13 |  |
| shape_play | 48 | 4.3x | 43% | 72,722 | core | 20 | 13 |  |
| why_shaped | 380 | 1.08x | 10% | 3,233 | low | 129 | 21 |  |
| what_if_world | 83 | 1.42x | 9% | 22,354 | low | 39 | 9 |  |
| every_continent | 10 | 6.58x | 67% | 88,296 | core | 6 | 4 |  |
| maps_through_time | 31 | 2.05x | 31% | 52,665 | core | 11 | 7 |  |
| war_alt_history | 7 | 3.11x | 36% | 429,564 | core | 4 | 2 | yes |
| war_contested | 43 | 2.51x | 30% | 97,752 | core | 14 | 8 |  |
| war_map_decides | 86 | 0.85x | 6% | 10,551 | low | 27 | 11 |  |
| war_empires | 45 | 1.27x | 17% | 3,587 | low | 17 | 9 |  |
| name_mystery | 45 | 1.35x | 19% | 16,273 | low | 18 | 11 |  |
| scale_journey | 44 | 2.22x | 34% | 12,122 | core | 17 | 9 |  |
| flag_lookalikes | 25 | 2.28x | 34% | 51,617 | core | 11 | 3 | yes |
| india_states | 136 | 1.17x | 17% | 17,060 | low | 41 | 7 |  |
| geopolitics_news | 276 | 0.88x | 6% | 6,418 | low | 102 | 25 |  |
| other | 664 | 0.73x | 2% | 3,469 | low | 171 | 31 |  |

Reading: the biggest-outlier families (map experiments 28x, every-continent 6.6x, shape play 4.3x, alternate history 3.1x) are small and recent; the two families all 40 of our Shorts were made in sit at 1.4x (what_if_world) and 1.1x (why_shaped: the largest family, 380 Shorts, 21 channels posting in 30 days). Live geopolitics news (0.88x) and the 'who would win' war titles (war_map_decides as labelled, 0.85x, mostly India-Pakistan and live-war titles) are the weakest. Our war_map_decides format differs from that family on purpose (powers that never fought, the terrain decides, never a winner); its proof is the tail (283x, 10.8x), not the median.

## Top 10 per family (by outlier)

### map_experiment (10 Shorts, 28.2x median, core)

| title | views | outlier |
|---|---|---|
| [Can Countries Roll Down a Hill #geography #animation](https://youtube.com/shorts/23XjUKrto-U) | 2,774,711 | 267.5x |
| [Can Countries Roll Down a Hill (Roundest city) #geography #animation](https://youtube.com/shorts/AH_4pHwyfqI) | 924,452 | 89.1x |
| [Are Country Capitals Perfectly Balanced #geography #animation](https://youtube.com/shorts/hTzs5vGDa18) | 555,809 | 53.6x |
| [Can Countries Survive an Earthquake #geography #animation](https://youtube.com/shorts/GypBY_v4iZ0) | 381,009 | 36.7x |
| [Can Countries Roll Down a Hill (Smallest Cities) #geography #animation](https://youtube.com/shorts/cVsaEuC_WwY) | 303,053 | 29.2x |
| [Are Countries Perfectly Balanced (Second Biggest Cities) #geography #animation](https://youtube.com/shorts/r0VpxAGljCc) | 281,993 | 27.2x |
| [Are Capitals Perfectly Balanced #geography #animation](https://youtube.com/shorts/vF_LXCDJ4lA) | 146,197 | 14.1x |
| [Can Countries Skip Across a Lake #geography #animation](https://youtube.com/shorts/M0ag03Q0yC8) | 96,726 | 9.3x |
| [Every Country Melts, and Only One Is Left #geography #animation](https://youtube.com/shorts/9Lljm9uzah4) | 49,911 | 4.8x |
| [Can Country Capitals Survive an Earthquake #geography #animation](https://youtube.com/shorts/C_5tO_t2P7I) | 14,184 | 1.4x |

### your_country (82 Shorts, 1.93x median, core)

| title | views | outlier |
|---|---|---|
| [🌍 Every Country’s Longest and Shortest Ruling Leader 👑 #europe #geographythroughmaps #mapping #map](https://youtube.com/shorts/jSAB71-x2Bc) | 387,694 | 82.7x |
| [What Year Was Your Country the Strongest? 💪#europe #geographythroughmaps #map #pakistanmap #mapping](https://youtube.com/shorts/QYOvl3gOlzA) | 224,126 | 47.8x |
| [The World at Night Tells the Truth 🌍 What Night Lights Reveal About Countries. #map](https://youtube.com/shorts/c8xJS1xuu9U) | 1,234,958 | 34.2x |
| [Find your country: did it grow ⬆️ or shrink ⬇️?](https://youtube.com/shorts/LnV6iaGPv8Y) | 1,486,943 | 16.7x |
| [Countries That Have No Airports ✈️](https://youtube.com/shorts/JP1bRRW0WDw) | 148,802 | 15.3x |
| [How Good Are Beaches In Your Country? #europe #mapping #geoportal #map #beach #geography](https://youtube.com/shorts/kL5zLcpz9tE) | 47,904 | 10.2x |
| [wich germany controled your country the longest #europe #geographythroughmaps #map #usa  #geography](https://youtube.com/shorts/8u7xRsw_1iM) | 39,743 | 8.5x |
| [Countries Ranked by their Safety / GeoGo_Editz / My Ordinary Life](https://youtube.com/shorts/OklT-pB9A2c) | 476,404 | 6.9x |
| [How Many Desert Are In Your Country?🌵🏜️ #europe #pakistanmap #map #mapping #geoportal #geography](https://youtube.com/shorts/ZCpNDS369DU) | 30,572 | 6.5x |
| [Has Your Country Ever Defeated The USA #europe #pakistanmap #geography #geographythroughmaps#mapping](https://youtube.com/shorts/VgJvsPGfMh4) | 28,571 | 6.1x |

### shape_play (48 Shorts, 4.3x median, core)

| title | views | outlier |
|---|---|---|
| [Every part of this chicken is a real country 🐔](https://youtube.com/shorts/3ZUCGEAptFI) | 6,698,018 | 75.0x |
| [Which Country Is Almost a PERFECT Circle? 🔵](https://youtube.com/shorts/Ab5CgfvwTmM) | 396,415 | 40.7x |
| [Ye Country Maps Animals Jaise Kyun Dikhte Hain? 😱🗺️ #shorts](https://youtube.com/shorts/P4iuDKYxPQY) | 50,349 | 39.5x |
| [Every part of this man is a real country 🌍](https://youtube.com/shorts/ujkPy0yfOgU) | 2,683,443 | 30.1x |
| [Every part of this cat is a real country 🐈‍⬛](https://youtube.com/shorts/JCwYlx1NzVM) | 1,955,142 | 21.9x |
| [Every part of this dog is a real country](https://youtube.com/shorts/U_F0MFAbHVY) | 1,659,655 | 18.6x |
| [This Country Is a 93.4% Perfect Circle 🤯 #shorts #geogrphy #map #facts](https://youtube.com/shorts/RcWXcvZ_xyY) | 139,565 | 13.0x |
| [Country Maps That Look Like Animals & Things!/ 3D Map Animation #shorts #geography](https://youtube.com/shorts/9c-vWutSrco) | 85,048 | 12.8x |
| [Every part of this eagle is a real country](https://youtube.com/shorts/GXo0vhkQTks) | 1,011,894 | 11.3x |
| [¿Sabías que hay países con formas de cosas?🌍🤔 #datoscuriosos #shorts](https://youtube.com/shorts/pFVSHS-WdvE) | 48,877 | 10.3x |

### why_shaped (380 Shorts, 1.08x median, low)

| title | views | outlier |
|---|---|---|
| [Why Chile Is So Long & Narrow 🇨🇱🌶️ History of the World’s Skinny Country 🤯](https://youtube.com/shorts/7iZflr3qD-4) | 10,605,551 | 741.1x |
| [Why Britain's power grid fears half-time](https://youtube.com/shorts/IAEfIM909wA) | 7,520,539 | 84.2x |
| [This Island Looks Like a Glitch on the Map 🤯 #Short](https://youtube.com/shorts/6A4Lb1z-yYs) | 382,248 | 35.7x |
| [El secreto detrás de los mapas mundiales 🤫 #geografia #mapas #datos](https://youtube.com/shorts/GtOKBL8u4i0) | 152,741 | 32.2x |
| [Why Are US State Borders So Straight? 🗺️ #shorts #usa #america  #history #map #geography #texas](https://youtube.com/shorts/z17rQi70wP0) | 276,759 | 25.9x |
| [Google skipped this country](https://youtube.com/shorts/E45MikcDbH4) | 2,208,010 | 24.7x |
| [The Secret Route Russia Uses to Arm Iran / The Caspian Sea Explained ⭐](https://youtube.com/shorts/uy2Bzd3WzHI) | 2,094,059 | 17.8x |
| [India Inside Bangladesh Inside India Inside Bangladesh?! 🤯](https://youtube.com/shorts/BvVYrEbA4L8) | 22,926 | 15.6x |
| [How Many of Canada's Neighbors Do You Know?](https://youtube.com/shorts/1yEbA-bY1IQ) | 68,363 | 15.5x |
| [The Longest Country in the World From North to South! 🌍😱](https://youtube.com/shorts/diPesVTVwK4) | 40,076 | 15.1x |

### what_if_world (83 Shorts, 1.42x median, low)

| title | views | outlier |
|---|---|---|
| [What If the Entire World Became One Country](https://youtube.com/shorts/R1zt38xJ_V0) | 2,951,628 | 51.3x |
| [What If Australia Got Stuck Between China and Pakistan? 😱🗺️](https://youtube.com/shorts/4_J1bZUR12M) | 1,439,096 | 10.1x |
| [🌍 What If Sri Lanka Became 10x More Powerful for 24 Hours? 😱](https://youtube.com/shorts/JQCmYbSLN28) | 1,270,968 | 8.9x |
| [What If Every Country Disappeared Except China? 🌍](https://youtube.com/shorts/_CkbwocT_jA) | 85,396 | 8.8x |
| [Agar Past Mein Jake Sab Badal Diya Toh?⌛ #shorts](https://youtube.com/shorts/tQvf4SalnH4) | 10,173 | 8.0x |
| [What If India And China Get Merge ??](https://youtube.com/shorts/607aRCFBjO4) | 5,214 | 5.2x |
| [What If All 8 Billion of Us Lived on Mars?](https://youtube.com/shorts/RCmAFExKJ2E) | 48,920 | 5.0x |
| [What If Earth Had Only 50 People? 🌍](https://youtube.com/shorts/wK4UmtFQwN4) | 47,708 | 4.9x |
| [🌍 What If India Became an African Country for 4 Hours?](https://youtube.com/shorts/NXeZtTzSjSc) | 686,958 | 4.8x |
| [What If India , Pakistan and China Become One Country](https://youtube.com/shorts/kX4bPQ87pkc) | 4,848 | 4.8x |

### every_continent (10 Shorts, 6.58x median, core)

| title | views | outlier |
|---|---|---|
| [Largest Country in Every Continent 🌍🤯](https://youtube.com/shorts/iuubWu5oW_0) | 88,296 | 33.2x |
| [Strongest Country in Every Continent 🌍🔥](https://youtube.com/shorts/8ShRagJH30E) | 67,611 | 25.4x |
| [Every Continent’s Biggest Empire 🌍 Part 1 / Sabse Bade Samrajya!](https://youtube.com/shorts/PTZ4xDB0lTE) | 62,423 | 23.5x |
| [৭ মহাদেশেদ সাতটি বড় দেশ।](https://youtube.com/shorts/iZmica74sMk) | 8,645 | 6.6x |
| [Every continent looks like something else once you see it #maps #funfacts](https://youtube.com/shorts/AhmcDyLfDRA) | 218,176 | 6.0x |
| [The Closest US State to Each Continent is…?! #geography #maps #usa](https://youtube.com/shorts/dm_jj8rkbxo) | 563,508 | 2.3x |
| [The OLDEST Country on Every Continent! #geography #maps #countries](https://youtube.com/shorts/N52zpLPrijk) | 514,160 | 2.1x |
| [Guess Country on Each Continent by its Shape! #geography #maps #quiz](https://youtube.com/shorts/X-I4uJ7vdV0) | 315,279 | 1.3x |
| [The NEWEST Country of Every Continent! #geography #maps #country](https://youtube.com/shorts/4G724uC_XQM) | 311,973 | 1.3x |
| [The NIGER of Every Continent! #geography #maps #niger](https://youtube.com/shorts/duorQjQXbq0) | 135,717 | 0.6x |

### maps_through_time (31 Shorts, 2.05x median, core)

| title | views | outlier |
|---|---|---|
| [How India’s Map Changed Over Time 🇮🇳 / History of India](https://youtube.com/shorts/Lv0AvvIfXCI) | 177,269 | 66.7x |
| [🌍 How Much Did the Economy Change in Each European Region Since 1926? 📈 #europe  #geography #map](https://youtube.com/shorts/PfrSBK2X84c) | 185,066 | 39.5x |
| [Countries Were Once So Small! 😳](https://youtube.com/shorts/B7upwl5fhAc) | 49,111 | 18.5x |
| [When Did Every Country Become a Country? 🌍 (Year by Year)](https://youtube.com/shorts/w2HK26cXRmM) | 126,550 | 13.0x |
| [How Punjab was Divided ?☪️🕉️](https://youtube.com/shorts/LnFMoSO6s-s) | 3,680,795 | 9.3x |
| [Countries That Used to Be ONE Country!](https://youtube.com/shorts/Q0Y5tHQgil0) | 65,109 | 6.7x |
| [These Countries Didn't Exist a Few Years Ago... 🌍🤯](https://youtube.com/shorts/PNXmv3IMDDA) | 37,053 | 5.6x |
| [How Assam got Divided ?😢☪️🕉️](https://youtube.com/shorts/i2r1ZJ9x8OQ) | 2,163,727 | 5.5x |
| [India Got 3 New States in 2000! 🇮🇳😱 / Map Animation #Shorts](https://youtube.com/shorts/YauoDq1m1vI) | 52,665 | 5.1x |
| [Partition of Bengal Explained🗺️](https://youtube.com/shorts/xYOOFFirOik) | 1,541,231 | 3.9x |

### war_alt_history (7 Shorts, 3.11x median, core)

| title | views | outlier |
|---|---|---|
| [What If Russia Disappeared Tonight? 🤯 #shorts #map #russia #whatif #ukraine](https://youtube.com/shorts/Ts-wDZNWxkc) | 733,351 | 68.5x |
| [What if Germany had won World War One](https://youtube.com/shorts/htWNb7XmPkk) | 837,950 | 14.6x |
| [What if India and Pakistan never separated? #shorts](https://youtube.com/shorts/ApKrzYnT_WA) | 429,564 | 4.7x |
| [What If Alexander the Great Never Left India? 😱](https://youtube.com/shorts/3ASthpFV0Mc) | 443,883 | 3.1x |
| [What if the Soviet Union came back tomorrow](https://youtube.com/shorts/GiVF88RRG1o) | 172,555 | 3.0x |
| [What If the Roman Empire Never Fell](https://youtube.com/shorts/Z4SW5kMRPuE) | 61,630 | 1.1x |
| [What If Marathas Won the Battle of Panipat? 😱🗺️ / Would Pakistan Exist Today? 🇮🇳🌍](https://youtube.com/shorts/IdsjRDnJ044) | 51,770 | 0.4x |

### war_contested (43 Shorts, 2.51x median, core)

| title | views | outlier |
|---|---|---|
| [Why Is the South China Sea So Controversial?🤯](https://youtube.com/shorts/a3hmwozMyog) | 289,989 | 20.3x |
| [India’s Borders Explained: POK, Aksai Chin & Siachen🤯](https://youtube.com/shorts/E4_GQRH8JJw) | 281,748 | 19.7x |
| [What Does "Greater Israel" Really Look Like? 🌍](https://youtube.com/shorts/ZVziBnAQd1Q) | 30,273 | 11.8x |
| [How India lost Chittagong in 1947? 😱🇮🇳](https://youtube.com/shorts/egQ3xvfCsvA) | 168,789 | 11.8x |
| [Where Does the India–Pakistan Border Pass? 😱🇮🇳🇵🇰 #Shorts #facts #mapanimation](https://youtube.com/shorts/rpKCV7DilvE) | 105,493 | 10.1x |
| [All Lost Territories of India ?😢](https://youtube.com/shorts/FbtpyMYSjQA) | 3,880,664 | 9.8x |
| [Why is Gaza just a thin strip of land?](https://youtube.com/shorts/1zEosaGkgR8) | 539,971 | 9.5x |
| [Why Does Nobody Own Antarctica? ❄️](https://youtube.com/shorts/S-NGNGL-qzU) | 62,118 | 6.4x |
| [Why do only 12 countries recognize Taiwan?](https://youtube.com/shorts/zXhRjPQN23Q) | 359,365 | 6.3x |
| [The West Bank of what, exactly?](https://youtube.com/shorts/4iIXt3UVzHo) | 345,332 | 6.1x |

### war_map_decides (86 Shorts, 0.85x median, low)

| title | views | outlier |
|---|---|---|
| [Kya hoga Agar India, china ka war ho jaye? 😱 #shorts](https://youtube.com/shorts/pMM1HDHw5vg) | 361,735 | 283.8x |
| [What If North Korea Went to War With the United States?](https://youtube.com/shorts/QFN0hxZPL9s) | 619,622 | 10.8x |
| [These Countries Would SURVIVE World War 3](https://youtube.com/shorts/dI2JDt_EkzY) | 27,359 | 6.2x |
| [India vs Pakistan: Pehle Hamla Kaun Karega? 😱 #shorts](https://youtube.com/shorts/UNyBsWNWVkU) | 7,058 | 5.5x |
| [India 🇮🇳 vs Pakistan 🇵🇰 Military & Economy Comparison 😱 / #Shorts](https://youtube.com/shorts/1kvPxvB2Fcw) | 40,045 | 3.8x |
| [What If India 🇮🇳 vs Pakistan 🇵🇰 Went to War for 12 Hours? 😱 #indiavspakistan](https://youtube.com/shorts/JIpwkDy-ABQ) | 31,477 | 3.0x |
| [The Most Difficult Countries to Invade 🗺️](https://youtube.com/shorts/pmLkBEeffIY) | 29,123 | 3.0x |
| [Could Russia Actually Invade Europe](https://youtube.com/shorts/_QE_yfBeDik) | 168,730 | 2.9x |
| [Could India Defeat China in a Full Scale War](https://youtube.com/shorts/67vBIS-sDNI) | 165,589 | 2.9x |
| [What If Afghanistan’s Military Power Became 10X Stronger for 6 Hours? 😱🇦🇫 #youtubeshorts #facts](https://youtube.com/shorts/qyub-G9Ev7M) | 28,422 | 2.7x |

### war_empires (45 Shorts, 1.27x median, low)

| title | views | outlier |
|---|---|---|
| [India's BIGGEST EMPIRE 🇮🇳👑 / The Most Powerful Kingdom in Indian History! 🔥](https://youtube.com/shorts/nfTmXZGrg1Y) | 50,697 | 19.1x |
| [Why Has Nobody Ever Conquered All of Europe](https://youtube.com/shorts/zm5F0TACqIU) | 566,875 | 9.9x |
| [The Fall of the French Empire 1812 / GeoGO_Editz / AMOUR PLASTIQUE](https://youtube.com/shorts/Yt2vrhgsinU) | 583,263 | 8.4x |
| [How Russia got So Big ?🗺️⚔️💪](https://youtube.com/shorts/TjFt2IyudxU) | 2,840,261 | 7.2x |
| [What If Maharashtra Tried to Conquer All of India?😱](https://youtube.com/shorts/CfMB3zqidoI) | 948,797 | 6.6x |
| [Biggest Empire Of Every Countries ?? Part - 3 #facts #history #geography](https://youtube.com/shorts/BobpnudzurE) | 6,653 | 6.6x |
| [How America Bought Louisiana 🇺🇸🤯 Napoleon’s $15M Deal 🇫🇷](https://youtube.com/shorts/BmNSUb8HxCA) | 18,713,576 | 5.8x |
| [🌍 5 Modern Countries That Once Had the Biggest Empires! 👑 / Part 3](https://youtube.com/shorts/bEgl2lIFPk0) | 15,294 | 5.8x |
| [The Largest Land EMPIRE in History Mapped! #geography #maps #mongols](https://youtube.com/shorts/sNHiK-ONC7c) | 1,117,320 | 4.5x |
| [America Went SHOPPING for Countries 🛒💸 #shorts #usa #russia #france #geography](https://youtube.com/shorts/RzrdZyHs_x0) | 37,772 | 3.5x |

### name_mystery (45 Shorts, 1.35x median, low)

| title | views | outlier |
|---|---|---|
| [Why Is the Red Sea Called RED?! (It's Not Red) 😳 #shorts #geography  #facts #sea](https://youtube.com/shorts/ceoy7KOLqIw) | 448,658 | 41.9x |
| [Ye Countries Ke Naam Itne Same Kyun Hain? 😱🌍](https://youtube.com/shorts/WR6GVKedJ5k) | 61,034 | 23.0x |
| [Every country named this bird after another country](https://youtube.com/shorts/FsftEElUN_Q) | 1,749,881 | 19.6x |
| [Why Is Greenland Icy and Iceland is Green?❄️ Opposite Name🤯](https://youtube.com/shorts/1bs1gKK-nYE) | 245,695 | 17.2x |
| [Countries That Changed Their Names (One Went Right Back!)](https://youtube.com/shorts/3mcL049nS-g) | 114,773 | 11.8x |
| [These Places Exist TWICE — In Two Different Countries](https://youtube.com/shorts/cQzt_OnI_bI) | 76,248 | 7.8x |
| [5 Countries That Sound Fake But Are 100% Real 🤯](https://youtube.com/shorts/omFD4L1M_5Y) | 20,944 | 7.7x |
| [Why Is the Indian Ocean Called Indian?🇮🇳🌊](https://youtube.com/shorts/4z7mrOY0cbg) | 90,945 | 6.4x |
| [2 New Yorks? 2 Washingtons? 🤯 #shorts #newyork #washington](https://youtube.com/shorts/ISlvYwuZEu8) | 15,024 | 4.7x |
| [How a French Invasion Changed Meat Names 🇫🇷🤯 Why Cow Became Beef 🐄](https://youtube.com/shorts/PPe8yNfztYc) | 9,504,514 | 3.0x |

### scale_journey (44 Shorts, 2.22x median, core)

| title | views | outlier |
|---|---|---|
| [¿Se puede ir de España a Argentina andando? (30.000 km a pie) 🌍#geografia #curiosidades #shorts](https://youtube.com/shorts/DABYjZOxB00) | 670,037 | 141.4x |
| [A man has been walking home for 28 years 🚶](https://youtube.com/shorts/fPR7ry1smn0) | 1,436,213 | 16.1x |
| [¡No creerás el tamaño real de estos estados! 🤯🗺️ #geografia #datos](https://youtube.com/shorts/aB6RnRn42Lo) | 63,723 | 13.4x |
| [Russia is wider than the pluto?😱 #russia #shorts](https://youtube.com/shorts/q4kZ9SKon4o) | 27,986 | 8.8x |
| [Australia is wider than the moon?😱 #australia #shorts](https://youtube.com/shorts/khdJAiYdipU) | 27,945 | 8.8x |
| [¿Cabe toda Sudamérica dentro de Rusia? 😳🌎 #mapas #geografia #short](https://youtube.com/shorts/eeHf_qlJ5sQ) | 40,339 | 8.5x |
| [This world map is 90 metres long 🌍](https://youtube.com/shorts/Pkv1Bzf_gVc) | 699,898 | 7.8x |
| [India Itna Bada Hai Ki Aap Soch Bhi Nahi Sakte! 😱🇮🇳](https://youtube.com/shorts/Qe4atoVXMVs) | 20,187 | 7.6x |
| [¿Se puede ir de España a Nueva Zelanda andando? (25.000 km a pie) 🌏 #geografia #curiosidades #mapas](https://youtube.com/shorts/o3XPfnE-Kqs) | 35,685 | 7.5x |
| [27 Years to Walk Around the World 😱](https://youtube.com/shorts/sqV418ucxW8) | 65,107 | 6.7x |

### flag_lookalikes (25 Shorts, 2.28x median, core)

| title | views | outlier |
|---|---|---|
| [Countries With Almost IDENTICAL Flags 🤯](https://youtube.com/shorts/TL_Vl6YfBC0) | 387,155 | 39.7x |
| [Similar Flags with Countryballs!](https://youtube.com/shorts/d2stGYSD-As) | 38,491 | 33.8x |
| [Most Similar Flag To Your Country Flag🏳️🚩 #europe #geographythroughmaps #mapping #map #geoportal](https://youtube.com/shorts/xeZpyaBkVO0) | 127,211 | 27.1x |
| [Every Country's Flag Hiding in Plain Sight #geography #maps #shorts](https://youtube.com/shorts/vCz9Z6DkOKo) | 875,059 | 24.1x |
| [🌍 3 Desh Jinhone Sabse Zyada Badle Apne Jhande! 😱🚩](https://youtube.com/shorts/yWpyRIX9hqw) | 34,892 | 13.1x |
| [Why Does Nepal Have a Different Flag? 🇳🇵. #shorts](https://youtube.com/shorts/xJ60JzK3_N0) | 34,075 | 10.8x |
| [🎨 How Hard Is It to Draw Your Country’s Flag? 🚩🌍 #geoportal #map #mapguide #mapping #mapper](https://youtube.com/shorts/qmHv1zpZLIc) | 49,315 | 10.5x |
| [Every Country's Flag Hiding in Plain Sight v2 #geography #maps #shorts](https://youtube.com/shorts/xMmimyCfSbA) | 290,067 | 8.0x |
| [🚩How Old Is Your Country’s Flag? 🌍 #europe #europe #geographythroughmaps #geography #history #edit](https://youtube.com/shorts/mF71qcFRbo4) | 22,686 | 4.8x |
| [The Colors in every Country's Flag - Part 1 #countryballs](https://youtube.com/shorts/tnW3TEz4W8c) | 310,540 | 4.6x |

### india_states (136 Shorts, 1.17x median, low)

| title | views | outlier |
|---|---|---|
| [geography of Uttar Pradesh 🌎 📚](https://youtube.com/shorts/u_V6jv5jYYM) | 133,292 | 50.1x |
| [तुम्हारा State किस लिए फेमस है? जानो यहाँ 🇮🇳 #IndiaRap #Shorts](https://youtube.com/shorts/9G7itSXZRLk) | 3,562,843 | 38.9x |
| [geography of Madhya Pradesh 🌎](https://youtube.com/shorts/Of7CnvSQY0Q) | 61,580 | 23.2x |
| [5 Indian States With More Population Than Entire Countries! 😱🇮🇳 #geography #india #mapanimation](https://youtube.com/shorts/E8LhOsogbOM) | 38,351 | 14.4x |
| [🇮🇳 Indian States vs European Countries 🌍](https://youtube.com/shorts/jVvPyPsau5U) | 29,723 | 11.2x |
| [5 Indian States That Share Borders With Other Countries 🇮🇳🌍 #Shorts](https://youtube.com/shorts/SaL8SHb93RU) | 115,405 | 11.1x |
| [India vs Pakistan 🇮🇳🇵🇰 Biggest State Comparison! 😱 #shorts](https://youtube.com/shorts/cNGyFykSlcM) | 111,228 | 10.7x |
| [India Ke Har State Ki Ek Unique Pehchaan! 🇮🇳🔥”](https://youtube.com/shorts/hmsQIwtgmRc) | 27,992 | 10.5x |
| [Pakistan vs Rajasthan vs India 🇵🇰🇮🇳 / Area Comparison 😱 #Shorts](https://youtube.com/shorts/fOLikaMmCnQ) | 86,479 | 8.3x |
| [What If India’s 7 Sister States Became a New Country? 😱🌍](https://youtube.com/shorts/GOP1xz6j0l4) | 1,109,984 | 7.8x |

### geopolitics_news (276 Shorts, 0.88x median, low)

| title | views | outlier |
|---|---|---|
| [India's Length & Width Explained on Map 🇮🇳](https://youtube.com/shorts/heY8FQH5auo) | 47,711 | 17.9x |
| [Why Israel Wants Turkey Out of NATO](https://youtube.com/shorts/eyHXhBZQ8Pk) | 1,929,458 | 16.4x |
| [Greater map of India? #shortvideo](https://youtube.com/shorts/XckLyRIQ13A) | 518,825 | 14.4x |
| [Al Udeid Air Base: The Frontline of the Iran-U.S. Conflict in the Gulf](https://youtube.com/shorts/quGO7-MiLiM) | 48,448 | 11.0x |
| [Why Turkey Suddenly Sees India as a Threat](https://youtube.com/shorts/Q-lN30EInK0) | 1,192,156 | 10.1x |
| [How Does China Look on Maps Around the World? 🌏🇨🇳](https://youtube.com/shorts/MI1RKKGd8qE) | 26,744 | 10.1x |
| [What Happeneds If Nepal & China Change Places](https://youtube.com/shorts/OcoMIrfXULo) | 9,193 | 9.1x |
| [Why Indonesia Just Chose China's J-10 Fighter Jet](https://youtube.com/shorts/M1uQHN4aS7A) | 865,113 | 7.3x |
| [China Controls This River, and 5 Countries Depend on It](https://youtube.com/shorts/JPP3swF5s7k) | 805,227 | 6.8x |
| [How the Ukraine War Made North Korea Richer and Stronger](https://youtube.com/shorts/Eq6IkTGe9Aw) | 800,694 | 6.8x |

### other (664 Shorts, 0.73x median, low)

| title | views | outlier |
|---|---|---|
| [India vs Bangladesh: Who Really Wins? 🇮🇳🇧🇩 #Shorts](https://youtube.com/shorts/9FQlW--g2vc) | 580,664 | 16.1x |
| [#europe #pakistanmap #map #geographythroughmaps #geography #geoportal #mapping #mapguide #history](https://youtube.com/shorts/d2Th8rm8-JY) | 51,137 | 10.9x |
| [Baldi broke his ruler 🇶🇦](https://youtube.com/shorts/wUQFKLTRtvk) | 11,008 | 9.7x |
| [#pakistanmap #europe #geographythroughmaps #map #geography #geoportal #mapguide #mapping #history](https://youtube.com/shorts/fbdbADGu0Vk) | 44,375 | 9.5x |
| [1 country 3 maps #europe #geographythroughmaps #map #mapguide #geography #mapping #romania #geportal](https://youtube.com/shorts/pa9uWdiYmW4) | 35,481 | 7.6x |
| [#europe #geographythroughmaps #geography #mapguide #map #pakistanmap #mapping #history #mapper#edit](https://youtube.com/shorts/C30UHEg-SV8) | 34,806 | 7.4x |
| [#europe#geographythroughmaps #map #map #geoportal #mapguide #geography #mapping #pakistanmap #mapper](https://youtube.com/shorts/DYVZUTyNW0o) | 34,448 | 7.3x |
| [#europe #geographythroughmaps #mapping #geoportal #map #mapguide #history #pakistanmap #geography](https://youtube.com/shorts/w9v0MC_6ztI) | 33,918 | 7.2x |
| [#europe #pakistanmap #geography #geographythroughmaps #map #mapguide #mapping #geoportal #history](https://youtube.com/shorts/u69JhA7ZY9c) | 33,840 | 7.2x |
| [#europe #geographythroughmaps #geography #mapguide #map #pakistanmap #mapping #history #mapper#edit](https://youtube.com/shorts/a6dNaZH_VhQ) | 32,080 | 6.8x |

## Gaps

- Every new format has at least three scan examples and at least one at 100,000+ views (formats.json). Thinnest: war_empires and flag_lookalikes (exactly 3 examples each). every_continent's own top titles are under 100K (88K, 68K); its 100K+ proof is a 293K-subscriber channel's 'oldest/newest country on every continent' (514K and 312K, but only 1.8x and 1.1x its median), so its demand is real but not breakout.
- war_alt_history has only 7 labelled Shorts, mostly from one channel (WorldShift); the 68x 'What If Russia Disappeared Tonight' is a what-if more than history, kept because the plan counts it.
- The scan is from 2026-11-17; nothing newer was re-scanned for this report.
