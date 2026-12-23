import os,json,struct,glob,DracoPy,numpy as np,ctypes,cv2,sys
from PIL import Image
from scipy.spatial.transform import Rotation
from collections import Counter
cv2.setNumThreads(1)
def read(f):
 b=open(f,"rb").read();l=struct.unpack_from('<I',b,12)[0];a=json.loads(b[20:20+l]);n=a['nodes'][0];m=DracoPy.decode(b[28+l:]);p=Rotation.from_quat(n.get('rotation',[0,0,0,1])).apply(m.points)+n.get('translation',[0,0,0]);return p,m.faces
draw=ctypes.CDLL('./raster.so').draw
draw.argtypes=[ctypes.c_void_p]*2+[ctypes.c_int]*3+[ctypes.c_void_p]*2
draw.restype=None
out=os.path.join(os.path.dirname(__file__),'assets/')
def render(key,p,t):
 lo=p.min(0);hi=p.max(0);mid=(lo+hi)/2
 size=max(hi-lo)*1.045
 N=192 if size>10 else 136
 f=np.ascontiguousarray(t,np.int32);w=N*2
 sheet=np.zeros((N*2,N*3,2),np.uint8)
 for axis,(u,v) in enumerate([(2,1),(2,0),(0,1)]):
  for j in [0,1]:
   q=np.ascontiguousarray((p-mid)[:,[u,v,axis]]*(w/size)*[1,1 if axis==1 else -1,1-2*j]+[(w-1)/2,(w-1)/2,0],np.float32)
   z=np.full((w,w),-10000,np.float32);b=np.zeros((w,w),np.uint8)
   draw(q.ctypes.data,f.ctypes.data,len(t),w,w,z.ctypes.data,b.ctypes.data)
   edge=cv2.dilate(z,np.ones((3,3),np.uint8))-z
   b[edge>3]=(b[edge>3]*.54).astype('B')
   sl=sheet[N*j:N*(j+1),N*axis:N*(axis+1)]
   sl[:,:,0]=cv2.resize(b,(N,N),interpolation=cv2.INTER_AREA)//8*8
   sl[:,:,1]=cv2.resize((b>0).astype('B')*255,(N,N),interpolation=cv2.INTER_AREA)
 if not sheet.any():raise ValueError(key)
 Image.fromarray(sheet).save(out+'p/'+key+'.png',compress_level=6)
 return [mid.round(4).tolist(),(hi-lo).round(3).tolist(),round(float(size),4)]
data=json.load(open('cv'));it=json.load(open('it'));s=json.load(open('snap'));t=json.load(open('ks'))
s['points'].update(t['points']);s['parts'].update({k:v['group'] for k,v in t['parts'].items()})
groups=['Cockpit','Habitation Module','Access Module','Main Engine','Rear Thruster','Light Thruster','Flight Stabliser','Structural Support','External Plating','Landing Gear','Reactor Module','Shield Generator','Weapon System','Hull Attachment','Window Module','Utility Module']
names=['Abitacoli','Moduli abitativi','Accessi','Motori','Propulsori','Propulsori leggeri','Ali','Strutture','Rivestimenti','Atterraggio','Reattori','Scudi','Armi','Accessori','Finestre','Utilità']
db={};ports={}; aliases={'HAB_E':'HAB_A','HAB_F':'HAB_C','HAB1_E':'HAB1_A','HAB1_F':'HAB1_C'}
extra={'HOP_A':'Modulo HOP A','MAG_1X2':'Modulo MAG 1×2','MAG_1X1':'Modulo MAG 1×1','WALL_WIND3':'Finestra 04'}
for key in ['HOP_A','MAG_1X2']:data.append(dict(Id='B_'+key,Group='Corvette Utility Module',Name_LocStr=''))
for x in data:
 if x['Group'][9:] not in groups:continue
 k=x['Id'][2:];g=groups.index(x['Group'][9:]);src=aliases.get(k,k)
 name=it.get(x['Name_LocStr'],'').capitalize() or extra.get(k,'Rivestimento AB' if k.startswith('STR_AB_') else k)
 a=s['parts'].get('B_'+k)
 if a and a not in ports:
  ports[a]=[]
  for pt in s['points'].get(a,{}).values():
   if pt.get('secondary'):continue
   m=np.array(pt['matrix']);po=m[:3,3].round(4).tolist();vec=m[:3,:3].round(5).tolist()
   ports[a].append([po,vec,pt['sockets']['in'],pt['sockets']['out']])
 db[k]=dict(n=name,g=g,a=a or '',src=src)
 if src!=k:continue
 if os.path.exists('blends/'+k+'.npz') and (k=='LAN_B' or k.startswith('STR_AB_')):
  mesh=np.load('blends/'+k+'.npz');p=mesh['p'];f=mesh['f']
 else:p,f=read(k+'.glb')
 db[k]['shape']=render(k,p,f)
for k,x in db.items():
 if k in aliases:x['shape']=db[x['src']]['shape']
print('catalogue',len(db),'groups',len(set((x['g'],x['n']) for x in db.values())),'sockets',sum(bool(ports.get(x['a'])) for x in db.values()),'no names',[k for k,x in db.items() if k==x['n']][:30])
open(out+'parts.js','w').write('const [DB,PORTS,GROUPS]='+json.dumps([db,ports,names],ensure_ascii=False,separators=(',',':'))+';')
