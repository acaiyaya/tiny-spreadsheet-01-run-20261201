import*as f from'fs'
const K=s=>(s=s.replace(/\$/g,''),32*s.slice(1)+s.charCodeAt()-64)
const A=Array.isArray,F=Math.floor,I=Math.trunc,T=x=>'nsb'.indexOf((typeof x)[0])
const e='#DIV/0! #VALUE! #REF! #NAME? #N/A #NUM! #CIRC!'.split(' ').map(e=>({e}))
const E=(i=1)=>{throw e[i]}
const S=(f,x,b)=>{try{return f(x,b)}catch(e){if(!e.e)throw e;return e}}
const J=x=>Number.isFinite(x)?x:E(5),B=['FALSE','TRUE']
const V=(s,x=s)=>s==B[1]||s!=B[0]&&x
const U=x=>T(x)==1?+(V(x.toUpperCase(),null)??E()):+(x!=null&&x!=0)
function D(a,b){
const r=T(a),s=T(b)
if(r>=0&&s>=0&&r!=s)return Math.sign(r-s)
if(r==1||s==1){a=(a??'').toLowerCase();b=(b??'').toLowerCase()}
return (a>b)-(a<b)
}
const H='SUM AVERAGE MIN MAX COUNT CONCAT IF INDEX MATCH VLOOKUP LEFT RIGHT LEN DATE YEAR MONTH DAY'.split(' ')
const L=/(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2})(?![\w.(])|([a-zA-Z_][\w.]*)|(<>|[<>]=?|[-+*/^&=%(),:])/g
function W(s){
const c=[],d=[],l=[]
const G=k=>c[k]?.call?c[k]=S(c[k])??0:c[k]??null
function R(v){
v=v?.call?v():A(v)?v.w?E():G(v[0]):v
if(v?.e)throw v
return v
}
function X(x){
x=R(x)
return !T(x)?''+ +x.toPrecision(15):T(x)==2?B[+x]:x??''
}
function N(x,b){
x=R(x)
if(T(x)!=1)return b&&x===null?x:+x
const m=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*(%?)\s*$/i.exec(x)
return m?m[1]/(m[2]?100:1):E()
}
function O(k,a,b){
if(k=='&')return X(a)+X(b)
if('<=>'.includes(k[0]))return k.includes('<=>'[D(R(a),R(b))+1])
const x=N(a),y=N(b)
return J(k=='+'?x+y:k=='-'?x-y:k=='*'?x*y:k=='/'?y===0?E(0):x/y:x===0&&y<=0?E(y===0?5:0):x**y)
}
function C(k,a){
if(k<6){
if(k<0)E(3)
let s=k==5?'':0,n=0
for(const x of a)for(const j of A(x)?x:[x]){
const v=A(x)?G(j):k==4?S(N,j,1):k==5?j:N(j)
if(k==5)s+=X(v)
else if(!T(k==4?v:R(v))){
if(k<2)s+=v
else if(!n||(k==2?v<s:v>s))s=v
n++
}
}
return k<2?J(k?n?s/n:E(0):s):k==4?n:s
}
const n=a.length,m=+'22231113111'[k-6],[p,q,r=false,s=true]=a
if(n<m||n>m+(k<12))E()
if(k==6)return R(U(R(p))?q:r)
const i=x=>I(N(x))
if(k<10){
const x=k==7?0:R(p),l=k==7?p:q
if(x===null)E(4)
if(!A(l))E()
const w=l.w||1,h=l.length/w
let b=k==7?i(q)-1:0,c=k!=8&&n>2?i(r)-1:0,f=-1
if(k==7&&n==2&&h==1)c=b,b=0
const t=k==8&&n==3?i(r):k==9?U(R(s)):1
if(b<0||c<0)E()
if(b>=h||c>=w)E(2)
if(k==7)return G(l[w*b+c])
if(k==8&&w>1&&h>1)E(4)
for(let j=0,v;j<l.length;j+=k==9?w:1)if(T(v=G(l[j]))==T(x)){
const o=D(v,x)
if(t===0&&o)continue
if(t>0?o>0:o<0)break
f=j
if(t===0)break
}
return f<0?E(4):k==8?f+1:G(l[f+c])
}
if(k<13){
const x=X(p)
if(k==12)return x.length
const l=n==2?i(q):1
return l<0?E():k==10?x.slice(0,l):l===0?'':x.slice(-l)
}
let z
if(k==13){
let y=i(p),m=i(q)-1,d=i(r)-1
if(y<1900||y>9999)E(5)
m+=12*y
y=F(m/12)
m=m-12*y+1
y-=m<=2
const e=F(y/400),j=F((153*(m+(m>2?-3:9))+2)/5)+1-1
y-=400*e
z=146097*e+(365*y+F(y/4)-F(y/100)+j)-719468+d+25569
}else z=F(N(p))
return z<61||z>2958465?E(5):k==13?z:new Date((z-25569)*864e5)['getUTC'+['FullYear','Month','Date'][k-14]]()+(k==15)
}
function P(s,d){
const t=[...s.matchAll(L)]
let i=0
const o=()=>t[i]?.[5]
function p(h=0){
const [,n,s,r,w,k]=t[i++]
let a
if(n)a=+n
else if(s)a=s.slice(1,-1).replaceAll('""','"')
else if(r){
let x=K(r)
if(o()==':'){
let y=K(t[++i][3])
i++
if(x>y)[x,y]=[y,x]
const j=(x&31)-(y&31)
if(j>0)x-=j,y+=j
a=[]
a.w=((y-x)&31)+1
for(;x<=y;x+=32)for(let j=0;j<a.w;j++)a.push(x+j)
}else a=[x]
d.push(...a)
}else if(w){
const s=w.toUpperCase()
if(o()=='('){
const b=[]
i++
if(o()!=')')do b.push(p());while(o()==','&&++i)
i++
a=()=>C(H.indexOf(s),b)
}else a=V(s,e[3])
}else{
const x=p(k=='('?0:6)
a=k=='('?(i++,x):()=>k=='+'?R(x):-N(x)
}
let j
while((j='0001223345'['=<>&+-*/^%'.indexOf(o()?.[0])])>=h){
const x=a,k=t[i++][5],y=k=='%'?0:p(+j+1)
a=()=>k=='%'?N(x)/100:O(k,x,y)
}
return a
}
return p()
}
for(const [,r,b,t] of s.matchAll(/^([A-Z]\d+)\t(['=]?)([^\n]*)/gm)){
const k=K(r)
if(b=='='){
l.push(r)
const x=P(t,d[k]=[])
c[k]=()=>R(x)
}else{
c[k]=b?t:/^-?\d+(\.\d+)?$/.test(t)?+t:V(t)
delete d[k]
}
}
const z=[]
for(const k in d)d[k]=d[k].filter(j=>d[j])
for(const k in d){
const r=j=>j==k||z[j]!=k&&(z[j]=k,d[j].some(r))
if(d[k].some(r))c[k]=e[6]
}
return l.map(r=>{
const v=G(K(r))
return r+'\t'+(v?.e??(T(v)==1?JSON.stringify(v):T(v)==2?B[+v]:v??0))+'\n'
}).join('')
}
const {MAKEFUN_INPUT_DIR:i='/input',MAKEFUN_OUTPUT_DIR:o='/output'}=process.env
for(const d of f.readdirSync(i)){
const p=o+'/'+d
f.mkdirSync(p,{recursive:true})
f.writeFileSync(p+'/values.txt',W(f.readFileSync(i+'/'+d+'/workbook.txt','utf8')))
}
