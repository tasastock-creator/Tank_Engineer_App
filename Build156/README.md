# Tank Engineer Pro · Build 156 · Revision 069

In a fresh checkout run `python3 prepare.py` from Build156. This applies the code changes to the Build155 source already in this branch. Run `python3 restore_assets156.py /path/to/Tank_Engineer_Pro_REV_069_ANDROID.apk` using the private signed APK. Use `python3 pack156.py` for desktop builds. Signing credentials and private references are excluded.

Run `node --test tests/study156.test.cjs` from build156/Tank_Engineer_App. Reproduce the synthetic run there using `node tests/field156.cjs c 250 adaptive 0 4 0` with adaptive, fine, r64 and r128. Save each stdout as field156KEY.json in Build156 with KEY replaced by the respective option. Run results156.py there with NumPy.

The four-level comparison retains all ten thermal samples. The coarse trajectory diverges by 38.93%. The three finer trajectories agree on the tested mesh. Physical path selection and collapse strength remain unresolved. Extended elastic continuation reports sampled reversal brackets. API screens include supported plate thickness, roof survey uncertainty and direct vent bench observations. This preview cannot establish code compliance or authorize fabrication.
