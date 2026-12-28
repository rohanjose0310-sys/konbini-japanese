# Machikado: everyday Japanese

A first-person pixel game for learning the Japanese a visitor needs. No reading required: you listen, then choose.

Places so far:

- **Konbini**: buy lunch at a convenience store register, and ask about the hot snacks and rice balls.
- **Izakaya**: get a seat, ask what's good, find out which cut of meat it is, order it or ask for something else, then pay for whatever you chose.
- **Sushi counter**: ask the chef about each piece, compare tuna cuts, or leave it to them.
- **Meet people**: chat with four locals. Your answers come from your own card, and you choose what to ask them.
- **Ramen shop**: ask about the broths, find the right button on the ticket machine, add a topping, say how you like your noodles.
- **Store**: try clothes on, ask for another size, get gifts wrapped, shop tax-free (the refund system that began in November 2026).

Ways to play:

- **Listen**: hear the staff, pick what it means.
- **Reply**: hear the staff, pick what to say so the visit matches your note. Everywhere but the konbini you also start some conversations yourself.

- **Numbers**: six short lessons, from one to ten up to paying in cash and checking your change. Until you pass "Build the price", the shops let you fill in prices one place at a time.

- **Speaking test**: say ten phrases and see whether your browser understands them. It uses the browser's own speech recognition, which may send audio to the browser's maker.

Missed lines come back at the end of the visit and more often on later visits. Progress is kept in the browser.

## Run it

```bash
pnpm install
pnpm dev
```

`pnpm test` checks the game logic and audio files. `pnpm build` writes a static site to `dist/`.

## Change or add lines

Number lessons are in `src/game/numbers.ts`. All other dialogue is in `src/game/lines.ts`; the order of each visit is in `src/game/konbini.ts`, `izakaya.ts`, `ramen.ts` and `store.ts`, the izakaya and sushi menus in `menu.ts`, the branching conversation in `talk.ts`, and the rooms are in `src/scene/`. To regenerate voices, run a [VOICEVOX engine](https://github.com/VOICEVOX/voicevox_engine) on port 50021, then `node scripts/make-audio.mjs`, which makes any missing files. Add line ids to redo those lines, or `--all`. The script fails if the engine's reading differs from the `kana` in `lines.ts`. Regenerate any line whose `jp` changes.

## Credits

- Voices: VOICEVOX:九州そら / VOICEVOX:玄野武宏 / VOICEVOX:青山龍星 / VOICEVOX:春日部つむぎ / VOICEVOX:麒ヶ島宗麟 / VOICEVOX:冥鳴ひまり / VOICEVOX:WhiteCUL / VOICEVOX:雀松朱司 / VOICEVOX:東北ずん子 / VOICEVOX:ちび式じい / VOICEVOX:東北イタコ / VOICEVOX:黒沢冴白 / VOICEVOX:白上虎太郎 / VOICEVOX:雨晴はう / VOICEVOX:中部つるぎ
- Models: Mini Shop and Food Kit by [Kenney](https://kenney.nl) (CC0); [Konbini and Restaurant Items](https://vintage-japes.itch.io/konbini-and-restaurant-items) by Vintage Japes, textures edited to remove real brands
- Font: [DotGothic16](https://github.com/fontworks-fonts/DotGothic16), SIL Open Font License 1.1
