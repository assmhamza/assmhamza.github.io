import base64, json, os, re, subprocess, urllib.request
D = json.loads(base64.b64decode("eyJWRVIiOiAiMjAyNjEyMTJmIiwgIkNTUyI6ICJcbi8qINiu2LfZiNi3INin2YTZh9mK2LHZiDog2LnZhtmI2KfZhiBSdWJpayBCbGFjayArINiz2LfYsSDYp9mE2KrYudix2YrZgSBFbCBNZXNzaXJpICovXG5AZm9udC1mYWNle2ZvbnQtZmFtaWx5OidFbE1lc3NpcmknO3NyYzp1cmwoL2ZvbnRzL2Y1LndvZmYyKSBmb3JtYXQoJ3dvZmYyJyk7Zm9udC13ZWlnaHQ6NDAwIDcwMDtmb250LXN0eWxlOm5vcm1hbDtmb250LWRpc3BsYXk6c3dhcH1cbi5oZXJvIC50aHUtdGl0bGV7Zm9udC1mYW1pbHk6J1J1YmlrWCcsJ1NlZ29lIFVJJyxUYWhvbWEsc2Fucy1zZXJpZiFpbXBvcnRhbnQ7Zm9udC13ZWlnaHQ6OTAwIWltcG9ydGFudDtsZXR0ZXItc3BhY2luZzowfVxuLmhlcm8gLnRyb2xle2ZvbnQtZmFtaWx5OidFbE1lc3NpcmknLCdTZWdvZSBVSScsVGFob21hLHNhbnMtc2VyaWYhaW1wb3J0YW50fVxuIn0=").decode("utf-8"))
VER = D["VER"]
urls = ["https://fonts.gstatic.com/s/elmessiri/v25/K2F0fZBRmr9vQ1pHEey6MoiAAhLz.woff2",
        "https://fonts.gstatic.com/s/elmessiri/v25/K2F0fZBRmr9vQ1pHEey6MoiAAhLz.woff2?x=1"]
os.makedirs("fonts", exist_ok=True)
if not (os.path.exists("fonts/f5.woff2") and os.path.getsize("fonts/f5.woff2") > 10000):
    ok = False
    for u in urls:
        try:
            data = urllib.request.urlopen(u, timeout=40).read()
            if len(data) > 10000:
                open("fonts/f5.woff2", "wb").write(data)
                print("font downloaded", len(data)); ok = True; break
        except Exception as e:
            print("font download failed:", e)
    assert ok, "could not fetch El Messiri woff2"
print("font size:", os.path.getsize("fonts/f5.woff2"))
c = open("app.css", encoding="utf-8").read()
if "font-family:'ElMessiri'" in c:
    print("app.css: fonts already added")
else:
    open("app.css", "w", encoding="utf-8").write(c + "\n" + D["CSS"])
    print("app.css: fonts added, bytes", len(c) + len(D["CSS"]))
open("version.json", "w", encoding="utf-8").write('{"v":"' + VER + '"}')
ub = open("update-badge.js", encoding="utf-8").read()
open("update-badge.js", "w", encoding="utf-8").write(re.sub(r"var MY='[^']*'", "var MY='" + VER + "'", ub))
h = open("index.html", encoding="utf-8").read()
assets = ("app.css", "vendor.js", "app.js", "access-help.js", "teacher-requests.v2.js", "update-badge.js")
for f in assets:
    h = re.sub(r'((?:src|href)=")' + re.escape(f) + r'(?:\?v=[^"]*)?(")', lambda m: m.group(1) + f + "?v=" + VER + m.group(2), h)
open("index.html", "w", encoding="utf-8").write(h)
print("version:", open("version.json").read(), "| tags:", h.count("?v=" + VER))
subprocess.run(["git","config","user.email","assmhamza@users.noreply.github.com"], check=True)
subprocess.run(["git","config","user.name","assmhamza"], check=True)
subprocess.run(["git","add","-A"], check=True)
subprocess.run(["git","commit","-m","feat: Rubik Black لعنوان الغلاف + El Messiri لسطر التعريف"], check=True)
subprocess.run(["git","push"], check=True)
print("DONE")
