"""Tank Engineer Pro 66. FreeCADCmd entry point, run once per private job.
The desktop host creates a fresh work directory and supplies both paths.
Only the packaged geometry.py contains executable assembly instructions.
"""
import json
import math
import os
from pathlib import Path
import re
import runpy
import xml.etree.ElementTree as XML
import zipfile


class InputError(Exception):
    pass


def require(condition, reason):
    if not condition:
        raise InputError(reason)


def number(value, low, high, label, integer=False):
    require(type(value) in (int, float) and low <= value <= high and
            (not integer or type(value) is int), "Check " + label + ".")
    return value


def text(value, limit, field):
    require(type(value) is str and len(value) <= limit and
            not re.search(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\ud800-\udfff\ufffe\uffff]", value),
            "Check " + field + ".")


def unique_keys(pairs):
    obj = dict(pairs)
    require(len(obj) == len(pairs), "Remove duplicate fields.")
    return obj


def validate_study(site, diameter, height, ports):
    """Only accept bounded numeric layout data from the matching app module."""
    k = min(1, diameter / 6, height / 3)
    flights = min(12, max(1, math.floor(height / (3 * k) + .5)))
    measures = dict(k=k, A=28, F=flights, steps=17 * flights, treads=17, base=238,
                    innerR=.26 * k, outerR=1.30 * k, bridgeWidth=1.2 * k,
                    bridgeRun=2.2 * k, towerOffset=3.2 * k, guard=1.1 * k,
                    ground=-.30 * k, fireRadius=diameter / 2 + .17 * k,
                    fireElevation=height - .5 * k)
    require(type(site) is dict and set(site) == set(measures) | {"instrument", "anchors", "pipes", "manway"},
            "Regenerate the site layout from this version of Tank Engineer.")
    for key, correct in measures.items():
        n = number(site[key], -1, 250, "site dimensions", key in ("F", "steps", "treads"))
        require(math.isclose(n, correct, abs_tol=1e-9), "Regenerate site dimensions from the current tank.")
    require(type(site["instrument"]) is bool, "Check site layout.")
    angles, pipes = site["anchors"], site["pipes"]
    require(type(angles) is list and len(angles) <= 38, "Check anchor count.")
    for a in angles:
        number(a, 0, 360, "anchor angle")
    require(type(pipes) is list and len(pipes) <= 2, "Check service routes.")
    for index in pipes + ([site["manway"]] if site["manway"] is not None else []):
        number(index, 0, len(ports) - 1, "connection index", True)
    require(len(set(pipes)) == len(pipes), "Check duplicate service routes.")


def load_spec(file):
    require(file.is_file() and not file.is_symlink() and file.stat().st_size <= 262144,
            "Use a geometry request up to 256 KiB.")
    spec = json.loads(file.read_text(encoding="utf-8"), object_pairs_hook=unique_keys)
    keys = set(("tag D H count plates roof rise level material thickness bottom annular "
                "annularThickness pipeMaterial pipeDensity weldMethod filterSpec filterCount "
                "floorWidth floorLength roofMm illustrative access accessType siteView nozzles").split())
    require(type(spec) is dict and set(spec) in (keys, keys | {"study"}),
            "Unexpected geometry fields. Rebuild from the current app.")
    d = number(spec["D"], .1, 200, "diameter (m)")
    h = number(spec["H"], .1, 100, "height (m)")
    for k, limit in (("count", 60), ("plates", 100)):
        number(spec[k], 0, limit, k, True)
    require(not spec["plates"] or spec["count"], "Enter the number of courses.")
    require(spec["roof"] in ("flat", "open", "unknown", "cone"), "Check roof type.")
    number(spec["rise"], 0, 50, "roof rise")
    require((spec["roof"] == "cone") == (spec["rise"] > 0), "Check roof rise.")
    for k in ("illustrative", "access", "siteView"):
        require(type(spec[k]) is bool, "Check display mode.")
    require(spec["accessType"] in ("wrap", "tower"), "Check stair layout.")
    for k in ("material", "pipeMaterial", "filterSpec", "weldMethod"):
        if spec[k] is not None:
            text(spec[k], 400, k)
    text(spec["tag"], 160, "tank tag")
    require(re.fullmatch(r"[A-Za-z0-9 _-]+", spec["tag"]), "Check tank tag.")
    text(spec["thickness"], 700, "course thickness")
    if spec["thickness"].strip():
        series = spec["thickness"].split(",")
        require(spec["count"] and len(series) in (1, spec["count"]), "Check course thickness count.")
        for t in series:
            mm = number(float(t), .1, 100, "course thickness")
            require(mm < 500 * d, "Thickness must be below radius.")
    for key, low, high in (("level", 0, h), ("bottom", .1, 100), ("roofMm", .1, 100),
                           ("annular", 0, d / 2 - .001), ("annularThickness", .1, 100),
                           ("pipeDensity", 100, 20000), ("filterCount", 0, 10000000),
                           ("floorWidth", 0, 200), ("floorLength", 0, 200)):
        if spec[key] is not None:
            number(spec[key], low, high, key, key == "filterCount")
    w, length = spec["floorWidth"], spec["floorLength"]
    require(bool(w) == bool(length), "Use both floor stock dimensions.")
    if w:
        require(min(w, length) >= .1 and d / w <= 80 and d / length <= 80 and d * d / (w * length) <= 650,
                "Reduce the number of floor plates.")
    require(spec["roof"] != "open" or not spec["roofMm"], "Remove open tank roof thickness.")
    require(spec["annular"] or not spec["annularThickness"], "Check annular width.")
    ports = spec["nozzles"]
    require(type(ports) is list and len(ports) <= 12, "Use at most 12 nozzles and manways.")
    seen = set()
    for n in ports:
        require(type(n) is dict and set(n) == {"tag", "angle", "z", "od", "wall", "service"},
                "Check nozzle fields.")
        text(n["service"], 60, "nozzle service")
        text(n["tag"], 18, "nozzle tag")
        require(re.fullmatch(r"[A-Za-z0-9_-]+", n["tag"]) and n["tag"].upper() not in seen,
                "Use a unique nozzle tag.")
        seen.add(n["tag"].upper())
        od = number(n["od"], 1, d * 500, "nozzle OD")
        if n["wall"] is not None:
            number(n["wall"], .01, od / 2 - .001, "nozzle wall")
        number(n["z"], od / 2000, h - od / 2000, "nozzle elevation")
        number(n["angle"], 0, 359.99999, "nozzle angle")
    require(("study" in spec) == spec["illustrative"], "Check illustrative or recorded geometry mode.")
    if spec["illustrative"]:
        validate_study(spec["study"], d, h, ports)
    return spec

def appearance(path, views, parts, app):
    """Persist only numeric view properties. There is no GUI in FreeCADCmd.
    FreeCAD's compatibility reader accepts the legacy RGB material properties
    without needing private binary appearance arrays or custom Python proxies.
    """
    doc = XML.Element("Document", SchemaVersion="1", HasExpansion="1")
    XML.SubElement(doc, "Expand", count="1").append(XML.Element("Expand", name="Assembly"))
    data = XML.SubElement(doc, "ViewProviderData", Count=str(len(parts)))
    bounds = app.BoundBox()
    for obj in parts:
        bounds.add(obj.Shape.BoundBox)
        color, alpha = views[obj.Name]
        rgb = sum(round(v * 255) << shift for v, shift in zip(color, (24, 16, 8)))
        view = XML.SubElement(data, "ViewProvider", name=obj.Name, expanded="0")
        props = XML.SubElement(view, "Properties", TransientCount="0")
        for key, kind, item, value in (
            ("LineColor", "Color", "PropertyColor", 0x1A2E3B00),
            ("LineWidth", "FloatConstraint", "Float", 1),
            ("Deviation", "FloatConstraint", "Float", .1),
            ("ShapeColor", "Color", "PropertyColor", rgb),
            ("Transparency", "Percent", "Integer", alpha),
            ("Visibility", "Bool", "Bool", "true"),
        ):
            prop = XML.SubElement(props, "Property", name=key, type="App::Property" + kind, status="1")
            XML.SubElement(prop, item, value=str(value))
        prop = XML.SubElement(props, "Property", name="ShapeMaterial", type="App::PropertyMaterial", status="1")
        XML.SubElement(prop, "PropertyMaterial", ambientColor="858993408", diffuseColor=str(rgb),
                       specularColor="0", emissiveColor="0", shininess=".2", transparency=str(alpha / 100.))
        props.set("Count", str(len(props)))
    z = app.Vector(0, 0, 1)
    rotation = app.Rotation(z, 57).multiply(app.Rotation(app.Vector(1, 0, 0), 63))
    distance = bounds.DiagonalLength
    position = bounds.Center + rotation.multVec(z) * distance
    axis = rotation.Axis
    settings = ("OrthographicCamera {\n  viewportMapping ADJUST_CAMERA\n"
                "  position %g %g %g\n  orientation %g %g %g %g\n"
                "  nearDistance %g\n  farDistance %g\n  aspectRatio 1\n"
                "  focalDistance %g\n  height %g\n}\n" %
                (position.x, position.y, position.z, axis.x, axis.y, axis.z, rotation.Angle,
                 distance * .2, distance * 2, distance, distance * .94))
    XML.SubElement(doc, "Camera", settings=settings)
    with zipfile.ZipFile(path, "a", compression=zipfile.ZIP_DEFLATED) as archive:
        if "GuiDocument.xml" not in archive.namelist():
            archive.writestr("GuiDocument.xml", XML.tostring(doc, encoding="utf-8", xml_declaration=True))


def check_features(objects):
    solids, faces, area = 0, 0, 0.
    for obj in objects:
        shape = obj.Shape
        require(not shape.isNull() and shape.isValid(), "Invalid shape in " + obj.Name + ". Check dimensions.")
        solids += len(shape.Solids)
        faces += len(shape.Faces)
        area += shape.Area
    require(faces > 0 and math.isfinite(area) and area > 0, "No valid faces in this export.")
    return solids, faces, area


def save_json(path, data):
    path.write_text(json.dumps(data, indent=2, ensure_ascii=True, allow_nan=False) + "\n", encoding="utf-8")


def produce(work, engine):
    phase = "Starting FreeCAD and the Part workbench"
    native, step, report = (work / name for name in ("Tank.FCStd", "Tank.step", "report.json"))
    try:
        import FreeCAD as app
        import Part
        version = ".".join(str(v) for v in app.Version()[:3])
        source = work / "input.json"
        if not source.exists():
            box = Part.makeBox(2, 3, 4)
            require(box.isValid() and abs(box.Volume - 24) < 1e-7, "FreeCAD Part test failed.")
            save_json(work / "probe.json", dict(ok=True, version=version))
            return
        phase = "Checking geometry input"
        spec = load_spec(source)
        phase = "Building the model. Check geometry and dimensions"
        # No request field names a module, source file, executable or destination.
        ns = runpy.run_path(str(engine / "geometry.py"), init_globals={"SPEC": spec})
        doc, parts = ns["doc"], ns["parts"]
        names = [p.Name for p in parts]
        phase = "Validating the FreeCAD model"
        doc.recompute()
        solids, faces, area = check_features(parts)
        phase = "Saving the native document"
        doc.saveAs(str(native))
        appearance(native, ns["TEP_VIEW"], parts, app)
        phase = "Writing STEP"
        Part.export(parts, str(step))
        app.closeDocument(doc.Name)
        phase = "Verifying the saved FCStd file"
        reopened = app.openDocument(str(native))
        reopened.recompute()
        restored = [reopened.getObject(name) for name in names]
        rs, rf, ra = check_features(restored)
        require((rs, rf) == (solids, faces) and math.isclose(ra, area, rel_tol=1e-6),
                "FCStd round-trip geometry mismatch.")
        app.closeDocument(reopened.Name)
        phase = "Verifying STEP"
        readback = Part.read(str(step))
        require(not readback.isNull() and readback.isValid(), "STEP readback failed geometry validation.")
        s_solids, s_faces = len(readback.Solids), len(readback.Faces)
        require(s_solids == solids and s_faces >= faces and math.isclose(readback.Area, area, rel_tol=1e-5),
                "STEP round-trip mismatch. Use the macro to inspect the model in FreeCAD.")
        phase = "Bundling the verified files"
        result = dict(ok=True, version=version, tag=spec["tag"], diameterM=spec["D"], heightM=spec["H"],
                      parts=len(names), solids=solids, faces=faces, nativeReopened=True,
                      stepReadBack=True, stepSolids=s_solids, stepFaces=s_faces, nativeColours=len(ns["TEP_VIEW"]),
                      illustrative=spec["illustrative"], units="mm", features=names,
                      scope="Preliminary geometry only. Individual shape and exchange checks do not verify "
                            "clearances, opening cuts, design compliance or suitability for fabrication.")
        save_json(report, result)
        temp = work / "bundle.tmp"
        with zipfile.ZipFile(temp, "w", compression=zipfile.ZIP_DEFLATED) as z:
            for path in (native, step, report):
                z.write(path, path.name)
        temp.replace(work / "Tank.zip")
    except Exception as exc:
        # Never reflect exception text from Python, FreeCAD or user-supplied input.
        message = str(exc) if isinstance(exc, InputError) else phase + " failed."
        save_json(work / "error.json", {"ok": False, "error": message})


# FreeCADCmd runs .py files by module name, so __main__ is not guaranteed.
if "TEP_WORK" in os.environ and "TEP_ENGINE" in os.environ:
    produce(Path(os.environ["TEP_WORK"]).resolve(), Path(os.environ["TEP_ENGINE"]).resolve())

