# Tank Engineer Pro · Build 158 · Revision 071

In a fresh checkout run `python3 prepare.py` inside Build158. It prepares the source snapshot from the preceding checked-in base and applies the changes in order. Run `python3 restore_assets158.py /path/to/Tank_Engineer_Pro_REV_071_ANDROID.apk` with the private signed APK and then `python3 pack158.py` for desktop builds. Private references, project data and signing keys are excluded.

## Verification

From build158/Tank_Engineer_App run `node --test tests/director158.test.cjs tests/standard158.test.cjs`. Exercise the original 12-sector synthetic J2 fixture using `node tests/plastic158.cjs 45 .1 2` and repeat with .05 and .025. Compare high-load paths by changing the final argument to 4. Run `node tests/lift158.cjs 250 .1` for compression-only springs and tension ties. Run `node tests/mesh158.cjs 45 .1 2 b` for a different discretisation.

The finite-rotation equilibrium option uses a normalised rotation quaternion, interpolated material directors and a consistent geometric tangent. It is restricted to unframed fixed cone studies. The old small-rotation option retains its domain check. Separate small-rotation transient and eigenvalue studies do not inherit finite rotation. Screening under API 650, 653 and 2000 remains incomplete. See the private release for benchmark data and conditions. This is experimental software without independent support for sizing, collapse capacity, compliance, or service release.
