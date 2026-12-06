#!/bin/bash
# Builds the demo video from what is in video/ -> video/build/sekisho-demo.mp4 (1920x1080, 30 fps)
#
#   picture: design/grok/01-opening.mp4, video/slides/*.png, video/clips/{lp,hashscan}.webm,
#            video/clips/gate-{1,2,3}.<mov|mp4|webm>  (real-screen takes; a placeholder card if missing)
#   voice:   video/voice/0{1..7}.<m4a|mp3|wav|aiff>    (one file per block of SCRIPT.md; silent if missing)
#
# Each block lasts as long as its target time, or longer if the voice (or the real-screen take) is longer.
# usage: ./video/build.sh
set -euo pipefail
cd "$(dirname "$0")"
B=build; mkdir -p "$B"; rm -f "$B"/*.mp4 "$B"/list.txt
V="-r 30 -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p"
FIT="scale=1920:1080:force_original_aspect_ratio=decrease:flags=lanczos,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:black,setsar=1,fps=30"

dur() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"; }
max() { awk -v a="$1" -v b="$2" 'BEGIN{printf "%.2f", (a>b?a:b)}'; }
add() { awk -v a="$1" -v b="$2" 'BEGIN{printf "%.2f", a+b}'; }
sub() { awk -v a="$1" -v b="$2" 'BEGIN{printf "%.2f", a-b}'; }
find1() { for f in "$@"; do [ -f "$f" ] && { echo "$f"; return; }; done; echo ""; }
voice() { find1 voice/0$1.m4a voice/0$1.mp3 voice/0$1.wav voice/0$1.aiff voice/0$1.mov; }
take()  { find1 clips/gate-$1.mov clips/gate-$1.mp4 clips/gate-$1.webm; }
# length the block must have for its voice: voice + 1.2 s of air
need()  { local f; f=$(voice "$1"); [ -n "$f" ] && add "$(dur "$f")" 1.2 || echo 0; }

# still image -> video-only clip
still() { ffmpeg -v error -y -loop 1 -t "$2" -i "$1" -vf "$FIT" $V -an "$3"; }
# put block N's voice (or silence) under a video-only clip, exactly D seconds
mux() { # mux <video> <N> <D> <out>
  local f; f=$(voice "$2")
  if [ -n "$f" ]; then
    ffmpeg -v error -y -i "$1" -i "$f" -filter_complex \
      "[1:a]silenceremove=start_periods=1:start_threshold=-45dB,adelay=400|400,loudnorm=I=-16:TP=-1.5,aresample=48000,aformat=channel_layouts=stereo,apad[a]" \
      -map 0:v -map "[a]" -t "$3" -c:v copy -c:a aac -b:a 192k "$4"
  else
    ffmpeg -v error -y -i "$1" -f lavfi -i anullsrc=r=48000:cl=stereo -map 0:v -map 1:a -t "$3" -c:v copy -c:a aac -b:a 192k "$4"
  fi
}
# real-screen take, or the placeholder card; frozen on its last frame if the voice runs longer
gate() { # gate <block N> <take number> <placeholder png> <target s> <out>
  local t D; t=$(take "$2")
  if [ -n "$t" ]; then
    D=$(max "$(dur "$t")" "$(need "$1")")
    ffmpeg -v error -y -i "$t" -vf "$FIT,tpad=stop_mode=clone:stop_duration=30" -t "$D" $V -an "$B/v$1.mp4"
  else
    D=$(max "$4" "$(need "$1")"); still "$3" "$D" "$B/v$1.mp4"
  fi
  mux "$B/v$1.mp4" "$1" "$D" "$5"; echo "$D"
}

T=0; line() { printf "  %-5s %6ss  %s\n" "$(awk -v t="$T" 'BEGIN{printf "%d:%04.1f", t/60, t%60}')" "$1" "$2"; T=$(add "$T" "$1"); }
echo "timeline:"

# 0 · opening clip (keeps its own sound)
ffmpeg -v error -y -i ../design/grok/01-opening.mp4 -vf "$FIT" $V \
  -af "aresample=48000,aformat=channel_layouts=stereo" -c:a aac -b:a 192k "$B/0.mp4"
line "$(dur "$B/0.mp4")" "opening (Grok)"

# 1 · slides 1 -> 2
D=$(max 24 "$(need 1)"); H=$(awk -v d="$D" 'BEGIN{printf "%.2f", d/2}')
still slides/s1.png "$H" "$B/v1a.mp4"; still slides/s2.png "$(sub "$D" "$H")" "$B/v1b.mp4"
ffmpeg -v error -y -i "$B/v1a.mp4" -i "$B/v1b.mp4" -filter_complex "[0:v][1:v]concat=n=2:v=1[v]" -map "[v]" $V "$B/v1.mp4"
mux "$B/v1.mp4" 1 "$D" "$B/1.mp4"; line "$D" "problem · slides 1-2"

# 2 · slide 3 -> explainer animation
D=$(max 20 "$(need 2)")
still slides/s3.png 8 "$B/v2a.mp4"
ffmpeg -v error -y -ss 0.5 -i clips/lp.webm -t "$(sub "$D" 8)" -vf "$FIT" $V -an "$B/v2b.mp4"
ffmpeg -v error -y -i "$B/v2a.mp4" -i "$B/v2b.mp4" -filter_complex "[0:v][1:v]concat=n=2:v=1[v]" -map "[v]" $V "$B/v2.mp4"
mux "$B/v2.mp4" 2 "$D" "$B/2.mp4"; line "$D" "the gate · slide 3 + animation"

# 3 · real screen: share
line "$(gate 3 1 slides/p3.png 45 "$B/3.mp4")" "real screen 1 · share $( [ -n "$(take 1)" ] || echo '(PLACEHOLDER)')"

# 4 · HashScan, sped or slowed to fit the block (skips the first 3 s: page load + cookie banner)
D=$(max 20 "$(need 4)"); C=$(sub "$(dur clips/hashscan.webm)" 3)
ffmpeg -v error -y -ss 3 -i clips/hashscan.webm -vf "setpts=PTS*$D/$C,$FIT" -t "$D" $V -an "$B/v4.mp4"
mux "$B/v4.mp4" 4 "$D" "$B/4.mp4"; line "$D" "HashScan"

# 5, 6 · real screen: ask me -> Deny, revoke -> 403
line "$(gate 5 2 slides/p5.png 30 "$B/5.mp4")" "real screen 2 · ask me → Deny $( [ -n "$(take 2)" ] || echo '(PLACEHOLDER)')"
line "$(gate 6 3 slides/p6.png 20 "$B/6.mp4")" "real screen 3 · revoke → 403 $( [ -n "$(take 3)" ] || echo '(PLACEHOLDER)')"

# 7 · closing slide, fades out
D=$(max 15 "$(need 7)")
ffmpeg -v error -y -loop 1 -t "$D" -i slides/s4.png -vf "$FIT,fade=t=out:st=$(sub "$D" 1):d=1" $V -an "$B/v7.mp4"
mux "$B/v7.mp4" 7 "$D" "$B/7.mp4"; line "$D" "closing · slide 4"

for i in 0 1 2 3 4 5 6 7; do echo "file '$i.mp4'" >> "$B/list.txt"; done
ffmpeg -v error -y -f concat -safe 0 -i "$B/list.txt" -c copy -movflags +faststart "$B/sekisho-demo.mp4"
rm -f "$B"/v*.mp4
printf "  total %ss\n" "$T"
missing=""; for n in 1 2 3 4 5 6 7; do [ -n "$(voice $n)" ] || missing="$missing 0$n"; done
[ -z "$missing" ] || echo "voice missing (silent):$missing"
echo "-> video/$B/sekisho-demo.mp4"
