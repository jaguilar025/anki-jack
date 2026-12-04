---
version: 1
slug: "src-views-mainview-vue"
primary_target: "src/views/MainView.vue"
related_targets: ["src/App.vue","src/components/Dashboard.vue"]
---

# Surface brief: app shell + home hub

Scope: the app shell (bottom navigation, top status bar, shared header) and the home hub (`/main`). The direction extends to every area screen (会話, 漢字, 単語, レンズ, study, landing). Visitor mode: Operate.

Audience and job: a foreign learner of Japanese, on the phone, one-handed. They resume today's study in one tap, or reach any of the four areas (or the Lens camera) in one tap. They keep a daily streak.

Constraints: Vue 3 + Tailwind 4 + reka-ui. Mobile-first at 390×844; desktop must stay usable. es/en/ja UI. The VRM avatar is three.js, which is heavy, so it must be bounded.

## Direction contract

THESIS: Home is the companion's stage. She stands in the centre and the four areas ring her as one-tap buttons, like the gacha home screens learners already open every day. It refuses the settings-form dashboard and the emoji card grid.

OWN-WORLD: The ground is a daylight sky gradient (azure #4aa8ff fading to pale sky). Panels are white and translucent, with generous rounded corners and a thin white inner rim. Ink is navy #16234a. Gold #ffc83d is only for rewards, EXP and the streak. Red #ff6b6b is only for "due" dots. Primary buttons are bevelled ribbons with a shaded bottom edge. Type: a rounded gothic for the UI, Noto Serif JP for study glyphs, and Kouzan Gyosho for calligraphy. Night theme: the same world under a navy night sky.

STORY: The learner sees their companion greeting them by name, today's streak and what is due. They tap 続きから to resume their last list, or reach 会話 / 漢字 / 単語 / レンズ in one tap. They finish with EXP and a line from her, and come back tomorrow to keep the streak.

FIRST VIEWPORT: At the top, a status bar: the companion's name chip, the streak counter, the level with its EXP bar, and the menu. In the centre, the companion waist-up and full-bleed, with a speech bubble. On the right edge, a vertical ring of round area buttons. Above the nav, a ribbon CTA for 続きから plus the list name. At the bottom, a fixed 5-slot bar: ホーム, 会話, a raised center レンズ camera, 漢字, 単語.

FORM: Gacha home screen (ホーム画面). It was IMPECCABLE'S PICK, #1 on the ordered list. seed:a35e1728c96d3801. Signature move: the companion's speech bubble, which reacts to state (greeting, due count, session result) across home, study results and errors.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
