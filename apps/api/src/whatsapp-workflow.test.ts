import test from 'node:test';
import assert from 'node:assert/strict';
import { consumeInboundWhatsApp, queueConsumerFor, sendWhatsAppText } from './index.ts';

type Message={wa_message_id:string;phone_e164:string;payload_json:string;status:string;received_at:string;agent_id?:string|null};
function whatsappEnv(options:{session?:any;messages?:Message[];tasks?:any[];farmers?:any[];corrections?:any[];farmer?:any;plot?:any}={}) {
  const session={id:'session-a',agent_id:'agent-a',identity_id:'identity-a',state:'collecting_location',task_ref:'task-a',farmer_id:'farmer-a',plot_id:'plot-a',visit_id:'visit-a',package_id:'pkg-a',context_json:'{}',expires_at:new Date(Date.now()+3600000).toISOString(),...(options.session||{})};
  const messages=new Map((options.messages||[]).map(message=>[message.wa_message_id,{...message}]));
  const pins:any[]=[]; const files:any[]=[]; const writes:any[]=[]; const notes:any[]=[]; const sent:string[]=[]; const objects=new Map<string,Uint8Array>();
  const db:any={prepare(sql:string){let params:unknown[]=[];return {sql,bind(...values:unknown[]){params=values;return this;},async first(){
    if(sql.includes("UPDATE whatsapp_messages SET status='processing'")){const row=messages.get(String(params[0]));if(!row||!['received','failed'].includes(row.status))return null;row.status='processing';return {id:row.wa_message_id};}
    if(sql.includes('SELECT * FROM whatsapp_messages WHERE wa_message_id=?'))return messages.get(String(params[0]))??null;
    if(sql.includes('FROM whatsapp_identities w JOIN agents'))return {id:'identity-a',agent_id:'agent-a',status:'linked',name:'Agent One',unique_agent_id:'AG-1',profile_json:'{}',active:1};
    if(sql.includes('SELECT * FROM whatsapp_sessions WHERE identity_id=?'))return session;
    if(sql.includes("SELECT value_json FROM app_records WHERE collection='tasks' AND id=?"))return options.tasks?.find(task=>task.id===params[0])??null;
    if(sql.includes('FROM farmers WHERE id=? AND agent_id=?'))return options.farmer??options.farmers?.find(farmer=>farmer.id===params[0])??null;
    if(sql.includes('FROM plots WHERE id=? AND farmer_id=? AND agent_id=?'))return options.plot??null;
    if(sql.includes('SELECT COUNT(*) AS count FROM visit_location_pins WHERE visit_id=?'))return {count:pins.filter(pin=>pin.visit_id===params[0]).length};
    if(sql.includes('SELECT COUNT(*) AS count FROM visit_location_pins WHERE package_id=?'))return {count:pins.filter(pin=>pin.package_id===params[0]).length};
    if(sql.includes('SELECT id FROM visit_location_pins WHERE id=? AND package_id=?'))return pins.find(pin=>pin.id===params[0]&&pin.package_id===params[1])??null;
    if(sql.includes('SELECT id FROM evidence_files WHERE package_id=? AND sha256=?'))return files.find(file=>file.package_id===params[0]&&file.sha256===params[1])??null;
    if(sql.includes("FROM evidence_packages WHERE id=? AND agent_id=? AND status='sent_back'"))return options.corrections?.find(item=>item.id===params[0])??null;
    if(sql.includes('FROM evidence_packages WHERE id=?'))return {id:'pkg-a',note:notes.join('\n'),note_skipped:0,polygon_status:'not_measured',location_exception_reason:null,submission_exception:null,boundary_track_json:null,status:'draft'};
    return null;
  },async run(){writes.push({sql,params});
    if(sql.startsWith('INSERT INTO visit_location_pins'))pins.push({id:params[0],visit_id:params[1],package_id:params[2],agent_id:params[3],farmer_id:params[4],plot_id:params[5],longitude:params[6],latitude:params[7],label:params[8],label_source:params[9]});
    if(sql.startsWith('UPDATE visit_location_pins SET label=')){const pin=pins.find(item=>item.id===params[2]&&item.package_id===params[3]);if(pin)pin.label=params[0];}
    if(sql.startsWith("UPDATE whatsapp_sessions SET state='idle'")){Object.assign(session,{state:'idle',task_ref:null,farmer_id:null,plot_id:null,visit_id:null,package_id:null,context_json:'{}'});}
    else if(sql.startsWith('UPDATE whatsapp_sessions SET state=')){Object.assign(session,{state:params[0],task_ref:params[1],farmer_id:params[2],plot_id:params[3],visit_id:params[4],package_id:params[5],context_json:params[6]});}
    if(sql.includes("UPDATE whatsapp_messages SET status='processed'")){const row=messages.get(String(params.at(-1)));if(row)row.status='processed';}
    if(sql.includes('UPDATE whatsapp_messages SET visit_id=')){const row=messages.get(String(params.at(-1)));if(row)row.agent_id='agent-a';}
    if(sql.startsWith('INSERT INTO evidence_files'))files.push({id:params[0],package_id:params[1],sha256:params[8],category:params[6],wa_message_id:params[13]});
    if(sql.includes("UPDATE evidence_packages SET note=CASE"))notes.push(String(params[0]));
    return {success:true,meta:{changes:1}};
  },async all(){if(sql.includes("SELECT id,value_json FROM app_records WHERE collection='tasks'"))return {results:options.tasks??[]};if(sql.includes('SELECT id,name,community,profile_json FROM farmers WHERE agent_id=?'))return {results:options.farmers??[]};if(sql.includes("FROM evidence_packages WHERE agent_id=? AND status='sent_back'"))return {results:options.corrections??[]};if(sql.includes('SELECT id FROM visit_location_pins WHERE package_id=? ORDER BY'))return {results:pins.filter(pin=>pin.package_id===params[0]).slice().reverse()};if(sql.includes('SELECT category,COUNT(*) AS count FROM evidence_files'))return {results:files.map(file=>file.category).filter((category,index,array)=>array.indexOf(category)===index).map(category=>({category,count:files.filter(file=>file.category===category).length}))};return {results:[]};}};},
    async batch(items:any[]){return Promise.all(items.map(item=>item.run()));}
  };
  const image=Uint8Array.from([0xff,0xd8,0xff,0x01,0x02]);
  const env:any={DB:db,ASSETS:{async put(key:string,bytes:Uint8Array){objects.set(key,bytes);return {key};},async delete(key:string){objects.delete(key);}},CONFIG:{async get(){return null;}},AGENT_WHATSAPP_INTAKE_ENABLED:'true',EVIDENCE_SUBMISSION_ENABLED:'true',NOTIFICATIONS_ENABLED:'true',WHATSAPP_TOKEN:'test-token',WHATSAPP_API_VERSION:'v27.0',WHATSAPP_PHONE_NUMBER_ID:'phone-id'};
  const originalFetch=globalThis.fetch;
  globalThis.fetch=async (input:any,init:any={})=>{
    const url=String(input);
    if(url.includes('/media-a'))return Response.json({url:'https://media.invalid/image',mime_type:'image/jpeg',file_size:image.length});
    if(url==='https://media.invalid/image')return new Response(image,{status:200});
    if(url.includes('/messages')&&init.method==='POST'){const body=JSON.parse(init.body);sent.push(body.text?.body??'template');return Response.json({messages:[{id:`out-${sent.length}`}]});}
    throw new Error(`unexpected test fetch ${url}`);
  };
  function add(messageId:string,payload:any){messages.set(messageId,{wa_message_id:messageId,phone_e164:'+2348012345678',payload_json:JSON.stringify(payload),status:'received',received_at:new Date().toISOString()});}
  return {env,session,pins,files,writes,notes,sent,objects,add,restore(){globalThis.fetch=originalFetch;}};
}
const text=(body:string)=>({type:'text',text:{body}});
const location=(longitude:number,latitude:number)=>({type:'location',location:{longitude,latitude}});
const idleSession={state:'idle',task_ref:null,farmer_id:null,plot_id:null,visit_id:null,package_id:null,context_json:'{}'};

test('all six idle menu numbers respond without clearing the session',async()=>{
  const f=whatsappEnv({session:idleSession});
  try{
    for(const number of ['1','2','3','4','5','6']){
      f.add(`menu-${number}`,text(number));
      await consumeInboundWhatsApp(`menu-${number}`,f.env);
      assert.equal(f.session.state,'idle');
      assert.equal(f.session.visit_id,null);
    }
    assert.ok(f.sent[0].includes('No assigned task'));
    assert.ok(f.sent[1].includes('No farmers'));
    assert.ok(f.sent[2].includes('No assigned task'));
    assert.ok(f.sent[3].includes('There are no correction packages'));
    assert.ok(f.sent[4].includes('first start a farm visit'));
    assert.ok(f.sent[5].includes('Help:'));
  }finally{f.restore();}
});

test('task list is read-only, Start visit opens selection, and task numbers select tasks',async()=>{
  const task={id:'task-row',value_json:JSON.stringify({agentId:'AG-1',farmer_id:'farmer-a',plot_id:'plot-a',title:'Rice inspection'})};
  const f=whatsappEnv({session:idleSession,tasks:[task],farmer:{id:'farmer-a',name:'Farmer One',community:'Community A',profile_json:'{"farmer_code":"F-1"}'},plot:{id:'plot-a',declared_crop:'Rice',community:'Community A'}});
  try{
    f.add('tasks',text('1'));await consumeInboundWhatsApp('tasks',f.env);
    assert.equal(f.session.state,'idle');
    assert.ok(f.sent.at(-1)?.includes('My tasks today'));
    f.add('start',text('3'));await consumeInboundWhatsApp('start',f.env);
    assert.equal(f.session.state,'choosing_task');
    assert.ok(f.sent.at(-1)?.includes('Choose a task to start'));
    f.add('choose',text('1'));await consumeInboundWhatsApp('choose',f.env);
    assert.equal(f.session.state,'confirming_farmer_plot');
    assert.ok(f.sent.at(-1)?.includes('You selected:'));
  }finally{f.restore();}
});

test('HELP preserves task selection; MENU backs out of task selection',async()=>{
  const f=whatsappEnv({session:{...idleSession,state:'choosing_task',context_json:'{"task_refs":["task-a"]}'}});
  try{
    f.add('help',text('HELP'));await consumeInboundWhatsApp('help',f.env);
    assert.equal(f.session.state,'choosing_task');
    assert.equal(JSON.parse(f.session.context_json).task_refs[0],'task-a');
    f.add('menu',text('MENU'));await consumeInboundWhatsApp('menu',f.env);
    assert.equal(f.session.state,'idle');
    assert.deepEqual(JSON.parse(f.session.context_json),{});
    assert.ok(f.sent.at(-1)?.includes('FAaaS Agent Menu'));
  }finally{f.restore();}
});

test('CANCEL requires confirmation and cannot clear an open visit',async()=>{
  const selecting=whatsappEnv({session:{...idleSession,state:'choosing_task',context_json:'{"task_refs":["task-a"]}'}});
  try{
    selecting.add('cancel',text('CANCEL'));await consumeInboundWhatsApp('cancel',selecting.env);
    assert.equal(selecting.session.state,'choosing_task');
    assert.equal(JSON.parse(selecting.session.context_json).cancel_pending,true);
    assert.ok(selecting.sent.at(-1)?.includes('CONFIRM CANCEL'));
    selecting.add('confirm',text('CONFIRM CANCEL'));await consumeInboundWhatsApp('confirm',selecting.env);
    assert.equal(selecting.session.state,'idle');
    assert.equal(selecting.session.visit_id,null);
    assert.deepEqual(JSON.parse(selecting.session.context_json),{});
    assert.ok(selecting.sent.at(-1)?.includes('Saved evidence'));
  }finally{selecting.restore();}

  const visit=whatsappEnv();
  try{
    visit.add('visit-cancel',text('CANCEL'));await consumeInboundWhatsApp('visit-cancel',visit.env);
    assert.equal(visit.session.visit_id,'visit-a');
    assert.equal(visit.session.state,'collecting_location');
    assert.ok(visit.sent.at(-1)?.includes('open farm visit is preserved'));
  }finally{visit.restore();}
});

test('active-visit menu and Help are contextual and preserve the visit',async()=>{
  const f=whatsappEnv();
  try{
    f.add('visit-menu',text('MENU'));await consumeInboundWhatsApp('visit-menu',f.env);
    assert.ok(f.sent.at(-1)?.includes('open farm visit'));
    assert.equal(f.session.visit_id,'visit-a');
    f.add('visit-help',text('6'));await consumeInboundWhatsApp('visit-help',f.env);
    assert.ok(f.sent.at(-1)?.includes('Visit help:'));
    assert.equal(f.session.visit_id,'visit-a');
    assert.equal(f.session.state,'collecting_location');
    for(const [number,expected] of [['1','Continue your open visit'],['2','Send a photo now'],['3','Share a WhatsApp location pin'],['4','Send a short text now']] as const){
      f.add(`visit-${number}`,text(number));await consumeInboundWhatsApp(`visit-${number}`,f.env);
      assert.ok(f.sent.at(-1)?.includes(expected));
      assert.equal(f.session.visit_id,'visit-a');
    }
    f.add('visit-review',text('5'));await consumeInboundWhatsApp('visit-review',f.env);
    assert.equal(f.session.state,'reviewing_submission');
    assert.ok(f.sent.at(-1)?.includes('Check before sending'));
  }finally{f.restore();}
});

test('queue dispatch recognizes staging and legacy queue names',()=>{
  assert.equal(queueConsumerFor('greenscape-analysis'),'analysis');
  assert.equal(queueConsumerFor('faaas-review-staging-analysis'),'analysis');
  assert.equal(queueConsumerFor('faaas-whatsapp-outbound'),'whatsapp');
  assert.equal(queueConsumerFor('faaas-review-staging-whatsapp'),'whatsapp');
  assert.equal(queueConsumerFor('faaas-zoho-sync'),'zoho');
  assert.equal(queueConsumerFor('faaas-review-staging-zoho'),'zoho');
  assert.equal(queueConsumerFor('unknown-queue'),null);
});

test('WhatsApp outbound HTTP failure is recorded with a safe provider code',async()=>{
  const writes:any[]=[];
  const db:any={prepare(sql:string){let params:unknown[]=[];return {bind(...values:unknown[]){params=values;return this;},async first(){if(sql.includes('SELECT agent_id FROM whatsapp_identities'))return {agent_id:'agent-a'};return null;},async run(){writes.push({sql,params});return {success:true,meta:{changes:1}};}};}};
  const env:any={DB:db,WHATSAPP_ACCESS_TOKEN:'test-token',WHATSAPP_PHONE_NUMBER_ID:'phone-id',WHATSAPP_API_VERSION:'v21.0'};
  const originalFetch=globalThis.fetch;
  const originalConsoleError=console.error;
  const logged:unknown[][]=[];
  globalThis.fetch=async()=>Response.json({error:{code:190,error_subcode:33,type:'GraphMethodException',fbtrace_id:'trace-safe-id',message:'secret-safe-provider-result'}},{status:401});
  console.error=(...args:unknown[])=>{logged.push(args);};
  try{
    await assert.rejects(()=>sendWhatsAppText(env,'+2348012345678','confirmation'),/whatsapp_send_failed_401_190_33/);
    assert.equal(writes.some(write=>write.sql.includes('INSERT INTO whatsapp_outbound_messages')&&write.params.at(-1)==='whatsapp_send_failed_401_190_33'),true);
    assert.deepEqual(logged[0],['WhatsApp Cloud API outbound request failed',{status:401,code:190,subcode:33,type:'GraphMethodException',fbtrace_id:'trace-safe-id'}]);
    assert.equal(JSON.stringify(logged).includes('secret-safe-provider-result'),false);
  }finally{globalThis.fetch=originalFetch;console.error=originalConsoleError;}
});

test('WhatsApp defaults pins CENTRE then BOUNDARY and applies explicit ISSUE once',async()=>{
  const f=whatsappEnv();
  try{
    f.add('m1',location(7.1,5.1));await consumeInboundWhatsApp('m1',f.env);
    f.add('m2',location(7.2,5.2));await consumeInboundWhatsApp('m2',f.env);
    f.add('m3',text('ISSUE'));await consumeInboundWhatsApp('m3',f.env);
    f.add('m4',location(7.3,5.3));await consumeInboundWhatsApp('m4',f.env);
    f.add('m5',location(7.4,5.4));await consumeInboundWhatsApp('m5',f.env);
    assert.deepEqual(f.pins.map(pin=>pin.label),['centre','boundary','issue','boundary']);
    assert.equal(f.pins[2].label_source,'agent');
  }finally{f.restore();}
});

test('pre-label is one-shot and clears on a photo; photo is processed normally',async()=>{
  const f=whatsappEnv();
  try{
    f.add('m1',text('BOUNDARY'));await consumeInboundWhatsApp('m1',f.env);
    assert.equal(JSON.parse(f.session.context_json).pending_location_label,'boundary');
    f.add('m2',{type:'image',image:{id:'media-a',caption:'WIDE'}});await consumeInboundWhatsApp('m2',f.env);
    assert.equal(f.files.length,1);assert.equal(f.files[0].category,'wide');
    assert.equal(JSON.parse(f.session.context_json).pending_location_label,undefined);
    f.add('m3',location(7.1,5.1));await consumeInboundWhatsApp('m3',f.env);
    assert.equal(f.pins[0].label,'centre');
  }finally{f.restore();}
});

test('post-pin 1/2/3 labels the pin, while photo, note, and DONE continue normally',async()=>{
  const f=whatsappEnv();
  try{
    f.add('m1',location(7.1,5.1));await consumeInboundWhatsApp('m1',f.env);
    f.add('m2',text('3'));await consumeInboundWhatsApp('m2',f.env);
    assert.equal(f.pins[0].label,'issue');
    f.add('m3',location(7.2,5.2));await consumeInboundWhatsApp('m3',f.env);
    f.add('m4',{type:'image',image:{id:'media-a',caption:'CROP'}});await consumeInboundWhatsApp('m4',f.env);
    assert.equal(f.files.at(-1).category,'crop');
    f.add('m5',text('north field looks healthy'));await consumeInboundWhatsApp('m5',f.env);
    assert.equal(f.notes.at(-1),'north field looks healthy');
    f.add('m6',text('DONE'));await consumeInboundWhatsApp('m6',f.env);
    assert.equal(f.session.state,'reviewing_submission');
    assert.equal(f.sent.at(-1).includes('Check before sending'),true);
  }finally{f.restore();}
});

test('post-pin quick label 1 maps CENTRE and 2 maps BOUNDARY',async()=>{
  for(const [number,label] of [['1','centre'],['2','boundary']] as const){
    const f=whatsappEnv();
    try{f.add(`pin-${number}`,location(7.1,5.1));await consumeInboundWhatsApp(`pin-${number}`,f.env);f.add(`label-${number}`,text(number));await consumeInboundWhatsApp(`label-${number}`,f.env);assert.equal(f.pins[0].label,label);}
    finally{f.restore();}
  }
});

test('pending pre-label clears on note, DONE, and MENU without swallowing those messages',async()=>{
  const note=whatsappEnv();
  try{note.add('n1',text('ISSUE'));await consumeInboundWhatsApp('n1',note.env);note.add('n2',text('crop looks healthy'));await consumeInboundWhatsApp('n2',note.env);assert.equal(JSON.parse(note.session.context_json).pending_location_label,undefined);assert.equal(note.notes.at(-1),'crop looks healthy');}
  finally{note.restore();}
  const done=whatsappEnv();
  try{done.add('d1',text('BOUNDARY'));await consumeInboundWhatsApp('d1',done.env);done.add('d2',text('DONE'));await consumeInboundWhatsApp('d2',done.env);assert.equal(JSON.parse(done.session.context_json).pending_location_label,undefined);assert.equal(done.session.state,'reviewing_submission');}
  finally{done.restore();}
  const menu=whatsappEnv();
  try{menu.add('u1',text('ISSUE'));await consumeInboundWhatsApp('u1',menu.env);menu.add('u2',text('MENU'));await consumeInboundWhatsApp('u2',menu.env);assert.equal(JSON.parse(menu.session.context_json).pending_location_label,undefined);assert.ok(menu.sent.at(-1).includes('open farm visit'));}
  finally{menu.restore();}
  const send=whatsappEnv({session:{state:'reviewing_submission',context_json:'{"pending_location_label":"issue"}'}});
  try{send.add('s2',text('SEND'));await consumeInboundWhatsApp('s2',send.env);assert.equal(JSON.parse(send.session.context_json).pending_location_label,undefined);assert.ok(send.sent.at(-1).includes('cannot submit yet'));}
  finally{send.restore();}
});

test('session expiry clears pending label and visit context',async()=>{
  const f=whatsappEnv({session:{expires_at:new Date(Date.now()-1000).toISOString(),context_json:'{"pending_location_label":"issue"}'}});
  try{
    f.add('expired',text('MENU'));await consumeInboundWhatsApp('expired',f.env);
    assert.equal(f.session.state,'idle');assert.equal(f.session.visit_id,null);assert.equal(f.session.context_json,'{}');assert.equal(f.pins.length,0);
  }finally{f.restore();}
});

test('duplicate webhook and duplicate media are idempotent',async()=>{
  const f=whatsappEnv();
  try{
    f.add('same-message',{type:'image',image:{id:'media-a',caption:'WIDE'}});
    await consumeInboundWhatsApp('same-message',f.env);
    await consumeInboundWhatsApp('same-message',f.env);
    f.add('different-message',{type:'image',image:{id:'media-a',caption:'WIDE'}});
    await consumeInboundWhatsApp('different-message',f.env);
    assert.equal(f.files.length,1);
    assert.equal(f.objects.size,1);
    assert.ok(f.sent.some(message=>message.includes('already saved')));
  }finally{f.restore();}
});

test('photo before farmer/task confirmation is rejected without storing evidence',async()=>{
  const f=whatsappEnv({session:{state:'confirming_farmer_plot',visit_id:null,package_id:null}});
  try{
    f.add('early-photo',{type:'image',image:{id:'media-a',caption:'WIDE'}});
    await consumeInboundWhatsApp('early-photo',f.env);
    assert.equal(f.files.length,0);
    assert.ok(f.sent.at(-1).includes('confirm an assigned farmer'));
  }finally{f.restore();}
});

function linkInboundEnv(valid:boolean,code:string){
  let linked=false,consumed=false,sessionCreated=false;
  const message={wa_message_id:'link-message',phone_e164:'+2348012345678',payload_json:JSON.stringify(text(`LINK AGENT ${code}`)),status:'received',received_at:new Date().toISOString()};
  let codeHash='';
  const writes:any[]=[];const reads:any[]=[];
  const db:any={prepare(sql:string){let params:unknown[]=[];return {sql,get params(){return params;},bind(...values:unknown[]){params=values;return this;},async first(){reads.push({sql,params});
    if(sql.includes("UPDATE whatsapp_messages SET status='processing'")){if(message.status!=='received')return null;message.status='processing';return {id:message.wa_message_id};}
    if(sql.includes('SELECT * FROM whatsapp_messages WHERE wa_message_id=?'))return message;
    if(sql.includes('FROM whatsapp_link_challenges c JOIN agents'))return valid&&params[0]===codeHash?{id:'challenge-a',agent_id:'agent-a',expires_at:new Date(Date.now()+600000).toISOString(),consumed_at:null,phone:'+2348012345678',name:'Agent One',unique_agent_id:'AG-1',profile_json:'{}'}:null;
    if(sql.includes('SELECT active FROM agent_auth_users WHERE agent_id=?'))return {active:1};
    if(sql.includes("FROM whatsapp_identities WHERE phone_e164=? AND status='linked'"))return linked?{agent_id:'agent-a'}:null;
    return null;
  },async run(){writes.push({sql,params});if(sql.includes("UPDATE whatsapp_messages SET status='processed'"))message.status='processed';return {success:true,meta:{changes:1}};},async all(){return {results:[]};}};},async batch(items:any[]){for(const item of items){writes.push({sql:item.sql,params:item.params});if(item.sql.startsWith('INSERT INTO whatsapp_identities'))linked=true;if(item.sql.startsWith('UPDATE whatsapp_link_challenges'))consumed=true;if(item.sql.startsWith('INSERT INTO whatsapp_sessions'))sessionCreated=true;}return items.map(()=>({success:true,meta:{changes:1}}));}};
  const originalFetch=globalThis.fetch;globalThis.fetch=async()=>Response.json({messages:[{id:'out-link'}]});
  const env:any={DB:db,CONFIG:{async get(){return null;}},AGENT_WHATSAPP_INTAKE_ENABLED:'true',EVIDENCE_SUBMISSION_ENABLED:'true',WHATSAPP_TOKEN:'test',WHATSAPP_API_VERSION:'v27.0',WHATSAPP_PHONE_NUMBER_ID:'phone-id'};
  const setHash=(value:string)=>{codeHash=value;};
  return {env,message,writes,reads,get linked(){return linked;},get consumed(){return consumed;},get sessionCreated(){return sessionCreated;},setHash,restore(){globalThis.fetch=originalFetch;}};
}

test('WhatsApp link challenge approves a matching one-time code and rejects an invalid code',async()=>{
  const code='A1B2C3D4E5F6071829';
  const hash=btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code))))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/g,'');
  const accepted=linkInboundEnv(true,code);accepted.setHash(hash);
  try{
    await consumeInboundWhatsApp('link-message',accepted.env);
    assert.equal(accepted.linked,true,JSON.stringify(accepted.reads));assert.equal(accepted.consumed,true);assert.equal(accepted.sessionCreated,true);
  }finally{accepted.restore();}
  const rejected=linkInboundEnv(false,code);rejected.setHash(hash);
  try{
    await consumeInboundWhatsApp('link-message',rejected.env);
    assert.equal(rejected.linked,false);assert.equal(rejected.consumed,false);assert.equal(rejected.message.status,'processed');
  }finally{rejected.restore();}
});
