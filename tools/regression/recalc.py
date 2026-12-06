# Dùng LibreOffice tính lại toàn bộ công thức file xlsx: python3 recalc.py in.xlsx out.xlsx
import sys, os, time, subprocess, uno
from com.sun.star.beans import PropertyValue
def pv(n,v):
    p=PropertyValue(); p.Name=n; p.Value=v; return p
inp,out=[os.path.abspath(x) for x in sys.argv[1:3]]
proc=subprocess.Popen(['soffice','--headless','--invisible','--norestore','--nologo',
  '--accept=socket,host=localhost,port=2002;urp;'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
ctx=None
for i in range(60):
    try:
        lc=uno.getComponentContext(); r=lc.ServiceManager.createInstanceWithContext('com.sun.star.bridge.UnoUrlResolver',lc)
        ctx=r.resolve('uno:socket,host=localhost,port=2002;urp;StarOffice.ComponentContext'); break
    except Exception: time.sleep(0.5)
desk=ctx.ServiceManager.createInstanceWithContext('com.sun.star.frame.Desktop',ctx)
doc=desk.loadComponentFromURL(uno.systemPathToFileUrl(inp),'_blank',0,(pv('Hidden',True),))
doc.calculateAll()
doc.storeToURL(uno.systemPathToFileUrl(out),(pv('FilterName','Calc MS Excel 2007 XML'),))
doc.close(True)
try: desk.terminate()
except Exception: pass
proc.wait(timeout=30)
print('ok',out)
