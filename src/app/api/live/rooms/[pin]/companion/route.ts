import {handle,playerTokenOf,readJson} from "@/lib/live/http";
import {LiveError,sendPeerGesture} from "@/lib/live/service";
export const dynamic="force-dynamic";
export async function POST(request:Request,ctx:{params:Promise<{pin:string}>}){
  const {pin}=await ctx.params;
  return handle(async()=>{
    const token=playerTokenOf(request);
    if(!token)throw new LiveError("unauthorized",401);
    const {target,kind}=await readJson(request);
    return sendPeerGesture(pin,token,target,kind);
  });
}
