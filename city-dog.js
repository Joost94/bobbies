'use strict';
// Bobbie on four feet: how he stands, walks, runs, sits and barks. This file only turns joints and knows nothing about drawing,
// so another 3D game can use it too. The model is CityModels.bobbie, made by stadshelden-bron/models/bobbie.py.
const BobbieRig=(()=>{
  const {sin,cos,min,max,abs,PI,exp}=Math,TAU=PI*2;
  // The head is that of Autoracen (face2 and jaw2 in circuit-models.js). Where it sits, and where its jaw turns.
  const head={at:[0,.56,-.615],size:.64,jaw:[0,.275,-.10]};
  const mul=(o,a,b)=>{      // o = a * b, matrices of 16 numbers, column after column
    for(let c=0;c<4;c++)for(let r=0;r<4;r++){let v=0;for(let k=0;k<4;k++)v+=a[4*k+r]*b[4*c+k];o[4*c+r]=v}return o;
  };
  function make(bones){
    const n=bones.length,at=Object.fromEntries(bones.map(([name],i)=>[name,i])),turn=new Float32Array(3*n),move=[0,0,0],world=new Float32Array(16*n),local=new Float32Array(16),whole=new Float32Array(16);
    const v={at,turn,move,world,t:0,step:0,wag:0,run:0,walk:0,sit:0,air:0,bark:0,jaw:0,lean:0,flap:[0,0],look:[0,0]};
    // Every joint turns around its own pivot: first z, then x, then y.
    v.solve=()=>{
      for(let i=0;i<n;i++){
        const [,p,x,y,z]=bones[i],a=turn[3*i],b=turn[3*i+1],c=turn[3*i+2],sa=sin(a),ca=cos(a),sb=sin(b),cb=cos(b),sc=sin(c),cc=cos(c);
        const m00=cb*cc+sb*sa*sc,m01=-cb*sc+sb*sa*cc,m02=sb*ca,m10=ca*sc,m11=ca*cc,m12=-sa,m20=-sb*cc+cb*sa*sc,m21=sb*sc+cb*sa*cc,m22=cb*ca;
        local[0]=m00;local[1]=m10;local[2]=m20;local[3]=0;local[4]=m01;local[5]=m11;local[6]=m21;local[7]=0;local[8]=m02;local[9]=m12;local[10]=m22;local[11]=0;
        local[12]=x-(m00*x+m01*y+m02*z);local[13]=y-(m10*x+m11*y+m12*z);local[14]=z-(m20*x+m21*y+m22*z);local[15]=1;
        if(p<0){local[12]+=move[0];local[13]+=move[1];local[14]+=move[2];world.set(local,16*i)}
        else world.set(mul(whole,world.subarray(16*p,16*p+16),local),16*i);
      }
      return world;
    };
    // s: speed in metres per second, turn (-1 left to 1 right), sit, air (in a leap), happy, bark (0 to 1), look [sideways, up]
    v.pose=(dt,s)=>{
      const ease=(k,to,w)=>v[k]+=(to-v[k])*(1-exp(-dt*w)),speed=s.speed||0;
      ease('run',max(0,min(1,(speed-1.2)/3.2)),7);ease('walk',max(0,min(1,speed/.9))*(1-v.run),8);ease('sit',s.sit?1:0,6);ease('air',s.air?1:0,12);ease('lean',s.turn||0,6);
      v.t+=dt;v.step+=dt*(v.run*(6.5+speed*.62)+(1-v.run)*(4+speed*4.5));v.wag+=dt*(s.happy?17:8+v.run*5);
      const {t,run,walk,sit,air,lean}=v,f=v.step,still=max(0,1-run-walk)*(1-sit)*(1-air),R=run*(1-air),set=(k,x,y=0,z=0)=>{const i=3*at[k];turn[i]=x;turn[i+1]=y;turn[i+2]=z};
      const breath=sin(t*2.6)*.012,reach=sin(f),bound=reach*reach,ask=s.happy?1:0;
      // The body rises between two landings; the back bends when the legs come together and stretches when they reach out.
      move[0]=0;move[1]=R*(.02+.10*bound)+walk*.012*sin(2*f)-sit*.235+still*breath*.4+ask*still*abs(sin(t*9))*.03;move[2]=0;
      const bend=R*(-.26*reach+.04);
      set('hips',R*(.05*cos(f)+bend*.9)+sit*.42+air*.10,-lean*.16*(run+walk),R*-lean*.10+walk*.04*sin(f));
      set('chest',-bend*1.75-sit*.15+air*.06+breath,lean*-.20*(run+walk),R*-lean*.05);
      set('neck',R*(-.34-.10*cos(f))+sit*.06-air*.10+still*.04+(s.bark||0)*.12,-lean*.14+(s.look?.[0]||0)*.35);
      set('head',R*(.30+bend*.8+.06*cos(f))-sit*.24+air*.05+sin(t*1.3)*.03*still+(s.look?.[1]||0)+(s.bark||0)*.20,-lean*.10+(s.look?.[0]||0)*.65,sin(t*.9)*.05*still+ask*sin(t*6)*.08*(1-R));
      for(const [k,q] of [['L',-1],['R',1]]){
        // Front legs. They fold while they swing forwards.
        const a=f+q*.22*R+(walk>R?(q>0?0:PI):0),fold=max(0,cos(a)),b=f+q*.16*R+(walk>R?(q>0?PI:0):0),tuck=max(0,-cos(b));
        set('arm1'+k,R*(.22+1.02*sin(a))+walk*.42*sin(a)-sit*.25+air*1.18,0,q*(.04*R));
        set('arm2'+k,-R*(.15+1.15*fold)-walk*.62*fold-air*.30);
        set('arm3'+k,-R*(.30+.35*fold+.62*max(0,sin(a)))-walk*.3*fold-air*.85);
        // Back legs push off together.
        set('leg1'+k,R*(-.12-1.08*sin(b))-walk*.42*sin(b)+sit*.92-air*1.12,0,q*sit*.20);
        set('leg2'+k,-R*(-.20+1.05*tuck-.42*max(0,sin(b)))-walk*.5*tuck-sit*1.62+air*.34);
        set('leg3'+k,R*(.10+.95*tuck-.75*max(0,sin(b)))+walk*.3*tuck+sit*.30-air*.50);
        // Ears stream backwards and flap on every landing; the lower parts come a little later.
        const w=.32*sin(2*f-.9+q*.3),w2=.42*sin(2*f-1.9+q*.3),w3=.50*sin(2*f-2.9),calm=sin(t*2.1+q)*.03;
        set('ear1'+k,-R*(1.02+w*.5)-air*1.0,0,q*(R*(.46+w)+air*.95+still*calm+walk*.08*abs(sin(f))+ask*(1-R)*.20*abs(sin(t*9))));
        set('ear2'+k,-R*(.22+w2*.7)-air*.25,0,q*(R*(.06+w2*.7)+air*.18+calm*1.3));
        set('ear3'+k,-R*(.10+w3*.8)-air*.2,0,q*(R*w3*.6+calm*1.6-air*.1));
      }
      const wag=sin(v.wag)*(s.happy?.62:.20+.10*still)*(1-R*.35),up=R*(.26+.16*cos(f-.6))+air*.10-sit*.55;
      set('tail1',up,wag);set('tail2',R*(.14+.16*cos(f-1.3)),wag*.55+lean*.2);set('tail3',R*(.12+.20*cos(f-2)),sin(v.wag-.7)*(s.happy?.35:.14));
      v.jaw=.10*R*(.5+.5*sin(f*1))+(s.bark||0)*.9+.05*sin(t*11)*(R+still*.5);
      return v.solve();
    };
    return v;
  }
  return {make,head};
})();
if(typeof module!=='undefined')module.exports=BobbieRig;
