# Trägt belohnung.js fest in index.html ein (zwischen BEL-ANFANG und BEL-ENDE). Aufruf: python3 tools/einbauen.py [index.html]
import sys,os
hier=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));z=sys.argv[1] if len(sys.argv)>1 else hier+'/index.html'
s=open(z,encoding='utf-8').read();b=open(hier+'/belohnung.js',encoding='utf-8').read().strip();A='/* BEL-ANFANG: Kopie von belohnung.js, nur dort ändern */\n';E='\n/* BEL-ENDE */'
i=s.index(A)+len(A);j=s.index(E);s=s[:i]+b+s[j:];open(z,'w',encoding='utf-8').write(s);print('ok',len(b))
