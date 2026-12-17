# PeriTrack — Motion Spec

Source of truth for every animation and screen transition in the PeriTrack UI.
Pulled from the Figma file **"MIS project"** (file key `wgwBTXDolzxY5y45ZqyG6D`, Page 1) on 2026-11-16;
Onboarding (§4.0) added 2026-11-17; 01b, 03b, 05 and the new Device Detail layout synced 2026-11-19.

Target stack: Expo SDK 58 · expo-router 58 · React Native 0.88 · react-native-reanimated 4.x. Screens use MVC: routes in `src/app/`, views in `src/views/screens/`, logic in `src/controllers/`, data in `src/models/`.

> If the Figma design changes, regenerate this file — the values below are a snapshot.

---

## 1. Motion tokens

### 1.1 Springs (Figma presets → Reanimated `withSpring`)

| Figma easing | Feel | `withSpring` config |
|---|---|---|
| `GENTLE` | soft settle, no visible bounce | `{ mass: 1, stiffness: 100, damping: 15 }` |
| `QUICK`  | fast, snappy (press feedback) | `{ mass: 1, stiffness: 300, damping: 20 }` |
| `BOUNCY` | playful overshoot | `{ mass: 1, stiffness: 600, damping: 15 }` |
| `SLOW`   | heavy, slow (unused so far) | `{ mass: 1, stiffness: 80, damping: 20 }` |

### 1.2 Timing curves (→ `withTiming`)

| Figma easing | Reanimated |
|---|---|
| `EASE_OUT` | `Easing.out(Easing.cubic)` |
| `EASE_IN_AND_OUT` | `Easing.inOut(Easing.cubic)` |
| instant | set value directly, no animation |

### 1.3 Rotation sign

Figma rotation is **counter-clockwise positive**; React Native `rotate` is **clockwise positive**.
All rotations in this doc are already converted to **RN values**.

### 1.4 Suggested constants file

```ts
// src/constants/motion.ts
import { Easing } from 'react-native-reanimated';

export const spring = {
  gentle: { mass: 1, stiffness: 100, damping: 15 },
  quick:  { mass: 1, stiffness: 300, damping: 20 },
  bouncy: { mass: 1, stiffness: 600, damping: 15 },
} as const;

export const ease = {
  out:   Easing.out(Easing.cubic),
  inOut: Easing.inOut(Easing.cubic),
};
```

### 1.5 Colors used by motion states

| Token | Hex |
|---|---|
| navy (primary, pressed bg) | `#0E2433` |
| ink (text) | `#0E1B26` |
| blue (hover / focus accent) | `#3B7BE0` |
| screen bg | `#F4F6F8` |
| soft (idle circle bg) | `#F1F4F7` |
| tile bg | `#E8EDF2` |
| grey text | `#8A94A0` |
| icon slate | `#53677A` |
| badge red | `#E5484D` |
| toggle off track | `#C7CFD9` |

---

## 2. Screen flow & transitions

```
Onboarding 1 ──Next / swipe──▶ Onboarding 2 ──Next / swipe──▶ Onboarding 3 ──Sign in──▶ Login
Onboarding 1/2 ──Skip──▶ Onboarding 3
Login ──Sign in──▶ Signing-in morph ──(1.0s)──▶ Staff & Devices
Staff & Devices / Admin ──device card──▶ Device users list (e.g. Laptop) ──row──▶ Device Detail
Staff & Devices / Admin ──scan FAB──▶ Scan Asset Tag
Staff & Devices ──nav profile icon──▶ Staff Profile
Device Detail ──✎ edit──▶ Edit Device ──Save / ✕──▶ back to Device Detail
Device Detail ──Assignment card / ↗──▶ User Device Details (assignee's profile + details)
Scan Asset Tag ──shutter──▶ Device Detail
Profile / Detail ──back──▶ Staff & Devices
Scan ──close (✕)──▶ Staff & Devices
Staff & Devices / Admin ──nav Stock──▶ Stock ──+ Add stock──▶ Add-stock sheet ──Add to stock / Cancel──▶ Stock
Stock ──back (‹)──▶ Staff & Devices / Admin
Admin ──✓ approve / Add user──▶ Add-user sheet ──Add user──▶ Admin (user added + toast)
Add-user sheet ──Cancel / scrim tap──▶ Admin
```

| From → To | Figma transition | expo-router equivalent |
|---|---|---|
| Onboarding page → next page (Next, Skip, drag) | Smart animate 0.5s `GENTLE` | One route (`/onboarding`) with a horizontal paging `ScrollView`; `scrollTo` for Next/Skip |
| Onboarding 3 → Login | Move in from right, 0.35s ease-out | `router.push('/login')`, `slide_from_right`, 350 ms |
| Device card → Device users list | Move in from right, 0.3s ease-out | `router.push('/devices/[type]')` (e.g. `/devices/laptop`), `slide_from_right` |
| User row → Device Detail | Move in from right, 0.3s ease-out | `router.push('/device/[id]')`, `animation: 'slide_from_right'` |
| Back (list / Detail) | Figma "Back" action | `router.back()` |
| Nav profile → Profile | Move in from right, 0.3s ease-out | `router.push('/profile/[id]')`, `slide_from_right` |
| Detail ✎ → Edit Device | Move in from **top**… in Figma (0.35s ease-out); in code a modal | `router.push('/device/[id]/edit')`, `presentation: 'modal'` (slides up on iOS) |
| Edit Device Save / ✕ | Figma "Back" | `router.back()`; Save first runs the update, then a "Saved" toast on Device Detail |
| Detail Assignment card / ↗ → User Device Details | Move in from right, 0.3s ease-out | `router.push('/staff/[id]')` for the assignee, `slide_from_right` |
| Scan FAB / search-scan → Scan | Move in from **bottom**, 0.35s ease-out | `presentation: 'fullScreenModal'`, `animation: 'slide_from_bottom'` |
| Shutter → Device Detail | Dissolve 0.3s | `router.replace(...)`, `animation: 'fade'` |
| Back (Profile/Detail) | Move out to right, 0.3s | `router.back()` |
| Close (Scan) | Move out to bottom, 0.3s | `router.back()` |
| Admin ✓ / Add user → Add-user sheet | Smart animate 0.45s `GENTLE` (sheet slides up from y 844 → 235, scrim 0 → 1) | Bottom sheet inside the Admin screen (not a route): `withSpring(GENTLE)` on `translateY`, scrim opacity `withTiming(250)` |
| Sheet Add user → User added | Smart animate 0.5s `GENTLE` | Close sheet, remove request row with `exiting={FadeOut}` + `LinearTransition`, show toast |
| Sheet Cancel / scrim | Smart animate 0.3s ease-out | Sheet `withTiming(844, 300 ms, ease-out)` |
| Signing-in → Staff | Dissolve 0.35s | sign-in flips the `Stack.Protected` guard; `index` uses `animation: 'fade'` |
| Nav Stock → Stock / back | Slide from right 0.3s | Since 2026-12-08 Stock is pushed (`router.push('/stock')`, `slideFromRight`) and has a back button instead of a bottom nav; back pops to the dashboard |
| + Add stock → Add-stock sheet | Smart animate 0.45s ease-out | Bottom sheet inside the Stock screen (not a route), same as the Add-user sheet |
| Sheet Toner ↔ Other product | Smart animate 0.3s ease-out | State change inside the sheet; see §4.7 |
| Sheet Add to stock / Cancel / scrim | Smart animate 0.45s / 0.3s ease-out | Close the sheet; Add to stock also saves and shows a toast |

**Signed-out vs signed-in routes.** `src/app/_layout.tsx` wraps Onboarding + Login in
`<Stack.Protected guard={!signedIn}>` and every other screen in `<Stack.Protected guard={signedIn}>`.
Signing in swaps the stack to Staff & Devices, so Back can't return to Login. The session
(`src/models/session.ts`) is an in-memory placeholder: not persisted, so each launch starts at Onboarding.

**About the "Intro" frames in Figma** (`00a`, `01a`, `02a`, `03a`, `04a`): they only exist to fake an
entrance animation in the Figma prototype. In code they are **not separate screens** — implement them
as an on-mount entrance animation inside the real screen (see each screen's "Entrance" section).

---

## 3. Global entrance pattern

Every screen plays an entrance once on mount: elements start offset + transparent and spring to rest.

```ts
// src/hooks/use-entrance.ts
import { useEffect } from 'react';
import { useSharedValue, useAnimatedStyle, withSpring, withDelay, interpolate } from 'react-native-reanimated';

type From = { x?: number; y?: number; fade?: boolean };

export function useEntrance(from: From, config: object, delay = 0) {
  const p = useSharedValue(0); // 0 = start state, 1 = rest
  useEffect(() => { p.value = withDelay(delay, withSpring(1, config)); }, []);
  return useAnimatedStyle(() => ({
    opacity: from.fade ? p.value : 1,
    transform: [
      { translateX: interpolate(p.value, [0, 1], [from.x ?? 0, 0]) },
      { translateY: interpolate(p.value, [0, 1], [from.y ?? 0, 0]) },
    ],
  }));
}
```

Figma moves everything in one go; a **40–60 ms stagger** between groups (via `delay`) reads better on
device and is the recommended interpretation.

---

## 4. Per-screen motion

### 4.0 Onboarding (`Onboarding · 1 Track`, `· 2 Scan`, `· 3 Assign`)

First-launch intro, shown before Login. Layout per page: logo (top centre, y 62) · headline
(Inter Semi Bold 30 / 36 line height, centred) · subtitle (Inter Regular 15 / 22, `#5A6672`) ·
hero illustration · page dots · full-width navy button (350×56, radius 28). Page 3 puts the hero
on top, then the headline; it keeps the page dots and the navy **Next** button (which opens Login),
moved up 29px (y 740 → 711) to fit the terms line underneath (Figma update 2026-11-19; Sign in and
Request access were removed). Background: vertical gradient `#E3EDF7` → `#F5F7FA` → `#F8FAFC`.

| Page | Headline | Hero |
|---|---|---|
| 1 | Every device, accounted for | 3D desk render → `assets/images/onboarding/track.png`, 350×261, colour-corrected to the cool app background (Figma image filter: temperature −0.3, exposure +0.05), edges faded with a radial mask (solid to 80%, transparent at the edge), soft floor shadow |
| 2 | Scan a tag. That's it. | 3D blue scan-icon render → `assets/images/onboarding/scan.png`, 280×280, same colour correction + radial edge fade as page 1, floor shadow |
| 3 | Know who has what. Always. | 3D city-map render with location pins → `assets/images/onboarding/assign.png`, 340×262 (full map, no crop), same colour correction, **no edge fade** (edges stay sharp), shadow fitted to the map: 290×24 at rest (Lean 255 · Peak 232 · Settle 280), top at y 228 in the 330px hero |

**Hero assets** are transparent PNGs exported from the Figma nodes at 3× with the colour filter and
radial fade already baked in (Figma `hero-art` / `art` / `image` layers inside each page's `hero`
instance). Re-export them from Figma if the art changes; don't use the original JPEG renders.

**Paging** — horizontal pager (`react-native-pager-view` or a horizontal `FlatList` with
`pagingEnabled`). Figma: Next, swipe or Skip → next page, Smart animate `GENTLE` 0.5s.

**Page dots** — active dot is a 22×8 navy pill, inactive dots are 8×8 `#C7CFD9`, 6px gap.
Drive width and colour from the pager's scroll position so the pill slides between pages:

```ts
// for dot i, with scrollX a shared value from useAnimatedScrollHandler
width: interpolate(scrollX.value / pageWidth, [i - 1, i, i + 1], [8, 22, 8], 'clamp')
```

**Headline + subtitle** — cross-fade between pages (opacity 0 → 1, `GENTLE`).

**Hero loops (ping-pong, `EASE_IN_AND_OUT`, infinite)**

| Page | Duration | Rest → Peak |
|---|---|---|
| 1 | ≈4.1s, 4-step (see below) | 3D-style float of the desk image — lift, lean, grow, settle |
| 2 | ≈4.1s, 4-step | same 3D float as page 1 (table below); shadow 220×22 at rest |
| 3 | ≈4.1s, 4-step | same 3D float as page 1 (table below); shadow 290×24 at rest, fitted to the map |

Page 2 uses the page 1 table with shadow widths scaled to the smaller image:
Rest 220 · Lean 192 · Peak 174 · Settle 212 (heights/opacity/blur unchanged).
Page 3 shadow widths: Rest 290 · Lean 255 · Peak 232 · Settle 280; blur 6 · 8 · 10 · 6.

Only run the loop for the page that is currently visible.

**Page 1 — 3D float (loop, 4 steps)**. Pivot = centre of the desk image. Rotation in RN degrees
(clockwise positive). The shadow sits under the desk and reacts to height.

| Step | Desk translateY | Desk rotate | Desk scale | Shadow (w×h) | Shadow opacity | Shadow blur | Transition into next step |
|---|---|---|---|---|---|---|---|
| Rest | 0 | 0° | 1.00 | 240×22 | 0.12 | 8 | → Lean: 1.2s ease-in-out |
| Lean | −12 | −2° | 1.03 | 210×19 | 0.08 | 10 | → Peak: 1.0s ease-in-out |
| Peak | −16 | +2° | 1.04 | 190×16 | 0.06 | 12 | → Settle: 1.1s ease-in-out |
| Settle | −3 | −0.5° | 1.00 | 232×21 | 0.11 | 8 | → Rest: `GENTLE` spring |

```ts
// one shared progress value drives everything
const t = useSharedValue(0);
useEffect(() => {
  t.value = withRepeat(withSequence(
    withTiming(1, { duration: 1200, easing: ease.inOut }), // Lean
    withTiming(2, { duration: 1000, easing: ease.inOut }), // Peak
    withTiming(3, { duration: 1100, easing: ease.inOut }), // Settle
    withSpring(4, spring.gentle),                           // back to Rest
    withTiming(0, { duration: 0 }),                         // jump 4 → 0 so the next lap starts at Rest
  ), -1);
}, []);
const steps = [0, 1, 2, 3, 4];
const desk = useAnimatedStyle(() => {
  const p = t.value;
  return { transform: [
    { translateY: interpolate(p, steps, [0, -12, -16, -3, 0]) },
    { rotate: `${interpolate(p, steps, [0, -2, 2, -0.5, 0])}deg` },
    { scale: interpolate(p, steps, [1, 1.03, 1.04, 1, 1]) },
  ] };
});
const shadow = useAnimatedStyle(() => {
  const p = t.value;
  return {
    opacity: interpolate(p, steps, [0.12, 0.08, 0.06, 0.11, 0.12]),
    transform: [{ scaleX: interpolate(p, steps, [1, 0.875, 0.79, 0.97, 1]) }],
  };
});
```

Optional (real app only): add a small device-tilt parallax with `useAnimatedSensor(SensorType.ROTATION)`
— map pitch/roll to `rotateX`/`rotateY` of ±6° with `perspective: 800` for a true 3D feel.

**Page 3 Next** → Login, move in from right 0.35s (then Login plays its own entrance).
In code the footer is shared by all pages: as page 3 slides in, Next moves up 29px and the terms fade in.

### 4.1 Login (`00 · Login`)

**Entrance** — `GENTLE`, starts after 0.2s

| Element | From | Fade |
|---|---|---|
| Hero card | y +30 | ✓ |
| "PeriTrack" wordmark | — | ✓ |
| "Welcome back" + subtitle | y +20 | ✓ |
| Staff ID input | y +60 | ✓ |
| Password input | y +90 | ✓ |
| Remember-me row | — | ✓ |
| Sign-in button | y +180 | — |
| Divider, footer | — | ✓ |

**Hero float (loop, ping-pong)** — 1.8s `EASE_IN_AND_OUT` each way, infinite

| Layer | Rest | Peak |
|---|---|---|
| Monitor tile | y 0 | y −8 |
| Keyboard tile | y 0 | y +6 |
| Mouse tile | y 0 | y −7 |
| Glow circle | 200 px | 230 px (stays centred) |
| "1,248 assets" green dot | opacity 1 | opacity 0.35 |

```ts
t.value = withRepeat(withTiming(1, { duration: 1800, easing: ease.inOut }), -1, true);
// monitor: translateY = interpolate(t, [0,1], [0,-8]) ... etc.
```

**Remember-me toggle** — tap toggles, `BOUNCY`

| State | Track | Knob x |
|---|---|---|
| On (default) | navy `#0E2433` | 19 |
| Off | `#C7CFD9` | 3 |

Track 38×22, knob 18×18.

**Sign in → "signing in" morph** — 0.4s `EASE_IN_AND_OUT`

| Layer | Rest | Signing in |
|---|---|---|
| Button bg | 350×58, radius 29 | 58×58 circle, centred |
| "Sign in" label | opacity 1 | opacity 0 |
| Arrow circle (44px) | right edge | centred, opacity 0.25 |
| Arrow icon | right | centred |

Hold **1.0s** (in code: until the auth request resolves; show an `ActivityIndicator` or spin the
arrow), then fade-navigate to Staff & Devices (0.35s).

---

### 4.2 Staff & Devices (`01c · Staff & Devices (Dashboard)`)

**Dashboard layout (Figma 2026-12-12, `01c · Staff (Dashboard)` and `Admin (Dashboard)`)** — replaces the grey panel and
149×88 cards described below; greeting, bell, summary card and nav keep their style.

| Element | Staff | Admin |
|---|---|---|
| "Hello, <first name>" | 28 Semi Bold, y 65 | 23 Semi Bold, y 67 |
| Quote / summary card | y 101 / y 129 | y 96 / y 114 |
| "Devices" 16 Semi Bold | y 337 | y 327 |
| Device tiles | rows at y 361, 429 | rows at y 351, 419 |
| "Device Ticket issue" 16 Semi Bold, "See more.." 12 Medium `#1981FE` at the right | y 508 | y 494 |
| Ticket cards | y 538 | y 531 |
| Scan FAB (86 ring) | y 730, centre 17 below the nav's top edge | same |

- Device tile: 56×56 `#E8EDF2`, 10 apart, rows 12 apart, 5 + 3 centred: Laptop, Monitor, Desktop, Tablet, Wyse / Projector,
  Printer, Docking. Icon 40 (laptop 52), name 8 Semi Bold at +40. Figma mixes r 20 and r 16; the app uses 20.
  Hover 62 + icon −12° `BOUNCY`, press 50 `QUICK`, release `GENTLE`. Code: `views/components/device-tile.tsx`.
- Ticket cards: 95×165, r 14, 13 apart, scroll sideways; glass with shadow 3 4 6 @25%. **Blank placeholders in Figma**, so
  also in the app; "See more.." has no screen to open yet.
- Entrance as before (`GENTLE`): header, card, title, tiles (y +90, +36 for row 2, 40 ms stagger), tickets from y +40.
- No vertical scrolling (`scrollEnabled={false}`, 2026-12-12): on short phones the ticket cards run behind the nav.

**Previous dashboard layout (Figma 2026-12-07, replaces the old `01 · Staff & Devices` frame)** — greeting "Good Morning"
13 Regular `#5A6672` (y 52; Afternoon / Evening by time in code), "Hello, <first name>" 28 Semi Bold (y 67), quote
"A well-tracked device is a well-protected one." 11 Regular `#5A6672` (y 103), bell at x 318, y 64. Summary card
350×196 at y 129, r 28, hero gradient, glow top-left, 84px white avatar (initials in code), name 24 Semi Bold white,
7 day chips 40×64 r 20 (gap 6, white 22% + 55% border; today white with blue date) for the current week. "Devices"
at y 344; grey panel `#E8EDF2` (380 wide, top r 28) from y 376, grid scrolls inside it. Cards 149×88 r 22, 20 apart,
rows 14 apart: tile 56 r 20, name 15 Semi Bold, a 4px bar (green `#3DD68C` in use, amber `#F5B14C` spare + repair).
Nav labels "Home" / "Profile" 13 Regular. Entrance: header, card, title + panel, then chips (30 ms stagger) and cards.
The values below (positions, 169×124 cards, chevron) describe the previous layout; card states still apply minus the chevron.

**Layout (Figma 2026-11-28, same for 05 Admin)** — "PeriTrack" 28 Semi Bold at y 70 with the bell (46) at x 318, y 64;
"Devices" 20 Semi Bold at y 110. The grid starts **12 below the title on both screens** (01: y 146 — the Figma frame
shows no gap, but the app uses 12 to match 05; 05: the ADMIN pill and "Add user" (y 120) push the title to y 152 and the
grid starts at y 188). Cards 169×124, 12 apart, name 15
Semi Bold at +80. **No meta line** under the name (removed; the old "15 in use" text is gone).

**Entrance** — `GENTLE` 0.8s, starts after 0.15s

| Element | From | Fade |
|---|---|---|
| "Devices" title | y +12 | ✓ |
| "69 total" | — | ✓ |
| Device grid | y +90, row gap 48 → 12 (cards "fall into place") | ✓ |
| Scan FAB | y +194 (from below the nav) | — |

Recommended in code: stagger each card by ~40 ms with `entering={FadeInDown.springify().delay(i*40)}`.

**Device card** (169×124, radius 22) — 3 states

| Property | Default | Hover (web) | Pressed |
|---|---|---|---|
| Card bg | white | white | navy `#0E2433` |
| Border | none | 1.5 px blue | none |
| Icon tile | 56px @ (14,14), r16 | 62px @ (11,11), r18 | 50px @ (17,17), r14 |
| Device icon rotate | 0° | **−12°** | 0° |
| "Go" circle (30px) | `#F1F4F7` | blue | `#293F52` |
| Chevron | ink, x 138 | white, x 141 | white, x 142 |
| Name | ink | ink | white |
| Meta line (not shown since 2026-11-28; kept as an optional prop) | grey | grey | `#B8C4D1` |
| Transition into state | — | `BOUNCY` | `QUICK` |

- Hover only applies on web (`onHoverIn` / `onHoverOut` on `Pressable`). On native, use Pressed only.
- Release → spring back to Default (`GENTLE`), then navigate.

```tsx
<Pressable onPressIn={() => (p.value = withSpring(1, spring.quick))}
           onPressOut={() => (p.value = withSpring(0, spring.gentle))}
           onPress={() => router.push(`/device/${id}`)}>
```

**Scan FAB** (`fab/scan`, 86 ring / 74 button; replaces the old + add-device FAB, opens Scan Asset Tag)

| Property | Default | Hover | Pressed |
|---|---|---|---|
| Button fill | blue gradient `#6BA6F5 → #2F6FD6`  | same | same |
| Button size | 74 | 74 | 68 |
| Scan icon (4 corner brackets + centre line, white, stroke 2.6) | 28 | **32** | **24** |
| Transition | — | `BOUNCY` | `QUICK` |

**Bell (notifications) — ring loop**

Rest 2.5s → wiggle → rest, forever. Badge swells while ringing.

| Step | Bell rotate | Badge size | Transition into step |
|---|---|---|---|
| Rest | 0° | 9 | `BOUNCY` (from Settle) |
| Tilt left | **−16°** | 12 | 0.12s ease-out (after 2.5s wait) |
| Tilt right | **+16°** | 11 | 0.16s ease-in-out |
| Settle | **−6°** | 10 | 0.14s ease-in-out |

Rotate around the bell's centre (23,23 of the 46px button).

```ts
rot.value = withRepeat(withSequence(
  withDelay(2500, withTiming(-16, { duration: 120, easing: ease.out })),
  withTiming(16, { duration: 160, easing: ease.inOut }),
  withTiming(-6, { duration: 140, easing: ease.inOut }),
  withSpring(0, spring.bouncy),
), -1);
```

**Scan FAB — idle "scanning" loop** (the header scan button was removed; the bell now sits at x 318)

The scan line sweeps down inside the corner brackets while a soft ring pulses out
from behind the button. Loops forever while the button is idle. Hover/press stop the loop.

| Step | Scan line y (in 28px icon) | Pulse ring (`#6BA6F5`) | Transition into step |
|---|---|---|---|
| Default | 6 (top) | 74, opacity 0.45 | 0.25s ease-out (from Return) |
| Sweep | 19.4 (bottom) | **104**, opacity 0 | 0.9s ease-in-out (after 0.8s wait) |
| Return | 6 (top) | 74, opacity 0 | 0.7s ease-in-out |
| Hover / Pressed | 12.7 (centre) | 74, opacity 0 | `BOUNCY` / `QUICK` |

The scan line is 16×2.6, r 1.3, white with a white 6px glow.

```ts
// line: 0 = top, 1 = bottom;  ring: 0 = 74px/0.45 → 1 = 104px/0
line.value = withRepeat(withSequence(
  withDelay(800, withTiming(1, { duration: 900, easing: ease.inOut })),
  withTiming(0, { duration: 700, easing: ease.inOut }),
  withTiming(0, { duration: 250 }),
), -1);
ring.value = withRepeat(withSequence(
  withDelay(800, withTiming(1, { duration: 900, easing: ease.inOut })),
  withTiming(1, { duration: 700 }),
  withTiming(0, { duration: 0 }),        // reset invisibly
  withTiming(0, { duration: 250 }),
), -1);
// lineStyle: translateY = interpolate(line.value, [0,1], [6, 19.4]) * size/28
// ringStyle: scale = interpolate(ring.value, [0,1], [1, 104/74]); opacity = interpolate(ring.value, [0,1], [0.45, 0])
// on pressIn/hover: cancelAnimation(line), line.value = withSpring(0.5, spring.quick)
```

**Device grid** scrolls vertically (`ScrollView`, bottom padding 120 so the last card clears the FAB).
Header, nav and FAB stay fixed.

---

### 4.2b Device users list (`01b · Laptop Users`)

Sits between Staff & Devices and Device Detail. The Figma frame shows **Laptop**;
the same screen works for every device type (`/devices/[type]`), with the title, icon and counts
changing per type.

**Layout (390×844, bg `#F4F6F8`)**
| Element | Position / size | Notes |
|---|---|---|
| Back button | x 24, y 58, 46×46 white circle | `router.back()` |
| Icon tile + title | tile 56×56 r 16 at x 24, y 120; "Laptop" 20 Semi Bold at x 92, centred on the tile | No subtitle (removed in Figma 2026-11-28) |
| List panel | `list-bg` x 5, y 182, 380 wide, `#E8EDF2`, top corners r 30, runs past the bottom (Figma 2026-12-06) | Stays still, like the header (back, title, Add Laptop, filter). Only the search bar and rows scroll inside it, clipped by its rounded top. Bottom 113px has a progressive blur (Figma layer blur 0 → 10, from 83.5% of user-list): `expo-blur` `BlurView` (intensity 30, tint light) under a top-to-bottom gradient mask (`@react-native-masked-view/masked-view`); on Android it blurs a `BlurTargetView` around the list (`blurMethod` `dimezisBlurViewSdk31Plus`, plain fade below Android 12) |
| Search bar | x 25, y 198 (16 inside the panel), 350×48, top corners r 30, bottom r 24 | filters by staff name or asset tag; it is the first item in the panel, so it scrolls away with the rows |
| "Add Laptop" button | x 218, y 134, 104×32, r 16, white, shadow 0 2 8 @6% | 13 Semi Bold `#2F6FD6`, label follows the type ("Add Monitor"…). Opens Edit Device blank as **"Add laptop"** (`/edit-device/new?kind=laptop`, same slide-up modal): type preset, status Spare, nobody assigned, purchase date today, no Delete. Save adds the device (same rules as Edit: asset name required and unique, serial required), bumps the type's stock count, and returns here, where the new row appears. ✕ with changes asks "Discard new device?" |
| Filter button | x 329, y 127, 41×41, in the header row 7 after "Add Laptop" (Figma 2026-11-28) | Image `assets/images/filter/filter.png` (@2x/@3x): the 3D blue funnel tile, cropped to its rounded square. Tap → the 03f-style floating menu (220 wide, lined up with the button's right edge, 8 below): **All / Assigned / Unassigned**, each with "N laptops" (counts follow the search), chosen one highlighted with ✓. While Assigned or Unassigned is on: a 14px navy dot (2px `#F4F6F8` ring) on the icon's top-right corner. Assigned = has an assignee; Unassigned = spare |
| User rows | 350×50, r 20, gap 11, list starts 11 below the search bar, scrolls (Figma 2026-12-06) | avatar 40 at x 6 (initials on a pastel tone), name 15 Semi Bold at x 63, y 5, asset-tag chip (`#F4F6F8`, r 6, 18 tall, 12 Semi Bold ink) at y 26, grey 16px chevron at x 324, level with the chip; all rows share these offsets; no status pill or meta line (Figma update 2026-11-19); spare rows show "Unassigned" in muted text with a grey "—" avatar |

**Motion**
| Interaction | Animation |
|---|---|
| Entrance | Header (with Add Laptop and the filter icon) fades in from y +12 (GENTLE); rows stagger: each one from y +24, opacity 0 → 1, 40 ms apart (`FadeInDown.delay(i*40).springify()` with GENTLE values) |
| Filter menu | Same open/close motion as the 03d–03f menus (fade + drop from y −12, GENTLE; close 200 ms ease-out). Picking an option re-filters the rows with `LinearTransition` + `FadeOut` 150 ms. The button fades in with the header |
| Row press | scale 0.97 with QUICK spring, back to 1 when released (same as device cards) |
| Row tap | `router.push('/device/[id]')`, slide from right 300 ms |

---

### 4.3 Staff Profile (`02 · User Profile`)

**Entrance** — `GENTLE` 0.8s, after 0.1s

| Element | From | Fade |
|---|---|---|
| "Staff profile" title | — | ✓ |
| Profile card | y +40 | ✓ |
| Devices list | y +80 | ✓ |
| Offboarding button | y +140 | ✓ |

**Avatar presence pulse (loop, ping-pong)** — 1.3s `EASE_IN_AND_OUT`

| Layer | Rest | Peak |
|---|---|---|
| Green online dot | 14px | 18px (centred) |
| Glow behind avatar | 160px | 190px (centred) |

**Devices in use list** (`list/devices`, x 20, y 450, 350 wide)

- Header "Devices in use" 17 Semi Bold, plus an ink count badge (24×20, r 10) showing how many devices are assigned.
- Rows are 350×68, r 20, white, 8 apart, starting at y 32 inside the list.
  - Left: device icon tile, 48×48, r 14, `#E8EDF2`, using the shared `device-icon/*`.
  - Middle: model in 14 Semi Bold, then "Type · asset tag" in 12 muted text.
  - Right: green "In use" pill, with "Since <date>" in 11 muted text below it.
- Figma data: Laptop Dell Latitude 5440 (MYPKNLT-0142), Monitor Dell UltraSharp 27" (MYPKNMN-0231), Docking Dell WD19S (MYPKNDK-0077). In code, fill the list from the user's current assignments.
- Tapping a row opens Device Detail (slide from right, 300 ms).
- Entrance: the whole list comes in from y +80 with the GENTLE spring (table above). In code, stagger the rows 40 ms apart.
- Row press: scale to 0.97 with the QUICK spring.

---

### 4.4 Device Detail (`03 · Device Detail`)

**Entrance** — `BOUNCY` 0.8s, after 0.1s

| Element | From | Fade |
|---|---|---|
| Hero monitor (not in the current frame) | y −140 (drops in) | ✓ |
| Glow | — | ✓ |
| Carousel dots | — | ✓ |
| "27" 4K Monitor" chip | x −120 | ✓ |
| Spare / In use / Faulty chips | x +160 | ✓ |
| Assignment card | y +300 (springs up) | — |

**Assignment card layout (2026-11-20)** — card 358×319, r 28, white, shadow 0 10 30 @12%, 8 below the chips
(the chips sit 3 below the carousel dots). The whole card opens User Device Details; the ↗ button was removed.
Left: assignee panel 96×172, r 18, gradient `#DCE8F2` → `#B8CEDF`, 9 from the card's left edge and 16 from its top
(avatar 56 at +11, name 12 Medium 4 below it, department 11 Regular right under, status pill 64×20 8 below).
Right (12 right of the panel): "Assigned" 16 Semi Bold 12 from the card top, then seven rows, each 186×35, r 14,
`#F3F5F8`, 5 apart, label 10 Regular grey over value 12 Semi Bold: Serial number, Location, Asset name,
Operating System, Asset Number, Remarks, Purchase Date (written out, e.g. "28 September 2014"). Empty values show "—".
Rows come from `getDeviceFacts()` in `src/models/device.ts`; they are filled in on Edit Device (§4.4c).
Header: Back on the left, ✎ edit (46, white) on the right. Back returns to the previous screen, or Home if there is none.

**Hero monitor float (loop, ping-pong)** — 2s `EASE_IN_AND_OUT`: translateY 0 → −10.

**Glow breathe (loop, ping-pong)** — 2s `EASE_IN_AND_OUT`: 300px → 350px (centred), opacity 1 → 0.7.

**Bottom blur** (`bottom-blur`, Figma 2026-12-06): x 0, y 731, 390×113, behind the assignment card. A progressive background blur (0 → 10) with a white fade (0 → 35%), so the hero gradient softens toward the bottom around the card. Code: the shared `BottomBlur` (`src/views/components/bottom-blur.tsx`, same as 01b), with the hero gradient wrapped in a `BlurTargetView` for Android.

**Search bar** — *removed from `03 · Device Detail` (2026-11-19); kept here for reference.* (350×50, radius 25)

| Property | Default | Focused |
|---|---|---|
| Border | none | 1.5 px blue + 4 px blue glow @ 25% |
| Search icon | grey | blue |
| Placeholder "Search staff or asset tag" | opacity 1 | opacity 0 |
| Query text | hidden | visible (ink, Inter Medium 14) |
| Caret (1.5×18, blue) | hidden | blinks 0.5s on / 0.5s off |
| Transition | → Default: 0.25s ease-out | → Focused: `GENTLE` 0.4s |

In code this is a real `TextInput`: drive the border/glow from `onFocus`/`onBlur`, and let the
native caret replace the fake blinking one. The right-hand scan button opens Scan Asset Tag.

---

### 4.4b User Device Details (`03b · User Device Details`)

This screen opens when you tap the **Assignment card** (or its ↗) on Device Detail. It has the same header,
profile card (Lisa) and offboarding button as Staff Profile (4.3). Below the card, the device list is
replaced by a **Details** list about the user.

**Details list** (`list/devices`, x 20, y 431, 350 wide; title "Details" 17 Semi Bold)
- Rows are 350×54, r 18, white, 8 apart, starting at y 32. Each row has:
  - Left: an icon tile, 38×38, r 12, `#E8EDF2`, holding a 22px line icon in `#536779`.
  - Middle: the label in 13 Regular, muted.
  - Right: the value in 14 Semi Bold, ink, right-aligned at x 336.
- Rows (Figma data):
  - **Date joined:** 12 Jan 2023 (calendar icon)
  - **Department:** Logistic (building icon)
  - **Position:** Logistic Executive (briefcase icon)
  - **Status:** a green "● Active" pill (`#22944F` on `#E2F4E9`, r 12) instead of plain text (check-circle icon). Use amber for "On leave" and red for "Offboarded". The pill (69×24) is centred vertically in the row, 9 from its right edge (text values sit 14 from the right).

**Motion:** the entrance and presence pulse are as in 4.3. The detail rows fade in from y +24, staggered 40 ms apart.
The rows are information only and can't be tapped.

**Code:** route `/staff/[id]` (or `/profile/[id]?view=details`). Back uses `router.back()`.

---

### 4.4c Edit Device (`03c · Edit Device`)

Opened from the **✎ edit button** on Device Detail: a 46px white circle at x 320, y 58, mirroring the back button, with a pencil icon in ink.

**Layout (390×844, bg `#F4F6F8`)** — your latest version: Asset name first, then **Device type** (171 wide, dropdown), Status, Assigned to, Serial number + Location, Asset number + Purchase date, OS, Remarks. The device header card was removed.
| Element | Position / size | Notes |
|---|---|---|
| ✕ close / title | close 46 at x 24, y 54; "Edit device" 17 Semi Bold, centred | ✕ = discard (`router.back()`; ask to confirm if the form is dirty) |
| Form (scrolls) | `form-scroll` y 108, height 632, vertical | Everything below the header scrolls; the footer stays fixed |
| Device header | *removed in the latest frame* | — |
| Field | label 12 Medium muted, then 48 tall white input (r 14), value 15 Regular ink, 14 inset | 76 per row; half-width fields are 171 wide, 8 apart |
| Fields in order | Status (segmented Spare / In use / Faulty) · Assigned to (avatar + "Change" link) · Serial number + Location ▾ · Asset name · Asset number + Purchase date (📅) · Operating system ▾ · Remarks (84 tall, counter "22/200") · "Delete device" (red text) | Same data as the Device Detail card |
| Focused field | 1.5px blue `#2F6FD6` border + 4px blue glow at 18% + blue caret | Figma shows Remarks focused |
| Footer | y 650, height 194, fades from transparent to `#F4F6F8` (opaque from 15%). Two separate buttons: **"Unassign · mark as Spare"** 350×50, r 25, `#FDEAEA` with a red `#E5484D` user-✕ icon and 15 Semi Bold label (y 690), then **"Save changes"** 350×54, r 27, blue gradient (y 752) | Stays fixed above the keyboard (`KeyboardAvoidingView` / `KeyboardStickyView`) |

**Motion**
| Interaction | Animation |
|---|---|
| Open | Modal slides up (native). Fields fade in from y +16, staggered 30 ms |
| Field focus / blur | Border + glow `withTiming` 200 ms; label turns blue on focus |
| Status segmented | The blue knob slides `translateX` between the three options, QUICK spring; the selected label turns blue Semi Bold |
| Device type dropdown (`03d · Edit Device (Device type)`) | Tapping the field gives it a blue border and glow, and its chevron rotates 180°. A menu (230 wide, r 18, white, shadow 0 12 32 @16%) opens 8px below the field. It fades and drops in from y −12 with the GENTLE spring (Figma: smart animate 0.35s) |
| Device type menu rows | 7 options with their shared `device-icon/*`: Monitor, Desktop, Laptop, Tablet, Wyse, Printer, Docking. Each row is 218×44, r 12, with a 32px icon tile (r 9, `#E8EDF2`), label 14 Medium. The selected row has a `#E5EFFD` background, a white tile, a blue Semi Bold label and a blue ✓. Tapping a row, or anywhere outside the menu, closes it (0.2s ease-out) |
| Device type field (closed) | Shows the chosen type's icon in a 28px tile (r 8) before the label, so the icon changes with the selection |
| Assigned to field (closed) | Shows the current assignee: avatar 30 with initials, name 15 Regular, staff ID 12 muted right-aligned before the chevron ▾ |
| Assigned to dropdown (`03e · Edit Device (Assigned to)`) | Same open and close motion as Device type. The menu is full width (350, r 18) and opens 8px below the field. Inside it, top to bottom: <br>• a search box (334×40, r 12, `#F3F5F8`, "Search staff name or ID") <br>• a section label "LOGISTIC" (10 Semi Bold, tracking 0.6; no staff count since 2026-11-28), the device's department first <br>• staff rows 334×48, r 12, 4 apart: avatar 34, name 14 Medium, staff ID 11. The current assignee has a `#E5EFFD` background, a white avatar, a blue Semi Bold name and a ✓ |
| Assigned to: search | In code, filter the rows as you type (`LinearTransition` on the list). Matches can come from any department, grouped under department headers |
| Unassign · mark as Spare (footer button) | **Built 2026-11-28.** Press: scale 0.97 (QUICK). In code it opens a confirmation (native alert, "Unassign from Lisa?" · Cancel / Unassign). On confirm: Assigned to clears to "Not assigned" (fade 150 ms), the Status knob slides to **Spare** (QUICK spring), and the button hides (`FadeOut` + the footer shrinks with `LinearTransition`). Hide the button when the device is already Spare |
| Dropdowns (Location, OS) / date | Open a bottom sheet (GENTLE spring); the chevron rotates 0 → 180° |
| Save press | scale 0.97 (QUICK). While saving, the label becomes a spinner. On success, close, and Device Detail shows a "Changes saved" toast (same as the Admin toast) |
| Delete device | Confirmation sheet with a red "Delete" button. Not designed yet. In code: a native confirm alert; Delete removes the device and returns to Home |

**In code (2026-11-19)** — route `src/app/edit-device/[id].tsx` (full-screen modal, slide from bottom 350 ms) →
`src/views/screens/edit-device-view.tsx`, controller `use-edit-device-controller.ts`. Shared pieces:
`views/components/dropdown.tsx` (`variant="menu"` = 03d floating menu, used for Device type; `variant="sheet"` =
bottom sheet, used for Assigned to, Location and OS) and `views/components/focus-ring.tsx`. Assigned to is a
dropdown of staff (avatar + name · department, plus "Unassigned"). ✕ and Android back ask "Discard changes?"
only if something changed. Save waits 600 ms (stand-in for the API), validates (asset name required and unique,
serial required) and shows "Changes saved" on Device Detail. Purchase date (2026-11-26) opens the same calendar as
Add user's Date field (`DateField variant="popover"`): it floats over the form like the 03f menu (white, r 18, shadow,
full form width up to 360), below the field or above it if there's no room, fading and dropping in from y −12 with
GENTLE and closing in 200 ms ease-out; tap outside to close. The label turns blue while it's open. Dates are stored
as "28 Sep 2014".

**Image (2026-11-28, code only — no Figma frame yet)** — under Remarks, on both Add and Edit device. Empty: a
dashed tile (120 tall, r 14, white, 1.5px dashed `#DBE3EB`) with a 40px `#E5EFFD` tile + picture-plus icon, "Insert image"
14 Semi Bold blue and "Take a photo or choose from your library" 12 grey; press scales 0.98. Tap → "Take photo / Choose
from library / Cancel" (web opens the file picker directly). The photo is cropped 4:3 (`expo-image-picker`,
`allowsEditing`, quality 0.7) and shown as a 4:3 preview (r 14) with a dark 30px ✕ (remove) top-right and a white
"Replace" pill bottom-right. Saved with the device (`Device.image`, a local URI for now); counts as a change for
"Discard changes?". Camera access is asked the first time; if refused, the form shows "Allow camera access in Settings".

**Printers (2026-11-30, code only — no Figma frame yet; follows the user's printer record example)** — when Device
type is Printer, Edit Device shows: Printer name (the asset name), Device type + Department, Status, Location + IP Address,
Serial number + Model, MAC Address, Username + Password (dots, with a "Show / Hide" link 13 Semi Bold blue inside the
field), then Remarks and Image. Assigned to, Asset number, Purchase date and OS are hidden, and there is no Unassign
footer: a printer is shared by its department, so it can be In use with nobody assigned. IP must look like
`10.117.160.12`, MAC like `34:9F:7B:D3:AB:5E` (saved upper-case, `-` → `:`); both optional. On Device Detail the card
title is "Printer details", the panel subtitle is the department, and the rows are Printer name, Location, Department,
IP Address, Serial Number, MAC Address, Username, Password (`getDeviceFacts`; Model removed 2026-11-30 — it is the
header title). The card grows past 319 to fit the
eight rows. Password shows `••••••••` with a "Show" link (10 Semi Bold blue, right); tap the row to reveal or hide it.

**Status colours (Figma 2026-11-28, frames 03c · Edit Device (Status) ×3)** — the knob (114×40, r 11, inset 4) blends to
the chosen status as it slides (QUICK spring, `interpolateColor`): **Spare** `#FFFCA4` / label `#AEA900`, **In use**
`#C9FDDC` / `#2FD653`, **Faulty** `#FDEAEA` / `#E5484D`. Chosen label Semi Bold; the others 14 Medium grey.

**Department + Assigned to (2026-11-20, frames 03e / 03f)**
- **Department field** (171 wide, next to Device type): a 28px department badge (r 8, 2-letter code 10 Bold, e.g. "LG")
  before the name. It opens a **floating menu** (03f), 240 wide, **273 tall (scrolls)**, r 18, lined up with the field's
  right edge, 8 below it. Rows are 44 tall, 4 apart: a 32px badge (r 9, code 11 Bold) and the name 14 — **no "N staff"
  line** (removed 2026-11-28). The chosen department is listed first and highlighted (`#E5EFFD`, white badge, blue Semi
  Bold, ✓); the rest follow the **company order**.
  Departments (updated 2026-11-30, code only — Figma 03f still shows the 2026-11-28 list), in order: **Logistic LG**
  slate, **Purchasing PC** amber, **Component CM** purple, **Process Technology PT** green, **Management MN** coral
  (`#FFB2B2` / `#D62F32`), **Account AC** blue, **Core CO** red, **HR** green, **MIS** purple, **Safety SF** red,
  **NPI NP** yellow (`#FFFEB2` / `#D69C2F`), **QA/QC QA** slate, **EHS EH** amber — `DeptBadge` in
  `views/components/list-parts.tsx`. Production, IT Support, Accountant and Maintenance were dropped; sample staff moved
  Accountant → Account, Production → Component.
  Departments and codes: `getDepartments()` in `src/models/staff.ts` (also used by Add user's Department dropdown).
- **Assigned to field**: avatar 30, name 15, staff ID 12 grey on the right, chevron. It opens a **floating menu**
  (03e), full field width, r 18, padding 8, **263 tall** (~3½ people, then scroll; Figma 2026-11-28): a search box (40 tall, r 12, "Search staff name or ID"),
  then every user in the company grouped by department, **in the same order as the Department menu** (03f): the
  device's department first, then the rest in the Department menu's order (empty ones
  skipped). Each group starts with a header row: a **20px department badge** (r 8, same colours as 03f) + the name,
  e.g. "LOGISTIC" (10 Semi Bold, tracking 0.6, grey), 8 apart (Figma 03e updated 2026-11-28; the list is a vertical
  scroll frame inside the 263-tall menu). Rows are 48 tall,
  4 apart: avatar 34, name 14, staff ID 11. No "Unassign" row in the menu any more (removed 2026-11-28) — unassigning
  is the red "Unassign · mark as Spare" footer button. While typing, the menu shrinks above the keyboard.
- Location and Operating system still open bottom sheets. **03g · Edit Device (Operating system)** (Figma, added
  2026-11-28; updated by design the same day): scrim ink 45%; white sheet, top radius 32, 404 tall; handle 40×5 at +10;
  title "Operating system" 20 Semi Bold at x 24, +32; options 354×44 (inset 18), r 12, label 14 Medium at +8 —
  **Windows 11, Windows 10, Windows 8 / 8.1, Windows 7, Windows Vista, Windows XP, iOS, None** ("None" for devices without
  an OS, added back to the 03g frame too, sheet 448 tall; macOS, iPadOS and ThinOS removed; a device that still has an old value keeps it as an extra last row). The chosen one is **green**: `#C9FDDC`
  row, `#2EC284` Semi Bold label and ✓ (`Dropdown selectedTone`); other menus stay light blue.

---

### 4.5 Scan Asset Tag (`04 · Scan Asset Tag`)

**Entrance** — `GENTLE` 0.7s, after 0.1s

| Element | From | Fade |
|---|---|---|
| Viewfinder | y +30 | ✓ |
| Mode tabs (QR · Serial · Barcode · Photo · NFC) | y +20 | ✓ |
| Gallery button | y +200 | — |
| Shutter button | y +240 | — |
| Flash button | y +280 | — |
| Hint text | — | ✓ |

(The increasing offsets make the three buttons arrive left → right like a wave.)

**Scanning sweep (loop, ping-pong)** — 1.1s `EASE_IN_AND_OUT`

| Layer | Rest | Peak |
|---|---|---|
| Scan line (219×3, blue) | y 158 | y 188 |
| Scan glow (230×10) | y 155 | y 185 |
| Corner brackets (4 × L-shapes) | at rest | each inset 6px toward centre (x and y) |

Positions are relative to the viewfinder (350×420). The line sweeps across the barcode label
(label box y 155–191).

---

### 4.6 Admin (`05 · Admin`, `05a · Admin (Add user)`, `05b · Admin (User added)`)

**Moved 2026-12-07:** the dashboard is now the same for staff and admins (`admin Dashboard` frame). The **ADMIN**
badge and **Add user** live on the admin's own profile (`/profile/me`, §4.3): ADMIN badge under the meta line on the
profile card, then an "Admin" section with an **Add user** row (68 tall, r 20, white; 48px `#E5EFFD` tile with the
add-user icon, "Add user" 14 Semi Bold blue, "Create an account for a new staff member" 12 grey, chevron) above
"Devices in use". The row opens the same sheet and toast described below. No Figma frame yet.

Previously: same layout as Staff & Devices plus an **ADMIN** pill next to the logo and an **Add user** button.
The current frames (2026-11-19) have no Access requests list, so in code "Add user" opens an empty
sheet. Demo login: a Staff ID containing `admin` signs in as an admin.

**Layout (390×844)**
| Element | Position / size | Notes |
|---|---|---|
| ADMIN pill | x 157, y 79, 62×22, r 11 | fill `#E5EFFD`, text 11 Bold `#2F6FD6`, tracking 0.8 |
| "Access requests" + count badge | y 124 | badge 24×20 red `#E5484D`, white 12 Bold |
| "Add user" button | x 262, y 120, 104×32, r 16 | white, opens the empty sheet |
| Request card | 350×72, r 20, gap 8, list top y 164 | avatar 44 (initials on pastel), name 15 Semi Bold, meta 12 |
| Decline / Approve | 36×36 circles at x 254 / 298 | decline `#FDEAEA` with red ✕; approve uses the scan-button blue gradient with white ✓ |
| Devices title / grid | y 414 / y 448 (grid scrolls, height 308) | moves up to 334 / 368 when the list gets shorter |
| Add-user sheet (05a) | top y 235, top radius 32, white (updated 2026-11-26) | handle 40×5 at +10; title "Add user" 22 Semi Bold at +32; no subtitle. Fields in order: Employee ID, Full name, Date, Email, Department, Role |
| Sheet labels / fields | label 12 Medium `#8A94A0`, 12 above its field; fields 342×36, r 14, `#F4F6F8`, text 15 Regular inset 14 | 12 between a field and the next label; 12 between "Role" and the toggle. Employee ID is required and unique (becomes the staff id); Date is the join date, pre-filled with today and picked on an inline calendar (see below). Department is required and picked from a dropdown of every company department (the 03f floating menu: full field width, 32px badge + name + "N staff", chosen one first and highlighted); the field shows a 22px badge before the name |
| Role toggle | 342×36, r 14; knob 29 tall, r 11, inset 4, width = (342 − 8) ÷ options (Figma shows 2 → 167; code has 3 → ~111) | Staff / Admin / Intern 14, selected Semi Bold ink, other Medium grey. Intern added in code 2026-11-26 (not in Figma yet); interns get Staff access and the position "Intern" |
| Add user / Cancel | button 17 below the toggle, 342×40, r 20, blue gradient, 16 Semi Bold white; Cancel 44 tall, 15 Medium grey | |
| Toast (05b) | x 20, y 54, 350×56, r 18, ink | green ✓ circle 28 (`#33BF73`), "Aiman Hakim added as Staff" 14 Semi Bold white |

**Date calendar (code only, 2026-11-26 — no Figma frame yet)** — `views/components/date-field.tsx`. Also used by Edit Device · Purchase date (floating version, §4.4). Monday-first grid,
cells 38 tall, day circle 34: today `#E5EFFD` with blue Semi Bold text, selected day the blue gradient with white
Semi Bold text. Month title 15 Semi Bold with a ⌄, ‹ › 30px white circles. A "Today" link shows when another day is picked.
Tapping the title switches to a **year picker**: 4 × 3 grid of years (pills 68×36, r 18; this year light blue, the shown
year blue gradient), title "2016 – 2027" with ⌃, ‹ › page 12 years. Picking a year returns to the day grid for that
month in that year (cross-fade 180 ms).

**Motion**
| Interaction | Animation |
|---|---|
| Tap ✓ Approve | Sheet `translateY` 844 → 235 with GENTLE spring; scrim (ink, 45%) opacity 0 → 1 over 250 ms. The sheet opens filled in from that request. |
| Tap Add user (in the sheet) | Sheet goes back down; the approved card fades out (`FadeOut` 200 ms) while the cards below slide up (`LinearTransition.springify()` GENTLE); count badge 3 → 2; Devices section slides up with the list |
| Toast | Slides from y −70 → 54 with GENTLE spring, stays 2.5 s, then slides back up (Figma shows only the "shown" state) |
| Cancel / tap the scrim | Sheet back down 300 ms ease-out, scrim fades |
| Tap the Date field | Calendar card (r 18, `#F4F6F8`, under the field +8) fades in 200 ms; the fields below slide down with `LinearTransition` GENTLE; the field shows the blue focus ring and the calendar icon turns blue. ‹ › change month (grid cross-fades 180 ms). Picking a day closes it (fade out 150 ms) |
| Decline ✕ | Not wired in Figma. In code: same fade-out and slide-up as an approved card, without the toast or with a "Request declined" toast |
| Role toggle | Selected knob slides `translateX` 0 ↔ 167, QUICK spring |

---

### 4.7 Stock (`06 · Stock`, `06a · Stock (Add toner)`, `06b · Stock (Add other product)`, `06c · Stock (Stock added)`)

Updated 2026-12-08: the title block is replaced by a back button, Stock has no bottom nav, the Location field is gone from
the sheet (new stock is kept in the IT Store), and other products are grouped into Cables / Mouse / Keyboard sections.

Added 2026-12-07. Opened from **Stock** in the bottom nav (right slot) on both dashboards (`01c` and `admin Dashboard`),
which no longer show **Profile** there. Stock is shown to staff and admins alike. In code, your profile now opens
from the blue summary card on the dashboard (avatar + name).

**Layout (390×844)**
| Element | Position / size | Notes |
|---|---|---|
| Back | x 20, y 59, 46 circle, white | chevron-left; `RoundButton` + `ChevronLeft`, as on the device list |
| + Add stock | x 254, y 72, 112×32, r 16, white, `shadow.row` | blue + (14, stroke 2.2) and "Add stock" 13 Semi Bold `#2F6FD6`; opens the sheet |
| Summary tiles | 3 × 110×70, r 20, white, gap 10, y 130 | value 22 Semi Bold at (14,12): ink (items in stock), amber `#CC7A1F` (low stock), red `#D64545` (out of stock); label 11 Medium grey at (14,42) |
| Search | x 20, y 214, 350×44, r 22, white | search icon 18 at (16,13); placeholder "Search toner, printer or product" 14 Regular grey; matches name, printer and category |
| Filter chips | y 270, 32 tall, r 16, gap 8, padding 14 | All / Toner / Other products. Selected navy `#0E2433` + white 13 Semi Bold; others white + `#5A6672` 13 Medium |
| List panel | x 5, y 313, 380 wide, `#E8EDF2`, top r 28, scrolls | section titles 13 Semi Bold `#5A6672` at +19 with "N items" 12 Regular grey right-aligned; first row 26 below the title |
| Stock row | 350×64, r 20, white, gap 8 | icon tile 44 r 14 `#E8EDF2` at (10,10) with a 32px icon (`toner`, or a product icon); toner colour dot 12 with 2px white ring at (42,42); name 15 Semi Bold at (66,13); printer (toner) or "Category · Location" (other) 12 Regular grey at (66,34); both one line, truncated before the pill |
| Stock pill | right inset 14, centred, 24 tall, r 12, padding 10 | 12 Semi Bold. **In stock** (qty > alert): `#E2F4E9` / `#219454` "N in stock". **Low** (0 < qty ≤ alert): `#FEEED9` / `#CC7A1F` "N left". **Out** (qty 0): `#FDECEC` / `#D64545` "Out of stock" |
| Sections | Toner, Cables, Mouse, Keyboard, Other products (`stockGroup` in the model) | empty sections are hidden; the panel runs to the bottom of the screen (no bottom nav) |

Toner colour dots: Black `#1F2933`, Cyan `#1FB6E0`, Magenta `#D6338A`, Yellow `#F2C230`.
Pill colours are the existing tokens `PT.greenBg/green`, `PT.amberBg/amber`, `PT.dangerBg/danger`; the stock pill has
no dot, unlike `StatusPill`.

**Add-stock sheet (06a Toner / 06b Other product)** — same build as the Add-user sheet (§4.6): white, top r 32, handle
40×5 at +10, title "Add stock" 22 Semi Bold at +32, labels 12 Medium grey 27 above their field, fields 342×36 r 14 `#F4F6F8`
with 15 Regular text inset 14, 12 between a field and the next label. Top y 194 (toner) / 279 (other product).

| Field | Toner (06a) | Other product (06b) |
|---|---|---|
| Product type | toggle 342×36, knob 167×28 r 11 inset 4: **Toner** \| Other product | same, **Other product** selected |
| 2nd | For printer: dropdown, printer icon 18 + "Canon iR-ADV C3830 · PKNP4226" + ⌄ | Category: dropdown, e.g. "Accessories" |
| 3rd | Toner model: text, e.g. "Canon C-EXV 49" | Product name: text, e.g. "USB-C cable 1m" |
| 4th | Colour: 4 chips, each (342 − 3×6) ÷ 4 ≈ 81×32, r 16, `#F4F6F8`, dot 12 at (10,10), name 12 Medium at x 28. Selected `#E5EFFD`, 1.5px `#2F6FD6` border, blue Semi Bold text | — |
| Quantity / Alert when below | two columns 165 wide, 12 apart. Quantity stepper: − / + white circles 28 at inset 4 (− grey, + blue), value 15 Semi Bold centred. Alert: number field | same |
| Buttons | "Add to stock" 342×40 r 20 blue gradient, 16 Semi Bold white, 18 below Quantity; Cancel 44 tall, 15 Medium grey | same |

Rules (code, not in Figma): quantity ≥ 1; alert ≥ 0; toner needs a printer, model and colour; other product needs a
category and name. Adding an item that already exists (same printer + model + colour, or same category + name + location)
adds to its quantity instead of creating a second row.

**Motion**
| Interaction | Animation |
|---|---|
| Entrance (on mount) | header y +12 fade, then summary tiles, search and chips (y +12 fade, 40 ms stagger), then rows "fall into place" like the device grid (§4.2, 40 ms stagger); `GENTLE`, starts 0.15s |
| Filter chip tap | selected chip bg/text cross-fade `withTiming(180)`; list rows re-layout with `LinearTransition.springify()` `GENTLE`, removed rows `FadeOut` 150 ms |
| Row press | `PressRow` (`views/components/list-parts.tsx`): scale 0.97, `QUICK` in / `GENTLE` out |
| + Add stock | sheet `translateY` 844 → top with `GENTLE` spring; scrim (ink 45%) 0 → 1 over 250 ms |
| Toner ↔ Other product | knob `translateX` 0 ↔ 167, `QUICK` spring; toner-only fields (For printer, Colour) fade out 150 ms / in 200 ms and the fields below slide with `LinearTransition` `GENTLE`; the sheet top springs between y 194 and 279 |
| Colour chip tap | selected style cross-fades 150 ms; dot scales 1 → 1.2 → 1 (`BOUNCY`) |
| Stepper − / + | value changes instantly; the tapped circle scales 0.9 on press (`QUICK`). − is disabled (opacity 0.4) at 1 |
| Add to stock | sheet down 300 ms ease-out; new/updated row fades in (`FadeIn` 200 ms) or its pill cross-fades to the new count; toast "4 × Canon C-EXV 49 Black added" (as §4.6 toast) |
| Cancel / scrim | sheet down 300 ms ease-out, scrim fades |

**Use-stock sheet (`06d · Stock (Use stock)`, `06e · Stock (Stock taken)`)** — added 2026-12-08. Tapping any stock row
opens it (row presses in: scale 0.98, opacity 0.85). Same sheet build and motion as Add stock; code in
`views/components/take-stock-sheet.tsx`, shared parts in `stock-parts.tsx`.

| Element | Figma 06d | Notes |
|---|---|---|
| Title | "Use stock" 22 Semi Bold at +32 | |
| Item card | 342×64, r 20, `#F4F6F8`, 13 below the title | the row's content: white icon tile (dot ringed `#F4F6F8`), name, printer / "Category · Location", stock pill |
| Quantity / Left after | two columns 165 wide, 12 apart | stepper from 1 to the count in stock (− off at 1, + off at the count); "Left after" read-only, 15 Regular grey |
| For printer | dropdown, toner only, preset to the toner's printer | other products skip it |
| Buttons | "Take from stock" blue gradient (green on tap), Cancel | disabled when the item is out of stock; the sheet then says "Out of stock. Add stock before taking any." |

On Take from stock: sheet down 300 ms ease-out, the row's pill and the summary tiles update, toast
"2 × Canon C-EXV 49 Black taken · 6 left" (06e, as §4.6 toast). The count never goes below 0. The printer chosen is not
stored yet (no stock history).

---

## 5. Unused component

`filter-chip` (Default ↔ Selected, `BOUNCY` in / `GENTLE` out) still exists in the Figma
"PeriTrack · Components" section but was removed from the Staff & Devices screen. Ignore unless
filters come back.

---

## 6. Implementation notes

- **Respect reduced motion**: wrap loops with `useReducedMotion()` from Reanimated and skip loops /
  shorten entrances when it returns `true`.
- **Loops should pause off-screen**: start loops in `useFocusEffect` (expo-router) and
  `cancelAnimation` on blur, so the bell/scan/hero loops don't run on hidden screens.
- **Icons**: the 7 device icons (monitor, desktop, laptop, tablet, wyse, printer, docking) are
  Figma components `device-icon/*`, redrawn from their rect/ellipse data with `react-native-svg`
  in `src/views/components/device-icon.tsx`.
- **Layer blurs**: React Native can't blur, so Figma glows and floor shadows are drawn as radial
  gradients (`Glow` in `src/views/components/primitives.tsx`, `SoftEllipse` in `floating-hero.tsx`).
- **Font**: Inter (Regular 400, Medium 500, Semi Bold 600).
- **Placeholder data**: device counts ("15 in use · 3 spare", "69 total") are sample values.
