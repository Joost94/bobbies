'use strict';
// Bobbies Blokkenwereld, part 3: from cells to surfaces. The shape of rounded blocks, roofs and water, and their materials.
const BlockMesh=(()=>{
  const {H,cube,paints,at,spot,inside}=BlockWorld;
  // The stage fills this in when it opens: the uniforms all materials share and the place of every picture on the sheet.
  const tools={uniforms:null,mean:null};
  const hash=(x,y,z)=>{let h=x*374761393+y*668265263+z*2147483647;h=(h^h>>>13)*1274126177;return ((h^h>>>16)>>>0)/4294967296};

  /* ---- Shape of a rounded block --------------------------------------------------------- */
  // Every open side is a small quilt of 4 by 4 points. The outer ring bends into the edge, or into a groove between two blocks.
  const BEND=.085,GROOVE=.034,ring=[0,BEND,1-BEND,1];
  // Side, its two directions along the surface, and the direction outwards.
  const planes=[[[0,0,-1],[0,1,0],[1,0,0]],[[0,0,1],[0,1,0],[-1,0,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[1,0,0],[0,0,1],[0,-1,0]],[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,1,0],[0,0,-1]]];
  // For a corner between eight cells: how far it moves and where its contour points. Bit 0 is the block itself,
  // bit 1 its neighbour along the first direction, bit 2 along the second, bit 4 outwards.
  const corners=(()=>{
    const pull={1:[0,.423],2:[0,0,.31],3:[0,.34,0,.24],4:[0,.12,.14,.2,-1],5:[0,.293,0,.08],6:[0,.05,0],7:[0,0]};
    return Array.from({length:256},(_,mask)=>{
      if(!(mask&1))return null;
      let own=1;for(let k=0;k<4;k++)for(let a=0;a<8;a++)if(own>>a&1)for(const b of [1,2,4])if(mask>>(a^b)&1)own|=1<<(a^b);
      let count=0;const net=[0,0,0];
      for(let a=0;a<8;a++)if(own>>a&1){count++;for(let q=0;q<3;q++)net[q]+=a>>q&1?-1:1}
      const move=net.map(n=>{const m=Math.abs(n),p=(pull[count]||[])[m]||0;return -Math.sign(n)*(p<0?GROOVE*1.2:p*BEND+(count<4&&m?GROOVE*.35:0))});
      const l=Math.hypot(...net)||1;return [...move,...net.map(n=>n/l)];
    });
  })();
  const bend=.293*BEND;
  // How much each of the eight cells in front of a side takes away the light of each of the sixteen points.
  const shade=(()=>{
    const list=[];
    for(const t of ring)for(const s of ring){
      const row=[];
      for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
        const dx=i>0?1-s:i<0?s:0,dy=j>0?1-t:j<0?t:0,d=Math.hypot(dx,dy);row.push(1-(i&&j?.26:.40)*Math.max(0,1-d/.95)**1.6);
      }
      list.push(row);
    }
    return list;
  })();

  // A growing bag of points.
  class Bag{
    constructor(size=2048){this.n=0;this.k=0;this.P=new Float32Array(size*3);this.Q=new Int8Array(size*3);this.U=new Float32Array(size*2);this.T=new Uint8Array(size*4);this.L=new Uint8Array(size*4);this.I=new Uint32Array(size*4)}
    room(points,index){
      if((this.n+points)*3>this.P.length)for(const k of ['P','Q','U','T','L']){const b=new this[k].constructor(this[k].length*2);b.set(this[k]);this[k]=b}
      if(this.k+index>this.I.length){const b=new Uint32Array(this.I.length*2);b.set(this.I);this.I=b}
    }
    point(x,y,z,a,b,c,u,v,tint,ao,lamp,mean,extra){
      const n=this.n,l=127/(Math.hypot(a,b,c)||1);
      this.P[3*n]=x;this.P[3*n+1]=y;this.P[3*n+2]=z;this.Q[3*n]=a*l;this.Q[3*n+1]=b*l;this.Q[3*n+2]=c*l;this.U[2*n]=u;this.U[2*n+1]=v;
      this.T[4*n]=tint[0];this.T[4*n+1]=tint[1];this.T[4*n+2]=tint[2];this.T[4*n+3]=tint[3];
      this.L[4*n]=ao*255;this.L[4*n+1]=lamp*17;this.L[4*n+2]=mean*255;this.L[4*n+3]=extra*255;return this.n++;
    }
    quad(a,b,c,d){this.I[this.k++]=a;this.I[this.k++]=b;this.I[this.k++]=c;this.I[this.k++]=a;this.I[this.k++]=c;this.I[this.k++]=d}
    tri(a,b,c){this.I[this.k++]=a;this.I[this.k++]=b;this.I[this.k++]=c}
    geometry(){
      const g=new THREE.BufferGeometry(),n=this.n;
      g.setAttribute('position',new THREE.BufferAttribute(this.P.slice(0,3*n),3));g.setAttribute('normal',new THREE.BufferAttribute(this.Q.slice(0,3*n),3,true));
      g.setAttribute('uv',new THREE.BufferAttribute(this.U.slice(0,2*n),2));g.setAttribute('tint',new THREE.BufferAttribute(this.T.slice(0,4*n),4,true));g.setAttribute('lit',new THREE.BufferAttribute(this.L.slice(0,4*n),4,true));
      g.setIndex(new THREE.BufferAttribute(n<65536?new Uint16Array(this.I.subarray(0,this.k)):this.I.slice(0,this.k),1));return g;
    }
    clear(){this.n=this.k=0}
  }

  /* ---- Which picture belongs on which side ----------------------------------------------- */
  const pick=(r,...list)=>list[Math.floor(r*list.length)%list.length];
  // Gives a picture, and how many quarter turns it may have.
  function skin(k,d,x,y,z,above){
    const r=hash(x,y*7+d,z),up=d===2,flat=up||d===3;
    switch(k){
      case 1:return up?[r<.62?'gras':r<.84?'gras3':'gras2',4]:d===3||above?['aarde',4]:['grasrand',0];
      case 2:return [r<.955?'aarde':'aarde2',4];
      case 3:return ['rots',4];
      case 4:return [r<.5?'hout':'hout2',0];
      case 5:return ['baksteen',0];
      case 6:return [r<.86?'steen':'steen2',0];
      case 7:return ['glas',0];
      case 9:return [r<.5?'haag':'haag2',4];
      case 10:return [flat?'snoeptop':'snoep',0];
      case 11:return ['regenboog',0];
      case 12:return [!flat&&hash(x*3,y,z*5)<.34&&d===(hash(x,y,z)<.5?4:0)?'wolklach':'wolk',0];
      case 13:return [up?'koektop':'koek',flat?4:0];
      case 14:return ['ster',0];
      case 15:return [flat||above?'zand':'zandrand',flat?4:0];
      case 16:return up?['sneeuw',4]:d===3||above?['sneeuw',4]:['sneeuwrand',0];
      default:return ['aarde',0];
    }
  }
  const shiny={5:.12,6:.10,7:.9,10:.75,11:.5,12:.1,14:.8};
  const paintBytes=paints.map(p=>p?[1,3,5].map(o=>parseInt(p.slice(o,o+2),16)).concat(255):[255,255,255,0]);

  /* ---- From cells to surfaces ------------------------------------------------------------ */
  // Builds the blocks in list. seen holds the kind of every cell (blocks that are still popping up count as air) and tint the paint.
  const near=new Uint8Array(18),ids=new Int32Array(16),hull=new Int32Array(4),rim=[-1,0,0,1],plain=[0,0,0,0];
  const slot=name=>{const i=BlockPaint.cell[name],{COLS,ROWS,SIZE,EDGE,IN}=BlockPaint;return {u:((i%COLS)*SIZE+EDGE)/(COLS*SIZE),v:1-((i/COLS|0)*SIZE+EDGE+IN)/(ROWS*SIZE),mean:tools.mean[i]}};
  const slots={};
  function build(list,seen,tints,lamps,out){
    const {solid,clear,line,wet}=out,du=BlockPaint.IN/(BlockPaint.COLS*BlockPaint.SIZE),dv=BlockPaint.IN/(BlockPaint.ROWS*BlockPaint.SIZE);
    const kindAt=(x,y,z)=>inside(x,y,z)?seen[at(x,y,z)]:0;
    for(const i of list){
      const k=seen[i];if(!k)continue;
      const [x,y,z]=spot(i),kind=cube[k];
      if(k===8){water(x,y,z,kindAt,tints[i],wet);continue}
      if(k===33){roof(i,x,y,z,kindAt,tints[i],lamps,solid,line);continue}
      if(!kind)continue;
      const tint=paintBytes[tints[i]],above=cube[kindAt(x,y+1,z)]===1,bag=kind===2?clear:solid,tone=.94+.06*hash(z,x,y),extra=shiny[k]||0;
      for(let d=0;d<6;d++){
        const [u,v,n]=planes[d],a=x+n[0],b=y+n[1],c=z+n[2],other=cube[kindAt(a,b,c)];
        if(other===1||kind===2&&other===2||y===0&&d===3)continue;
        const [picture,turns]=skin(k,d,x,y,z,above),turn=turns?Math.floor(hash(z*3+d,x,y)*turns):0,place=slots[picture]||(slots[picture]=slot(picture)),mean=place.mean;
        const lamp=inside(a,b,c)?lamps[at(a,b,c)]:0,ox=x+.5+n[0]*.5,oy=y+.5+n[1]*.5,oz=z+.5+n[2]*.5;
        bag.room(16,54);
        if(other===2){
          // Behind glass a side stays flat.
          for(let e=0;e<4;e++){
            const s=e===1||e===2?1:0,t=e>1?1:0,S=s-.5,W=t-.5;
            hull[e]=bag.point(ox+u[0]*S+v[0]*W,oy+u[1]*S+v[1]*W,oz+u[2]*S+v[2]*W,n[0],n[1],n[2],place.u+s*du,place.v+t*dv,tint,.9*tone,lamp,mean,extra);
          }
          bag.quad(hull[0],hull[1],hull[2],hull[3]);continue;
        }
        // The neighbours: nine on the same level, nine one step outwards.
        for(let e=0,j=0;e<2;e++)for(let q=-1;q<2;q++)for(let p=-1;p<2;p++,j++)near[j]=cube[kindAt(x+p*u[0]+q*v[0]+e*n[0],y+p*u[1]+q*v[1]+e*n[1],z+p*u[2]+q*v[2]+e*n[2])]?1:0;
        // How the side ends: 0 in a rounded edge, 1 in a groove before the next block, 2 against a block that stands higher.
        const left=near[3]?near[12]?2:1:0,right=near[5]?near[14]?2:1:0,low=near[1]?near[10]?2:1:0,high=near[7]?near[16]?2:1:0;
        // The light of lamps in the four corners, averaged over the air around them.
        let l00=lamp,l10=lamp,l01=lamp,l11=lamp;
        if(lit(lamps,a,b,c,u,v)){l00=lampAt(-1,-1);l10=lampAt(1,-1);l01=lampAt(-1,1);l11=lampAt(1,1)}
        function lampAt(p,q){
          let sum=lamp,cnt=1;
          for(let e=0;e<3;e++){const g=e===1?0:p,h=e===0?0:q,X=a+g*u[0]+h*v[0],Y=b+g*u[1]+h*v[1],Z=c+g*u[2]+h*v[2];if(inside(X,Y,Z)&&cube[seen[at(X,Y,Z)]]!==1){sum+=lamps[at(X,Y,Z)];cnt++}}
          return sum/cnt;
        }
        line.room(4,6);
        for(let e=0;e<16;e++){
          const s=ring[e&3],t=ring[e>>2],eu=rim[e&3],ev=rim[e>>2],g=eu<0?left:right,h=ev<0?low:high;
          let mu=0,mv=0,mn=0,w=null;
          const tu=eu?eu*tilt[g]:0,tv=ev?ev*tilt[h]:0;
          if(eu&&ev){
            const A=1+eu,B=3+3*ev;let bits=1;
            if(near[3+A])bits|=2;if(near[B+1])bits|=4;if(near[B+A])bits|=8;if(near[12+A])bits|=32;if(near[10+B])bits|=64;if(near[9+B+A])bits|=128;
            w=corners[bits];mu=w[0]*eu;mv=w[1]*ev;mn=w[2];
          }else if(eu){if(g===0){mu=-eu*bend;mn=-bend}else if(g===1)mn=-GROOVE}
          else if(ev){if(h===0){mv=-ev*bend;mn=-bend}else if(h===1)mn=-GROOVE}
          const S=s-.5+mu,W=t-.5+mv,px=ox+u[0]*S+v[0]*W+n[0]*mn,py=oy+u[1]*S+v[1]*W+n[1]*mn,pz=oz+u[2]*S+v[2]*W+n[2]*mn;
          let ao=tone;const row=shade[e];
          if(near[14])ao*=row[0];if(near[12])ao*=row[1];if(near[16])ao*=row[2];if(near[10])ao*=row[3];if(near[17])ao*=row[4];if(near[11])ao*=row[5];if(near[15])ao*=row[6];if(near[9])ao*=row[7];
          if(eu&&g===1||ev&&h===1)ao*=.62;
          const p=turn===0?s:turn===1?1-t:turn===2?1-s:t,q=turn===0?t:turn===1?s:turn===2?1-t:1-s;
          ids[e]=bag.point(px,py,pz,n[0]+u[0]*tu+v[0]*tv,n[1]+u[1]*tu+v[1]*tv,n[2]+u[2]*tu+v[2]*tv,place.u+p*du,place.v+q*dv,tint,ao,(l00*(1-s)+l10*s)*(1-t)+(l01*(1-s)+l11*s)*t,mean,extra);
          if(w&&kind===1){
            const X=u[0]*w[3]*eu+v[0]*w[4]*ev+n[0]*w[5],Y=u[1]*w[3]*eu+v[1]*w[4]*ev+n[1]*w[5],Z=u[2]*w[3]*eu+v[2]*w[4]*ev+n[2]*w[5],some=X||Y||Z;
            hull[(eu>0?1:0)+(ev>0?2:0)]=line.point(px,py,pz,some?X:n[0],some?Y:n[1],some?Z:n[2],0,0,plain,1,0,0,0);
          }
        }
        for(let q=0;q<3;q++)for(let p=0;p<3;p++){const e=q*4+p;bag.quad(ids[e],ids[e+1],ids[e+5],ids[e+4])}
        if(kind===1)line.quad(hull[0],hull[1],hull[3],hull[2]);
      }
    }
  }
  const tilt=[1,.32,0];
  function lit(lamps,a,b,c,u,v){
    for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const X=a+p*u[0]+q*v[0],Y=b+p*u[1]+q*v[1],Z=c+p*u[2]+q*v[2];if(inside(X,Y,Z)&&lamps[at(X,Y,Z)])return true}
    return false;
  }
  // Smart roofs, see BlockWorld.roof: they hang a little over the wall and have a pale board along the edge.
  function roof(i,x,y,z,kindAt,paint,lamps,bag,line){
    const {h,open}=BlockWorld.roof({get:kindAt},x,y,z),tint=paintBytes[paint],lamp=lamps[i],over=.13,m=tools.mean[BlockPaint.cell.dak],cream=[255,240,214,255];
    const P=[];
    for(let b=0;b<3;b++)for(let a=0;a<3;a++){
      let u=a/2,v=b/2,q=h[b*3+a];
      if(a===2&&open[0]){u+=over;if(q<.01)q=-over}if(a===0&&open[1]){u-=over;if(q<.01)q=-over}if(b===2&&open[2]){v+=over;if(q<.01)q=-over}if(b===0&&open[3]){v-=over;if(q<.01)q=-over}
      P.push([x+u,y+q+.10,z+v,u,v,q]);
    }
    const face=(a,b,c)=>{
      const [A,B,C]=[P[a],P[b],P[c]],e=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],f=[C[0]-A[0],C[1]-A[1],C[2]-A[2]];
      const n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];if(Math.hypot(...n)<1e-6)return;
      const flat=n[1]>.98*Math.hypot(...n),alongX=Math.abs(n[0])>Math.abs(n[2]);
      bag.room(3,3);const r=[A,B,C].map(p=>{
        const s=flat?p[3]:alongX?(n[0]>0?1-p[4]:p[4]):(n[2]>0?p[3]:1-p[3]),t=flat?1-p[4]:p[5];
        const [U,W]=BlockPaint.place('dak',Math.min(1.05,Math.max(-.05,s)),Math.min(1.05,Math.max(-.05,t)));return bag.point(p[0],p[1],p[2],...n,U,W,tint,.78+.22*Math.max(0,p[5]),lamp,m,.06);
      });bag.tri(...r);
      line.room(3,3);line.tri(...[A,B,C].map(p=>line.point(p[0],p[1],p[2],n[0]+(p[0]-x-.5)*.6,n[1]+.2,n[2]+(p[2]-z-.5)*.6,0,0,tint,1,0,0,0)));
    };
    for(const [a,b,c,d] of [[0,1,4,3],[1,2,5,4],[3,4,7,6],[4,5,8,7]]){
      // The fold of each quarter runs to the middle of the block.
      if(a===0||d===7){face(a,c,b);face(a,d,c)}else{face(a,d,b);face(b,d,c)}
    }
    const board=(a,b,n)=>{
      bag.room(8,12);const [A,B]=[P[a],P[b]],[U,W]=BlockPaint.place('sneeuw',.5,.5),mm=tools.mean[BlockPaint.cell.sneeuw],q=(p,dy,k,norm)=>bag.point(p[0]-n[0]*k,p[1]+dy,p[2]-n[1]*k,...norm,U,W,cream,dy?.72:.9,lamp,mm,0);
      const o=[n[0],-.1,n[1]];bag.quad(q(A,0,0,o),q(A,-.13,0,o),q(B,-.13,0,o),q(B,0,0,o));
      const d=[0,-1,0];bag.quad(q(A,-.13,0,d),q(A,-.13,.2,d),q(B,-.13,.2,d),q(B,-.13,0,d));
      line.room(4,6);const l=(p,dy)=>line.point(p[0],p[1]+dy,p[2],n[0],dy?-.6:.4,n[1],0,0,cream,1,0,0,0);line.quad(l(A,0),l(A,-.13),l(B,-.13),l(B,0));
    };
    if(open[0])for(const [a,b] of [[8,5],[5,2]])board(a,b,[1,0]);if(open[1])for(const [a,b] of [[0,3],[3,6]])board(a,b,[-1,0]);
    if(open[2])for(const [a,b] of [[6,7],[7,8]])board(a,b,[0,1]);if(open[3])for(const [a,b] of [[2,1],[1,0]])board(a,b,[0,-1]);
    if(!cube[kindAt(x,y-1,z)]){
      bag.room(4,6);const mm=tools.mean[BlockPaint.cell.hout],f=[[0,0],[1,0],[1,1],[0,1]].map(([s,t])=>{const [U,W]=BlockPaint.place('hout',s,t);return bag.point(x+s,y+.001,z+t,0,-1,0,U,W,paintBytes[0],.8,y?lamps[at(x,y-1,z)]:0,mm,0)});bag.quad(...f);
    }
  }
  // Water: flat sheets, the waves are made by the shader. lit tells on which sides there is a shore.
  const LEVEL=.86;
  function water(x,y,z,kindAt,paint,bag){
    const above=kindAt(x,y+1,z),top=above===8?1:LEVEL,tint=BlockWorld.sweet({get:kindAt},x,y,z)?[255,143,190,255]:paintBytes[paint];
    const dry=(a,b,c)=>kindAt(a,b,c)!==8;
    const face=(n,pts,shore)=>{
      bag.room(4,6);const f=pts.map(([a,b,c,u,v])=>{const p=bag.point(x+a,y+b,z+c,...n,u,v,tint,shore[0],0,shore[2],shore[3]);bag.L[4*p+1]=shore[1]*255;return p});bag.quad(...f);
    };
    if(above!==8)face([0,1,0],[[0,top,1,0,0],[1,top,1,1,0],[1,top,0,1,1],[0,top,0,0,1]],[dry(x+1,y,z)?1:0,dry(x-1,y,z)?1:0,dry(x,y,z-1)?1:0,dry(x,y,z+1)?1:0]);
    const wall=[[1,0,[[1,0,1,0,0],[1,0,0,1,0],[1,top,0,1,1],[1,top,1,0,1]]],[-1,0,[[0,0,0,0,0],[0,0,1,1,0],[0,top,1,1,1],[0,top,0,0,1]]],[0,1,[[0,0,1,0,0],[1,0,1,1,0],[1,top,1,1,1],[0,top,1,0,1]]],[0,-1,[[1,0,0,0,0],[0,0,0,1,0],[0,top,0,1,1],[1,top,0,0,1]]]];
    for(const [dx,dz,pts] of wall){
      const k=kindAt(x+dx,y,z+dz);if(k===8||cube[k]===1)continue;
      face([dx,0,dz],pts,[0,0,above===8?0:1,0]);
    }
    if(y>0&&!kindAt(x,y-1,z))face([0,-1,0],[[0,0,0,0,0],[1,0,0,1,0],[1,0,1,1,1],[0,0,1,0,1]],[0,0,0,0]);
  }

  /* ---- Surfaces ------------------------------------------------------------------------- */
  const cutting=`uniform vec4 cut;
    // While walking, whatever stands between the camera and the hero opens up.
    bool gone(vec3 p){
      if(cut.w<=0.)return false;
      float t=dot(p,cut.xyz)/dot(cut.xyz,cut.xyz);if(t>.93)return false;
      vec3 d=p-cut.xyz*t;float r=cut.w*(.55+.45*t);return dot(d,d)<r*r;
    }`;
  /* The heroes. Their faces are paintings on one sheet of 2048 by 1024, and the shader pulls at the paint: lids close, eyes turn, mouths open.
     In pixels of the sheet: both eyes, half the size of an eye, the middle of the upper lip and the colour of the lashes. */
  const faces=[
    {eyes:[174.7,302.4,401.3,302.4],size:[57,42],lip:[289,470],lash:'#4a2218'},
    {eyes:[753.3,302.4,974.7,302.4],size:[55,43],lip:[867,465],lash:'#3a1c12'},
    {eyes:[1294.8,160,1586,159.1],size:[49,45],lip:[-999,-999],lash:'#0f0a0c'}
  ];
  // Hair is painted from root to tip in the upper right corner of the sheet, so its place there tells how far it may blow.
  const blowing=`uniform vec3 blow;uniform float time;
    vec3 blown(vec3 p,vec2 at){
      float tip=clamp((1.-at.y)*1.6-.25,0.,1.)*step(.8437,at.x)*step(.3749,at.y),w=tip*tip;
      return w*(blow+.025*vec3(sin(time*2.6+p.y*9.),0.,cos(time*2.1+p.x*9.)));
    }`;
  const alive=`uniform vec4 eyes,mood;uniform vec2 eyeSize,gaze,lip;uniform vec3 lash;
    // mood: how far the lids are closed, how much they smile, how far the mouth opens.
    vec2 lid(vec2 q,vec2 eye,inout float line){
      vec2 d=(q-eye)/eyeSize;float side=1.-smoothstep(.8,1.25,abs(d.x));
      if(side<=0.||abs(d.y)>2.)return q;
      float open=1.-mood.x*side*.96,mid=(1.-open)*mix(.42-.34*d.x*d.x,-.18+.62*d.x*d.x,mood.y),v=d.y-mid,s;
      if(abs(v)<open)s=v/open;
      else s=v<0.?-1.-(-v-open)/(2.+mid-open):1.+(v-open)/(2.-mid-open);
      line=max(line,smoothstep(.6,.95,mood.x)*(1.-smoothstep(.86,1.02,abs(d.x)))*(1.-smoothstep(.06,.13,abs(v)-.05*(1.-d.x*d.x))));
      vec2 e=vec2(d.x,s);e-=gaze*(1.-smoothstep(.55,1.02,length(e)));
      return eye+e*eyeSize;
    }
    vec2 smile(vec2 q){
      vec2 d=(q-lip)/vec2(104.,77.);float side=1.-smoothstep(.62,1.12,abs(d.x)),open=mix(1.,mood.z,side),t=d.y+.21*d.x*d.x;
      if(side<=0.||t<0.||t>1.66)return q;
      return vec2(q.x,q.y+77.*((t<open?t/open:1.+(t-open)*.66/(1.66-open))-t));
    }
    vec4 face(vec2 at){
      vec2 q=vec2(at.x*2048.,(1.-at.y)*1024.);float line=0.;
      if(q.y<640.&&q.x<1728.){q=smile(lid(lid(q,eyes.xy,line),eyes.zw,line));at=vec2(q.x/2048.,1.-q.y/1024.);}
      vec4 c=texture2D(map,at);c.rgb=mix(c.rgb,lash,line);return c;
    }`;
  // Bobbie's body bends around his bones.
  const bending='attribute vec4 bone;uniform mat4 bones[25];';
  const bent='mat4 joint=bones[int(bone.x+.5)]*bone.z+bones[int(bone.y+.5)]*bone.w;';
  // The dials of one hero: where the eyes look, how the face feels and how the hair blows.
  function dials(hero){
    const f=faces[hero];
    return {eyes:{value:f.eyes},eyeSize:{value:new THREE.Vector2(...f.size)},lip:{value:new THREE.Vector2(...f.lip)},lash:{value:new THREE.Color(f.lash)},
      mood:{value:[0,0,1,0]},gaze:{value:new THREE.Vector2()},blow:{value:new THREE.Vector3()}};
  }
  // Soft storybook light: a broad lit side, coloured shade, a pale rim, and the warm light of lamps in the dark.
  // mode: 'block' and 'glass' for the world, 'piece' for everything that is modelled, 'skin' for painted heroes, 'fur' for Bobbie.
  function clay({shine=.5,rim=.34,mode='piece',rig={},...rest}={}){
    const m=new THREE.MeshLambertMaterial(rest);
    m.onBeforeCompile=s=>{
      const {cut,night,beam,eyeSun,time}=tools.uniforms,blocks=mode==='block',glass=mode==='glass',skin=mode==='skin';
      Object.assign(s.uniforms,{cut,night,beam,eyeSun,...rig},skin?{time}:{});
      if(skin){
        s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+blowing).replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=blown(position,uv);');
        s.fragmentShader=s.fragmentShader.replace('#include <map_pars_fragment>','#include <map_pars_fragment>\n'+alive).replace('#include <map_fragment>','diffuseColor*=face(vMapUv);');
      }
      if(mode==='fur')s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+bending).replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+bent+'objectNormal=mat3(joint)*objectNormal;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=(joint*vec4(transformed,1.)).xyz;');
      s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
        ${blocks||glass?'attribute vec4 tint,lit;varying vec4 vTint,vLit;':'attribute float own;attribute vec4 dye;attribute float lamp;varying float vOwn,vLamp;varying vec4 vDye;'}
        varying vec3 vSpot;`)
        .replace('#include <project_vertex>',`#include <project_vertex>
        vSpot=mvPosition.xyz;${blocks||glass?'vTint=vec4(pow(tint.rgb,vec3(2.2)),tint.a);vLit=lit;':'vOwn=own;vDye=dye;vLamp=lamp;'}`);
      s.fragmentShader=s.fragmentShader
        .replace('#include <common>','#include <common>\n'+cutting+`
        uniform float night;uniform vec3 beam,eyeSun;varying vec3 vSpot;
        ${blocks||glass?'varying vec4 vTint,vLit;':'varying float vOwn,vLamp;varying vec4 vDye;'}`)
        .replace('#include <clipping_planes_fragment>','if(gone(vSpot))discard;')
        .replace('#include <lights_lambert_pars_fragment>',THREE.ShaderChunk.lights_lambert_pars_fragment.replace(
          'saturate( dot( geometryNormal, directLight.direction ) )','smoothstep( -.05, .72, dot( geometryNormal, directLight.direction ) )'))
        .replace('#include <color_fragment>',blocks||glass?`#include <color_fragment>
          float grey=dot(diffuseColor.rgb,vec3(.3,.59,.11));
          diffuseColor.rgb=mix(diffuseColor.rgb,min(vec3(1.),vTint.rgb*pow(max(grey,.001)/vLit.z,.85)),vTint.a);
          ${glass?`diffuseColor.a=max(diffuseColor.a,.0)+vTint.a*.18;`:''}
          float ao=vLit.x,lampLight=vLit.y,shiny=vLit.w,burn=0.;`:`#include <color_fragment>
          float mine=step(.25,vOwn)*step(vOwn,.75)*vDye.a,burn=step(.75,vOwn);
          float grey=dot(diffuseColor.rgb,vec3(.3,.59,.11));
          diffuseColor.rgb=mix(diffuseColor.rgb,min(vec3(1.),vDye.rgb*pow(max(grey,.001)/.42,.8)),mine);
          float ao=1.,lampLight=vLamp,shiny=${shine.toFixed(2)};`)
        .replace('#include <opaque_fragment>',`
          vec3 eye=normalize(vSpot*-1.);
          ${skin?'// Paint already has its own light and shade, so half of the light is even.\noutgoingLight=mix(outgoingLight,diffuseColor.rgb*mix(vec3(1.),vec3(.42,.44,.72),night),.5);':''}
          outgoingLight*=mix(vec3(.42,.36,.60),vec3(1.),ao);
          outgoingLight+=diffuseColor.rgb*${rim.toFixed(2)}*pow(1.-saturate(dot(normal,eye)),3.)*(1.-.55*night)*ao;
          outgoingLight+=diffuseColor.rgb*beam*pow(lampLight,1.35)*night*(.35+.65*ao);
          outgoingLight=mix(outgoingLight,diffuseColor.rgb*mix(vec3(1.05),vec3(1.6,1.35,.95),night),burn*mix(.55,1.,night));
          vec3 halfway=normalize(eye+eyeSun);
          float spark=smoothstep(.25,.75,pow(saturate(dot(normal,halfway)),70.))*shiny*(1.-.5*night)*ao;
          outgoingLight+=vec3(1.,.98,.92)*spark;
          ${glass?'diffuseColor.a=min(1.,diffuseColor.a+spark+.42*pow(1.-saturate(dot(normal,eye)),2.));':''}
          #include <opaque_fragment>`);
    };
    m.customProgramCacheKey=()=>['clay',mode,shine,rim].join();
    return m;
  }
  // A dark comic contour: the same shape again, inside out and two pixels larger.
  function ink(mode,rig={}){
    return new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:mode?{...tools.uniforms,...rig}:tools.uniforms,
      vertexShader:`uniform vec2 view;uniform float line;varying vec3 vSpot;${mode==='skin'?blowing:mode==='fur'?bending:''}
        void main(){
          vec4 p=vec4(position,1.);vec3 n=normal;${mode==='skin'?'p.xyz+=blown(p.xyz,uv);':mode==='fur'?bent+'p=joint*p;n=mat3(joint)*n;':''}
          #ifdef USE_INSTANCING
          p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
          #endif
          vec4 e=modelViewMatrix*p,c=projectionMatrix*e;vSpot=e.xyz;
          n=normalize(normalMatrix*n);
          c.xy+=normalize((projectionMatrix*vec4(n,0.)).xy+1e-5)*line*2./view*c.w*min(1.,40./c.w);
          gl_Position=c;
        }`,
      fragmentShader:`uniform vec3 dark;varying vec3 vSpot;${cutting}
        void main(){if(gone(vSpot))discard;gl_FragColor=vec4(dark,1.);
        #include <colorspace_fragment>
        }`});
  }
  function waves(fall){
    return new THREE.ShaderMaterial({transparent:true,depthWrite:!fall,side:fall?THREE.DoubleSide:0,uniforms:tools.uniforms,
      vertexShader:`attribute vec4 tint,lit;varying vec3 vSpot,vPlace,vN;varying vec2 vAt;varying vec4 vTint,vLit;
        void main(){vAt=uv;vTint=vec4(pow(tint.rgb,vec3(2.2)),tint.a);vLit=lit;vN=normal;vPlace=position;vec4 e=modelViewMatrix*vec4(position,1.);vSpot=e.xyz;gl_Position=projectionMatrix*e;}`,
      fragmentShader:`uniform float time,night;uniform vec3 sunlit;varying vec3 vSpot,vPlace,vN;varying vec2 vAt;varying vec4 vTint,vLit;${cutting}
        float dots(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*37.);}
        float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(dots(i),dots(i+vec2(1.,0.)),f.x),mix(dots(i+vec2(0.,1.)),dots(i+1.),f.x),f.y);}
        float rows(vec2 p,float t){return sin(p.x*3.1+sin(p.y*2.3+t*.9)*1.3+t*.6)+sin(p.y*3.7+sin(p.x*2.9-t*.7)*1.2-t*.5);}
        void main(){
          if(gone(vSpot))discard;
          vec3 deep=vec3(.02,.27,.72),pale=vec3(.13,.66,.95),foam=vec3(.93,.99,1.);
          if(vTint.a>.5){deep=vTint.rgb*.72;pale=mix(vTint.rgb,vec3(1.),.22);}
          vec3 color;float a;
          ${fall?`
          float down=vAt.y,side=vPlace.x+vPlace.z;
          float broad=noise(vec2(side*2.6,down*.55-time*1.9)),fine=noise(vec2(side*7.5+3.,down*1.1-time*3.4));
          float white=broad*.62+fine*.5+.35*smoothstep(1.1,.0,down);
          color=mix(deep,pale,.45+.55*broad);color=mix(color,foam,smoothstep(.62,.80,white));
          color=mix(color,foam,.9*smoothstep(.075,.0,vLit.z));
          a=.90*(1.-smoothstep(.62,1.,vLit.w));`:`
          vec2 p=abs(vN.y)>.5?vPlace.xz:vec2(vPlace.x+vPlace.z,vPlace.y);
          float w=rows(p*1.25,time*1.4),shore=1.;
          color=mix(deep,pale,.62+.16*w);
          if(vN.y>.5){
            shore=min(min(mix(9.,1.-vAt.x,vLit.x),mix(9.,vAt.x,vLit.y)),min(mix(9.,1.-vAt.y,vLit.z),mix(9.,vAt.y,vLit.w)));
            float edge=.10+.035*sin(time*1.8+p.x*4.+p.y*5.);
            color=mix(color,foam,.85*(1.-smoothstep(edge*.55,edge,shore)));
            color=mix(color,foam,.62*smoothstep(1.28,1.42,w)*(1.-smoothstep(1.62,1.75,w)));
          }else{
            color=mix(color,foam,vLit.z*smoothstep(.80,.92,vAt.y)*.8);
          }
          a=mix(.80,.97,1.-smoothstep(.08,.2,shore));`}
          color*=mix(vec3(1.),vec3(.30,.34,.62),night)*sunlit;
          gl_FragColor=vec4(color,a);
          #include <colorspace_fragment>
        }`});
  }

  return {hash,Bag,build,clay,ink,waves,dials,corners,LEVEL,paintBytes,tools,slots};
})();
