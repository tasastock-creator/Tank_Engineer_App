set -e
for args in "$@";do
  read -r m radial step limit amp <<<"$args"
  n=case159_pair_${m}_${radial}_${step}_${limit}_${amp}
  (time node build159/Tank_Engineer_App/tests/mesh159.cjs 45 $step $limit $m $radial $amp pair >$n.tmp && mv $n.tmp $n.json) 2>$n.log &
done
wait
