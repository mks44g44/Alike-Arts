import re,sys,os
src=os.path.dirname(os.path.abspath(__file__)); html=open(os.path.join(src,'index.html'),encoding='utf-8').read()
css=open(os.path.join(src,'style.css'),encoding='utf-8').read()
html=re.sub(r'<!--STYLE-->.*?<!--/STYLE-->',lambda m:'<style>\n'+css+'</style>',html,flags=re.S)
def scripts(m):
    out=[]
    for f in re.findall(r'src="([^"]+)"',m.group(0)):
        js=open(os.path.join(src,f),encoding='utf-8').read().replace('</script','<\\/script')
        out.append('<script>\n'+js+'\n</script>')
    return '\n'.join(out)
html=re.sub(r'<!--SCRIPTS-->.*?<!--/SCRIPTS-->',scripts,html,flags=re.S)
out=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','Alike Arts.html')
open(out,'w',encoding='utf-8').write(html); print(out,len(html))
