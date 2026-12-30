#include<bits/stdc++.h>
using namespace std;
struct V{
 float x,y,z;
 V operator-(V b) const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(float s){return {s*x,s*y,s*z};}
 V operator+(V b){return {b.x+x,b.y+y,b.z+z};}
 float dot(V b){return x*b.x+y*b.y+z*b.z;}
 V cross(V b){return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 V norm(){return *this*(1.f/sqrt(dot(*this)));}
};
V lo(V a,V b){return {min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}
V hi(V a,V b){return {max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)};}
struct Tri{V a,b,c,mid;bool terrain,skip,roof;};
struct Node{V low,high;int l,r,start,end;};
vector<Tri> tris;
vector<Node> nodes;
vector<int> order;
int build(int s,int e){
 int id=nodes.size();nodes.push_back({});
 Node n={V{999,999,999},V{-999,-999,-999},-1,-1,s,e};
 for(int j=s;j<e;j++){auto t=tris[order[j]];n.low=lo(n.low,lo(t.a,lo(t.b,t.c)));n.high=hi(n.high,hi(t.a,hi(t.b,t.c)));}
 if(e-s>6){
  V d=n.high-n.low;int axis=d.x>d.y&&d.x>d.z?0:d.y>d.z?1:2;
  int m=(s+e)/2;
  nth_element(order.begin()+s,order.begin()+m,order.begin()+e,[&](int i,int j){return (&tris[i].mid.x)[axis]<(&tris[j].mid.x)[axis];});
  n.l=build(s,m);n.r=build(m,e);
 }
 nodes[id]=n;return id;
}
void trace(V p,V d,V inv,int node,float& dist){
 const Node& n=nodes[node];
 V a=n.low-p,b=n.high-p;
 float ax=a.x*inv.x,bx=b.x*inv.x,ay=a.y*inv.y,by=b.y*inv.y,az=a.z*inv.z,bz=b.z*inv.z;
 if(max(max(min(ax,bx),min(ay,by)),max(0.f,min(az,bz)))>min(min(max(ax,bx),max(ay,by)),min(dist,max(az,bz))))return;
 if(n.l>=0){trace(p,d,inv,n.l,dist);trace(p,d,inv,n.r,dist);return;}
 for(int i=n.start;i<n.end;i++){
  const auto &t=tris[order[i]];
  V a=t.b-t.a,b=t.c-t.a,h=d.cross(b),s=p-t.a;
  float f=1.f/a.dot(h),u=f*s.dot(h);
  if(u<0||u>1)continue;
  V q=s.cross(a);float v=f*d.dot(q);
  if(v<0||v+u>1)continue;
  float z=f*b.dot(q);if(z>.007&&z<dist)dist=z;
 }
}
int main(){
 ifstream in("mesh.bin",ios::binary);int n,terrainTriangles;in.read((char*)&terrainTriangles,4);
 while(in.read((char*)&n,4)){
  float boost;in.read((char*)&boost,4);string name(20,' ');in.read(name.data(),20);name.resize(name.find(' '));
  vector<V> pos(n);in.read((char*)pos.data(),n*12);in.seekg(n*20,ios::cur);
  bool terrain=tris.size()<terrainTriangles, skip=name.substr(0,4)=="sign"||name=="leaf";
  for(int i=0;i<n;i+=3){
   V a=pos[i],b=pos[i+1],c=pos[i+2],m=(a+b+c)*(1.f/3);
   if(!skip&&m.x>-181&&m.x<69&&m.z>-74&&m.z<96)order.push_back(tris.size());
   tris.push_back({a,b,c,m,terrain,skip,name=="slate"});
  }
 }
 build(0,order.size());
 vector<unsigned char> vals(tris.size()*3,255);
 #pragma omp parallel for schedule(dynamic,128)
 for(int i=0;i<(int)tris.size();i++){
  auto t=tris[i];if(t.skip||t.mid.x<-172||t.mid.x>60||t.mid.z<-65||t.mid.z>89)continue;
  V n=(t.b-t.a).cross(t.c-t.a).norm();if(!isfinite(n.x))continue;
  if((t.terrain||t.roof)&&n.y<0)n=n*-1;
  V tangent=n.cross(abs(n.y)<.91?V{0,1,0}:V{1,0,0}).norm(),B=n.cross(tangent);
  int N=t.terrain?20:12;
  for(int k=0;k<3;k++){
   V v=k==0?t.a:k==1?t.b:t.c;
   V start=v*.968+t.mid*.032+n*.023;float ao=0;
   for(int j=0;j<N;j++){
    float u=(j+.5f)/N,theta=2.39996f*j;
    V d=n*sqrtf(u)+(tangent*cosf(theta)+B*sinf(theta))*sqrtf(1-u);
    V inv={1.f/d.x,1.f/d.y,1.f/d.z};float dist=3.4;
    trace(start,d,inv,0,dist);
    ao+=max(0.f,(1-dist/3.4f)/(1+dist*1.3f));
   }
   vals[3*i+k]=(unsigned char)(255*(1-.67*ao/N));
  }
 }
 ofstream out("dist/light.bin",ios::binary);out.write((char*)vals.data(),vals.size());
}
