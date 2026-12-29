# From a voice change to a camera change

Study of [Conflictly, Operations room episode 242](https://www.instagram.com/reel/DhfTfnsA5kp/). Picture is 720 × 1280, 30 fps, 66.37 seconds. Audio runs approximately 66.50 seconds. Times below are sampled anchors. The account's claims have not been independently checked.

| Still time | What to look and listen for | Direction to reuse |
| --- | --- | --- |
| 00.50 | Broken horizontal strips interrupt a small Earth. A filtered female alert repeats over ringing sound. | Open with a sound that establishes the setting. Keep the disruption short. |
| 02.00 | A compact date and colored title accumulate over the globe. | Finish the identifier before the first full answer. |
| 05.57 | The voice clears. The globe grows and a red bulletin sits below the dialogue. | Let the first report change scale. Separate attribution from captions. |
| 09.00 | A low male voice asks a short question. | Clear secondary graphics so the question has space. |
| 16.67 | A tilted blue city map carries a dotted focus ring. The operator continues. | Keep one location readable across several phrases. |
| 22.23 | After a second question, vertical footage begins to cover the map. | Make the insert answer the question. |
| 27.80 | The insert stays in place while geography remains visible at the edges. | Give the viewer time to inspect the evidence. |
| 30.00 | The insert has cleared. A spoken qualification remains on the city view. | Keep uncertainty in the same sequence as the claim. |
| 34.00 | A new male voice introduces context. The wider globe returns. | Change scale when the argument changes. |
| 38.00 | Thin dotted paths accumulate across the curved surface. | Let a shared destination explain the pattern. |
| 42.00 | A brief image disturbance punctuates another question. | Use a single interruption to reset attention. |
| 46.00 | A small electronic accent precedes the operator's return. Red marks stand out on the map. | Isolate one new fact with contrast. |
| 54.00 | A lower voice slows the exchange as the camera pulls away. | Reduce visual activity for the takeaway. |
| 60.00 | The last acknowledgment lands over a complete globe. | Resolve the opening composition. |
| 62.00 | A separate promotional voice and bright phone shot take over. | Keep promotion optional and clearly separate. |

The private review bundle includes these 15 JPEGs and a labeled contact sheet. They are study references only. With a permitted local copy of this exact edition, run the following from this directory using Bash and FFmpeg. Output goes to a fresh temporary directory outside the repository.

```bash
read -r -p "Local source video path? " source_video
frames_dir=$(mktemp -d) || exit 1
for t in 00.50 02.00 05.57 09.00 16.67 22.23 27.80 30.00 34.00 38.00 42.00 46.00 54.00 60.00 62.00
do
  ffmpeg -nostdin -loglevel error -ss "$t" -i "$source_video" -frames:v 1 -an -vf scale=360:640 -q:v 3 "$frames_dir/$t.jpg" || exit 1
done
printf '%s\n' "$frames_dir"
```
