#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
for id in rush-30 rush-full
do
 if [ "$id" = rush-30 ]; then track=short; target=Hash-Decode-30.mp4; else track=full; target=Hash-Decode-Full.mp4; fi
 dir="projects/$id"
 ffmpeg -loglevel error -y -i "$dir/out/$id-1080p.mp4" -i "public/rush/$track.m4a" -i "$dir/subtitles.srt" -map 0:v:0 -map 1:a:0 -map 2:s:0 -c copy -c:s mov_text -metadata:s:s:0 language=eng -disposition:s:0 0 -movflags +faststart "$target"
done
