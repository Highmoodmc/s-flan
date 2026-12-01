import Stripe from 'stripe';
import { randomBytes } from 'node:crypto';
const catalog=Object.freeze({'Classic:Small':2500,'Classic:Large':3500,'Strawberry:Small':3000,'Strawberry:Large':4500,'Chinola:Small':3000,'Chinola:Large':4500});
const boroughs=new Set(['Queens','Manhattan','Brooklyn','Bronx']);
const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json','cache-control':'no-store'}});
const take=(x,n)=>typeof x==='string'&&x.trim().length>0&&x.trim().length<=n?x.trim():null;
function storefrontOrigin(siteUrl){
  try{
    const url=new URL(siteUrl);
    const local=url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname);
    if((url.protocol==='https:'||local)&&!url.username&&!url.password&&url.pathname==='/'&&!url.search&&!url.hash)return url.origin;
  }catch{}
  return null;
}
export default async function handler(request,env){
  const key=env.STRIPE_SECRET_KEY;
  const origin=storefrontOrigin(env.SITE_URL);
  const mode=key?.startsWith('sk_test_')||key?.startsWith('rk_test_')?'test':key?.startsWith('sk_live_')||key?.startsWith('rk_live_')?'live':null;
  const enabled=!!origin&&!!mode&&(mode==='test'||(origin.startsWith('https://')&&env.ENABLE_LIVE_PAYMENTS==='true'));
  if(request.method==='GET')return reply(200,{configured:!!mode&&!!origin,mode,checkoutEnabled:enabled,deliveryFeeCents:500});
  if(request.method!=='POST')return reply(405,{error:'Method not allowed'});
  if(!enabled)return reply(503,{error:'Online checkout is not enabled yet. Please contact S Flan.'});
  const deliveryFee=500;
  let data;try{data=await request.json()}catch{return reply(400,{error:'Invalid order'})}
  if(!Array.isArray(data?.items)||!data.items.length||data.items.length>6)return reply(400,{error:'Select at least one valid item.'});
  const c=data.customer;
  if(!c||typeof c!=='object')return reply(400,{error:'Enter delivery details.'});
  const person={name:take(c.name,90),phone:take(c.phone,30),borough:take(c.borough,20),address:take(c.address,200),date:take(c.date,10),notes:typeof c.notes==='string'?c.notes.trim().slice(0,300):''};
  if(!person.name||!person.phone||!boroughs.has(person.borough)||!person.address||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(person.date??''))return reply(400,{error:'Complete the delivery form.'});
  const items=[];const seen=new Set();let subtotal=0;
  for(const it of data.items){
    const flavor=take(it?.flavor,30),size=take(it?.size,20),qty=it?.qty;
    const unit=catalog[flavor+':'+size];
    if(!unit||seen.has(flavor+":"+size)||!Number.isInteger(qty)||qty<1||qty>10)return reply(400,{error:'Invalid item or quantity.'});
    seen.add(flavor+":"+size);subtotal+=unit*qty;
    items.push({flavor,size,qty,unit});
  }
  if(subtotal>100000)return reply(400,{error:'Order too large. Please contact S Flan.'});
  const orderNumber='SFL-'+randomBytes(5).toString('hex').toUpperCase();
  const line_items=items.map(x=>({price_data:{currency:'usd',unit_amount:x.unit,product_data:{name:x.flavor+' Flan — '+x.size,description:x.size==='Large'?'10–14 servings':'6–8 servings'}},quantity:x.qty}));
  if(deliveryFee>0)line_items.push({price_data:{currency:'usd',unit_amount:deliveryFee,product_data:{name:'Delivery'}},quantity:1});
  try{
    const stripe=new Stripe(key,{httpClient:Stripe.createFetchHttpClient()});
    const session=await stripe.checkout.sessions.create({mode:'payment',line_items,success_url:origin+'/success?session_id={CHECKOUT_SESSION_ID}',cancel_url:origin+'/?checkout=cancelled#menu',client_reference_id:orderNumber,
      metadata:{order_number:orderNumber,delivery_fee_cents:'500',items:JSON.stringify(items.map(({flavor,size,qty})=>({flavor,size,qty}))),name:person.name,phone:person.phone,borough:person.borough,address:person.address,requested_date:person.date,notes:person.notes}
    });
    return reply(200,{url:session.url,mode});
  }catch(error){console.error('Stripe checkout unavailable',error?.type??error?.name);return reply(503,{error:'Secure checkout is unavailable. Please contact S Flan.'})}
}