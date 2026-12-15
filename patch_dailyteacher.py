import base64, json, os, re, subprocess
D = json.loads(base64.b64decode("eyJFRElUUyI6IFtbItiq2LPZhNmK2YUg2KfZhNmI2KfYrNioINmC2KjZhCDZhdinINmK2KrYtdit2K0g2KjZhtmC2LfYqtmK2YYuPC9kaXY+PC9kaXY+IiwgItiq2LPZhNmK2YUg2KfZhNmI2KfYrNioINmC2KjZhCDZhdinINmK2KrYtdit2K0g2KjZhtmC2LfYqtmK2YYuPC9kaXY+JHtzLm1lLmJhbmtfcHRzP2A8ZGl2IGNsYXNzPVwiaGludFwiPtmF2YbZh9inICR7cy5tZS5iYW5rX3B0c30g2YbZgti32Kkg2YXZhiDYqNmG2YMg2KfZhNij2LPYptmE2KkgKCR7cy5tZS5iYW5rX259INiz2KTYp9mEKS48L2Rpdj5gOicnfTwvZGl2PiJdLCBbItin2YTYrdi22YjYsSAzINmG2YLYp9i32Iwg2KfZhNiq2KPYrtmK2LEg2YbZgti32KnYjCDZiNmD2YQg2KrZgtmK2YrZhSDYo9mIINin2K7Yqtio2KfYsSDYo9mIINmI2KfYrNioINio2YrYr9mR2Yog2YTYrdivIDIwINmG2YLYt9ipINi52YTZiSDYrdiz2Kgg2K/Ysdis2KrZgy4g2KrYs9mE2YrZhSDYp9mE2YjYp9is2Kgg2YLYqNmEINmF2Kcg2YrYqti12K3YrSDYqNmG2YLYt9iq2YrZhi4iLCAi2KfZhNit2LbZiNixIDMg2YbZgtin2LfYjCDYp9mE2KrYo9iu2YrYsSDZhtmC2LfYqdiMINmI2YPZhCDYqtmC2YrZitmFINij2Ygg2KfYrtiq2KjYp9ixINij2Ygg2YjYp9is2Kgg2KjZitiv2ZHZiiDZhNit2K8gMjAg2YbZgti32Kkg2LnZhNmJINit2LPYqCDYr9ix2KzYqtmDLiDYqtiz2YTZitmFINin2YTZiNin2KzYqCDZgtio2YQg2YXYpyDZitiq2LXYrditINio2YbZgti32KrZitmGLiDZiNij2YjZhCDYpdis2KfYqNipINi12K3Zitit2Kkg2LnZhNmJINiz2KTYp9mEINmF2YYg2KjZhtmDINin2YTYo9iz2KbZhNipINio2YbZgti32KrZitmG2Iwg2KjYrdivINij2YLYtdmJIDEwINmG2YLYp9i3INmB2Yog2KfZhNmK2YjZhS4iXSwgWyLYp9mE2YbZgtin2Lc6INin2YTYrdi22YjYsSAz2Iwg2KfZhNiq2KPYrtmK2LEgMdiMINmI2YPZhCDYqtmC2YrZitmFINij2Ygg2KfYrtiq2KjYp9ixINij2Ygg2YjYp9is2Kgg2YTYrdivIDIwINmG2YLYt9ipINi52YTZiSDYrdiz2Kgg2KfZhNiv2LHYrNip2Iwg2YjYqtiz2YTZitmFINmI2KfYrNioINmE2LPZhyDZhdiq2LXYrdit2LQg2KjZhtmC2LfYqtmK2YYuIiwgItin2YTZhtmC2KfYtzog2KfZhNit2LbZiNixIDPYjCDYp9mE2KrYo9iu2YrYsSAx2Iwg2YjZg9mEINiq2YLZitmK2YUg2KPZiCDYp9iu2KrYqNin2LEg2KPZiCDZiNin2KzYqCDZhNit2K8gMjAg2YbZgti32Kkg2LnZhNmJINit2LPYqCDYp9mE2K/Ysdis2KnYjCDZiNiq2LPZhNmK2YUg2YjYp9is2Kgg2YTYs9mHINmF2KrYtdit2K3YtCDYqNmG2YLYt9iq2YrZhtiMINmI2KPZiNmEINil2KzYp9io2Kkg2LXYrdmK2K3YqSDZgdmKINio2YbZgyDYp9mE2KPYs9im2YTYqSDYqNmG2YLYt9iq2YrZhiDYqNiz2YLZgSAxMCDZhtmC2KfYtyDZgdmKINin2YTZitmI2YUuIl0sIFsiYmtGZWVkYmFjayhyLnJpZ2h0LCByLnJpZ2h0PycnOifYp9mE2KXYrNin2KjYqSDYp9mE2LXYrTogPGI+Jytlc2MoKHEub3B0aW9uc3x8W10pW3IuY29ycmVjdF18fCcnKSsnPC9iPicpOyIsICJia0ZlZWRiYWNrKHIucmlnaHQsIHIucmlnaHQ/Jyc6J9in2YTYpdis2KfYqNipINin2YTYtditOiA8Yj4nK2VzYygocS5vcHRpb25zfHxbXSlbci5jb3JyZWN0XXx8JycpKyc8L2I+Jyk7XG4gICAgaWYoci5wdHM+MCkgdG9hc3QoJysnK3IucHRzKycg2YbZgti32Kkg2YXZhiDYqNmG2YMg2KfZhNij2LPYptmE2KknKTsiXSwgWyJpZihyLmNvcnJlY3QpIHFiUy5vaysrOyIsICJpZihyLmNvcnJlY3QpIHFiUy5vaysrOyBpZihyLnB0cz4wKSB0b2FzdChcIitcIityLnB0cytcIiDZhtmC2LfYqSDZhdmGINio2YbZgyDYp9mE2KPYs9im2YTYqVwiKTsiXV0sICJWRVIiOiAiMjAyNjEyMTVhIn0=" ).decode("utf-8"))
VER = D["VER"]
s = open("app.js", encoding="utf-8").read()
if "بنك الأسئلة بنقطتين" in s:
    print("app.js: already patched")
else:
    for old, new in D["EDITS"]:
        n = s.count(old)
        print("match", n, old[:34])
        assert n == 1, "expected exactly one match"
        s = s.replace(old, new)
    open("app.js", "w", encoding="utf-8").write(s)
    print("app.js patched")
open("version.json", "w", encoding="utf-8").write('{"v":"' + VER + '"}')
ub = open("update-badge.js", encoding="utf-8").read()
open("update-badge.js", "w", encoding="utf-8").write(re.sub(r"var MY='[^']*'", "var MY='" + VER + "'", ub))
h = open("index.html", encoding="utf-8").read()
for f in ("app.css", "vendor.js", "app.js", "access-help.js", "teacher-requests.v2.js", "update-badge.js"):
    h = re.sub(r'((?:src|href)=")' + re.escape(f) + r'(?:\?v=[^"]*)?(")', lambda m: m.group(1) + f + "?v=" + VER + m.group(2), h)
open("index.html", "w", encoding="utf-8").write(h)
print("version", VER, "| tags", h.count("?v=" + VER))
subprocess.run(["git","config","user.email","assmhamza@users.noreply.github.com"], check=True)
subprocess.run(["git","config","user.name","assmhamza"], check=True)
subprocess.run(["git","add","-A"], check=True)
subprocess.run(["git","commit","-m","feat: نقاط بنك الأسئلة (+2 للسؤال الصح، سقف 10/يوم)"], check=True)
subprocess.run(["git","push"], check=True)
print("DONE")
