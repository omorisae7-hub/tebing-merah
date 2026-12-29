"""Gagal cepat jika ada berkas yang dirujuk public/story.json tetapi belum diunggah."""
import json, os, sys
s = json.load(open("public/story.json"))
need = {s.get("voice"), s.get("basemap"), s.get("land"), s.get("reliefImage"), s.get("rivers")}
need |= {c["badge"]["portrait"] for c in s.get("cast", {}).values() if c.get("badge", {}).get("portrait")}
for b in s["beats"]:
    for r in b.get("routes", []):
        need |= {f"flags/{r[k]}.png" for k in ("roundelFlag", "sailFlag") if r.get(k)}
need |= {"sfx/" + x["file"] for x in s.get("sfx", [])}
missing = sorted(p for p in need if p and not os.path.isfile(os.path.join("public", p)))
if missing:
    sys.exit("Berkas belum ada (huruf besar/kecil harus sama):\n" + "\n".join("public/" + p for p in missing))
print("Semua aset lengkap.")
