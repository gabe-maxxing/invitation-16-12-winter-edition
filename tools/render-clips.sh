#!/usr/bin/env bash
# Usage: tools/render-clips.sh /path/to/masters.tsv /path/to/out
# Or: ORGANISERS_MASTER=/abs/motion.mp4 TEAM_CLIP_URL=https://team-app/ tools/render-clips.sh teams.json out
# Each tab-separated row is a public clip id and an absolute master MP4 path.
# Use the supplied Motion master for organisers and Codex B's team masters.
set -euo pipefail
script_dir=$(cd "$(dirname "$0")" && pwd)
if [[ ${1:-} == --one ]]; then
  id=$2; master=$3; out=$4; start=$SECONDS
  [[ $id =~ ^[A-Za-z0-9_-]+$ && -f $master ]]
  frames=$(mktemp -d "$out/.$id.XXXXXX")
  trap 'rm -rf "$frames"' EXIT
  if [[ $master == *.json ]];then
    node "$script_dir/team-master.cjs" "$master" "$id" "$frames/master.mp4"
    master="$frames/master.mp4"
  fi
  node "$script_dir/render-frames.cjs" "$master" "$frames"
  encode=(-c:v libx264 -preset veryfast -crf 18)
  if command -v nvidia-smi >/dev/null && nvidia-smi -L | grep -q GPU &&
     ffmpeg -v error -f lavfi -i color=size=64x64 -frames:v 1 -c:v h264_nvenc -f null - >/dev/null 2>&1; then
    encode=(-c:v h264_nvenc -preset p5 -cq 19)
  fi
  ffmpeg -v error -y -framerate 30 -i "$frames/%05d.png" "${encode[@]}" -pix_fmt yuv420p -movflags +faststart "$frames/clip.mp4"
  for setting in '15 90' '15 65' '15 45' '12 45' '10 40' '8 35' '6 30'; do
    read -r fps quality <<<"$setting"
    mkdir -p "$frames/fps-$fps"
    if [[ ! -f $frames/fps-$fps/00001.png ]]; then
      ffmpeg -v error -framerate 30 -i "$frames/%05d.png" -vf "fps=$fps,scale=540:675:flags=lanczos" "$frames/fps-$fps/%05d.png"
    fi
    gifski --quiet --fps "$fps" --width 540 --quality "$quality" -o "$frames/clip.gif" "$frames/fps-$fps/"*.png
    gif_size=$(wc -c < "$frames/clip.gif")
    if ((gif_size<=2000000));then break;fi
  done
  mp4_size=$(wc -c < "$frames/clip.mp4")
  ((mp4_size<=5000000 && gif_size<=5000000)) || { echo "Hard size limit exceeded: $id" >&2;exit 1; }
  mv "$frames/clip.mp4" "$out/$id.mp4";mv "$frames/clip.gif" "$out/$id.gif"
  printf '%s\t%d\t%d\t%d\t%d\n' "$id" "$SECONDS" "$mp4_size" "$gif_size" "$fps" > "$out/$id.metrics.tsv"
  exit
fi
manifest=${1:?Supply the master manifest}; out=${2:-out};mkdir -p "$out";out=$(cd "$out" && pwd)
if [[ $manifest == *.json ]];then
  : "${TEAM_CLIP_URL:?Supply the Codex B clip page}" "${ORGANISERS_MASTER:?Supply the Motion MP4}"
  tmp_manifest=$(mktemp "$out/.batch.XXXXXX")
  trap 'rm -f "$tmp_manifest"' EXIT
  node -e 'const fs=require("node:fs"),p=require("node:path"),src=p.resolve(process.argv[1]),teams=JSON.parse(fs.readFileSync(src));if(!Array.isArray(teams)||teams.length!==40)throw Error("Expected 40 teams");for(const t of teams){if(!Number.isSafeInteger(t.tn)||t.tn<=0)throw Error("Invalid team number");console.log("team-"+t.tn+"\t"+src);}' "$manifest" > "$tmp_manifest"
  printf 'organisers\t%s\n' "$ORGANISERS_MASTER" >> "$tmp_manifest"
  manifest=$tmp_manifest
fi
jobs=${JOBS:-$(getconf _NPROCESSORS_ONLN)}
awk -F '\t' 'NF!=2 || $1 !~ /^[A-Za-z0-9_-]+$/ || seen[$1]++ {exit 1}' "$manifest"
while IFS=$'\t' read -r id master || [[ -n $id ]]; do
  [[ -f $master ]] || { echo "Missing master: $master" >&2;exit 1; }
  printf '%s\0%s\0%s\0' "$id" "$master" "$out"
done < "$manifest" | xargs -0 -P "$jobs" -n 3 "$script_dir/render-clips.sh" --one
printf 'clip\tseconds\tmp4_bytes\tgif_bytes\tgif_fps\n' > "$out/metrics.tsv"
while IFS=$'\t' read -r id master || [[ -n $id ]]; do cat "$out/$id.metrics.tsv";done < "$manifest" >> "$out/metrics.tsv"
