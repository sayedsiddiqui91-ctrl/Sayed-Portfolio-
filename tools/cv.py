# adds one email to the CV header, drawn with the CV's own embedded letters.  python tools/cv.py <in.pdf> <out.pdf> <email>
import pymupdf,re,sys
src,out,mail=sys.argv[1:4]
d=pymupdf.open(src);p=d[0]
fonts={f[4]:f[0] for f in p.get_fonts()}
def info(x):
    o=d.xref_object(x);cm=d.xref_stream(int(re.search(r'/ToUnicode (\d+)',o)[1])).decode('latin1');m={}
    for blk in re.findall(r'beginbfchar(.*?)endbfchar',cm,re.S):
        for a,b in re.findall(r'<(\w+)>\s*<(\w+)>',blk): m[chr(int(b[:4],16))]=int(a,16)
    for blk in re.findall(r'beginbfrange(.*?)endbfrange',cm,re.S):
        for a,b,c in re.findall(r'<(\w+)>\s*<(\w+)>\s*<(\w+)>',blk):
            for k in range(int(a,16),int(b,16)+1): m[chr(int(c,16)+k-int(a,16))]=k
    k,v=d.xref_get_key(x,'Widths');w=d.xref_object(int(v.split()[0])) if k=='xref' else v
    return m,[float(t) for t in re.findall(r'-?[\d.]+',w)],int(d.xref_get_key(x,'FirstChar')[1]),float(re.findall(r'-?[\d.]+(?:e-?\d+)?',d.xref_get_key(x,'FontMatrix')[1])[0])
F={n:info(fonts[n]) for n in('F6','F7')}
span=[s for b in p.get_text('dict')['blocks'] for l in b.get('lines',[]) for s in l['spans'] if abs(s['bbox'][1]-86.2)<.6]
last=max(span,key=lambda s:s['bbox'][2]);x,y,size=last['bbox'][2],last['origin'][1],last['size'];H=p.rect.height
print('line ends',round(x,1),'baseline',round(y,2),'size',size)
def draw(x,text,rgb):
    s=''
    for c in text:
        n=next((n for n in('F6','F7') if c in F[n][0]),None);assert n,('missing letter',c)
        m,w,first,fm=F[n];code=m[c]
        s+=f'/{n} {size:.4f} Tf 1 0 0 1 {x:.3f} {H-y:.3f} Tm <{code:02x}> Tj\n';x+=w[code-first]*fm*size
    return 'BT %.4f %.4f %.4f rg\n'%rgb+s+'ET\n',x
g=(0x55/255,0x5b/255,0x66/255);l=(0xda/255,0xdd/255,0xe2/255)
a,x1=draw(x+1.5,' • ',l);x1+=1.5;b,x2=draw(x1,mail,g);assert x2<556,'too long for the line'
p.clean_contents();c=p.get_contents()[0];d.update_stream(c,b'q\n'+d.xref_stream(c)+b'\nQ\nq\n'+(a+b).encode()+b'Q\n')
p.insert_link({'kind':pymupdf.LINK_URI,'from':pymupdf.Rect(x1,y-10,x2,y+3),'uri':'mailto:'+mail})
d.save(out,garbage=3,deflate=True)
o=pymupdf.open(out);print(o[0].get_text()[:330]);print('other page same',o[1].get_text()==pymupdf.open(src)[1].get_text())
o[0].get_pixmap(dpi=170,clip=pymupdf.Rect(0,30,595,210)).save(sys.argv[4])
