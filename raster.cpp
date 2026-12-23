#include <algorithm>
#include <cmath>
using namespace std;
extern "C" void draw(const float* v,const int* tri,int n,int w,int h,float* z,unsigned char* out){
 for(int i=0;i<n;i++,tri+=3){
 auto a=v+3*tri[0],b=v+3*tri[1],c=v+3*tri[2];
 float x=b[0]-a[0],y=b[1]-a[1],p=c[0]-a[0],q=c[1]-a[1],r=b[2]-a[2],s=c[2]-a[2];
 float d=x*q-p*y;if(fabs(d)<1e-6)continue;
 float nx=(y*s-r*q)/d,ny=(r*p-x*s)/d;
 int light=clamp(int(87+151*(.76-.35*nx-.53*ny)/sqrt(1+nx*nx+ny*ny)),45,247);
 int l=max(0,(int)ceil(min({a[0],b[0],c[0]}))),horiz=min(w-1,(int)max({a[0],b[0],c[0]})),top=max(0,(int)ceil(min({a[1],b[1],c[1]}))),bot=min(h-1,(int)max({a[1],b[1],c[1]}));
 for(int j=top;j<=bot;j++)for(int k=l;k<=horiz;k++){
 float u=((k-a[0])*q-(j-a[1])*p)/d,t=((j-a[1])*x-(k-a[0])*y)/d;
 if(u<-.00001||t<-.00001||u+t>1.00001)continue;
 int idx=j*w+k;float dep=a[2]+r*u+s*t;
 if(dep>z[idx]){z[idx]=dep;out[idx]=light;}
 }
 }
}
