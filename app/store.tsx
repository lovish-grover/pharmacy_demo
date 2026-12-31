'use client'
import {useEffect,useState,useRef} from 'react'
import {MessageCircle,LayoutGrid,List,Phone,Search,MapPin,Clock3,Menu,X,RefreshCw,Pill,Tablets,FlaskRound,SlidersHorizontal,ChevronDown,LockKeyhole,Accessibility,Trash2,Download,Plus,Check} from 'lucide-react'
const initial={whatsapp:'+917404582341',name:'Medora Pharmacy',address:'Sector 13, Panipat, Haryana 132103',phone:'+91 00000 00000',license:'DEMO-20 / DEMO-21',holder:'Amit Sharma',person:'Ananya Sharma',reg:'DEMO-HR-001',photo:'/person.webp',date:'2026-12-29',demo:true,stock:[
['Paracetamol','500 mg','Tablet',124],['Amoxicillin','250 mg','Capsule',8],['Cetirizine','10 mg','Tablet',46],['Azithromycin','500 mg','Tablet',0],['Metformin','500 mg','Tablet',64],['Pantoprazole','40 mg','Tablet',24],['Ibuprofen','400 mg','Tablet',52],['Vitamin D3','60000 IU','Capsule',7],['Ambroxol','15 mg/5 ml','Syrup',16],['Omeprazole','20 mg','Capsule',0],['Loratadine','10 mg','Tablet',20],['Vitamin C','500 mg','Tablet',36],['ON Gold Standard Whey','907 g','Protein powder',12],['Whisper Ultra Clean','XL+ · 15 pads','Sanitary pads',26],['MuscleBlaze Biozyme Whey','1 kg','Protein powder',18],['Stayfree Secure Cottony','XL · 6 pads','Sanitary pads',34]].map(([name,strength,form,qty])=>({name:String(name),strength:String(strength),form:String(form),qty:Number(qty)}))}
type Data=typeof initial
const labels={whatsapp:'WhatsApp number with country code',name:'Firm name',address:'Licensed premises address',phone:'Phone number',license:'Drug licence numbers',holder:'Licence holder',person:'Appointed pharmacist',reg:'Registration number'}
const status=(n:number)=>n===0?'Out of stock':n<=10?'Low stock':'In stock'
const date=(d:string)=>new Date(d).toLocaleDateString('en-GB',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric'})
const nav=['Home','Products','Our pharmacist','Pharmacy details','Contact']
const ids=['home','stock','pharmacist','details','contact']
type Item=Data['stock'][number]
const categories=['All products','Medicines','Protein powders','Sanitary pads']
const brands=['Crocin Advance','Amoxil','Cetzine','Azithral','Glycomet','Pantocid','Brufen','Uprise D3','Ambrodil','Omez','Lorfast','Limcee','Double Rich Chocolate','Ultra Clean','Rich Chocolate','Cottony Comfort']
const category=(x:Item)=>/protein|whey/i.test(x.form+' '+x.name)?categories[2]:/sanitary|pads/i.test(x.form+' '+x.name)?categories[3]:categories[1]
function slug(x:Item){
 return [x.name,x.strength,x.form].map(v=>v.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||encodeURIComponent(v)).join('-')
}
function photo(x:Item){return initial.stock.findIndex(y=>slug(y)===slug(x))}
function imageFor(x:Item){
 const id=photo(x)
 return id<0?<Pill/>:<img src={'/products/'+id+'.png'} alt={brands[id]+' · '+x.name+' '+x.strength}/>
}
function path(x:Item){return '/product/'+encodeURIComponent(slug(x))}
export default function Store({product}:{product?:string}){
const [type,choose]=useState(categories[0]),[grid,layout]=useState(true)
const [data,set]=useState(initial),[draft,edit]=useState(initial),[query,q]=useState(''),[filter,f]=useState('All availability'),[limit,l]=useState(8),[owner,o]=useState(false),[mode,m]=useState(''),[menu,toggle]=useState(false),[access,a]=useState(false),[msg,say]=useState(''),[time,now]=useState(-1),[url,u]=useState(''),[qr,code]=useState(''),[active,act]=useState('home'),[loaded,ready]=useState(false)
const password=useRef('')
async function login(event:React.FormEvent<HTMLFormElement>){
 event.preventDefault()
 const form=event.currentTarget
 const key=String(new FormData(form).get('password')||'')
 form.reset()
 say('Checking access…')
 try{
  const r=await fetch('/api/store',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify({action:'login'})})
  if(!r.ok){say(r.status===503?'Owner access requires private storage and an admin password in Vercel.':'Incorrect password.');return}
  if(!dialog.current?.open)return
  password.current=key
  o(true)
  open('Owner panel')
 }catch{say('Could not connect. Please try again.')}
}
const tabs=useRef<HTMLDivElement>(null)
useEffect(()=>{
  const group=tabs.current
  if(!group)return
  const position=()=>{
    const active=group.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')
    if(!active)return
    group.style.setProperty('--x',active.offsetLeft+'px')
    group.style.setProperty('--y',active.offsetTop+'px')
    group.style.setProperty('--w',active.offsetWidth+'px')
    group.style.setProperty('--h',active.offsetHeight+'px')
    group.dataset.ready='true'
  }
  position()
  const observer=new ResizeObserver(position)
  observer.observe(group)
  group.querySelectorAll('button').forEach(el=>observer.observe(el))
  return ()=>observer.disconnect()
},[type,product,access])
const dialog=useRef<HTMLDialogElement>(null)
useEffect(()=>{
fetch('/api/store').then(async r=>{if(!r.ok)throw Error();return r.json() as Promise<{data:Data|null}>}).then(v=>{if(v.data)set({...initial,...v.data});ready(true)}).catch(()=>say('Unable to load published stock. Please reload the page.'))
const tick=()=>now(Number(new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',hourCycle:'h23'})))
tick();const timer=setInterval(tick,30000)
const link=location.origin+'/#stock';u(link)
import('./extras.js').then(({qrCode})=>code(qrCode(link)))
if(product)return ()=>clearInterval(timer)
const scroll=()=>act(window.innerHeight+scrollY>=document.body.scrollHeight-3?'contact':ids.filter(i=>document.getElementById(i)!.getBoundingClientRect().top<=130).pop()||'home')
window.addEventListener('scroll',scroll);scroll()
return ()=>{clearInterval(timer);window.removeEventListener('scroll',scroll)}
},[])
function open(v:string){say('');m(v);toggle(false);dialog.current?.showModal()}
useEffect(()=>{if(product&&loaded)document.title=(data.stock.find(x=>slug(x)===product)?.name||"Product")+" | "+data.name},[product,data,loaded])
const item=data.stock.find(x=>slug(x)===product)
function whatsapp(x:Item){
 const message='Hello '+data.name+'! Could you confirm availability and price for '+x.name+' ('+x.strength+', '+x.form+')? Thank you.'
 return <a className="wa" target="_blank" rel="noopener noreferrer" href={'https://wa.me/'+data.whatsapp.replace(/[^0-9]/g,'')+'?text='+encodeURIComponent(message)}><MessageCircle/>Text to WhatsApp</a>
}
const stock=data.stock.filter(x=>(type===categories[0]||category(x)===type)&&[x.name,x.strength,x.form,category(x),brands[photo(x)]].join(' ').toLowerCase().includes(query.trim().toLowerCase())&&(filter==='All availability'||status(x.qty)===filter))
const catalog=stock.slice().sort((x,y)=>[0,12,13,2,14,3,11,15,1,4,5,6,7,8,9,10].indexOf(photo(x))-[0,12,13,2,14,3,11,15,1,4,5,6,7,8,9,10].indexOf(photo(y)))
function cards(rows:Item[]){return <div className="cards">{rows.map((x,i)=><article key={i}><a className="cardlink" href={path(x)}><div className="pack">{imageFor(x)}</div><div className="productname">{x.name}</div><div className="spec">{x.strength} · {x.form}</div><div className="count"><b className={x.qty===0?'red':x.qty<=10?'orange':''}>{status(x.qty)}</b><span>{x.qty} units</span></div></a>{whatsapp(x)}</article>)}</div>}
const call=data.demo?<button onClick={()=>open('Contact pharmacy')}><Phone/>Call now</button>:<a className="btn" href={'tel:'+data.phone.replaceAll(' ','')}><Phone/>Call now</a>
const overdue=Date.now()-Date.parse(data.date)>=604800000
function table(rows:Data['stock']){return <div className="table"><div className="row head"><span>Medicine name</span><span>Strength</span><span>Form</span><span>Quantity</span><span>Availability</span></div>{rows.map((x,i)=>{const Icon=x.form==='Capsule'?Pill:x.form==='Tablet'?Tablets:FlaskRound;return <div className="row" key={i}><strong><i className={'icon c'+i%4}><Icon/></i>{mode==='Preview'?x.name:<a href={path(x)}>{x.name}</a>}</strong><span>{x.strength}</span><span>{x.form}</span><span>{x.qty} units</span><b className={x.qty===0?'red':x.qty<=10?'orange':''}>{status(x.qty)}</b></div>})}</div>}
function update(i:number,patch:object){edit({...draft,stock:draft.stock.map((x,j)=>i===j?{...x,...patch}:x)})}
async function upload(file:File){
try{
if(file.size>3000000)throw Error()
const {parse}=await import('./extras.js')
const rows=await parse(file)
if(rows.shift()?.map((s:any)=>String(s).trim().toLowerCase()).join()!=='name,strength,form,quantity'||!rows.length||rows.length>5000)throw Error()
const result=rows.map((r:any[])=>{
if(r.length!==4||r.some(v=>v==null||!String(v).trim()||String(v).length>200)||!/^\d{1,6}$/.test(String(r[3])))throw Error()
return {name:String(r[0]),strength:String(r[1]),form:String(r[2]),qty:Number(r[3])}})
edit({...draft,stock:result});say(result.length+' rows imported. Review before replacing published stock.')
}catch{say('Import failed. Use the template columns, whole quantities and 1–5,000 rows. Maximum 3 MB.')}}
async function publish(){
say('Saving…')
try{const r=await fetch('/api/store',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+password.current},body:JSON.stringify({...draft,confirmStock:true})})
if(!r.ok)throw Error()
set(await r.json());q('');f('All availability');say('');m('Published')
}catch{say('Could not publish. Check your login, phone number, photo and inventory size.')}}
return <main className={access?'accessible':''}>
<header><div className="wrap bar"><a href="/#home" className="logo"><img src="/favicon.svg" alt=""/>{data.name==='Medora Pharmacy'?'Medora':data.name}</a>
<nav className={menu?'shown':''}>{nav.map((x,i)=><a className={(product?'stock':active)===ids[i]?'current':''} key={x} href={'/#'+ids[i]} onClick={()=>toggle(false)}>{x}</a>)}</nav>
{call}<button className="mobile plain" aria-label="Toggle menu" aria-expanded={menu} onClick={()=>toggle(!menu)}>{menu?<X/>:<Menu/>}</button></div></header>
{product?<section className="wrap block productview"><a className="crumb" href="/#stock">All products</a>{!loaded?<p>{msg||'Loading product…'}</p>:!item?<h2>Product unavailable</h2>:<>
<div className="feature"><div className="largepack">{imageFor(item)}</div><div>
<div className="spec">{category(item)} {data.demo?' · Sample data':''}</div>
<h1>{item.name}</h1>
<p>{item.strength} · {item.form}</p>
<div className="count"><b className={item.qty===0?'red':item.qty<=10?'orange':''}>{status(item.qty)}</b>{item.qty} units</div>
<div className="meta"><RefreshCw/>Stock updated {date(data.date)}</div>
{whatsapp(item)}
<p className="fine">Opens a draft message to {data.name} at {data.whatsapp}. You decide when to send it.</p>
{photo(item)>=0&&<p className="fine">Example pack · {brands[photo(item)]}. Confirm the exact product with the pharmacist.</p>}
<a className="address" href="/#contact"><MapPin/>{data.address}</a></div></div>
{catalog.length>1&&<><h2>More products</h2>{cards(catalog.filter(x=>x!==item).sort((x,y)=>Number(category(y)===category(item))-Number(category(x)===category(item))).slice(0,4))}</>}
</>}</section>:<><section id="home"><div className="art" aria-hidden="true"/><div className="wrap hero">
<div className="hours"><b>{time<0?'Pharmacy hours':time>=9&&time<21?'Open now':'Closed'}</b> <span>Daily, 9 AM – 9 PM</span></div>
<h1><span>Your health,</span> <em>our priority.</em></h1>
<p>Check product availability and connect with your neighbourhood pharmacy.</p>
<form className="search" onSubmit={e=>{e.preventDefault();choose(categories[0]);f('All availability');l(8);location.hash='stock';document.getElementById('stock')?.scrollIntoView()}}><Search/><input type="search" list="meds" aria-label="Search medicines" placeholder="Find a product" value={query} onChange={e=>{q(e.target.value);l(8)}}/><datalist id="meds">{data.stock.map((x,i)=><option key={i} value={x.name}/>)}</datalist><button>Search</button></form>
<a className="address" href="#contact"><MapPin/>{data.address}</a></div></section>
<section id="stock" className="wrap block"><div className="split"><h2>Browse products</h2><div className="meta"><RefreshCw/>Last updated {date(data.date)}{data.demo&&<small>Sample data</small>}</div></div>
{!loaded&&<p role="status">{msg||'Loading stock…'}</p>}
<div className="filters"><div className="types" ref={tabs} role="group" aria-label="Product category">{categories.map(c=><button key={c} aria-pressed={type===c} onClick={()=>{choose(c);q('');l(8)}}>{c}</button>)}</div><label><Search/><input aria-label="Search stock" type="search" value={query} placeholder="Search products" onChange={e=>{q(e.target.value);l(8)}}/></label><label><SlidersHorizontal/><select aria-label="Availability" value={filter} onChange={e=>{f(e.target.value);l(8)}}>{['All availability','In stock','Low stock','Out of stock'].map(x=><option key={x}>{x}</option>)}</select><ChevronDown/></label><button className="switch" aria-label={grid?'List view':'Grid view'} onClick={()=>layout(!grid)}>{grid?<List/>:<LayoutGrid/>}</button></div>
{loaded&&(grid?cards(catalog.slice(0,limit)):table(stock.slice(0,limit)))}
{loaded&&!stock.length&&<p>No matching products. <button className="plain" onClick={()=>{q('');choose(categories[0]);f('All availability')}}>Clear filters</button></p>}
<div className="split bottom"><span aria-live="polite">Showing {Math.min(limit,stock.length)} of {stock.length} products</span>{limit<stock.length&&<button className="plain" onClick={()=>l(limit+12)}>Show more <ChevronDown/></button>}</div></section>
<div className="tint"><section id="pharmacist" className="wrap block profile"><img src={data.photo} alt={data.person}/><div><h2>Our pharmacist</h2><h3>{data.person}</h3>Registration number · {data.reg}<p>{data.demo?'Sample profile and illustrative photograph.':'Contact the pharmacy to speak with our pharmacist.'}</p>{call}</div></section></div>
<section className="wrap block" id="details"><h2>Pharmacy details</h2>{(['name','license','holder','address'] as const).map(k=><div key={k} className="detail"><strong>{labels[k]}</strong>{data[k]}</div>)}</section>
</>}<footer id="contact"><div className="wrap"><div className="footgrid"><div><h2>Get in touch</h2><p><MapPin/>{data.address}</p><p><Phone/>{data.phone}{data.demo?' (sample)':''}</p><p><Clock3/>Daily, 9 AM – 9 PM IST</p></div>
<div className="footlinks"><h3>Explore</h3>{nav.slice(1,4).map((n,i)=><a key={n} href={'/#'+ids[i+1]}>{n}</a>)}</div>
<div className="qr">{qr&&<img alt="Scan for medicine stock" src={qr}/>}<div><a href={url}>View stock</a><a download="pharmacy-stock.svg" href={qr}><Download/>Download QR</a></div></div></div>
<div className="footbase"><button className="plain" onClick={()=>a(!access)} aria-pressed={access}><Accessibility/>{access?'Standard display':'Large text & contrast'}</button><button disabled={!loaded} className="plain" onClick={()=>{edit(data);open(owner?'Owner panel':'Owner login')}}><LockKeyhole/>Owner panel</button><a href="/product-photo-sources.txt">Photo credits</a></div>
<a className="signature" href="/#home" aria-label="Back to homepage">{data.name==='Medora Pharmacy'?<svg aria-hidden="true" viewBox="0 0 1000 260"><text x="500" y="218" textAnchor="middle" textLength="970" lengthAdjust="spacingAndGlyphs">Medora</text></svg>:<strong>{data.name}</strong>}</a>
</div></footer>
<dialog ref={dialog} onClose={()=>{password.current="";o(false);m("")}} aria-label={mode}><div className="split"><h2>{mode}</h2><button aria-label="Close" className="plain" onClick={()=>dialog.current?.close()}><X/></button></div>
{mode==='Contact pharmacy'&&<p>{data.name} · {data.address}<br/>Daily, 9 AM – 9 PM IST<br/>This preview uses sample details. Calling becomes available when the owner adds a real number and disables sample mode.</p>}
{mode==='Owner login'&&<form onSubmit={login}><label>Owner password<input name="password" type="password" required autoComplete="current-password" /></label><button>Sign in</button></form>}
{mode==='Published'&&<p><Check/> Stock and pharmacy details published.</p>}
{owner&&mode==='Owner panel'&&<form onSubmit={e=>{e.preventDefault();say('');m('Preview');dialog.current!.scrollTop=0}}>
<p>Last publication · {date(data.date)}<br/>{overdue?'Weekly stock update due':'Next review · '+date(new Date(Date.parse(data.date)+604800000).toISOString())}</p>
{(Object.keys(labels) as (keyof typeof labels)[]).map(k=><label key={k}>{labels[k]}<input required maxLength={200} pattern={k==="whatsapp"?"[+]?[1-9][0-9]{7,14}":undefined} value={draft[k]} onChange={e=>edit({...draft,[k]:e.target.value})}/></label>)}
<label>Pharmacist photograph<input type="file" accept="image/*" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;try{const im=await createImageBitmap(file),c=document.createElement('canvas');c.width=400;c.height=Math.min(540,400*im.height/im.width);c.getContext('2d')!.drawImage(im,0,0,c.width,c.height);edit({...draft,photo:c.toDataURL('image/jpeg',.75)})}catch{say('Select a valid photo.')}}}/></label>
<label><input type="checkbox" checked={draft.demo} onChange={e=>edit({...draft,demo:e.target.checked})}/> Sample mode</label>
<h3>Stock</h3><a download="stock.csv" href="data:text/csv,Name,Strength,Form,Quantity%0A">Download CSV template</a>
<label>Replace draft stock with XLSX or CSV<input type="file" accept=".csv,.xlsx" onChange={e=>{if(e.target.files?.[0])upload(e.target.files[0])}}/></label>
{draft.stock.map((x,i)=><div className="edit" key={i}>{(['name','strength','form','qty'] as const).map(k=><input required aria-label={k} placeholder={k} key={k} type={k==='qty'?'number':'text'} min="0" max="999999" value={x[k]} onChange={e=>update(i,{[k]:k==='qty'?e.target.valueAsNumber:e.target.value})}/>)}<button type="button" className="plain" aria-label="Remove medicine" onClick={()=>edit({...draft,stock:draft.stock.filter((_,j)=>i!==j)})}><Trash2/></button></div>)}
<button type="button" className="plain" onClick={()=>edit({...draft,stock:[...draft.stock,{name:'',strength:'',form:'',qty:0}]})}><Plus/>Add product</button><button disabled={!draft.stock.length}>Preview changes</button></form>}
{owner&&mode==='Preview'&&<><img width="90" src={draft.photo} alt={draft.person}/>{(Object.keys(labels) as (keyof typeof labels)[]).map(k=><p key={k}>{labels[k]} · {draft[k]}</p>)}{table(draft.stock)}<p>Publishing confirms you reviewed all quantities and resets the weekly reminder.</p><button className="plain" onClick={()=>m('Owner panel')}>Edit</button><button disabled={msg==='Saving…'} onClick={publish}>Confirm & publish</button></>}
<div role="status">{msg}</div></dialog></main>}
