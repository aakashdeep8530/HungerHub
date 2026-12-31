import glob
import json
import os
import sys
import time
from collections import Counter

from prometheus_client import REGISTRY, start_http_server
from prometheus_client.core import GaugeMetricFamily

REPORTS = "/reports/*.json"
SEVERITIES = ["CRITICAL", "HIGH", "MEDIUM", "LOW", "UNKNOWN"]
DETAIL_LABELS = ["image", "severity", "package", "installed", "fixed", "cve", "source", "title"]
cache = {}


def parse(path):
    with open(path) as f:
        data = json.load(f)
    image = os.path.basename(path).replace(".json", "").replace("scan-results-", "")
    counts = {s: 0 for s in SEVERITIES}
    details = Counter()
    for result in data.get("Results") or []:
        for v in result.get("Vulnerabilities") or []:
            severity = v.get("Severity", "UNKNOWN").upper()
            if severity not in counts:
                severity = "UNKNOWN"
            counts[severity] += 1
            package = v.get("PkgName", "")
            if result.get("Class") == "os-pkgs":
                source = "Base image (OS)"
            elif result.get("Type") == "gobinary":
                source = "Build tool"
                package += " (" + os.path.basename(result.get("Target", "")) + ")"
            elif v.get("PkgPath", "").startswith(("usr/", "opt/")):
                source = "Base image (npm)"
            else:
                source = "App package"
            title = " ".join(v.get("Title", "").split())[:120]
            details[(image, severity, package, v.get("InstalledVersion", ""),
                     v.get("FixedVersion", ""), v.get("VulnerabilityID", ""), source, title)] += 1
    return counts, details


def refresh():
    found = set(glob.glob(REPORTS))
    for path in found:
        try:
            mtime = os.stat(path).st_mtime
            if path in cache and cache[path][0] == mtime:
                continue
            cache[path] = (mtime, *parse(path))
        except Exception as e:
            print(f"Error reading {path}: {e}", flush=True)
            # Keep the last good data only while a new report may still be copying.
            if not os.path.exists(path) or time.time() - os.stat(path).st_mtime > 60:
                cache.pop(path, None)
    for path in set(cache) - found:
        cache.pop(path, None)


class TrivyCollector:
    def collect(self):
        total = GaugeMetricFamily("trivy_vulnerabilities",
                                  "Trivy vulnerabilities by image and severity",
                                  labels=["image", "severity"])
        info = GaugeMetricFamily("trivy_vulnerability_info",
                                 "Each vulnerability with installed and fixed version",
                                 labels=DETAIL_LABELS)
        for path, (_, counts, details) in sorted(cache.copy().items()):
            report = os.path.basename(path).replace(".json", "")
            for severity, count in counts.items():
                total.add_metric([report, severity], count)
            for labels, count in details.items():
                info.add_metric(list(labels), count)
        yield total
        yield info


if __name__ == "__main__":
    refresh()
    REGISTRY.register(TrivyCollector())
    if "--check" in sys.argv:
        for path, (_, counts, details) in sorted(cache.items()):
            print(path, counts, "sum", sum(details.values()), "rows", len(details))
        sys.exit(0)
    start_http_server(9101)
    print("Trivy exporter running on port 9101", flush=True)
    while True:
        time.sleep(30)
        refresh()
