/* Original parametric illustrations for PrintWatt. Design tool only.
   Run node scripts/render-brand.js after changing the marks or the three profiles.
   Production uses only the rendered local assets, no 3D library or GPU required. */
const {chromium}=require("@playwright/test");
const fs=require("node:fs");
const path=require("node:path");
const out=path.resolve(__dirname,"../icons");

function specimen(index){
  const scale=3, width=590, height=460;
  const canvas=document.createElement("canvas");
  canvas.width=width*scale;canvas.height=height*scale;
  const ctx=canvas.getContext("2d");
  const cx=295,cy=328,tilt=.316,up=Math.sqrt(1-tilt*tilt),tau=2*Math.PI;
  ctx.scale(scale,scale);

  // The build plate is a rotated square, viewed on the same axis as the print.
  const point=(x,y)=>[cx+x*.797-y*.604,cy+(x*.604+y*.797)*tilt];
  const edge=179;
  function polygon(points,fill,stroke,lw=1){
    ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}
  }
  function line(a,b,color,lw=1){
    ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineWidth=lw;ctx.strokeStyle=color;ctx.stroke();
  }
  function plate(y){
    const r=edge,k=r-7;
    return [[-r,-k],[-k,-r],[k,-r],[r,-k],[r,k],[k,r],[-k,r],[-r,k]].map(pair=>{
      const p=point(...pair);p[1]+=y;return p;
    });
  }
  const metal=ctx.createLinearGradient(46,324,546,324);
  ["#313739","#171c1a","#151918","#494f4d","#202322","#111514"].forEach((color,i)=>metal.addColorStop([0,.04,.554,.568,.58,1][i],color));
  ctx.save();ctx.shadowBlur=26*scale;ctx.shadowOffsetY=16*scale;ctx.shadowColor="rgba(0,0,0,.62)";
  polygon(plate(13),"#080a09");ctx.restore();
  for(let i=12;i>0;i--)polygon(plate(i),metal);
  const surface=ctx.createLinearGradient(95,298,447,415);
  surface.addColorStop(0,"#38403e");surface.addColorStop(.51,"#1b211f");surface.addColorStop(1,"#303833");
  polygon(plate(0),surface,"#69736d",.9);
  ctx.save();ctx.clip();
  for(let j=-edge;j<edge;j+=14.92){
    line(point(j,-edge),point(j,edge),"#98b3aa42",.5);
    line(point(-edge,j),point(edge,j),"#98b3aa42",.5);
  }
  for(const x of [-1,1])for(const y of [-1,1]){
    const corner=point(x*166,y*166);
    line(corner,point(x*145,y*166),"#c1cec8",1.3);
    line(corner,point(x*166,y*145),"#c1cec8",1.3);
  }
  ctx.translate(cx,cy);ctx.scale(1,tilt);
  const shadow=ctx.createRadialGradient(30,10,40,30,10,181);
  shadow.addColorStop(0,"#020605");shadow.addColorStop(.63,"rgba(0,4,0,.68)");shadow.addColorStop(1,"rgba(0,6,0,0)");
  ctx.fillStyle=shadow;ctx.fillRect(-190,-190,400,400);ctx.restore();
  const accent=["#c4fa67","#ff9861","#b2b4ff"][index];
  line(point(-152,179),point(-94,179),accent,1.8);
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
  const depth=new Float32Array(canvas.width*canvas.height).fill(-Infinity);
  const colors=[[174,222,70],[248,111,51],[146,138,246]][index];
  const H=[289,168,265][index];
  const ribs=[19,24,44][index];
  const radial=(t,a)=>{
    if(index===1)return 130+Math.min(1,Math.max(0,.5+Math.cos(ribs*(a+.28*t))*1.6))*18-4*Math.exp(-Math.min(t,1-t)*80);
    if(index===2)return (77+38*Math.sin(t*Math.PI)+26*(1-t))*(1+.05*Math.cos(a*7-t*1.1)) + Math.sin(ribs*(a-.6*t))*(3+3*t);
    const radius=77+39*Math.sin(1.86*Math.PI*t+.17)+18*t;
    const wave=ribs*(a-1.42*t+.24*Math.cos(3*t));
    return radius*(1+.086*Math.cos(wave)+.017*Math.cos(2*wave));
  };
  function vertex(t,a,side){
    const c=Math.cos(a),s=Math.sin(a);
    const inside=side===-1,gear=index===1;
    const r=inside&&gear?49:radial(t,a)-(inside?3.5:0);
    const slope=inside&&gear?0:(radial(t,a+.0001)-radial(t,a-.0001))/.0002/r;
    const lift=inside&&gear?0:(radial(t+.0001,a)-radial(t-.0001,a))/.0002/H;
    const norm=Math.hypot(1,slope,lift)*side;
    const nx=(c+s*slope)/norm,ny=(s-c*slope)/norm,nz=-lift/norm;
    const key=Math.max(0,-.72*nx+.37*ny+.59*nz);
    const rim=Math.max(0,.84*nx-.43*ny+.32*nz);
    const glint=Math.pow(Math.max(0,-.56*nx+.642*ny+.52*nz),10);
    const shine=Math.pow(Math.max(0,.78*nx+.33*ny+.52*nz),8);
    let light=.28+.73*key+.56*rim+.16*ny+.09*nz;
    if(inside)light*=.22+.58*Math.pow(t,6);
    light*=.76+.24*Math.min(1,t*5);
    const spec=(inside?0:.32*glint+.33*shine+.07*t);
    return [(cx+c*r)*scale,(cy-up*H*t+tilt*s*r)*scale,
      t*H*tilt+up*s*r,light,spec,t*H];
  }
  function triangle(a,b,c,cap=false){
    const dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1];
    const det=dx*ey-dy*ex;
    if(Math.abs(det)<.00001)return;
    const xmin=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0]))),xmax=Math.min(canvas.width-1,Math.floor(Math.max(a[0],b[0],c[0])));
    const ymin=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1]))),ymax=Math.min(canvas.height-1,Math.floor(Math.max(a[1],b[1],c[1])));
    for(let y=ymin;y<=ymax;y++)for(let x=xmin;x<=xmax;x++){
      const u=((x-a[0])*ey-(y-a[1])*ex)/det;
      const v=((y-a[1])*dx-(x-a[0])*dy)/det,w=1-u-v;
      if(u<-.00001||v<-.00001||w<-.00001)continue;
      const i=y*canvas.width+x,z=w*a[2]+u*b[2]+v*c[2];
      if(z<depth[i])continue;
      depth[i]=z;
      const h=w*a[5]+u*b[5]+v*c[5];
      const texture=cap?.04*Math.cos(85*u):.105*Math.sin(h*4.4)+.034*Math.cos(h*8.8);
      const light=(cap?1.08:w*a[3]+u*b[3]+v*c[3])*(1+texture);
      const glint=(cap?.19:w*a[4]+u*b[4]+v*c[4])*164;
      const grain=4*Math.sin(x*192+y*1732);
      for(let k=0;k<3;k++)pixels.data[4*i+k]=colors[k]*light+glint+grain;
      pixels.data[4*i+3]=255;
    }
  }
  const steps=480;
  function connect(one,two,cap){
    for(let i=0;i<steps;i++){
      triangle(one[i],two[i],two[i+1],cap);
      triangle(one[i],two[i+1],one[i+1],cap);
    }
  }
  const ends=[];
  for(const side of [1,-1]){
    let prev;
    for(let layer=0;layer<=156;layer++){
      const row=Array.from({length:steps+1},(_,i)=>vertex(layer/156,tau*i/steps,side));
      if(prev)connect(prev,row,false);
      prev=row;
    }
    ends.push(prev);
  }
  connect(...ends,true);
  ctx.putImageData(pixels,0,0);
  return canvas.toDataURL("image/webp",.96);
}

async function socialCard({font,logo,model}){
  const face=new FontFace("Manrope","url(data:font/woff2;base64,"+font+")",{weight:"800"});
  document.fonts.add(await face.load());
  const canvas=document.createElement("canvas");
  canvas.width=1200;canvas.height=630;
  const context=canvas.getContext("2d");
  const mark=new Image(),vase=new Image();
  mark.src="data:image/svg+xml;base64,"+logo;
  vase.src="data:image/webp;base64,"+model;
  await Promise.all([mark.decode(),vase.decode()]);
  context.fillStyle="#111514";
  context.fillRect(0,0,1200,630);
  context.drawImage(mark,66,61,52,52);
  context.fillStyle="#f4f5f1";
  context.font="800 38px Manrope";
  context.letterSpacing="-1.5px";
  context.fillText("PrintWatt",128,100);
  context.font="800 89px Manrope";
  context.letterSpacing="-4px";
  context.fillText("Print smarter.",66,290);
  context.fillStyle="#c4fa67";
  context.fillText("Use less.",66,392);
  context.font="600 26px Manrope";
  context.letterSpacing="0px";
  context.fillStyle="#bbc8c0";
  context.fillText("3D printing energy advisor",70,541);
  context.drawImage(vase,550,48,692,540);
  return canvas.toDataURL();
}

async function generate(){
  const browser=await chromium.launch();
  try{
    const page=await browser.newPage();
    function asset(name,url){
      fs.writeFileSync(path.join(out,name),Buffer.from(url.split(",")[1],"base64"));
    }
    for(const [i,name] of ["spiral","gear","wave"].entries()){
      asset(name+".webp",await page.evaluate(specimen,i));
    }
    asset("printwatt-social.png",await page.evaluate(socialCard,{
      font:fs.readFileSync(path.join(out,"../fonts/manrope-latin-800-normal.woff2"),"base64"),
      logo:fs.readFileSync(path.join(out,"mark.svg"),"base64"),
      model:fs.readFileSync(path.join(out,"spiral.webp"),"base64")
    }));
    const svg=fs.readFileSync(path.join(out,"emblem.svg"),"utf8");
    for(const size of [180,192,512]){
      asset("printwatt-"+size+".png",await page.evaluate(async({svg,size})=>{
        const img=new Image();
        img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
        await img.decode();
        const canvas=document.createElement("canvas");
        canvas.width=canvas.height=size;
        canvas.getContext("2d").drawImage(img,0,0,size,size);
        return canvas.toDataURL();
      },{svg,size}));
    }
  }finally{await browser.close();}
}
generate().catch(error=>{console.error(error);process.exitCode=1;});
