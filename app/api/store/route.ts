import {get, put} from '@vercel/blob'
import {createHash, timingSafeEqual} from 'node:crypto'
import {z} from 'zod'

export const dynamic='force-dynamic'
const filename='medora/catalog.json'
const headers={'Cache-Control':'private, no-store'}

export async function GET(){
  if(!process.env.BLOB_READ_WRITE_TOKEN) return Response.json({data:null},{headers})
  try {
    const blob = await get(filename,{access:'private',useCache:false})
    if(!blob) return Response.json({data:null},{headers})
    if(blob.statusCode!==200) throw Error('Read failed')
    const data = await new Response(blob.stream).json()
    return Response.json({data},{headers})
  } catch {
    return Response.json({error:'Cannot load published stock.'},{status:503,headers})
  }
}
const str=z.string().trim().min(1).max(200)
const schema=z.object({whatsapp:z.string().regex(/^\+?[1-9][0-9]{7,14}$/),name:str,address:str,phone:z.string().regex(/^\+?[0-9 ]{8,18}$/),license:str,holder:str,person:str,reg:str,photo:z.string().max(220000).regex(/^(\/person.webp|data:image\/jpeg;base64,[a-zA-Z0-9+/=]+)$/),demo:z.boolean(),stock:z.array(z.object({name:str,strength:str,form:str,qty:z.number().int().min(0).max(999999)})).min(1).max(5000)})

const digest=(s:string)=>createHash('sha256').update(s).digest()

export async function POST(req:Request){
  const password=process.env.ADMIN_PASSWORD
  if(!password||password.length<20||!process.env.BLOB_READ_WRITE_TOKEN)
    return new Response(null,{status:503})
  if(!timingSafeEqual(digest(req.headers.get('authorization')||''),digest('Bearer '+password)))
    return new Response(null,{status:401})
  if(req.headers.get('content-type')!=='application/json')return new Response(null,{status:415})
  const body=await req.json().catch(()=>null)
  if(body?.action==='login')return new Response(null,{status:204})
  const parsed=schema.safeParse(body)
  if(!parsed.success||body.confirmStock!==true)return new Response(null,{status:400})
  const data={...parsed.data,date:new Date().toISOString()}
  const value=JSON.stringify(data)
  if(Buffer.byteLength(value)>1500000)return new Response(null,{status:413})
  try{
    await put(filename,value,{access:'private',allowOverwrite:true,addRandomSuffix:false,contentType:'application/json'})
    return Response.json(data,{headers})
  }catch{
    return new Response(null,{status:503})
  }
}
