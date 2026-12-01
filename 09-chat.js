// Holds the API key server-side. Set ANTHROPIC_API_KEY in Netlify > Site settings > Environment variables.
exports.handler=async(ev)=>{
 if(ev.httpMethod!=='POST')return{statusCode:405,body:'Method not allowed'};
 const key=process.env.ANTHROPIC_API_KEY;if(!key)return{statusCode:500,body:JSON.stringify({error:'ANTHROPIC_API_KEY not set'})};
 let b;try{b=JSON.parse(ev.body||'{}')}catch(e){return{statusCode:400,body:'Bad JSON'}}
 const ctx=String(b.context||'').slice(0,12000),hist=String(b.history||'').slice(0,4000),msg=String(b.message||'').slice(0,1000);
 if(!msg)return{statusCode:400,body:'Empty message'};
 const system="You are the user's dedicated personal gym trainer: warm, encouraging, direct, challenging. Personalise answers ONLY from the training data provided (cite their actual lifts and plan). Follow ACSM/NSCA-style evidence: double progression, 1-2 reps in reserve, deloads, ~48h rest per muscle group. Never diagnose injuries or conditions; for pain, dizziness or chest discomfort tell them to stop and seek medical care. Keep replies under 140 words, plain text.";
 try{const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01'},body:JSON.stringify({model:process.env.CLAUDE_MODEL||'claude-sonnet-5-5',max_tokens:500,system,messages:[{role:'user',content:`DATA: ${ctx}\nCHAT:\n${hist}\nUser: ${msg}`}]})});
  const j=await r.json();if(!r.ok)return{statusCode:502,body:JSON.stringify({error:j.error&&j.error.message||'API error'})};
  return{statusCode:200,headers:{'content-type':'application/json'},body:JSON.stringify({text:(j.content||[]).map(c=>c.text||'').join('')})}}
 catch(e){return{statusCode:502,body:JSON.stringify({error:'Upstream failure'})}}};
