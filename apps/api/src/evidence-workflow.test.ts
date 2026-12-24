import test from 'node:test';
import assert from 'node:assert/strict';
import { app } from './index.ts';
import { polygonAgreementMetricsM2 } from './field-workflow.ts';

const square=(west:number,south:number,east:number,north:number)=>({type:'Polygon',coordinates:[[[west,south],[east,south],[east,north],[west,north],[west,south]]]});
const modelPolygon=(west:number)=>({type:'FeatureCollection',metadata:{coordinate_system:'OGC:CRS84'},features:[{type:'Feature',properties:{class_name:'cropland',area_m2:12300},geometry:square(west,0,west+0.001,0.001)}]});
function hqLinkEnv(options:{boundary?:boolean;version?:number;farmerId?:string;jobFarmerId?:string;jobPlotId?:string;packageExists?:boolean;modelWest?:number;jobStatus?:string}={}) {
  const writes:Array<{sql:string;params:unknown[]}>=[];
  const track=JSON.stringify(options.boundary===false?null:{type:'LineString',coordinates:[[0,0],[0.001,0],[0.001,0.001],[0,0.001],[0,0]]});
  const db:any={
    prepare(sql:string){let params:unknown[]=[];return {sql,bind(...values:unknown[]){params=values;return this;},async first(){
      if(sql.includes('FROM app_sessions'))return {id:'hq-user',email:'hq@example.invalid',role:'hq'};
      if(sql.includes('FROM agent_sessions')||sql.includes('FROM aggregator_sessions'))return null;
      if(sql.includes('FROM evidence_packages WHERE id=? AND status IN'))return options.packageExists===false?null:{id:params[0],farmer_id:options.farmerId??'farmer-a',plot_id:'plot-a',version:options.version??2,boundary_track_json:options.boundary===false?null:track,status:'submitted'};
      if(sql.includes('FROM analysis_jobs j JOIN plot_evidence'))return options.jobStatus&&options.jobStatus!=='completed'?null:{id:params[0],farmer_id:options.jobFarmerId??'farmer-a',plot_id:options.jobPlotId??'plot-a',status:'completed',request_json:JSON.stringify({plot_geometry:square(-0.002,-0.002,0.004,0.004)}),analysed_area_ha:1.23,class_summary_json:'{"cropland":{"share":1}}',artifacts_json:'{"polygons_geojson":"outputs/model-a/plot-a/job-a/polygons.geojson"}'};
      return null;
    },async run(){writes.push({sql,params});return {success:true,meta:{changes:1}};},async all(){return {results:[]};}};},
    async batch(items:any[]){return Promise.all(items.map(item=>item.run()));}
  };
  return {env:{DB:db,ASSETS:{async get(){const polygon=modelPolygon(options.modelWest??0);return {size:JSON.stringify(polygon).length,async json(){return polygon;}};}},CONFIG:{async get(){return null;}}} as any,writes};
}

test('model link requires matching package version and same farmer/plot',async()=>{
  const wrongVersion=hqLinkEnv({version:4});
  const mismatch=await app.request('/v1/hq/evidence-packages/pkg-a/link-model-job',{method:'POST',headers:{authorization:'Bearer token','content-type':'application/json'},body:JSON.stringify({job_id:'job-a',package_version:3})},wrongVersion.env);
  assert.equal(mismatch.status,409);
  const wrongFarmer=hqLinkEnv({farmerId:'farmer-b'});
  const response=await app.request('/v1/hq/evidence-packages/pkg-a/link-model-job',{method:'POST',headers:{authorization:'Bearer token','content-type':'application/json'},body:JSON.stringify({job_id:'job-a',package_version:2})},wrongFarmer.env);
  assert.equal(response.status,422);
  assert.equal(wrongFarmer.writes.length,0);
  const wrongPlot=hqLinkEnv({jobPlotId:'plot-b'});
  const plotMismatch=await app.request('/v1/hq/evidence-packages/pkg-a/link-model-job',{method:'POST',headers:{authorization:'Bearer token','content-type':'application/json'},body:JSON.stringify({job_id:'job-a',package_version:2})},wrongPlot.env);
  assert.equal(plotMismatch.status,422);
  const wrongJobFarmer=hqLinkEnv({jobFarmerId:'farmer-b'});
  const farmerMismatch=await app.request('/v1/hq/evidence-packages/pkg-a/link-model-job',{method:'POST',headers:{authorization:'Bearer token','content-type':'application/json'},body:JSON.stringify({job_id:'job-a',package_version:2})},wrongJobFarmer.env);
  assert.equal(farmerMismatch.status,422);
  const missingPackage=hqLinkEnv({packageExists:false});
  const packageMismatch=await app.request('/v1/hq/evidence-packages/missing/link-model-job',{method:'POST',headers:{authorization:'Bearer token','content-type':'application/json'},body:JSON.stringify({job_id:'job-a',package_version:2})},missingPackage.env);
  assert.equal(packageMismatch.status,404);
  const incomplete=hqLinkEnv({jobStatus:'queued'});
  const incompleteJob=await app.request('/v1/hq/evidence-packages/pkg-a/link-model-job',{method:'POST',headers:{authorization:'Bearer token','content-type':'application/json'},body:JSON.stringify({job_id:'job-a',package_version:2})},incomplete.env);
  assert.equal(incompleteJob.status,404);
});

test('matching overlapping track and completed model store intersection and combined status',async()=>{
  const fixture=hqLinkEnv();
  const response=await app.request('/v1/hq/evidence-packages/pkg-a/link-model-job',{method:'POST',headers:{authorization:'Bearer token','content-type':'application/json'},body:JSON.stringify({job_id:'job-a',package_version:2})},fixture.env);
  assert.equal(response.status,200);
  const body=await response.json() as any;
  assert.equal(body.polygon_status,'combined_reviewed');
  assert.ok(body.overlap_area_m2>0);
  assert.ok(body.overlap_ratio>=0.5);
  assert.ok(body.agreement_metrics.model_area_m2>0);
  assert.ok(body.agreement_metrics.walked_boundary_area_m2>0);
  assert.ok(body.agreement_metrics.intersection_area_m2>0);
  assert.ok(body.agreement_metrics.union_area_m2>=body.agreement_metrics.model_area_m2);
  assert.ok(body.agreement_metrics.intersection_over_union>=0.5);
  assert.ok(body.agreement_metrics.model_containment_ratio>=0.5);
  assert.ok(body.agreement_metrics.walked_boundary_containment_ratio>=0.5);
  assert.ok(body.agreement_metrics.area_ratio>=0.5);
  assert.ok(body.overlap_ratio>=0.99);
  const update=fixture.writes.find(row=>row.sql.startsWith('UPDATE evidence_packages SET model_job_id'));
  assert.ok(update);
  assert.equal(update.params[1],'combined_reviewed');
  assert.equal(update.params[8],null);
});

test('polygon agreement rejects either direction of containment and accepts similar-area overlap',()=>{
  const unit=square(0,0,0.001,0.001);
  const small=square(0.0004,0.0004,0.0006,0.0006);
  const large=square(-0.001,-0.001,0.002,0.002);
  const smallInsideLarge=polygonAgreementMetricsM2(small,large)!;
  assert.ok(smallInsideLarge);
  assert.ok(smallInsideLarge.model_containment_ratio>0.99);
  assert.ok(smallInsideLarge.walked_boundary_containment_ratio<0.1);
  assert.ok(smallInsideLarge.intersection_over_union<0.5);
  assert.ok(smallInsideLarge.area_ratio<0.5);
  const largeContainsSmall=polygonAgreementMetricsM2(large,small)!;
  assert.ok(largeContainsSmall);
  assert.ok(largeContainsSmall.model_containment_ratio<0.1);
  assert.ok(largeContainsSmall.walked_boundary_containment_ratio>0.99);
  assert.ok(largeContainsSmall.intersection_over_union<0.5);
  assert.ok(largeContainsSmall.area_ratio<0.5);
  const overlapping=polygonAgreementMetricsM2(unit,square(0.0002,0,0.0012,0.001))!;
  assert.ok(overlapping);
  assert.ok(overlapping.intersection_over_union>=0.5);
  assert.ok(overlapping.model_containment_ratio>=0.5);
  assert.ok(overlapping.walked_boundary_containment_ratio>=0.5);
  assert.ok(overlapping.area_ratio>=0.5);
});

test('non-overlapping model stores spatial_mismatch and is not marked combined',async()=>{
  const fixture=hqLinkEnv({modelWest:0.002});
  const response=await app.request('/v1/hq/evidence-packages/pkg-a/link-model-job',{method:'POST',headers:{authorization:'Bearer token','content-type':'application/json'},body:JSON.stringify({job_id:'job-a',package_version:2})},fixture.env);
  assert.equal(response.status,422);
  const body=await response.json() as any;
  assert.equal(body.spatial_warning,'spatial_mismatch');
  assert.equal(body.polygon_status,'model_polygon_reviewed');
  const update=fixture.writes.find(row=>row.sql.startsWith('UPDATE evidence_packages SET model_job_id'));
  assert.equal(update?.params[8],'spatial_mismatch');
});

test('completed GreenScape-only job stores model polygon and class percentages',async()=>{
  const fixture=hqLinkEnv({boundary:false});
  const response=await app.request('/v1/hq/evidence-packages/pkg-a/link-model-job',{method:'POST',headers:{authorization:'Bearer token','content-type':'application/json'},body:JSON.stringify({job_id:'job-a',package_version:2})},fixture.env);
  assert.equal(response.status,200);
  const body=await response.json() as any;
  assert.equal(body.polygon_status,'model_polygon_reviewed');
  assert.equal(body.class_percentages.cropland,100);
  const update=fixture.writes.find(row=>row.sql.startsWith('UPDATE evidence_packages SET model_job_id'));
  assert.equal(update?.params[1],'model_polygon_reviewed');
  const running=hqLinkEnv({boundary:false,jobStatus:'running'});
  const rejected=await app.request('/v1/hq/evidence-packages/pkg-a/link-model-job',{method:'POST',headers:{authorization:'Bearer token','content-type':'application/json'},body:JSON.stringify({job_id:'job-a',package_version:2})},running.env);
  assert.equal(rejected.status,404);
});

function pinEnv(role:'agent'|'hq',options:{packageStatus?:string;activePackageId?:string;pinPackageId?:string}={}) {
  const writes:Array<{sql:string;params:unknown[]}>=[];
  const db:any={prepare(sql:string){let params:unknown[]=[];return {sql,get params(){return params;},bind(...values:unknown[]){params=values;return this;},async first(){
    if(sql.includes('FROM app_sessions'))return role==='hq'?{id:'hq-user',email:'hq@example.invalid',role:'hq'}:null;
    if(sql.includes('FROM agent_sessions'))return role==='agent'?{id:'agent-user',email:'agent@example.invalid',role:'agent',agent_id:'agent-a'}:null;
    if(sql.includes('FROM aggregator_sessions'))return null;
    if(sql.includes('FROM visit_location_pins p JOIN evidence_packages'))return {id:'pin-a',package_id:options.pinPackageId??'pkg-a',agent_id:'agent-a',label:'centre',label_source:'default',package_status:options.packageStatus??'draft',active_package_id:options.activePackageId??'pkg-a'};
    return null;
  },async run(){writes.push({sql,params});return {success:true,meta:{changes:1}};}};}};
  return {env:{DB:db} as any,writes};
}

test('agent labels only an owned active draft pin; old-version pins are immutable',async()=>{
  const active=pinEnv('agent');
  const ok=await app.request('/v1/field-visits/visit-a/location-pins/pin-a/label',{method:'PATCH',headers:{authorization:'Bearer token','content-type':'application/json'},body:JSON.stringify({label:'issue'})},active.env);
  assert.equal(ok.status,200);
  assert.ok(active.writes.some(row=>row.sql.startsWith('UPDATE visit_location_pins')));
  const old=pinEnv('agent',{packageStatus:'sent_back',activePackageId:'pkg-b'});
  const denied=await app.request('/v1/field-visits/visit-a/location-pins/pin-a/label',{method:'PATCH',headers:{authorization:'Bearer token','content-type':'application/json'},body:JSON.stringify({label:'boundary'})},old.env);
  assert.equal(denied.status,403);
  assert.equal(old.writes.some(row=>row.sql.startsWith('UPDATE visit_location_pins')),false);
});

test('Main Office correction requires reason and writes old/new label audit',async()=>{
  const fixture=pinEnv('hq');
  const denied=await app.request('/v1/field-visits/visit-a/location-pins/pin-a/label',{method:'PATCH',headers:{authorization:'Bearer token','content-type':'application/json'},body:JSON.stringify({label:'boundary'})},fixture.env);
  assert.equal(denied.status,422);
  const accepted=await app.request('/v1/field-visits/visit-a/location-pins/pin-a/label',{method:'PATCH',headers:{authorization:'Bearer token','content-type':'application/json'},body:JSON.stringify({label:'boundary',reason:'Corrected after field review'})},fixture.env);
  assert.equal(accepted.status,200);
  const audit=fixture.writes.find(row=>row.sql.includes('INSERT INTO audit_events'));
  assert.ok(audit);
  assert.ok(String(audit.params.at(-1)).includes('previous_label'));
  assert.ok(String(audit.params.at(-1)).includes('Corrected after field review'));
});

function acceptEnv(){
  const state:any={packageStatus:'submitted',task:null,card:null,outbox:null,cardUpdates:0,taskRows:0,notificationSyncRows:0,notificationJobs:0};
  const packageRow:any={id:'pkg-a',visit_id:'visit-a',agent_id:'agent-a',farmer_id:'farmer-a',plot_id:'plot-a',task_ref:'task-old',version:3,status:'submitted',area_estimate_ha:2,area_method:'walked_boundary_track_geodesic_estimate',polygon_status:'walked_polygon',polygon_geojson:'{}',boundary_track_json:'{}',walked_area_ha:2,class_percentages_json:null,overlap_area_m2:null,overlap_ratio:null,spatial_warning:null,agent_name:'Agent One',unique_agent_id:'AG-1',declared_crop:'maize'};
  const db:any={prepare(sql:string){let params:unknown[]=[];return {sql,get params(){return params;},bind(...values:unknown[]){params=values;return this;},async first(){
    if(sql.includes('FROM app_sessions'))return {id:'hq-user',email:'hq@example.invalid',role:'hq'};
    if(sql.includes('FROM agent_sessions')||sql.includes('FROM aggregator_sessions'))return null;
    if(sql.includes('FROM evidence_packages ep JOIN agents'))return ['submitted','accepted'].includes(state.packageStatus)?{...packageRow,status:state.packageStatus}:null;
    if(sql.includes('SELECT id,value_json FROM app_records WHERE idempotency_key=?'))return state.task?{id:state.task.id,value_json:state.task.value_json}:null;
    if(sql.includes('SELECT next_task_ref FROM farm_record_cards'))return state.card?{next_task_ref:state.card.next_task_ref}:null;
    if(sql.includes('FROM evidence_decision_outbox WHERE package_id=? AND decision=?'))return state.outbox;
    if(sql.includes('FROM evidence_decision_outbox WHERE package_id=? AND decision=\'accepted\''))return state.outbox;
    if(sql.includes("FROM whatsapp_identities WHERE agent_id=? AND status='linked'"))return null;
    return null;
  },async run(){
    if(sql.startsWith('INSERT INTO app_records')){if(!state.task){state.task={id:params[1],value_json:params[2]};state.taskRows++;}}
    else if(sql.startsWith('UPDATE evidence_decision_outbox SET status=')){if(state.outbox){if(params.length===1){state.outbox.status='queued';state.outbox.result_code='queued';}else{state.outbox.status=params[0];state.outbox.result_code=params[1];}}}
    else if(sql.startsWith('INSERT INTO sync_events'))state.notificationSyncRows++;
    return {success:true,meta:{changes:1}};
  }};},async batch(items:any[]){const results=[];for(const item of items){let params=item.params||[];let result:any={success:true,meta:{changes:0},results:[]};
    if(item.sql.startsWith('INSERT INTO evidence_decision_outbox')){if(!state.outbox){state.outbox={id:params[0],package_id:params[1],decision:'accepted',task_id:params[2],agent_id:params[3],message_text:params[4],status:'pending',result_code:null};result={success:true,meta:{changes:1},results:[{id:params[0]}]};}}
    else if(item.sql.startsWith('UPDATE evidence_packages SET status=\'accepted\'')){if(state.outbox?.id===params[1]){state.packageStatus='accepted';result.meta.changes=1;}}
    else if(item.sql.startsWith('INSERT INTO farm_record_cards')){if(state.outbox?.id===params[16]){state.card={next_task_ref:params[12]};state.cardUpdates++;result.meta.changes=1;}}
    results.push(result);
  }return results;}};
  return {state,env:{DB:db,CONFIG:{async get(){return null;}},WHATSAPP_QUEUE:{async send(){state.notificationJobs++;}},NOTIFICATIONS_ENABLED:'true'} as any};
}

test('sequential and concurrent accept return one next task, one card update, one notification decision',async()=>{
  const fixture=acceptEnv();
  const send=()=>app.request('/v1/hq/evidence-packages/pkg-a/review',{method:'POST',headers:{authorization:'Bearer token','content-type':'application/json'},body:JSON.stringify({decision:'accept',next_task_type:'growth_check',next_task_due:'2027-01-10'})},fixture.env);
  const responses=await Promise.all([send(),send()]);
  const bodies=await Promise.all(responses.map(response=>response.json() as Promise<any>));
  assert.deepEqual(responses.map(response=>response.status),[200,200]);
  assert.equal(bodies[0].next_task_ref,bodies[1].next_task_ref);
  assert.equal(bodies[0].notification,bodies[1].notification);
  assert.equal(fixture.state.packageStatus,'accepted');
  assert.equal(fixture.state.taskRows,1);
  assert.equal(fixture.state.cardUpdates,1);
  assert.equal(fixture.state.notificationJobs,1);
  const replay=await send();const replayBody=await replay.json() as any;
  assert.equal(replay.status,200);assert.equal(replayBody.next_task_ref,bodies[0].next_task_ref);
  assert.equal(fixture.state.cardUpdates,1);assert.equal(fixture.state.notificationJobs,1);
});

function agentRouteEnv(options:{agentId?:string;farmerAgentId?:string;plotAgentId?:string;taskAgentId?:string;packageNote?:string}={}){
  const writes:Array<{sql:string;params:unknown[]}>=[];
  const db:any={prepare(sql:string){let params:unknown[]=[];return {sql,get params(){return params;},bind(...values:unknown[]){params=values;return this;},async first(){
    if(sql.includes('FROM app_sessions'))return null;
    if(sql.includes('FROM agent_sessions'))return {id:'agent-user',email:'agent@example.invalid',role:'agent',agent_id:options.agentId??'agent-a'};
    if(sql.includes('FROM aggregator_sessions'))return null;
    if(sql.includes('SELECT id,name,unique_agent_id FROM agents'))return {id:options.agentId??'agent-a',name:'Agent One',unique_agent_id:'AG-1'};
    if(sql.includes('SELECT id,agent_id,name,profile_json FROM farmers'))return {id:'farmer-a',agent_id:options.farmerAgentId??'agent-a',name:'Private Farmer',profile_json:'{}'};
    if(sql.includes('SELECT id,farmer_id,agent_id FROM plots'))return {id:'plot-a',farmer_id:'farmer-a',agent_id:options.plotAgentId??'agent-a'};
    if(sql.includes("SELECT id,value_json FROM app_records WHERE collection='tasks'"))return {id:'task-a',value_json:JSON.stringify({agentId:options.taskAgentId??'AG-1',farmerId:'farmer-a',plotId:'plot-a',title:'Walk farm'})};
    if(sql.includes("FROM field_visits WHERE id=? AND state='in_progress'"))return {id:'visit-a',agent_id:options.agentId??'agent-a'};
    if(sql.includes("SELECT * FROM evidence_packages WHERE visit_id=? AND status='draft'"))return {id:'pkg-a',note:options.packageNote??'field note',note_skipped:0,boundary_track_json:null,location_exception_reason:null,submission_exception:null,polygon_status:'not_measured'};
    if(sql.includes("FROM evidence_packages WHERE visit_id=? AND status='draft'"))return {id:'pkg-a',model_job_id:null};
    if(sql.includes('SELECT COUNT(*) AS count FROM visit_location_pins WHERE package_id=?'))return {count:1};
    if(sql.includes('FROM evidence_packages WHERE id=?'))return {id:'pkg-a',note:options.packageNote??'field note',note_skipped:0,boundary_track_json:null,location_exception_reason:null,submission_exception:null,polygon_status:'not_measured'};
    return null;
  },async run(){writes.push({sql,params});return {success:true,meta:{changes:1}};},async all(){if(sql.includes('SELECT category,COUNT(*) AS count FROM evidence_files'))return {results:[{category:'wide',count:1},{category:'crop',count:1},{category:'boundary',count:1}]};return {results:[]};}};},async batch(items:any[]){for(const item of items)await item.run();return items.map(()=>({success:true,meta:{changes:1}}));}};
  return {env:{DB:db,CONFIG:{async get(){return null;}},EVIDENCE_SUBMISSION_ENABLED:'true'} as any,writes};
}

test('wrong agent/task/farmer/plot scope is rejected before a visit is created',async()=>{
  for(const fixture of [agentRouteEnv({taskAgentId:'AG-2'}),agentRouteEnv({farmerAgentId:'agent-b'}),agentRouteEnv({plotAgentId:'agent-b'})]){
    const response=await app.request('/v1/agent/visits',{method:'POST',headers:{authorization:'Bearer token','content-type':'application/json'},body:JSON.stringify({task_ref:'task-a',farmer_id:'farmer-a',plot_id:'plot-a'})},fixture.env);
    assert.equal(response.status,403);
    assert.equal(fixture.writes.some(row=>row.sql.startsWith('INSERT INTO field_visits')),false);
  }
});

test('boundary-only response has walked estimate and no class percentages',async()=>{
  const fixture=agentRouteEnv();
  const response=await app.request('/v1/agent/visits/visit-a/boundary-track',{method:'PUT',headers:{authorization:'Bearer token','content-type':'application/json'},body:JSON.stringify({track:square(7,5,7.001,5.001)})},fixture.env);
  assert.equal(response.status,200);
  const body=await response.json() as any;
  assert.equal(body.polygon_status,'walked_polygon');
  assert.equal(body.class_percentages,null);
  assert.ok(body.area_estimate_ha>0);
});

test('photos and pins without track submit as not_measured',async()=>{
  const fixture=agentRouteEnv();
  const response=await app.request('/v1/agent/visits/visit-a/submit',{method:'POST',headers:{authorization:'Bearer token','content-type':'application/json'},body:'{}'},fixture.env);
  assert.equal(response.status,202);
  const body=await response.json() as any;
  assert.equal(body.polygon_status,'not_measured');
  const update=fixture.writes.find(row=>row.sql.startsWith('UPDATE evidence_packages SET status='));
  assert.equal(update?.params[3],'not_measured');
});

test('manual estimate rejects agents and missing reason; Main Office audit records reason',async()=>{
  const agent=agentRouteEnv();
  const denied=await app.request('/v1/hq/evidence-packages/pkg-a/manual-estimate',{method:'POST',headers:{authorization:'Bearer token','content-type':'application/json'},body:JSON.stringify({area_estimate_ha:2,area_method:'manual map',reason:'Verified with farmer'})},agent.env);
  assert.equal(denied.status,401);
  const hqWrites:any[]=[];
  const hqDb:any={prepare(sql:string){let params:unknown[]=[];return {sql,bind(...values:unknown[]){params=values;return this;},async first(){if(sql.includes('FROM app_sessions'))return {id:'hq-user',email:'hq@example.invalid',role:'hq'};if(sql.includes('FROM agent_sessions')||sql.includes('FROM aggregator_sessions'))return null;if(sql.includes('SELECT id,status FROM evidence_packages'))return {id:'pkg-a',status:'submitted'};return null;},async run(){hqWrites.push({sql,params});return {success:true,meta:{changes:1},params};}};}};
  const hqEnv={DB:hqDb} as any;
  const noReason=await app.request('/v1/hq/evidence-packages/pkg-a/manual-estimate',{method:'POST',headers:{authorization:'Bearer token','content-type':'application/json'},body:JSON.stringify({area_estimate_ha:2,area_method:'manual map',reason:'short'})},hqEnv);
  assert.equal(noReason.status,400);
  const accepted=await app.request('/v1/hq/evidence-packages/pkg-a/manual-estimate',{method:'POST',headers:{authorization:'Bearer token','content-type':'application/json'},body:JSON.stringify({area_estimate_ha:2,area_method:'manual map',reason:'Verified with farmer and map'})},hqEnv);
  assert.equal(accepted.status,200);
  const audit=hqWrites.find(row=>row.sql.includes('INSERT INTO audit_events'));
  assert.ok(audit);assert.ok(String(audit.params.at(-1)).includes('Verified with farmer and map'));
});

test('correction starts a new immutable package version and copies pin/file rows',async()=>{
  const statements:any[]=[];
  const db:any={prepare(sql:string){let params:unknown[]=[];return {sql,get params(){return params;},bind(...values:unknown[]){params=values;return this;},async first(){
    if(sql.includes('FROM app_sessions'))return null;
    if(sql.includes('FROM agent_sessions'))return {id:'agent-user',email:'agent@example.invalid',role:'agent',agent_id:'agent-a'};
    if(sql.includes('FROM aggregator_sessions'))return null;
    if(sql.includes("FROM evidence_packages WHERE id=? AND status='sent_back'"))return {id:'pkg-old',visit_id:'visit-a',agent_id:'agent-a',farmer_id:'farmer-a',plot_id:'plot-a',task_ref:'task-a',version:1,note:'old note',note_skipped:0,location_exception_reason:null,boundary_track_json:'{}',walked_area_ha:1,polygon_status:'walked_polygon',polygon_geojson:'{}',area_estimate_ha:1,area_method:'walked',class_percentages_json:null,model_job_id:null};
    return null;
  },async run(){statements.push({sql,params});return {success:true,meta:{changes:1}};},async all(){if(sql.includes('FROM visit_location_pins WHERE package_id=?'))return {results:[{id:'pin-old',visit_id:'visit-a',package_id:'pkg-old',agent_id:'agent-a',farmer_id:'farmer-a',plot_id:'plot-a',longitude:7,latitude:5,label:'centre',label_source:'default',captured_at:'2026-12-24T00:00:00Z'}]};if(sql.includes('FROM evidence_files WHERE package_id=?'))return {results:[{id:'file-old',visit_id:'visit-a',agent_id:'agent-a',farmer_id:'farmer-a',plot_id:'plot-a',category:'wide',storage_key:'evidence/private.jpg',sha256:'abc',byte_size:100,content_type:'image/jpeg',source:'whatsapp',wa_media_id:'media-a',captured_at:null,status:'stored'}]};return {results:[]};}};},async batch(items:any[]){for(const item of items){statements.push({sql:item.sql,params:item.params});}return items.map(()=>({success:true,meta:{changes:1}}));}};
  const response=await app.request('/v1/agent/evidence-packages/pkg-old/continue-correction',{method:'POST',headers:{authorization:'Bearer token','content-type':'application/json'},body:'{}'},{DB:db,CONFIG:{async get(){return null;}},EVIDENCE_SUBMISSION_ENABLED:'true'} as any);
  assert.equal(response.status,201);
  const body=await response.json() as any;assert.equal(body.version,2);assert.equal(body.inherited_pins,1);assert.equal(body.inherited_files,1);
  const packageInsert=statements.find(row=>row.sql.startsWith('INSERT INTO evidence_packages'));
  assert.equal(packageInsert.params[6],2);assert.equal(packageInsert.params[7],'pkg-old');
  assert.ok(statements.some(row=>row.sql.startsWith('INSERT INTO visit_location_pins')));
  assert.ok(statements.some(row=>row.sql.startsWith('INSERT INTO evidence_files')));
  assert.equal(statements.some(row=>row.sql.startsWith('UPDATE visit_location_pins')),false);
  assert.equal(statements.some(row=>row.sql.startsWith('UPDATE evidence_files')),false);
});

test('deferred farmer private routes and MFA verification route are absent',async()=>{
  const env={DB:{prepare(){throw new Error('removed routes must not query D1');}}} as any;
  for(const [path,method] of [['/farmer/dashboard','GET'],['/auth/farmer/otp/request','POST'],['/auth/farmer/otp/verify','POST'],['/auth/mfa/verify','POST']] as const){
    const response=await app.request(path,{method,headers:{'content-type':'application/json'},body:method==='POST'?'{}':undefined},env);
    assert.equal(response.status,404,path);
  }
});

test('HQ and agent password login no longer requires MFA schema',async()=>{
  const password='correct horse battery staple';
  const salt=new Uint8Array(16).fill(7);
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
  const hash=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:100000},key,256));
  const b64=(value:Uint8Array)=>btoa(String.fromCharCode(...value)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/g,'');
  for(const role of ['hq','agent'] as const){
    const statements:string[]=[];
    const user={id:`${role}-user`,email:`${role}@example.invalid`,role,password_salt:b64(salt),password_hash:b64(hash),active:1,agent_id:role==='agent'?'agent-a':undefined};
    const db:any={prepare(sql:string){return {sql,bind(){return this;},async first(){statements.push(sql);if(sql.includes('FROM app_login_attempts'))return null;if(role==='hq'&&sql.includes('FROM app_users WHERE email=?'))return user;if(role==='agent'&&sql.includes('FROM agent_auth_users WHERE email=?'))return user;return null;},async run(){statements.push(sql);return {success:true,meta:{changes:1}};}};},async batch(items:any[]){return Promise.all(items.map(item=>item.run()));}};
    const response=await app.request('/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:user.email,password,session_mode:'cookie'})},{DB:db} as any);
    assert.equal(response.status,200,role);
    assert.equal((await response.json() as any).user.role,role);
    assert.ok(statements.some(sql=>sql.includes(`INSERT INTO ${role==='hq'?'app_sessions':'agent_sessions'}`)));
    assert.equal(statements.some(sql=>/mfa_/i.test(sql)),false);
  }
});

test('Main Office farmer approval still creates the farmer and verifies the application without farmer auth',async()=>{
  const statements:string[]=[];
  const db:any={prepare(sql:string){return {sql,bind(){return this;},async first(){if(sql.includes('FROM app_sessions'))return {id:'hq-user',email:'hq@example.invalid',role:'hq'};if(sql.includes('FROM agent_sessions')||sql.includes('FROM aggregator_sessions'))return null;if(sql.includes('FROM farmer_applications WHERE id=?'))return {id:'application-a',status:'pending',agent_id:null,profile_json:JSON.stringify({name:'Test Farmer',phone:'+2348012345678',village:'Awomukwu',lga:'Ikwuano',state:'Abia',crop:'rice'})};return null;},async run(){statements.push(sql);return {success:true,meta:{changes:1}};}};},async batch(items:any[]){for(const item of items)statements.push(item.sql);return items.map(()=>({success:true,meta:{changes:1}}));}};
  const response=await app.request('/v1/farmer-applications/application-a/review',{method:'POST',headers:{authorization:'Bearer hq-token','content-type':'application/json'},body:JSON.stringify({decision:'approve',checks:{contact_reviewed:true,consent_confirmed:true,location_recorded:true}})},{DB:db} as any);
  assert.equal(response.status,200);
  assert.ok(statements.some(sql=>sql.startsWith('INSERT INTO farmers(')));
  assert.ok(statements.some(sql=>sql.startsWith('UPDATE farmer_applications')));
  assert.equal(statements.some(sql=>/farmer_auth|farmer_sessions/i.test(sql)),false);
});
