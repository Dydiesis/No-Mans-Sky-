import bpy,glob,numpy as np,os
for path in sorted(glob.glob('blends/*.blend')):
 k=os.path.basename(path)[2:-6]
 with bpy.data.libraries.load(os.path.abspath(path)) as (src,dst):
  dst.objects=src.objects
 obj=dst.objects[0]; mesh=obj.data
 mesh.calc_loop_triangles()
 v=np.empty(len(mesh.vertices)*3,np.float32);mesh.vertices.foreach_get("co",v)
 f=np.empty(len(mesh.loop_triangles)*3,np.int32);mesh.loop_triangles.foreach_get("vertices",f)
 p=v.reshape(-1,3)
 print(k,p.min(0).round(2),p.max(0).round(2),tuple(obj.rotation_euler))
 np.savez('blends/'+k,p=p,f=f.reshape(-1,3))
