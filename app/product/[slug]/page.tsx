import Store from '../../store'
export default async function Product({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params
 return <Store product={slug}/>
}
