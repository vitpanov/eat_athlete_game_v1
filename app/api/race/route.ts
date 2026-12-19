import {env} from 'cloudflare:workers'
import {exchange} from '../../../lib/rooms'
export const dynamic='force-dynamic'
export async function POST(request:Request){
 if(!env.DB)return Response.json({error:'Хранилище недоступно'},{status:503})
 return exchange(request,env.DB)
}
