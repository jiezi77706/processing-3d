const $ = s => document.querySelector(s)
const ctx = $('canvas').getContext('2d')
const panel = $('article')
const stations = ['值日簿','广播室','西楼梯']
let x,y,a,stage,errors,mood,role,openPanel
const keys = new Set()
function dialog(title,body,choices){
  openPanel=true
  keys.clear()
  panel.hidden=false
  panel.innerHTML='<h2>'+title+'</h2>'+body+'<br>'
  for(const [label,act] of choices){
    const button=document.createElement('button')
    button.textContent=label
    button.onclick=act
    panel.append(button)
  }
}
function resume(){panel.hidden=true;openPanel=false}
function reset(){
  x=1.6;y=2.5;a=stage=errors=0;mood=role=''
  dialog('末班广播','放学铃响了两次。黑板上的值日表还剩最后一个名字。今晚你是谁？',
    ['班长','转学生'].map(r=>[r,()=>{
      role=r
      dialog('17:40　雨','你在校服口袋里摸到一张湿纸条。此刻你感到……',
        ['冷静','不安'].map(m=>[m,()=>{mood=m;resume()}]))
    }]))
}
function investigate(){
  if(openPanel || Math.abs(x-(4+stage*3))>1) return
  const clues=['签退时只写时间。名字一旦落在纸上，明天就要替它来上课。',
    '停电后，请拔掉话筒线。切勿回答广播里的点名。','下楼时走没有脚步声的那一边。']
  const events=[role==='班长'?'你认出自己的笔迹。最后一栏写着“请补姓名”。':'整页都是陌生的名字，只有最后一行印着你的姓。',
    '喇叭里响起你自己的声音。“还在吗？”电灯灭了。','左边传来一串跑步声。右边的灰尘没有鞋印。']
  const options=[['签上姓名','只写 17:40'],['拔掉话筒线','回答“在”'],['走左边','走右边']]
  dialog(stations[stage],'<small>纸条　'+clues[stage]+'</small><br>'+events[stage]+
    (mood==='不安'?'<br>你握紧纸条，背面浮出一行字。'+['别留下名字。','别出声。','往安静处走。'][stage]:''),
    options[stage].map((label,i)=>[label,()=>{
      if(i!==[1,0,1][stage]) errors++
      if(++stage<3) return resume()
      const ending=Math.min(errors,2)
      dialog(['雨停之前','留校一夜','下一位播音员'][ending],
        ['铁门开了。你在水洼里看见教学楼从上到下逐层熄灯。','你回到了走廊起点。值日表上，明天那一格已经签好了。','第二天，全校都听见你在广播里念出第一条规则。'][ending]+
        '<br>违反规则 '+errors+' 次',[['再过一次放学铃',reset]])
    }]))
}
function press(k){
  if(k==='r') reset()
  else if(k==='e') investigate()
  else if(!openPanel) keys.add(k)
}
onkeydown=e=>{if(!e.repeat)press(e.key.toLowerCase())}
onkeyup=e=>keys.delete(e.key.toLowerCase())
onblur=()=>keys.clear()
for(const [i,k] of [...'awsde'].entries()){
  const b=document.createElement('button')
  b.textContent=['↶','前进','后退','↷','调查'][i]
  b.style.touchAction='none'
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(k)}
  b.onlostpointercapture=()=>keys.delete(k)
  $('#pad').append(b)
}
function walk(dt){
  a+=(keys.has('d')-keys.has('a'))*dt*2
  const step=(keys.has('w')-keys.has('s'))*dt*2.4
  x=Math.max(1.2,Math.min(11.8,x+Math.cos(a)*step))
  y=Math.max(1.2,Math.min(3.8,y+Math.sin(a)*step))
}
function rect(c,l,t,w,h){ctx.fillStyle=c;ctx.fillRect(l,t,w,h)}
function render(){
  const cos=Math.cos(a),sin=Math.sin(a)
  rect('#263638',0,0,480,135)
  rect('#18292c',0,135,480,135)
  // 地面和天花板按行投影，墙面按列求射线交点。
  for(let j=1;j<=135;j++){
    const d=142/j
    for(let i=0;i<480;i+=2){
      const u=(i-240)/285
      const X=x+d*(cos-u*sin),Y=y+d*(sin+u*cos)
      if(X<1||X>12||Y<1||Y>4)continue
      const light=Math.abs(Y-2.5)<.17 && X%3<1.2
      rect(light?'#fff2bc':'#34494a',i,135-j,2,1)
      rect(X%1<.025||Y%1<.025?'#152729':light?'#63746a':'#395152',i,134+j,2,1)
    }
  }
  for(let i=0;i<480;i++){
    const u=(i-240)/285,dx=cos-u*sin,dy=sin+u*cos
    const tx=((dx>0?12:1)-x)/dx,ty=((dy>0?4:1)-y)/dy
    const d=Math.min(Math.abs(tx),Math.abs(ty)),h=285/d
    const p= Math.abs(tx)<Math.abs(ty)?y+dy*d:x+dx*d
    const strip=(c,t,b)=>rect(c,i,135+h*(t-.5),1,h*(b-t)+1)
    strip('#a69f81',0,1)
    strip('#316460',.59,1)
    strip('#163d40',.57,.6)
    strip('#102528',.95,1)
    if(Math.abs(tx)<Math.abs(ty)){
      if(Math.abs(p-2.5)<.65)strip('#102129',.1,1)
      if(Math.abs(p-2.5)<.26)strip('#92deab',.03,.09)
    }else if(dy<0){
      if(p%1.5>.12){
        strip('#192d36',.1,.65)
        if(p%1.5>.17&&p%1.5<1.44){
          strip('#db9074',.13,.59)
          strip('#805975',.13,.32)
          strip('#253749',.52-.08*Math.sin(Math.floor(p*6)),.61)
          strip('#1e3037',.33,.35)
        }
      }
    }else if(Math.abs(p-4-3*Math.round((p-4)/3))<.55&&p>3){
      strip('#122531',.12,1)
      if(Math.abs(p-4-stage*3)<.28)strip('#ffc56e',.04,.1)
      if(p%1<.31)strip('#799393',.21,.44)
    }
    rect('rgba(6,17,28,'+Math.min(.87,d*.086)+')',i,0,1,270)
  }
  for(let j=0;j<270;j+=3)rect('#060f1826',0,j,480,1)
  if(stage<3){
    const delta=4+stage*3-x
    $('#hint').textContent=Math.abs(delta)<=1?'E 调查 '+stations[stage]:stations[stage]+'　'+(delta*cos>=0?'前方':'后方')+' '+Math.abs(delta).toFixed(1)+' m'
  }else $('#hint').textContent='终章'
  $('#status').textContent=role+' '+mood+'　'+stage+' / 3'
}
let last=0
function frame(now){
  if(!openPanel)walk(Math.min(.05,(now-last)/1000))
  last=now
  render()
  requestAnimationFrame(frame)
}
reset()
requestAnimationFrame(frame)
