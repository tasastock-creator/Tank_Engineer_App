From Tank_Engineer_App:
  node --test tests/engineering.test.cjs
  node tests/smoke.cjs  (requires @napi-rs/canvas)
  python3 -m http.server 8686
  In a separate terminal, node tests/browser.cjs (requires playwright and a working Chromium browser)
Optionally set CHROMIUM_PATH to your installed Chromium executable.
The smoke test does not test browser rendering, real storage, service workers or Android.
Browser test is an acceptance-test script, not a completed test report.

Build 33 additional validation:
  node --test tests/{engineering,advanced,pro-core}.test.cjs
  CHROMIUM_PATH=/absolute/path/to/chromium node tests/pro-browser.cjs
  CHROMIUM_PATH=/absolute/path/to/chromium node tests/advanced-browser.cjs
  CHROMIUM_PATH=/absolute/path/to/chromium node tests/native-vault.cjs
  CHROMIUM_PATH=/absolute/path/to/chromium node tests/native-bridge.cjs
Run Python HTTP server on 127.0.0.1:8686 before browser tests. The native bridge and
vault tests are Chromium simulations, not Android or real Keystore execution.
