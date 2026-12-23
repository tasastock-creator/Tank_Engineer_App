# Tank Engineer Pro — Build 26 | Super App
22 December 2026

## Scope and baseline
The uploaded ZIP is a Build 24-branded single-page PWA, not the multi-file Build 25 described
in the accompanying message. Build 26 extends the actual attached files with original implementation,
retaining the 35 original sections and optional gateway source. Some legacy screens may still
refer to their historical build number.

## Research and resulting features

The following public product descriptions informed feature selection, not visual copying or a
claim of feature-for-feature equivalence.

| Research source | Relevant capability | Build 26 implementation |
|---|---|---|
| AMETank product brochure — https://www.etank.com/AMETank-Product-Brochure.pdf | Configurable tank models, drawings, weld/plate documentation and material quantities | Tank creator, envelope OBJ/PNG, four CAD sheets, preliminary material takeoff |
| RiloTank — https://rilotank.com/software/ | Vertical storage tank 3D geometry, components, reports, drawing exports and code analysis | Common geometry for multiple roof types; SVG and DXF; scoped calculations |
| Aspect Tank — https://www.octave.com/learn/resources/blogs/aspect-tank-15-verify-to-the-latest-api-650-work-with-precision and https://www.chempute.com/tank | Model configuration, shell settlement, engineering analysis, nozzle locations | Engineering Studio, descriptive settlement summary and location markers |
| Codeware INSPECT — https://www.codeware.com/products/inspect/storage-tanks/ | Tank inspection records and integrity evaluation | Retained tank/inspection records; improved UT entry and data validation |
| FieldSight — https://fieldsightsolutions.com/about/ | Field records, bottom indications, reports, photos | Field Evidence register, floor coordinate map, photo and optional location, CSV |
| Italsabi Floormap — https://italsabi.it/en/services/floormap | MFL map/indication review and historical comparison | Manual MFL loss and UT prove-up entry (no instrument integration or automated interpretation) |
| API catalog — https://www.api.org/products-and-services/standards/digital-catalog | Governing standard identification | User-controlled code/edition metadata; no licensed standard contents embedded |
| University of Illinois mechanics reference — https://mechref.engr.illinois.edu/sol/pressure.html | Thin-wall cylindrical membrane equation | Explicit preliminary equilibrium estimate, not an API 650 or 653 thickness calculation |

Public sources describe commercial capabilities; the new app does not claim comparable certification,
accuracy, or coverage. No paid standard was reproduced or consulted as a licensed copy.

## New screens
- Tank Creator: client/site, tank number, product, diameter, shell height, level, density ratio,
  roof, rise, course heights, plate count, optional exact course nominal thickness schedule,
  construction code, material and first inspection. Rejects invalid or duplicate tank entries.
- 3D Workspace: drag rotation, rotation buttons, top view, zoom, roof/shell visibility, liquid plane,
  nozzle position markers, surface picking, PNG capture, OBJ (metres).
- Technical Drawings: GA elevation and plan, shell development, bottom schematic, roof schematic,
  dimensions, nozzle positions in plan/development, DXF (mm), SVG, print-to-PDF (fit to page).
  Generated geometry is indicative, not a fabrication/CNC/nesting deliverable.
- Drawing Revisions: locally saved original drawing snapshots with revision labels, date, DXF/SVG
  retrieval, and duplicate revision prevention. Not a cryptographic revision control system.
- Engineering Studio: gross and operating capacity, liquid mass, pressure, explicitly entered
  stress/joint factor/allowance for a course-base thin-wall membrane screen, transparent trace
  and CSV; descriptive settlement statistics. No code minimum, automatic pass/fail or safe fill.
- Capacity / Dip Tables: user-defined increments, exact final shell height, volume in m³ and L;
  not a calibrated strapping table.
- Material Takeoff: net shell/floor/cone or flat roof areas and known steel mass, quantity estimate
  and optional material-only ZAR budget rate. Unknown thickness is excluded, visibly counted;
  no actual construction BOQ, welding, waste, supports or dome quantity.
- Field Evidence: method, plate/location, paired floor coordinates inside tank, MFL estimated
  loss, UT prove-up measurement, indication side, photo, optional GPS and observation. Register,
  map, CSV, backup and textual consolidated PDF integration.
- Dashboard links, grouped searchable sidebar, five mobile quick-access destinations.
- Separate engineering.js, studio.js, legacy.js, storage.js and studio.css.
- PWA offline cache includes all new runtime assets. IndexedDB primary storage with localStorage
  fallback/copy, visible save status, backup shape/duplicate ID checks and explicit replace consent.
- UT rows preserve blank entries; generated new UT IDs avoid deletion-related duplicates;
  missing required minimum cannot be treated as zero. Active inspection must match tank.

## Assumptions and important exclusions
Vertical circular tanks only. Nozzle markers do not model physical nozzles. Dome is a schematic
ellipsoidal envelope. Unrecorded shell courses fill the remaining stated shell height at up
to 2.4 m each, explicitly assumed with unknown thickness; excess or non-sequential known courses
are blocked. A missing cone/dome rise is only an indicative silhouette. Unknown liquid level
remains unknown. Material and stress values are not automatically assigned. The user-specified
joint factor is illustrative, not a code-specified value. Legacy AI, health/risk indicators,
governance and repair workflow records do not constitute engineering or legal approval.

## Verification performed
- JS syntax checks: new modules and legacy.js pass.
- Node independent geometry/calculation unit tests: 21 passed, zero failed.
- Lightweight mocked-DOM smoke checks: all 43 screens generate content. Simulated tank creation,
  canvas drawing via native Node canvas, membrane screen, field capture, saved drawing revision passed.
- CAD-file parser (ezdxf) read all four sample DXF sheets, millimetre units, zero audit errors/fixes.
- Canvas model visually inspected from test render.
- Browser Playwright automation is provided but could not execute in this workspace because
  Chromium's executable was missing. No actual desktop/mobile browser rendering, service-worker
  offline reload, IndexedDB operational persistence, device camera/GPS, gateway connectivity,
  or signed APK has been certified. Run the provided browser test and Android UAT before deployment.
- Engineering validation against current licensed standards remains outstanding.

## Next production engineering work (not implemented)
These need a qualified engineer, test data and, where applicable, licensed standards and instruments:
1. Code-specific API 650/653/620, AWWA/EN design/evaluation modules; material allowables database
   with edition traceability; wind/seismic, buckling, hydrotest, annular/roof/support/anchorage
   sizing and detailed nozzle/boundary loads. No automated compliance claims until independently verified.
2. Fabrication-grade CAD/BIM assemblies, offset/tolerance/real weld maps, nozzle/manway detail,
   cutting patterns, nesting, material traceability, weld maps and FEA integration.
3. Validated calibrated dip/strapping based on survey and as-built data, roof displacement,
   deadwood, temperature and bottom irregularity.
4. Instrument-specific MFL/UT CSV and device protocol import, scan coverage visualization,
   inspection repeatability and sensor calibration traceability.
5. Secure project backend, identity and roles, encrypted storage, cross-device sync with conflicts,
   immutable audit logging, authenticated e-signatures and controlled approval workflow.
6. Android native wrapper, signed APK, real phone / tablet and field UAT with device permissions.
# Build 53 — FreeCAD Engineering Centre
- Build 52 dashboard and AI Home retained. Search FreeCAD, CAD, STEP, FCStd, nozzle or FEM in AI Home to discover the new workspace.
- Enter verified geometry, equal-height course count, course thicknesses, plate count, roof/bottom thickness, roof rise and material density; optional radial nozzle envelopes. Inputs are intentionally not assumed from incomplete inspection records. Exports FCMacro, CAD job JSON and conceptual material / cut-length CSV.
- Generated local macro creates a native editable shell course assembly, flat or tapered concept roof, floor and nozzle tube envelopes. No nozzle hole, flange or reinforcement is designed. In FreeCAD GUI the macro attempts an undimensioned TechDraw plan/elevation page using a bundled FreeCAD template; this GUI branch has not been tested on desktop platforms. Save as FCStd and export STEP manually using FreeCAD. No remote CAD server, no hidden network or default AI transmission.
- Existing CAD, drawing revision, inspection, settlement, thickness, material and licensed standards workspaces linked. FEM load case, mesh, stress interpretation, detailed piping, floating roof design, cutting/nesting, corrosion overlays and fabrication design remain manual/other-workspace workflows, not generated engineering outputs.
- Android supports export/transfer only; Windows and Mac portable local-server ZIPs use a separately installed FreeCAD version. Current FreeCAD requires macOS 12+; use a verified compatible release on older Macs. Windows/macOS packages are not native signed installers. Stop older desktop launcher before starting at same port 8751; export backups before upgrading.
- Tests: 93 Node tests passed, 84 rendered views in simulation, desktop/mobile Chromium macro/CSV/JSON download and input validation passed, FreeCAD 1.0 native solid validation, FCStd save/reopen/edit and STEP export passed. Android signed and verified using existing release key. Physical Android, Windows and Mac installation and native GUI TechDraw workflows have not been tested here.
- Concept geometry and material estimates are not authorised for design, construction, safety decisions or fabrication. Qualified engineering review required.
# Build 59 — Automated engineering concept project and Saved Work
Builds 54–59 are consolidated into one upgrade. Approved Dashboard and AI Home layout retained; the AI Home now executes the local concept project workflow for recognised metric tank design requests with explicit diameter and height. The exact 20-metre diameter, 12-metre-high diesel request produces 19 actual files: OBJ dimensional envelope; FreeCAD FCMacro; 4 DXFs and 4 matching SVG previews; rotatable schematic 3D view/export; plate, material, nozzle and welding review CSVs; reference register; calculation and design-basis JSON; printable HTML report. Download complete ZIP or individual files, no manual screen navigation required.
Gross cylindrical volume 3769.911 m³, shell area 753.982 m²; no operating capacity or pressure absent inputs. Unspecified shell courses and seams are illustrative, not fabrication dimensions; unknown roof omitted. Materials, thicknesses, nozzle duties, WPS/PQR, PWHT/heat-soak, structural loads and acceptance criteria remain HOLD until confirmed. User can enter reviewed inputs and rebuild; fully populated FreeCAD input creates a native editable assembly via macro. FreeCAD still runs separately on desktop; no auto-launch, FEA, structural design certification, automatic nesting, detailed weld/nozzle sections, photorealistic rendering or licensed-clause verification is provided. No claim of API compliance. Licensed library metadata and explicitly authorised local text excerpts may be included; private documents are not retrieved automatically or sent to AI. Approved Crossref lookup / configured AI gateway retain explicit consent and existing limits.
Saved Work button opens local project history, opens saved project for regeneration/re-download and deletes only the selected session after confirmation. No downloaded files or Dashboard assets deleted. History uses existing local backup storage and limits (30 sessions, 2 MB); no silent eviction. Export a backup before upgrade. Desktop packages are portable, not signed native installers; Android APK original signing key. FreeCAD desktop installation and compatible Mac OS required. Stop older desktop launcher before running Build 59 (same localhost origin).
Test scope: 96 unit tests; exact prompt 19 files and ZIP verified; native FreeCAD envelope and confirmed-input assembly save/reopen/export STEP; desktop/mobile Chromium prompt, actual ZIP, rotating 3D, saved work open/reload/delete; full 84-view browser regression; AI Home profile, approved mocked research, old workflow and offline persistence. Native GUI and physical Android/Windows/Mac installation not tested. Qualified engineering review required; this is not a fabrication or construction package.
# Tank Engineer Pro • Build 60 • Revision 001
Visible revision in the Home Screen header, browser title, Dashboard header and Android version. Same localhost port 8751 to preserve existing browser dataset. Desktop server markers include Revision 001, launch URL ?rev=001, no-store HTTP headers, version-tagged app scripts and network-first service worker with offline fallback. An old server occupying port 8751 is never silently killed; close the old Terminal/command window, then start Revision 001. If legacy service worker serves old content on the first navigation, hard reload once (Mac Firefox Cmd+Shift+R). Do not clear site data; back up first.
Old saved requests without a generated project show a Re-run with Revision 001 button. The exact expanded 20m by 12m diesel request generates 20 files including an animated HTML concept visualization plus previous geometry, CAD, schedules, registers and report. Animated flow direction and thermal gradient are schematic illustrations only, not CFD, temperature prediction, verified heat tolerance or a real piping design. Any missing thermal/operating inputs remain unverified. No licensed clause is inferred; no construction approval.
Saved Work, existing layout and persisted name retained. FreeCAD macro still opens separately in FreeCAD; no native desktop signing certificate available. Android release signing certificate retained. Physical devices not tested.
