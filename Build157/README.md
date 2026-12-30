# Tank Engineer Pro · Build 157 · Revision 070

Use a fresh checkout and run `python3 prepare.py` inside Build157. This applies the Build156 and Build157 source updates to the checked-in Build155 base. Then run `python3 restore_assets157.py /path/to/Tank_Engineer_Pro_REV_070_ANDROID.apk` with the signed private APK and `python3 pack157.py` for desktop packages. The signing key and private references are excluded.

From build157/Tank_Engineer_App run `node --test tests/study157.test.cjs`. For synthetic sensitivity studies use `node tests/field157.cjs c 250 adaptive 0 4 0`, repeating with fine, r64 and r128. Save outputs as field157KEY.json in Build157, substituting those four keys. Run results157.py there with NumPy. Compare against the previous unrestricted solver using the Legacy diagnostic setting. The automatic control limits pre-restart trial movement only. Identical accepted increments are not independent tests.

Run `node tests/plastic157.cjs 45 .1` from build157/Tank_Engineer_App and repeat with .05 and .025. The 45 MPa yield stress deliberately exercises plasticity. J2 affects the membrane only. Hardening, step size, accepted tangent, imperfections and geometry affect the result. Stopping at a rotation limit does not demonstrate collapse. These models and API checks are partial and require independent validation.
