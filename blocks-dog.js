'use strict';
/* How Bobbie moves: he stands, walks, runs, leaps, sits, digs, begs and sleeps. This file only turns joints and draws nothing.
   Based on the Bobbie of Politie en boefje (city-dog.js), with his digging and sleeping added. */
const BlockDog=(()=>{
  const {sin,cos,min,max,abs,PI,exp}=Math,TAU=PI*2;
  // The painted head sits on the head bone, and its jaw turns here.
  const head={at:[0,.56,-.615],size:.64,jaw:[0,.275,-.10]};
  const mul=(o,a,b)=>{      // o = a * b, matrices of 16 numbers, column after column
    for(let c=0;c<4;c++)for(let r=0;r<4;r++){let v=0;for(let k=0;k<4;k++)v+=a[4*k+r]*b[4*c+k];o[4*c+r]=v}return o;
  };
  function make(bones){
    const n=bones.length,at=Object.fromEntries(bones.map(([name],i)=>[name,i])),turn=new Float32Array(3*n),move=[0,0,0],world=new Float32Array(16*n),local=new Float32Array(16),whole=new Float32Array(16);
    const v={at,world,t:0,step:0,wag:0,run:0,walk:0,sit:0,air:0,dig:0,lie:0,lean:0,jaw:0};
    // Every joint turns around its own pivot: first z, then x, then y.
    const solve=()=>{
      for(let i=0;i<n;i++){
        const [,p,x,y,z]=bones[i],a=turn[3*i],b=turn[3*i+1],c=turn[3*i+2],sa=sin(a),ca=cos(a),sb=sin(b),cb=cos(b),sc=sin(c),cc=cos(c);
        const m00=cb*cc+sb*sa*sc,m01=-cb*sc+sb*sa*cc,m02=sb*ca,m10=ca*sc,m11=ca*cc,m12=-sa,m20=-sb*cc+cb*sa*sc,m21=sb*sc+cb*sa*cc,m22=cb*ca;
        local[0]=m00;local[1]=m10;local[2]=m20;local[3]=0;local[4]=m01;local[5]=m11;local[6]=m21;local[7]=0;local[8]=m02;local[9]=m12;local[10]=m22;local[11]=0;
        local[12]=x-(m00*x+m01*y+m02*z);local[13]=y-(m10*x+m11*y+m12*z);local[14]=z-(m20*x+m21*y+m22*z);local[15]=1;
        if(p<0){local[12]+=move[0];local[13]+=move[1];local[14]+=move[2];world.set(local,16*i)}
        else world.set(mul(whole,world.subarray(16*p,16*p+16),local),16*i);
      }
    };
    const set=(k,x,y=0,z=0)=>{const i=3*at[k];turn[i]=x;turn[i+1]=y;turn[i+2]=z};
    // speed in blocks per second, turn -1..1, sit, air, dig, lie and happy are yes or no, bark 0..1, look [sideways, up].
    v.pose=(dt,s)=>{
      const ease=(k,to,w)=>v[k]+=(to-v[k])*(1-exp(-dt*w)),speed=s.speed||0,busy=s.dig||s.lie||s.sit;
      ease('run',busy?0:max(0,min(1,(speed-1.6)/2.4)),7);ease('walk',busy?0:max(0,min(1,speed/.9))*(1-v.run),8);ease('sit',s.sit?1:0,6);ease('air',s.air?1:0,12);ease('dig',s.dig?1:0,9);ease('lie',s.lie?1:0,4);ease('lean',s.turn||0,6);
      v.t+=dt;v.step+=dt*(v.run*(7.5+speed*.9)+(1-v.run)*(4+speed*4.2));v.wag+=dt*(s.lie?1.2:s.happy?17:8+v.run*5);
      const {t,run,walk,sit,air,lean,dig,lie}=v,f=v.step,up=max(0,1-run-walk)*(1-sit)*(1-air)*(1-lie),still=up*(1-dig),R=run*(1-air),bark=s.bark||0,look=s.look||[0,0],ask=s.happy&&!s.lie?1:0;
      const breath=sin(t*(lie>.5?1.5:2.6))*(lie>.5?.02:.012),reach=sin(f),bound=reach*reach,paw=sin(t*17);
      move[0]=0;move[2]=0;move[1]=R*(.02+.10*bound)+walk*.012*sin(2*f)-sit*.235+still*breath*.4+ask*still*abs(sin(t*9))*.05-lie*.205-dig*.02;
      const bend=R*(-.26*reach+.04);
      set('hips',R*(.05*cos(f)+bend*.9)+sit*.42+air*.10-dig*.20,-lean*.16*(run+walk),R*-lean*.10+walk*.04*sin(f)+dig*.05*paw);
      set('chest',-bend*1.75-sit*.15+air*.06+breath-dig*.12,lean*-.20*(run+walk),R*-lean*.05);
      set('neck',R*(-.34-.10*cos(f))+sit*.06-air*.10+still*.04+bark*.12-dig*.42-lie*.62,-lean*.14+look[0]*.35*(1-lie),lie*.10);
      set('head',R*(.30+bend*.8+.06*cos(f))-sit*.24+air*.05+sin(t*1.3)*.03*still+look[1]*(1-lie)+bark*.20+dig*.10+lie*.34,-lean*.10+look[0]*.65*(1-lie)+dig*.12*sin(t*5),sin(t*.9)*.05*still+ask*sin(t*6)*.08*(1-R)+lie*.10);
      for(const [k,q] of [['L',-1],['R',1]]){
        // Front legs. They fold while they swing forwards. Digging, they scoop one after the other.
        const a=f+q*.22*R+(walk>R?(q>0?0:PI):0),fold=max(0,cos(a)),b=f+q*.16*R+(walk>R?(q>0?PI:0):0),tuck=max(0,-cos(b)),scoop=q*paw;
        set('arm1'+k,R*(.22+1.02*sin(a))+walk*.42*sin(a)-sit*.25+air*1.18+dig*(.75+.62*scoop)+lie*1.36,0,q*(.04*R));
        set('arm2'+k,-R*(.15+1.15*fold)-walk*.62*fold-air*.30-dig*(.55-.45*scoop)+lie*.12);
        set('arm3'+k,-R*(.30+.35*fold+.62*max(0,sin(a)))-walk*.3*fold-air*.85-dig*(.45-.25*scoop)-lie*1.42);
        set('leg1'+k,R*(-.12-1.08*sin(b))-walk*.42*sin(b)+sit*.92-air*1.12+dig*.26+lie*1.02,0,q*(sit*.20+lie*.12));
        set('leg2'+k,-R*(-.20+1.05*tuck-.42*max(0,sin(b)))-walk*.5*tuck-sit*1.62+air*.34-dig*.12-lie*2.05);
        set('leg3'+k,R*(.10+.95*tuck-.75*max(0,sin(b)))+walk*.3*tuck+sit*.30-air*.50+dig*.06+lie*1.05);
        // Ears stream backwards and flap on every landing; the lower parts come a little later.
        const w=.32*sin(2*f-.9+q*.3),w2=.42*sin(2*f-1.9+q*.3),w3=.50*sin(2*f-2.9),calm=sin(t*2.1+q)*.03;
        set('ear1'+k,-R*(1.02+w*.5)-air*1.0+dig*.30,0,q*(R*(.46+w)+air*.95+still*calm+walk*.08*abs(sin(f))+ask*(1-R)*.20*abs(sin(t*9))+dig*.12*abs(paw)+lie*.12));
        set('ear2'+k,-R*(.22+w2*.7)-air*.25,0,q*(R*(.06+w2*.7)+air*.18+calm*1.3+lie*.2));
        set('ear3'+k,-R*(.10+w3*.8)-air*.2,0,q*(R*w3*.6+calm*1.6-air*.1+lie*.2));
      }
      const wag=sin(v.wag)*(s.happy?.62:.20+.10*still+dig*.35)*(1-R*.35)*(1-lie*.9),high=R*(.26+.16*cos(f-.6))+air*.10-sit*.55+dig*.25-lie*1.30;
      set('tail1',high,wag+lie*.5);set('tail2',R*(.14+.16*cos(f-1.3))-lie*.75,wag*.55+lean*.2+lie*.75);set('tail3',R*(.12+.20*cos(f-2))-lie*.95,sin(v.wag-.7)*(s.happy?.35:.14)*(1-lie)+lie*.6);
      v.jaw=max(0,(.10*R*(.5+.5*sin(f))+bark*.9+.05*sin(t*11)*(R+still*.5)+.08*ask)*(1-lie));
      solve();
    };
    return v;
  }
  return {make,head};
})();
if(typeof module!=='undefined')module.exports=BlockDog;
