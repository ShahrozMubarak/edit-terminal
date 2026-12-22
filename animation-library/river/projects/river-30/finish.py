from pathlib import Path
import subprocess

folder = Path(__file__).resolve().parent
credits = "Map: Natural Earth. Lake Itasca: Greg Gjerdingen, CC BY 2.0 https://creativecommons.org/licenses/by/2.0/ (reframed) https://www.flickr.com/photos/greggjerdingen/50396141371/ . Delta: NASA Earth Observatory ISS072-E-575684. Synthetic narration: Kokoro Michael."
subprocess.run(
    [
        "ffmpeg",
        "-v",
        "error",
        "-n",
        "-i",
        str(folder / "out/river-30-1080p.mp4"),
        "-i",
        str(folder / "subtitles.srt"),
        "-map",
        "0:v:0",
        "-map",
        "0:a:0",
        "-map",
        "1:0",
        "-c",
        "copy",
        "-c:s",
        "mov_text",
        "-metadata:s:s:0",
        "language=eng",
        "-disposition:s:0",
        "0",
        "-metadata",
        "title=America’s Mississippi",
        "-metadata",
        "comment=" + credits,
        "-movflags",
        "+faststart",
        "Americas-Mississippi.mp4",
    ],
    check=True,
)
