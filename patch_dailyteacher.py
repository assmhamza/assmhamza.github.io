import base64, json, os, re, subprocess
REG = json.loads(base64.b64decode("W1siPGlucHV0IGlkPVwiZi1waG9uZVwiIGlucHV0bW9kZT1cInRlbFwiIHBsYWNlaG9sZGVyPVwiMDF4eHh4eHh4eHhcIj4iLCAiPGlucHV0IGlkPVwiZi1waG9uZVwiIGlucHV0bW9kZT1cInRlbFwiIGF1dG9jb21wbGV0ZT1cInRlbFwiIG1heGxlbmd0aD1cIjE1XCIgcGxhY2Vob2xkZXI9XCIwMXh4eHh4eHh4eFwiPiJdLCBbIjxpbnB1dCBpZD1cImYtcGluXCIgdHlwZT1cInBhc3N3b3JkXCIgaW5wdXRtb2RlPVwibnVtZXJpY1wiIHBsYWNlaG9sZGVyPVwi2KrYrdmB2LjZhyDYudmG2K/ZgyDZiNiq2K/YrtmEINio2Ycg2YXZhiDYo9mKINis2YfYp9iyXCI+IiwgIjxpbnB1dCBpZD1cImYtcGluXCIgdHlwZT1cInBhc3N3b3JkXCIgaW5wdXRtb2RlPVwibnVtZXJpY1wiIGF1dG9jb21wbGV0ZT1cIm5ldy1wYXNzd29yZFwiIHBsYWNlaG9sZGVyPVwi2KrYrdmB2LjZhyDYudmG2K/ZgyDZiNiq2K/YrtmEINio2Ycg2YXZhiDYo9mKINis2YfYp9iyXCI+Il0sIFsiPGlucHV0IGlkPVwiZi1waW4yXCIgdHlwZT1cInBhc3N3b3JkXCIgaW5wdXRtb2RlPVwibnVtZXJpY1wiPiIsICI8aW5wdXQgaWQ9XCJmLXBpbjJcIiB0eXBlPVwicGFzc3dvcmRcIiBpbnB1dG1vZGU9XCJudW1lcmljXCIgYXV0b2NvbXBsZXRlPVwibmV3LXBhc3N3b3JkXCI+Il0sIFsiY29uc3QgbmU9TC52YWxpZGF0ZU5hbWUobmFtZSk7IGlmKG5lKSByZXR1cm4gdG9hc3QobmUsdHJ1ZSk7XG4gIGNvbnN0IHBlPUwudmFsaWRhdGVQaW4ocGluKTsgaWYocGUpIHJldHVybiB0b2FzdChwZSx0cnVlKTtcbiAgaWYocGluIT09cGluMikgcmV0dXJuIHRvYXN0KCfYp9mE2LHZgtmFINin2YTYs9ix2Yog2YjYqtij2YPZitiv2Ycg2YXYtCDZhdiq2LfYp9io2YLZitmGJyx0cnVlKTsiLCAiY29uc3QgbmU9TC52YWxpZGF0ZU5hbWUobmFtZSk7IGlmKG5lKSByZXR1cm4gdG9hc3QobmUsdHJ1ZSk7XG4gIGNvbnN0IHBoPXBob25lLnJlcGxhY2UoL1teMC05XS9nLCcnKTtcbiAgaWYocGhvbmUgJiYgIS9eWzAtOV17MTAsMTV9JC8udGVzdChwaCkpIHJldHVybiB0b2FzdCgn2LHZgtmFINin2YTZhdmI2KjYp9mK2YQg2YTYp9iy2YUg2YrZg9mI2YYg2KPYsdmC2KfZhSDYqNizICjZodmhINix2YLZhSDZhdir2YTZi9inKSDigJQg2KPZiCDYs9mK2KjZhyDZgdin2LbZiicsdHJ1ZSk7XG4gIGNvbnN0IHBlPUwudmFsaWRhdGVQaW4ocGluKTsgaWYocGUpIHJldHVybiB0b2FzdChwZSx0cnVlKTtcbiAgaWYoIXBpbjIpIHJldHVybiB0b2FzdCgn2KfZg9iq2Kgg2KrYo9mD2YrYryDYp9mE2LHZgtmFINin2YTYs9ix2YonLHRydWUpO1xuICBpZihwaW4hPT1waW4yKSByZXR1cm4gdG9hc3QoJ9in2YTYsdmC2YUg2KfZhNiz2LHZiiDZiNiq2KPZg9mK2K/ZhyDZhdi0INmF2KrYt9in2KjZgtmK2YYnLHRydWUpOyJdLCBbInBfZ3JvdXA6Z3JvdXAscF9waG9uZTpwaG9uZSxwX3BpbjpwaW4iLCAicF9ncm91cDpncm91cCxwX3Bob25lOnBoLHBfcGluOnBpbiJdXQ==").decode("utf-8"))
MENU = json.loads(base64.b64decode("W1siWydmaWxlcycsJ9iv2LHZiNizINin2YTZhdmG2YfYrCcsJ2ZvbGRlciddLFsnZXhhbXMnLCfYp9mE2KfYrtiq2KjYp9ix2KfYqicsJ2Jvb2snXSwiLCAiWydyYW5rJywn2KfZhNiq2LHYqtmK2Kgg2YjYp9mE2LTYp9ix2KfYqicsJ21lZGFsJ10sWydmaWxlcycsJ9iv2LHZiNizINin2YTZhdmG2YfYrCcsJ2ZvbGRlciddLFsnZXhhbXMnLCfYp9mE2KfYrtiq2KjYp9ix2KfYqicsJ2Jvb2snXSwiLCAyXSwgWyJbJ2ZjJywn2YHZhNin2LQg2YPYp9ix2K/YsicsJ3NwYXJrJ10sWydyYW5rJywn2KfZhNiq2LHYqtmK2Kgg2YjYp9mE2LTYp9ix2KfYqicsJ21lZGFsJ10sWydsaXZlJywn2K3Ytdi1INij2YjZhtmE2KfZitmGJywncGxheSddIiwgIlsnZmMnLCfZgdmE2KfYtCDZg9in2LHYr9iyJywnc3BhcmsnXSxbJ2xpdmUnLCfYrdi12LUg2KPZiNmG2YTYp9mK2YYnLCdwbGF5J10iLCAxXSwgWyJbJ2h3Jywn2KfZhNmI2KfYrNio2KfYqicsJ2NsaXAnXSxbJ3JhbmsnLCfYp9mE2KrYsdiq2YrYqCDZiNin2YTYtNin2LHYp9iqJywnbWVkYWwnXSxbJ3JlcCcsJ9iq2YLYsdmK2LEg2KPZiNmE2YrYp9ihINin2YTYo9mF2YjYsScsJ21lZ2EnXSIsICJbJ2h3Jywn2KfZhNmI2KfYrNio2KfYqicsJ2NsaXAnXSxbJ3JlcCcsJ9iq2YLYsdmK2LEg2KPZiNmE2YrYp9ihINin2YTYo9mF2YjYsScsJ21lZ2EnXSIsIDFdXQ==").decode("utf-8"))
VER = "20261212c"
s = open("app.js", encoding="utf-8").read()
if "رقم الموبايل لازم يكون أرقام بس" in s:
    print("reg: already patched")
else:
    for old, new in REG:
        assert s.count(old) == 1, "reg match != 1: " + old[:40]
        s = s.replace(old, new)
    print("reg: patched")
if "'rank','الترتيب والشارات','medal'],['files','دروس المنهج'" in s:
    print("menu: already patched")
else:
    for old, new, cnt in MENU:
        assert s.count(old) == cnt, "menu match != %d: %s" % (cnt, old[:40])
        s = s.replace(old, new)
    print("menu: patched")
open("app.js", "w", encoding="utf-8").write(s)
ub = open("update-badge.js", encoding="utf-8").read()
ub2 = re.sub(r"var MY='[^']*'", "var MY='" + VER + "'", ub)
open("update-badge.js", "w", encoding="utf-8").write(ub2)
open("version.json", "w", encoding="utf-8").write(VER)
print("version", VER, "badge bumped:", ub != ub2, "| app.js bytes", len(s))
for stray in ("1-patch_dailyteacher.py", "2-patch_dailyteacher.py"):
    os.path.exists(stray) and os.remove(stray)
subprocess.run(["git","config","user.email","assmhamza@users.noreply.github.com"], check=True)
subprocess.run(["git","config","user.name","assmhamza"], check=True)
subprocess.run(["git","add","-A"], check=True)
subprocess.run(["git","commit","-m","fix: تحقق الموبايل في التسجيل + الترتيب والشارات فوق دروس المنهج"], check=True)
subprocess.run(["git","push"], check=True)
print("DONE")
