# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
- 2026-12-31 · 暂停并排除宝宝照片生成器选题，不制作或推广。仅在能可靠清理并复核生成标记后才考虑调整首页，定位另页。 — owner's words: "若能做成可靠工具，再将 AI 元数据清理作为主方向，GPS 保留为独立功能页。当前增长计划里出现的 ai baby photo generator 与本站任务不符，也应先停下核查。" (from dijiang:turn_6d22a32b30ec44efb65d)

## Never do
_(none yet)_

## Product decisions
- 2026-12-26 · The JPEG demo uses an Unsplash lake photograph with illustrative GPS tags, not the cabin’s actual coordinates. — why: https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1050&q=80 matches the local image (under 1 channel level average difference); license https://unsplash.com/license. (from run_8823dc06-8a7)

## Open issues
_(none yet)_

## Lessons
- 2026-12-26 · Keep data-jtbd-action on Remove GPS and data-tool-output on the verified result. — why: The file selection only inspects; without the action hook a sample stops before the actual removal. (from run_8823dc06-8a7)
