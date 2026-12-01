import Stripe from 'stripe';
const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json','cache-control':'no-store'}});
export default async function handler(request,env){
  if(request.method!=='GET')return reply(405,{error:'Method not allowed'});
  if(!env.STRIPE_SECRET_KEY)return reply(503,{error:'Payment verification is not configured.'});
  const id=new URL(request.url).searchParams.get('session_id');
  if(!id||!/^cs_(test_|live_)[A-Za-z0-9]+$/.test(id))return reply(400,{error:'Invalid session.'});
  try{
    const stripe=new Stripe(env.STRIPE_SECRET_KEY,{httpClient:Stripe.createFetchHttpClient()});
    const session=await stripe.checkout.sessions.retrieve(id);
    if(session.payment_status!=='paid'||session.status!=='complete')return reply(200,{paid:false});
    const m=session.metadata||{};
    if(!/^SFL-[A-F0-9]{10}$/.test(m.order_number||'')||m.order_number!==session.client_reference_id||session.currency!=='usd'||session.mode!=='payment')return reply(404,{error:'Order not found.'});
    return reply(200,{paid:true,testMode:!session.livemode,orderNumber:m.order_number||session.client_reference_id,total:session.amount_total,currency:session.currency,
      items:JSON.parse(m.items||'[]'),customer:{name:m.name,phone:m.phone,borough:m.borough,address:m.address,date:m.requested_date,notes:m.notes}});
  }catch{return reply(404,{error:'Payment could not be verified.'})}
}