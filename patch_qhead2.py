import io,os,sys
p='index.html'
s=io.open(p,encoding='utf-8').read()
if 'exq-head' in s:
    print('already patched'); sys.exit(0)
OLD='const pts=q.points||1, head=`<p style="margin-bottom:4px"><b>س${i+1}:</b> ${qBody(q.question)} <span class="hint">(${pts} ${arN(pts,\'درجة\',\'درجتين\',\'درجات\',\'درجة\')})</span></p>`;'
NEW='const pts=q.points||1, head=`<div class="exq-head"><b>س${i+1}:</b> ${qBody(q.question)} <span class="hint">(${pts} ${arN(pts,\'درجة\',\'درجتين\',\'درجات\',\'درجة\')})</span></div>`;'
CSS=('<style id="exq-head-css">'
     '.exq-head{font-weight:800;font-size:17px;line-height:1.8;color:var(--pri);'
     'background:var(--exqbg,#eef2ff);border:1px solid var(--line);border-radius:12px;'
     'padding:10px 12px;margin:0 0 10px}'
     '.exq-head .hint{font-weight:600;opacity:.9}'
     'html[data-theme]{--exqbg:rgba(122,167,255,.12)}'
     '</style>\n</head>')
reps=[("const BUILD='f101';","const BUILD='f102';"),(OLD,NEW),("</head>",CSS)]
for a,b in reps:
    n=s.count(a)
    if n!=1:
        print('MISS',n,repr(a[:60])); sys.exit(1)
    s=s.replace(a,b,1)
io.open(p,'w',encoding='utf-8').write(s)
for f in ['patch_qhead2.py','pub.yml','.github/workflows/pub.yml']:
    try: os.remove(f)
    except OSError: pass
print('published ok')
