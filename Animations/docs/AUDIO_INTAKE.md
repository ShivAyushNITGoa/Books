# Audio sources for previews and video production

Audio is selected **per request**. Ask both **what audio the user wants to hear in this preview** and **where the production audio should come from**. A silent feedback preview can precede a fully narrated final film. A supplied file does not force audio into every preview, and permission to generate one voice does not authorize later voices or providers.

The CLI questionnaire (`plan --questions` / `plan --interactive`), JSON planner, intent resolver and planning workbench now preserve these choices. They are **intake/planning**, not an automatic downloader, TTS service or arbitrary audio-file mixer. The visual frame player is still silent. Existing root rendering modes and final voice/approval gates are unchanged.

## Supported intake choices

| User's situation | Ask / preserve | Current execution boundary |
|---|---|---|
| Full audio / finished soundtrack supplied | Does it contain VO, dialogue, music, ambience and effects? Preserve exactly or permit normalization/remixing? Transcript and master duration? | Record as `audioInput: full-mix`, one master, not several invented stems. **Direct master pass-through is not implemented.** Do not put a premixed soundtrack into the clean `voice` path or add a second voice/music/effects layer. |
| VO only supplied | Authorized speaker, approved script, actual format, timing, desired extra sound or no extra sound | `vo-only`, `voiceSource: provided`; configure authorized project-local `voice` and corrected measured `words` through existing contracts. Root `narration` previews use that track. |
| VO + sound effects separately (and optionally music/ambience) | Track roles, source offsets, intended placement, fades, gains, ducking and who may change the mix | `separate-stems`; keep individual originals and cue sheet. **Imported arbitrary SFX/music/ambience mixing is not yet implemented** in the root mixer; it currently uses authored procedural sound plus configured narration. |
| Generate VO and sound effects | Script/sound brief, speaker identity consent, local/cloud provider, budget, privacy, license, output format and review | `create`, independently choose `generate` for voice/effects/music. Generation is a deliberately authorized optional external or local job, **not** a mandatory provider dependency or automatic service call. Importing its result still needs decoding, rights and timing review. |
| Find audio on the internet | Search/download permission, original asset page/author, exact license/version, attribution, commercial/derivative terms, identity/recording rights | Select `internet` independently per role. Public availability is not permission. No automatic search/download occurs; offline conflicts are reported. Pin reviewed local bytes and license evidence before use. |
| User's existing sound library / licensed stock | Library asset ID, source/receipt, allowed uses and attribution, permitted sharing | `library`; do not bundle subscriptions, credentials or restricted downloads. External stems still need an import adapter. |
| Record new narration, dialogue, foley or music | Speakers/performers, consent, room/microphone, performance, takes and delivery specifications | `record`; retain originals and edit decisions. No microphone recording is started by the planner. |
| Procedural sound | What cue/ambience/score is needed? Deterministic seed/timing? Is synthesized sound appropriate? | `procedural` for effects/music; existing authored event/bed/score support is available. This is not general AI sound generation, singing or cloned narration. |
| Mixed workflow / other arrangement | For example supplied VO + generated effects + licensed music, multiple speakers, dialogue from footage, no VO, or no music | `hybrid`, with independent origins and asset notes. Requirements are retained; missing adapters are blockers, not silent substitutions. |
| No audio for this review | Silent motion/script/visual feedback, possibly estimated blocking captions | `previewAudio: silent`. `audioInput: none` means no audio source requested, not a permanent final-audio policy. Current final renderer still requires real voice and ordered gates; do not bypass them for a no-VO final request. |

### Four new optional answer fields

Old v1 answer/intent files remain valid. Each missing field defaults to **`ask`**, not to an assumed generation/download/source policy:

```json
{
  "audioInput": "hybrid",
  "voiceSource": "provided",
  "effectsSource": "generate",
  "musicSource": "library"
}
```

Merge these into the existing full `answers` object. `audioInput` accepts `ask|full-mix|vo-only|separate-stems|create|hybrid|none`. Voice origin accepts `ask|provided|record|generate|internet|library|none`; effects/music additionally accept `procedural`. Preview mode, narration requirement, captions and sound design remain independent. Contradictions are explained rather than rewritten.

The returned `audio` plan contains selected tracks/origins, acquisition steps, unresolved questions, mix policy, checks, blockers and explicit support flags. Choosing a full mix produces **one master track**. `full-mix` plus selected separate sources asks for clarification/hybrid to prevent double mixing. A requested audio preview needing an unavailable master/stem adapter is blocked; a silent visual preview can still be planned. `offline: yes` plus online acquisition is a conflict, not permission to access the network.

Intent asset declarations now also accept `kind: audio-mix` and `ambience`, alongside existing `voice|music|sfx` and other kinds. Paths must remain safe relative paths. Use notes for author/license evidence references, role, offsets/trim/loop boundaries, placement, transcript and permitted edits. These are declarations only: intent validation does not read the audio file, fetch a URL, prove ownership or implement a stem importer.

## Production checklist (all source types)

1. **Inventory and rights:** retain original source, author/performer, source URL or library ID, license/receipt/attribution, speaker consent and intended use. Review AI-provider output terms and allowed identity use. No voice cloning without permission. Use secure environment/platform credentials; never ask users to paste tokens into task bundles.
2. **Decode actual bytes:** a `.wav` suffix does not make an MP3 a WAV. Verify container/codec, complete decode, duration, channels, sample rate, clipping, corruption and meaningful audio. Detect silence; do not label tones or generated placeholders as real speech.
3. **Choose sync direction:** audio-led (animate to supplied VO/master) or picture-led (record/generate/edit to approved picture), or deliberate iteration. Keep originals unchanged, source in/out, timeline offsets, exact frame boundaries and an edit decision list. Do not automatically truncate/stretch supplied audio to a guessed film length.
4. **Speech evidence:** approved transcript must match actual speech; correct measured word boundaries by listening. Mixed masters may need a transcript/clean VO reference and separate handling; ASR confidence alone is not alignment or consent proof. Effects and instrumental music use source/cue timing, not fake word records.
5. **Mix deliberately:** for separate tracks agree gains, fades, ducking, spatial/channel policy, loop seams and whether to retain original video sound. For masters preserve it until changes are authorized; adding procedural music to a supplied finished mix can duplicate content.
6. **QA and review:** check loudness/true peak, missing/duplicated sound, channels/downmix, full decode, all joins and sync; watch/listen end-to-end. Source/provider choice never grants creative approval. Changed files/timing/settings require fresh affected evidence and ordered approvals.
7. **Media storage:** required rights-cleared media may be committed following [MEDIA.md](MEDIA.md). Private VO, recordings, restricted internet assets and disposable renders remain local/ignored. Supply required media via an authorized handoff without leaking credentials or consent records.

## Existing render modes versus future imports

[PREVIEWS.md](PREVIEWS.md) is authoritative for executable root modes: `silent`, `narration`, `mix`, `soundtrack`. `mix` means configured voice **plus current procedural sound**, not any supplied master/stem collection. `soundtrack` means authored non-speech procedural sound without narration, not a generic music-file importer. `--final` still requires configured real voice/corrected words and fresh approvals. A request outside these contracts remains preserved and blocked pending explicit implementation; it must not be falsely reported as rendered.

Tests cover declarations/legacy defaults, all enumerated origins, contradictions, master non-duplication, import limitations, offline conflicts, safe intent asset paths and actual browser editing/export/import/handoff. They do **not** certify downloaded/generated/recorded audio or an external mixer, and no network audio was acquired for these tests.
