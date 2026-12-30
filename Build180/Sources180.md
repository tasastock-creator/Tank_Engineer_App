# Build 180 technical reading

## Nonlinear response

- [Abaqus, Unstable collapse and postbuckling analysis](https://docs.software.vt.edu/abaqusv2025/English/SIMACAEANLRefMap/simaanl-c-postbuckling.htm) discusses arc length, load proportionality, cutbacks, bifurcations and triggering loads. This informed the comparison of the nominal response with an optional asymmetric roof load. The present solver uses a spherical arc constraint for finite rotation.
- [Abaqus, Buckling of an imperfection-sensitive cylindrical shell](https://docs.software.vt.edu/abaqusv2025/English/SIMACAEEXARefMap/simaexa-c-bucklecylshell.htm) explains why geometric imperfections and mode selection matter. A load bias alone does not cover these effects.
- [OpenSees, ASDShellQ4](https://opensees.github.io/OpenSeesDocumentation/user/manual/model/elements/ASDShellQ4.html) describes an alternative quadrilateral formulation and drilling stabilisation. This implementation has no numerical equivalence claim.

- [MIT, The MITC4+ shell element and its performance](https://web.mit.edu/kjb/www/Principal_Publications/The_MITC4_plus_shell_element_and_its_performance.pdf) provides background on membrane locking. The new option here is an independent area average of in-plane shear. It does not implement MITC4+.
- [Abaqus, Introducing a geometric imperfection](https://docs.software.vt.edu/abaqusv2025/English/SIMACAEANLRefMap/simaanl-c-imperfection.htm) describes additional inputs needed for an imperfection study.

## Application references

- [TankFusion](https://boa.bricscad.octave.com/applications/a/?tankfusion%3A-api-650-storage-tank-design-a1775-al2918=), [RiloTank](https://rilotank.com/software/), [COMPRESS](https://www.codeware.com/products/compress/api-650-storage-tanks/) and [Aspect Tank](https://www.octave.com/products/engineering-analysis/aspect/tank) provided context on keeping code checks, geometry and reports together.
- [Onshape Simulation](https://cad.onshape.com/help/Content/Assembly/simulation.htm) describes linear static and modal studies. [SOLIDWORKS Simulation](https://help.solidworks.com/2022/english/SolidWorks/cworks/IDH_HELP_NONLINEAR_ADVANCE.htm) is an additional reference for nonlinear study settings. Vendor product listings do not validate the numerical results in this release.

## Installation

- [Apple launchd](https://developer.apple.com/library/archive/documentation/MacOSX/Conceptual/BPSystemStartup/Chapters/CreatingLaunchdJobs.html)
- [Microsoft C# compiler options](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/compiler-options/)
- [Android local WebView content](https://developer.android.com/develop/ui/views/layout/webapps/load-local-content)
- [Mac Node release](https://nodejs.org/en/blog/release/v22.23.2), [Windows Node release](https://nodejs.org/en/blog/release/v22.24.0/) and [Python](https://www.python.org/downloads/release/python-3147/)

## Standards

Check the installed licensed sources using Calculation Centre > Standards. Select the edition required by the project and verify all values against the original. The API 650, 653 and 2000 text and page images stay in the private installation. External links require network access.


## Design review and verification

- [Octave Aspect Tank 15 Quick Start](https://docs.hexagonppm.com/r/en-US/Aspect-Tank-Quick-Start/15/665718) and [Help](https://docs.hexagonppm.com/r/en-US/Aspect-Tank-Help/15/938159). Workflow research only. No commercial product or calculation engine is bundled.
- [API 650 publisher scope](https://pp-ws-cd.api.org/standards/650). Use the contract standard and applicable amendments.
- [Unstable collapse and postbuckling](https://docs.software.vt.edu/abaqusv2026/English/SIMACAEANLRefMap/simaanl-c-postbuckling.htm). General methodology. No vendor solver equivalence claimed.
- Calculation-specific source buttons use the private on-device library. OCR is a reading aid. Verify against the original scan and project requirements.
