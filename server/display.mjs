// Published IDs and inclusions are permanent. Old tickets must still resolve
// after the public collection is hidden. Use new IDs for future editions.
const entries=[
  ['Line Follower',0,'Robotics','Guide an autonomous robot around a winding circuit.'],
  ['Build a Synth',1,'Electronics','Wire an oscillator and shape your own sound.'],
  ['Arena Finals',2,'Esports','Take part in a knockout tournament.'],
  ['PCB Design',1,'Electronics','Route a sensor board and check its connections.'],
  ['Digital Twins',1,'Simulation','Compare a model with real measurements.'],
  ['Agentic AI',1,'Computing','Build a planning loop and test it with a tool.'],
  ['Robo Sumo',0,'Robotics','Build a robot to push an opponent out of the ring.'],
  ['Code Relay',0,'Computing','Solve a sequence of programming challenges.'],
  ['Bridge Lab',0,'Civil','Build a model bridge and test its load limit.'],
  ['Speed Run',2,'Esports','Set your best lap time on the festival circuit.'],
  ['Doubles',2,'Cue sports','Play a best-of-three pool tournament.'],
  ['Blitz',2,'Strategy','Play five-minute rounds of speed chess.'],
  ['Amplified',3,'Live guitars','A live band takes the stage at sunset.'],
  ['Afterglow',3,'Electronic set','A night of synthesisers and lights.'],
  ['Last Light',3,'Encore','One final chorus under the open sky.']
]
const dates=[[12,10],[12,13],[12,16],[13,10],[14,11],[14,14],[13,13],[13,15],[14,9],[13,17],[14,16],[14,18],[12,19],[13,20],[14,21]]
const common={state:'open',fee:100,display:true,venue:'',schedule:''}
const events=entries.map(([title,category,department,description],i)=>{
  const [day,hour]=dates[i]
  const time=Date.UTC(2027,2,day,hour-5,-30)
  return {...common,id:'ex27_event_'+i,category,title:'Demo · '+title,department,
    details:description+' Sample listing. Live checkout charges ₹1.',format:[6,7,10].includes(i)?'Team':'Solo',
    start:new Date(time).toISOString(),end:new Date(time+3600000).toISOString(),
    schedule:day+' Mar · '+hour+':00 IST',venue:['Pentagon','Science Block','Gaming arena','Science parking'][category]}
})
const passes=['Explorer','Maker','All Access'].map((title,i)=>({...common,id:'ex27_pass_'+(i+1),
  title:'Demo · '+title,category:14,details:'Sample festival pass. Live checkout charges ₹1.',
  includes:events.slice(0,[2,5,15][i]).map(e=>e.id),revision:'ex27-v1'}))
export const displayItems=[...events,...passes]
const index=new Map(displayItems.map(e=>[e.id,e]))
export function displayRecord(id,enabled){
  const entry=index.get(id)
  return entry?{...entry,state:enabled?'open':'closed'}:null
}
export const displayContent=[
  {category:11,title:'Festival',start:'2027-03-12T09:00:00+05:30',end:'2027-03-14T23:00:00+05:30'},
  {category:12,title:'Sample accommodation',details:'Room bookings are not open. This is an example notice.'},
  {category:8,title:'Is checkout real?',details:'Yes. In live mode you pay ₹1 per sample event or pass.'},
  {category:9,title:'Sample help desk',details:'Main entrance · 9 AM to 6 PM'}
].map((entry,i)=>({details:'',schedule:'',venue:'',...entry,id:'ex27_info_'+i,state:'closed',fee:0}))
