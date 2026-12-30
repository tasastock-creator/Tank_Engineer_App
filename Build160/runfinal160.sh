#!/bin/bash
set -eu
pids=()
for args in "$@";do
 read -r m radial step limit amp mesh project <<<"$args"
 n=final160_${m}_${radial}_${step}_${limit}_${amp}_${mesh}_${project}
 (time node build160/Tank_Engineer_App/tests/mesh160.cjs 45 "$step" "$limit" "$m" "$radial" "$amp" "$mesh" "$project" >"$n.tmp" && mv "$n.tmp" "$n.json") 2>"$n.log" &
 pids+=("$!")
done
for pid in "${pids[@]}";do wait "$pid";done
