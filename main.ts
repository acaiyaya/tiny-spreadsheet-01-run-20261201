import*as fs from'node:fs'
const input=process.env.MAKEFUN_INPUT_DIR??'/input',output=process.env.MAKEFUN_OUTPUT_DIR??'/output'
const key=s=>32*s.slice(1)+s.charCodeAt(0)-64
const range=Array.isArray,floor=Math.floor,trunc=Math.trunc
const type=x=>(typeof x)[0]
const fail=(e='VALUE!')=>{throw{e:'#'+e}}
const safe=(f,x)=>{try{return f(x)}catch(e){if(e.e)return e;throw e}}
const finite=x=>Number.isFinite(x)?x:fail('NUM!')
const flags=['FALSE','TRUE']
function bool(x){
if(type(x)!='s')return x!==null&&x!==false&&x!==0
const i=flags.indexOf(x.toUpperCase())
return i<0?fail():i
}
function order(a,b){
const rank=x=>'nsb'.indexOf(type(x))
if(a!==null&&b!==null&&type(a)!=type(b))return Math.sign(rank(a)-rank(b))
if(type(a??b)=='s'){a=a?.toLowerCase()??'';b=b?.toLowerCase()??''}
return (a>b)-(a<b)
}
const names='SUM AVERAGE MIN MAX COUNT CONCAT IF INDEX MATCH VLOOKUP LEFT RIGHT LEN DATE YEAR MONTH DAY'.split(' ')
const token=/(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([a-zA-Z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),])/g
function workbook(source){
const cells=[],deps=[],refs=[]
function get(k){
const v=cells[k]
return type(v)=='f'?cells[k]=safe(v)??0:v??null
}
function read(v){
if(type(v)=='f')v=v()
else if(range(v))v=v[0]?fail():get(v[1][0])
if(v?.e)throw v
return v
}
function text(x){
x=read(x)
return type(x)=='n'?''+(+x.toPrecision(15)):type(x)=='b'?flags[+x]:x??''
}
function num(x){
x=read(x)
if(type(x)!='s')return +x
const m=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*(%?)\s*$/i.exec(x)
return m?m[1]/(m[2]?100:1):fail()
}
function binary(op,a,b){
if(op=='&')return text(a)+text(b)
if('<=>'.includes(op[0]))return op.includes('<=>'[order(read(a),read(b))+1])
const x=num(a),y=num(b)
if(op=='^'&&x===0&&y<=0)return fail(y===0?'NUM!':'DIV/0!')
if(op=='/'&&y===0)fail('DIV/0!')
return finite(op=='+'?x+y:op=='-'?x-y:op=='*'?x*y:op=='/'?x/y:Math.pow(x,y))
}
function aggregate(k,args){
let total=k==5?'':0,count=0
const apply=k==4?safe:(fn,value)=>fn(value)
for(const x of args){
const ref=range(x)
for(const cell of ref?x[1]:[x]){
let v=ref?get(cell):apply(read,cell)
if(k==5){total+=text(v);continue}
if(ref){if(k!=4&&v?.e)throw v}
else if(k!=4||v!==null)v=apply(num,v)
if(type(v)!='n')continue
if(k<2)total+=v
else if(!count||k==2&&v<total||k==3&&v>total)total=v
count++
}
}
if(k==4)return count
if(k==1)return count?finite(total/count):fail('DIV/0!')
return k==0?finite(total):total
}
function call(k,args){
if(k<0)fail('NAME?')
if(k<6)return aggregate(k,args)
const n=args.length
const min=+'22231113111'[k-6]
if(n<min||n>min+(k<12))fail()
const [first,second,third,fourth]=args
if(k==6)return bool(read(first))?read(second):n==3?read(third):false
const int=x=>trunc(num(x))
if(k<10){
const x=k==7?null:read(first)
if(k!=7&&x===null)fail('N/A')
const a=k==7?first:second
if(!range(a))fail()
const [width,keys]=a,w=width||1,h=keys.length/w
let row=0,col=0
if(k==7){
row=int(second)-1
if(n==3)col=int(third)-1
else if(h==1&&w>1){col=row;row=0}
}else if(k==9)col=int(third)-1
const t=k==8&&n==3?int(third):k==9&&n==4?+bool(read(fourth)):1
if(row<0||col<0)fail()
if(row>=h||col>=w)fail('REF!')
if(k==7)return get(keys[w*row+col])
if(k==8&&w>1&&h>1)fail('N/A')
let found=-1
for(let j=0;j<keys.length;j+=k==9?w:1){
const v=get(keys[j])
if(v===null||type(v)!=type(x))continue
const c=order(v,x)
if(t===0&&c)continue
if(t!==0&&(t>0?c>0:c<0))break
found=j
if(t===0)break
}
if(found<0)fail('N/A')
return k==8?found+1:get(keys[found+col])
}
if(k<13){
const s=text(first)
if(k==12)return s.length
const len=n==2?int(second):1
if(len<0)fail()
return k==10?s.slice(0,len):len===0?'':s.slice(-len)
}
let s=num(first)
if(k==13){
let y=trunc(s),m=int(second),d=int(third)
if(y<1900||y>9999)fail('NUM!')
m=y*12+(m-1)
y=floor(m/12)
m=m-y*12+1
y-=m<=2
const era=floor(y/400),days=floor((153*(m+(m>2?-3:9))+2)/5)+1-1
y-=era*400
s=era*146097+(y*365+floor(y/4)-floor(y/100)+days)-719468+(d-1)+25569
}else s=floor(s)
if(s<61||s>2958465)fail('NUM!')
if(k==13)return s
const d=new Date((s-25569)*864e5)
return k==14?d.getUTCFullYear():k==15?d.getUTCMonth()+1:d.getUTCDate()
}
function parse(s,refs){
const tokens=[...s.matchAll(token)]
let i=0
const op=()=>tokens[i]?.[5]
function expr(min=0){
const [,n,t,r,w,prefix]=tokens[i++]
let a
if(n)a=+n
else if(t)a=t.slice(1,-1).replaceAll('""','"')
else if(r){
let [p,q]=r.replace(/\$/g,'').split(':').map(key)
const keys=[]
let width=0
if(q){
if(p>q)[p,q]=[q,p]
const skew=(p&31)-(q&31)
if(skew>0){p-=skew;q+=skew}
width=((q-p)&31)+1
for(;p<=q;p+=32)for(let c=0;c<width;c++)keys.push(p+c)
}else keys.push(p)
refs.push(...keys)
a=[width,keys]
}else if(w){
const name=w.toUpperCase()
if(op()=='('){
const args=[],fn=names.indexOf(name)
i++
if(op()!=')')do args.push(expr());while(op()==','&&++i)
i++
a=()=>call(fn,args)
}else a=name=='TRUE'?true:name=='FALSE'?false:()=>fail('NAME?')
}else if(prefix=='('){a=expr();i++}
else{
const x=expr(6)
a=prefix=='+'?()=>read(x):()=>-num(x)
}
let o,p
while((o=op())&&(p='0001223345'['=<>&+-*/^%'.indexOf(o[0])])>=min){
i++
const x=a
if(o=='%')a=()=>num(x)/100
else{
const op=o,y=expr(+p+1)
a=()=>binary(op,x,y)
}
}
return a
}
return expr()
}
for(const [,ref,s] of source.matchAll(/(?:^|\n)([A-Z]\d+)\t([^\n]*)/g)){
const k=key(ref)
if(s[0]=='='){
refs.push(ref)
const tree=parse(s.slice(1),deps[k]=[])
cells[k]=()=>read(tree)
}else{
cells[k]=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s
delete deps[k]
}
}
const formulas=Object.keys(deps).map(Number),seen=[]
for(const k of formulas)deps[k]=deps[k].filter(j=>deps[j])
for(const k of formulas){
const reaches=j=>j==k||seen[j]!=k&&(seen[j]=k,deps[j].some(reaches))
if(deps[k].some(reaches))cells[k]={e:'#CIRC!'}
}
return refs.map(r=>{
const v=get(key(r))
return r+'\t'+(v?.e??(type(v)=='s'?JSON.stringify(v):type(v)=='b'?flags[+v]:v??0))+'\n'
}).join('')
}
for(const id of fs.readdirSync(input).sort()){
const dir=output+'/'+id
fs.mkdirSync(dir,{recursive:true})
fs.writeFileSync(dir+'/values.txt',workbook(fs.readFileSync(input+'/'+id+'/workbook.txt','utf8')))
}
