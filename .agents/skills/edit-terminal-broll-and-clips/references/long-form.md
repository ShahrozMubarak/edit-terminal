# From a long recording to a narrated insert

## 1. Find the right moment

Listen to the actual voice track. Mark the phrase, stressed word, first available frame, next sentence and intended return shot. Pick one job for the clip.

| Job | Source to prioritize | What to verify |
| --- | --- | --- |
| Hear someone's exact position | Full speech, hearing or original interview | Speaker, question, date and complete answer |
| Explain a decision | Original podcast episode or expert interview | Relevant expertise, evidence and any conditions |
| Show how news was reported | Broadcaster's full segment or dated bulletin | Anchor versus correspondent, reporting versus commentary |
| Illustrate an action | Relevant location or process footage | What is actually visible, place, period and credit |

For each beat write two or three searches using a name, specific action, named object, date or event and alternate phrasing. For example, try `"port fees" minister full interview March`, `"harbour charges" podcast transcript` and the broadcaster's site plus the event date. Search in the speaker's language when useful. Check the original publisher, public archive, chapter list, show notes and transcript. Trace reposts back to the full recording. Prefer a direct answer over a montage. Keep a backup if available.

Record a stable source URL, publisher, event and upload dates, speaker and role. Separate the original claim from a reporter's interpretation. A speech establishes what was said. Verify factual claims independently. Follow [asset intake](licensing.md). Mark inaccessible sources as leads. If media or permission is missing, give a timestamped shortlist where verifiable and use a cleared illustration or original graphic. Never invent a timecode or present a transcript-only match as a watched clip.

## 2. Search transcripts, then watch the exchange

Use publisher SRT or WebVTT captions, a transcript with timestamps, or a local transcription of authorized media. If needed, extract a speech track for an available transcription tool with `ffmpeg -n -i source.mp4 -vn -ac 1 -ar 16000 speech.wav`. Keep private media and transcripts outside version control.

From the repository root, run the [local helper](../../../../scripts/clip-select.mjs) with Node 22+.

```sh
node scripts/clip-select.mjs search episode.vtt port fees
node scripts/clip-select.mjs search episode.srt harbour charges
```

The helper ranks up to eight non-overlapping matches by distinct words, then brevity. It joins up to four nearby cues. Run synonyms separately. Results are candidate seconds with 20 seconds of suggested context on each side. It does not download, transcribe or verify a speaker. Search visual-only shots by inspecting footage around chapter changes and reporter voiceovers.

- Watch through the complete question and answer, extending beyond the suggested window as needed. Check who is on screen, who is speaking, whether the claim is quoted, hypothetical, disputed or later corrected, and the first and last audible words.
- Compare transcript timing with the actual local edition at the selected passage. Ads, intros, edits and translated captions can shift timing. Check names, numbers, negations and translation against the recording. Correct drift locally.
- Reject a cut that loses a qualifier, reverses meaning, misattributes a voice or implies an unrelated reaction. Never join separate phrases into a new statement. Keep visible cuts between distinct excerpts.
- Rank survivors by direct match to the narration, intelligibility without missing context, usable picture and audio, then timing. If no complete thought fits, change the narration around it or choose another shot.

## 3. Place the insert

**Silent B-roll.** Keep narration continuous. Find the first frame of the visible action. Align it with the emphasized word using `timelineIn = wordFrame - actionOffsetFrames`. Keep enough lead-in to recognize the subject. Cut away when the information is clear. Avoid a talking mouth under an unrelated voice. Mute source sound unless a deliberate ambient layer is needed.

**Spoken excerpt.** Let the narrator pose the question and stop. Give the original speaker the answer, then use narration for the consequence. Keep natural pauses and room for consonants. Short reaction timing in [editing](editing.md) is only a starting point. Preserve meaning even when the answer needs longer. For a J-cut, begin the voice under the previous picture. For an L-cut, carry it over the next picture. Keep the visible speaker lip-synced. Duck music and avoid two competing voices.

**Example with fictional timings.** At 30 fps the action sits 18 frames into the selected shot. The narrator stresses “port” at frame 360. Start the picture at 342, hold for 90 frames and return at 432 exclusive. For a source starting at 742.4 seconds the action occurs at 743.0 and the clip ends at 745.4. These are separate source and timeline clocks.

## 4. Trim a permitted local file

Use the actual project fps. Round the in and out timeline boundaries independently, then subtract to obtain frames. Keep the original and spare material on both sides for revisions. Use an existing writable destination folder. The helper needs FFmpeg with libx264, FFprobe and a filesystem supporting hard links.

```sh
node scripts/clip-select.mjs trim source.mp4 742.4 90 30 port-review.mp4
```

Arguments are source, source start in decimal seconds, output frames, composition fps and new MP4. The helper re-encodes a constant-rate review copy with the first video and optional first audio stream. It checks decoded frame count and refuses to replace an existing file. Inspect language, audio duration, rotation and color before use. For alternate audio tracks, prepare the desired track first. A cut with sound still needs an audio plan.

## 5. Integrate and check the export

- Follow [LunarReturn](../../../../src/components/cinematic/LunarReturn.tsx) for a local muted OffthreadVideo in a Sequence. Register the approved file, place it under public/ and list it in the scene's requiredAssets. Convert the timeline start to the parent sequence's local frame. A pretrimmed file starts at frame zero. Apply the original source offset only once.
- For original speech, route dialogue once through the scene audio plan. With a dedicated scene use audioClipPath, audioDelayFrames and audioSourceOffsetSeconds. Set offset to zero for pretrimmed speech. For several voices in one scene, prepare a synchronized mix and mute the picture track. Avoid duplicating the music bed.
- The [compiler](../../../../src/pipeline/compiler.ts) normally reserves 0.15 seconds at scene end and applies a fade. Leave extra room after the last word, inspect audio-plan.json and listen to the rendered join. Update narration cues, speaker captions, source credits and later scene boundaries after a ripple edit.
- Run `npm run geostudio -- validate PROJECT`, render a preview, watch both joins with headphones and at phone scale, then [verify the final output](../../edit-terminal-production/SKILL.md). Confirm the narration lands on the intended action and the credit remains readable.

## Handoff

Keep a local selects log with one row per candidate. This is an editorial note, separate from the runtime schema.

```text
Beat / narration phrase / word frame / role
Publisher / URL / edition / dates / speaker / language
Source seconds [in, out) / first and last words or visible action / context
Timeline frames [in, out) / fps / sound mode / return shot
Rights status / credit / asset ID / local path / alternative
Decision and reason / watched source / checked encoded joins
```

Report which clips made the export, which remain leads and any substitutions. Keep private source files and full transcripts out of public commits.
