# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

Mobile-first web app. It ships in the browser and, later, inside a Capacitor wrapper for Android and iOS. The wrapper does not change the design language: one product look across browser, Android and iOS.

## Users

Foreigners learning Japanese, in two overlapping situations:

- **Learners studying from abroad** (Spanish- and English-speaking first): daily study on the phone, in short sessions.
- **Foreigners living in Japan:** the same study habit, plus on-the-spot help in real life, such as reading a sign, a menu or a document with Lens, or rehearsing a conversation.

Both groups use the app as part of their **immersion**. It should feel like an app made in Japan, not a Western study app with Japanese content.

Expected scale: few users. Accounts are planned but not yet built.

## Product Purpose

An all-in-one companion for learning and living with Japanese. It bundles four equally important areas, all reachable without digging:

1. **Conversation with an avatar.** Voice chat with a 3D (VRM) or Live2D character, with VOICEVOX or OpenAI voices, lip sync and expressions.
2. **Kanji and calligraphy.** Draw kanji (stroke order, recognition), handwritten text recognition, and 行書 (semi-cursive) calligraphy practice by components.
3. **Lens (camera).** From a photo: furigana over the kanji, identify a kanji (N5 cards), and tap any word to hear, read, translate or copy it.
4. **Vocabulary and cards.** Study by category with audio, kanji, furigana and English/Japanese answers, a timer, custom lists (upload and export), and progress tracking.

Success means **a daily habit plus a tool on demand**. Users come back every day for short study sessions and see their progress, and they open Lens or the conversation whenever real life needs it.

## Positioning

Study, real-world reading help and spoken practice live in one place, alongside a character who talks back, in an app that itself feels Japanese. Most study apps cover only one of these: flashcards, a dictionary, or a chatbot. Here the avatar and the Japanese-app feel are part of the immersion, not decoration.

## Operating Context

- Used mainly on a phone, often one-handed, in short sessions: commute, breaks, out in the street in Japan.
- Lens is used in the moment, with the camera pointed at real text, so it must open fast.
- The conversation uses the microphone and speakers, often in semi-private settings.
- The UI language can be Spanish, English or Japanese. Study content (kanji, kana, vocabulary) is never translated.

## Capabilities and Constraints

- **Stack:** Vue 3 (JS, `<script setup>`), Vite, Tailwind CSS 4, reka-ui, motion-v, Pinia, vue-router and vue-i18n (es / en / ja, with es as the fallback). Backend: Hono (`server/`), deployed on Vercel, which proxies OpenAI (chat, TTS, vision) so the API key stays server-side.
- **Rendering:** three.js and @pixiv/three-vrm for 3D avatars, pixi.js and pixi-live2d-display for Live2D, kuromoji for Japanese tokenization, wlipsync for lip sync.
- **Voice:** the Web Speech API (recognition and synthesis) today. Native Capacitor plugins will be needed for mobile, because Android and iOS WebViews do not support it reliably.
- **Progress and data:** stored locally in the browser today, with import, export and clear options. An audio cache is kept in the browser.
- **Planned, not built yet:** a database, sign-in and accounts (few users), and Capacitor builds for Android and iOS.
- **Undecided:** how to monetize the app, if at all.

## Brand Commitments

- **Name: アルタモ (Arutamo).** Written in katakana in the UI; "arutamo" in code identifiers (package name, storage keys). Earlier names ("Nihongo Study", "anki-jack", "Repite") are retired. Copyright line: "ELNEA 2026". Do not invent a logo.
- **Market:** Japan only. The app should feel like a Japanese app, following Japanese app conventions rather than Western ones. China and other Asian markets are explicitly out of scope.
- **Interaction feel:** game-oriented. The app should be dynamic, with options always easy to reach and interactions that are intuitive without explanation.
- **Avatar:** the avatar character is a core part of the identity, not an optional extra.

## Evidence on Hand

Third-party data and assets, with licenses listed in the in-app credits (`src/data/credits.js`):

- KANJIDIC: kanji meanings and readings.
- KanjiVG: stroke order.
- 行書 calligraphy models.
- Sample VRoid 3D avatars, and the Hiyori Live2D model running on the Cubism engine.
- AIRI-derived avatar code and idle animation.
- wlipsync for lip sync.

No users, testimonials, metrics, press or pricing exist yet. Do not fabricate them.

## Product Principles

1. **Everything one tap away.** There are four core areas and none is buried. Reaching any of them, or the options of the current one, must be immediate.
2. **Immersion over translation.** The app itself is part of the Japanese experience. Interface language is a choice, but the feel stays Japanese.
3. **Daily habit, real-life tool.** Design for short, rewarding daily sessions *and* for urgent, in-the-moment use (Lens, conversation) without the two getting in each other's way.
4. **The character is a companion.** The avatar gives the app its personality and its presence; it is not decoration.
5. **Play, not homework.** Feedback, progress and interaction should feel like a game, intuitive and alive, never like filling in a form.
