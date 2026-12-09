---
name: アルタモ (Arutamo)
description: A daylight gacha home screen for learning Japanese, with the companion at its centre.
colors:
  sky: "#4aa8ff"
  sky-top: "#3d9cf5"
  sky-mid: "#8ccbff"
  sky-low: "#dcefff"
  sky-ground: "#f3faff"
  navy: "#16234a"
  primary: "#1459c0"
  ribbon-blue: "#1866cc"
  gold: "#ffc83d"
  gold-ink: "#6b3f00"
  due: "#ff5d5d"
  destructive: "#d93a3f"
  success: "#178a5f"
  area-talk: "#d84a80"
  area-kanji: "#1f9168"
  area-words: "#7d61e6"
  area-lens: "#2a7fe0"
  background: "#eef7ff"
  card: "#ffffff"
  secondary: "#e2f0ff"
  muted: "#e9f3ff"
  muted-foreground: "#47577d"
  accent: "#dbecff"
  border: "#c9def5"
  input: "#bcd5f0"
  night-sky-top: "#070d24"
  night-background: "#0e1838"
  night-card: "#16224a"
  night-primary: "#6fbcff"
  night-foreground: "#eaf2ff"
typography:
  display:
    fontFamily: "'M PLUS Rounded 1c', 'Hiragino Maru Gothic ProN', 'BIZ UDPGothic', system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 800
    lineHeight: 1.25
  headline:
    fontFamily: "'M PLUS Rounded 1c', 'Hiragino Maru Gothic ProN', 'BIZ UDPGothic', system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 800
    lineHeight: 1
  title:
    fontFamily: "'M PLUS Rounded 1c', 'Hiragino Maru Gothic ProN', 'BIZ UDPGothic', system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 800
    lineHeight: 1.375
  body:
    fontFamily: "'M PLUS Rounded 1c', 'Hiragino Maru Gothic ProN', 'BIZ UDPGothic', system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.375
  label:
    fontFamily: "'M PLUS Rounded 1c', 'Hiragino Maru Gothic ProN', 'BIZ UDPGothic', system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 700
  study-glyph:
    fontFamily: "'Noto Serif', 'Noto Serif JP', ui-serif, Georgia, serif"
    fontWeight: 400
  calligraphy:
    fontFamily: "'Kouzan Gyosho', 'Noto Serif JP', serif"
    fontWeight: 400
rounded:
  sm: "9.6px"
  md: "12.8px"
  lg: "16px"
  choice: "18px"
  panel: "22px"
  pill: "999px"
spacing:
  gutter: "12px"
  stack: "12px"
  panel-x: "16px"
  panel-y: "12px"
  touch: "44px"
  ribbon-height: "52px"
  nav-height: "68px"
components:
  button-primary:
    backgroundColor: "{colors.ribbon-blue}"
    textColor: "{colors.card}"
    typography: "{typography.title}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "{spacing.ribbon-height}"
  button-reward:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.gold-ink}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "{spacing.ribbon-height}"
  button-panel:
    backgroundColor: "{colors.card}"
    textColor: "{colors.primary}"
    rounded: "{rounded.panel}"
    height: "48px"
  button-base:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.card}"
    rounded: "{rounded.md}"
    padding: "8px 20px"
    height: "{spacing.touch}"
  panel:
    backgroundColor: "{colors.card}"
    textColor: "{colors.navy}"
    rounded: "{rounded.panel}"
    padding: "12px 16px"
  choice-idle:
    backgroundColor: "{colors.card}"
    textColor: "{colors.navy}"
    rounded: "{rounded.choice}"
    padding: "8px 12px"
    height: "68px"
  choice-right:
    backgroundColor: "{colors.success}"
    textColor: "{colors.card}"
    rounded: "{rounded.choice}"
  choice-wrong:
    backgroundColor: "{colors.destructive}"
    textColor: "{colors.card}"
    rounded: "{rounded.choice}"
  area-button:
    backgroundColor: "{colors.area-talk}"
    textColor: "{colors.card}"
    rounded: "{rounded.pill}"
    size: "60px"
  bottom-nav:
    backgroundColor: "{colors.card}"
    textColor: "{colors.muted-foreground}"
    rounded: "{rounded.panel}"
    height: "{spacing.nav-height}"
  reward-chip:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.gold-ink}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "36px"
---

# Design System: アルタモ (Arutamo)

## Overview

**Creative North Star: "The Daylight Home Screen"**

アルタモ (Arutamo) is built like the home screen of a gacha game played under a clear daytime sky. The companion stands full-bleed in the middle. The interface floats around her as a HUD made of white, translucent panels. Every screen with the bottom bar shares the same sky gradient ground, so moving between areas feels like moving around one place, not between separate pages.

The density is phone-first and one-handed. Large round touch targets, a bevelled blue ribbon for the one primary action, and a fixed five-slot bar with a raised centre camera. Ink is deep navy, never black. Colour has jobs. Blue means act, gold means reward, red means something is due, and each of the four areas has its own gem colour. The night theme is the same world under a navy night sky, not a separate palette idea.

Japanese is first-class. UI chrome uses a rounded gothic. Study glyphs (kanji, vocabulary) use a Mincho serif. The calligraphy practice uses a real gyosho brush face.

**Key Characteristics:**
- Sky gradient ground on every navigated screen, fixed while content scrolls.
- White translucent panels with a thin white inner rim and a soft navy-tinted drop shadow.
- Tactile bevels. Ribbons, area gems and choice cards have a shaded bottom edge that flattens on press.
- Strict colour jobs: blue acts, gold rewards, red marks what is due.
- The companion's speech bubble is the signature voice on home, study results and errors.

## Colors

A saturated daylight palette: sky blues for the ground, navy for ink, and three signal colours that each mean exactly one thing.

### Primary
- **Ribbon Blue** (gradient around ribbon-blue): the bevelled primary-action ribbon (続きから, Start, Next, Retry). It runs from a lighter blue at the top to a deeper blue at the bottom.
- **Action Blue** (primary): active nav tab, links, level label, the companion's name tag, panel-style secondary buttons, focus outline on keyboard-navigated study items. In night mode it lifts to night-primary.

### Secondary
- **Reward Gold** (gold) with **Gold Ink** (gold-ink): only for rewards. That means the EXP bar fill, the streak counter once the streak is above zero, the +EXP chip and the level-up banner on study results.
- **Due Red** (due): only the small "due" dot on the Words tab and the Words area gem, ringed in white.

### Tertiary
- **Area Gems**: four fixed hues, one per area, used as top-to-bottom gradients on the round area buttons on home. Talk is rose (area-talk), Kanji is jade (area-kanji), Words is violet (area-words), Lens is blue (area-lens).
- **Answer Green** (success) and **Answer Red** (destructive): the right and wrong states of study choice cards and the feedback line under them.

### Neutral
- **Sky Ramp** (sky-top to sky-mid to sky-low to sky-ground): the vertical ground gradient, with a pale radial glow at the bottom.
- **Navy Ink** (navy): all foreground text and icons in day mode.
- **Panel White** (card at 90% opacity): panels, nav bar, bubbles.
- **Mist** (background, secondary, muted, accent): quiet fills for hover, chips, and the active-tab pill.
- **Slate Text** (muted-foreground): secondary lines, inactive tabs, translations under Japanese lines.
- **Rim Blue** (border, input): hairlines and field borders.

### Named Rules
**The Colour Has One Job Rule.** Blue means act, gold means reward, red means due. A primary action is never gold. A reward is never blue. Red never decorates.

**The Gold Is Earned Rule.** Gold appears only after the learner has earned something: EXP, a level, a live streak. A streak of zero shows as a plain panel with a grey flame.

**The Navy Not Black Rule.** Text and icons are navy in day and pale blue-white in night. Pure black is not part of the world.

## Typography

**Display Font:** M PLUS Rounded 1c (with Hiragino Maru Gothic ProN, BIZ UDPGothic, system-ui)
**Body Font:** M PLUS Rounded 1c
**Study Glyph Font:** Noto Serif / Noto Serif JP
**Calligraphy Font:** Kouzan Gyosho (public-domain gyosho brush face, subset to the practice kanji)

**Character:** A friendly, heavy rounded gothic does all the interface talking, like a game HUD. The serif Mincho is kept for the things being studied, so learning material always reads differently from chrome.

### Hierarchy
- **Display** (800, 2rem, 1.25): the result title on study results, in Action Blue.
- **Headline** (800, 1.375rem, 1): the Japanese area name in each area's root header (単語, 漢字, レンズ), followed by the UI-language label in a 0.875rem bold muted label.
- **Title** (800, 1rem to 1.0625rem, about 1.375): sub-screen header titles, the companion bubble's Japanese line, ribbon labels.
- **Body** (400, 0.8125rem to 0.875rem, 1.375): translations under Japanese lines, descriptions, list text.
- **Label** (700, 0.6875rem): nav tab labels, area gem captions, the name tag, small counters. Numbers use tabular figures.

### Named Rules
**The Two Scripts Rule.** Interface text uses the rounded gothic. Anything the learner studies (a kanji, a word, a reading) uses the serif. Calligraphy practice alone uses Kouzan Gyosho.

**The Japanese First Rule.** Where a Japanese line and its meaning appear together, the Japanese line comes first and heavier (800). The meaning sits under it, smaller and muted.

**The Heavy Voice Rule.** Interface weight lives at 700 to 800. Regular 400 is for reading text only. Labels stay sentence case with no added tracking.

## Layout

Mobile-first at 390 by 844. Screens use a 12px side gutter. Content is centred in narrow columns: home uses a 28rem (max-w-md) column, area roots default to max-w-xl, and sub-screens go up to max-w-3xl. On desktop the sky simply widens and the column stays centred. The home area ring stays pinned to the right edge of that column, not the window.

The vertical structure is a HUD. A sticky top panel sits under the safe area (at least 12px from the top). Content sits in the middle. A fixed bottom bar, 68px tall, floats 8px above the safe area. Scrolling screens reserve 5.5rem plus the safe area at the bottom so nothing hides under the bar. Stacks of panels and buttons use a 10 to 12px gap.

Every touch target is at least 44px. Primary ribbons are 52px tall and usually full width.

## Elevation & Depth

The world is layered and tactile. Depth comes from three things: translucency over the sky, a soft navy-tinted drop shadow under panels, and inset bevels on anything you can press. There are no hard offset shadows.

### Shadow Vocabulary
- **Panel float** (`box-shadow: inset 0 0 0 1.5px var(--panel-rim), 0 10px 28px -8px rgb(22 35 74 / 0.28)`, with `backdrop-filter: saturate(1.4) blur(10px)`): every panel. In night mode the drop deepens to `0 12px 30px -8px rgb(0 0 0 / 0.55)` and the rim drops to 14% white.
- **Ribbon bevel** (`inset 0 -4px 0 rgb(8 40 110 / 0.35), inset 0 2px 0 rgb(255 255 255 / 0.4), 0 8px 18px -6px rgb(22 103 209 / 0.6)`): the primary ribbon. The bottom bevel shrinks to 1px and the button drops 2px on press.
- **Gold bevel** (`inset 0 -4px 0 rgb(150 80 0 / 0.28), inset 0 2px 0 rgb(255 255 255 / 0.65), 0 8px 18px -6px rgb(180 100 0 / 0.55)`): reward ribbons only.
- **Gem bevel** (`inset 0 -3px 0 rgb(0 0 0 / 0.14), inset 0 2px 0 rgb(255 255 255 / 0.5), 0 8px 16px -6px rgb(22 35 74 / 0.45)`, with a 3px white ring): area buttons on home.
- **Card bevel** (`inset 0 -3px 0 rgb(22 35 74 / 0.1), 0 4px 12px -6px rgb(22 35 74 / 0.35)`): idle study choice cards.

### Named Rules
**The Press Flattens Rule.** Anything pressable has a shaded bottom edge. On press it moves down 1 to 2px and the bevel thins, like a physical button.

**The Tinted Shadow Rule.** Shadows are tinted navy or tinted by the element's own hue. They are never neutral grey.

## Shapes

Everything is soft and round. Panels use a 22px corner. Choice cards use 18px. Ribbons, area gems, chips, the name tag and icon buttons are full pills or circles. The base radius token is 16px, and the shadcn scale derives from it. Panels have no visible outline. Their edge is the 1.5px white inner rim. The companion bubble's tail is a rotated square in panel colour that carries the rim on its two outer sides.

## Components

### Buttons
Tactile, bevelled and confident.
- **Shape:** full pill (999px), 52px tall, 24px side padding.
- **Primary ribbon:** a white 800-weight label on a vertical blue gradient, with a faint dark text shadow and the ribbon bevel. Used for the single main action on a screen: 続きから / はじめる, Next, Retry, the landing Start.
- **Reward ribbon:** the same shape in a gold gradient with gold-ink text. Used only for earned states (the live streak counter on home).
- **Panel button:** a panel at 48 to 52px tall with Action Blue 800-weight text. Used for secondary actions such as Home on results, or the review button beside a ribbon.
- **Icon buttons:** 44 to 48px circles, either bare (back chevron, with an accent hover) or as round panels (the menu).
- **Base button library** (shadcn variants): 12.8px corners, bold text, 44px default height, and a 3px focus ring at 50% ring colour. Used inside dialogs and forms.
- **Disabled:** ribbons go mostly grayscale at 60% opacity.
- **Focus:** a 2px ring-colour outline with an offset on ribbons. Keyboard-navigable study items get a 2px Action Blue outline with a 3px offset.

### Chips
- **Reward chip:** a gold pill, 36px tall, with gold-ink 800-weight text and a small inset bottom bevel (+EXP).
- **Caption chip:** a small panel-coloured pill with a 0.6875rem bold label, under each area gem.
- **Name tag:** an Action Blue pill pinned over the top-left corner of the companion bubble.

### Cards / Containers
- **Corner Style:** 22px.
- **Background:** panel white at 90% (night: deep navy at 88%), blurred over the sky.
- **Shadow Strategy:** panel float (see Elevation & Depth).
- **Border:** none. The white inner rim stands in for it.
- **Internal Padding:** 12px by 16px for bubbles and rows, 20px for study and result cards.

### Navigation
- **Bottom bar:** a single panel, max 28rem wide, with five equal slots: Home, Talk, a raised Lens camera in the centre, Kanji, Words. Each slot has an icon and a 0.6875rem bold label. Inactive slots are slate. The active slot turns Action Blue and gets a pale blue pill behind its icon. The centre camera is a 60px blue ribbon circle lifted 28px above the bar and ringed in panel colour.
- **Area root header:** a sticky panel with the Japanese area name as the headline and the UI-language label beside it, with actions on the right.
- **Sub-screen header:** a sticky panel with a 44px back chevron, a title and an optional subtitle.

### Area Ring (signature)
On home, four 60px gem circles stack vertically on the right edge. Each gem carries its area's Japanese name in white 800 weight, has a caption chip under it, and can carry a due dot.

### Companion Bubble (signature)
A panel holding the companion's Japanese line (1.0625rem, 800) with its meaning under it in muted body text. It has a name tag and a tail pointing up, down or nowhere. It announces politely to screen readers. It is the one place the app speaks to the learner, and it reacts to state: greeting, streak, due count, session result, errors.

### Study Choice Cards
A two-column grid (one column under 360px) of white bevelled cards, at least 68px tall with 18px corners. Right answers turn Answer Green, wrong ones Answer Red, and both get a white circular badge with a check or a cross. The other options dim. The state changes animate over 0.45s with an expo-out ease.

## Do's and Don'ts

### Do:
- **Do** put every screen that has the bottom bar on the sky gradient ground, and build its content from panels.
- **Do** give each screen exactly one primary blue ribbon. Secondary actions are panel buttons.
- **Do** keep gold for things earned: EXP, level-up, a live streak.
- **Do** mark pending work with the 10px due dot, ringed in white, and nothing louder.
- **Do** lead with Japanese at 800 weight and put the UI-language meaning beneath it in muted text.
- **Do** set studied glyphs in Noto Serif JP and calligraphy in Kouzan Gyosho.
- **Do** give every pressable surface a bottom bevel that flattens on press, and keep touch targets at 44px or more.
- **Do** honour reduced motion. All animation and transition durations collapse when the user asks for it.

### Don't:
- **Don't** use gold for a primary action, a nav state or decoration.
- **Don't** use red for anything except the due dot, wrong answers and destructive actions.
- **Don't** use pure black text or neutral grey shadows. Ink is navy and shadows are tinted.
- **Don't** add hard offset shadows or visible outline borders to panels.
- **Don't** set study material in the rounded gothic, or chrome in the serif.
- **Don't** add uppercase, letter-spaced eyebrow labels above headings.
