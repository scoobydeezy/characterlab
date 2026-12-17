// R15. Read-only thought experiment on remembered percepts. Tokens are
// observer-side track IDs, never world object IDs. '.' is observed empty.
// '?' is no reading. A hidden object has no token in the input.
export const replay='characterlab/sightingReplay/1',indexed='characterlab/sightingWindow/1',
    decoder='unusualCount/1';
type Method=typeof replay|typeof indexed;
type Walk={place:string;seen:string};
type Query={place:string;past:Walk[];seen:string};
type Ref=[string,number];
const bird=(s:string)=>s!=='.'&&s!=='?';
const width=4;
const order=(a:Ref,b:Ref)=>a[1]-b[1];
type Cost={pastReads:number;currentReads:number;comparisons:number;peakKeys:number;rebuild:number};
type Prior={walk:number;count:number};
function countPast(x:Query,cost:Cost):Prior[]{
    const out:Prior[]=[];
    for(const [walk,p] of x.past.entries()){
        if(p.place!==x.place||p.seen.length!==width||p.seen.includes('?'))continue;
        cost.pastReads+=width;
        out.push({walk,count:new Set([...p.seen].filter(bird)).size});
    }
    return out;
}
// The diagnostic is a strict new high relative to the complete walks
// available before this walk. Never use a future walk to score this one.
function view(at:number,prior:Prior[],support:Ref[],cost:Cost){
    const count=support.length;
    cost.comparisons+=prior.length;
    const tail=prior.filter(p=>p.count>=count).map(p=>p.walk);
    return {at,count,support,tail,unusual:prior.length?tail.length===0:null};
}
export function sightings(method:Method,x:Query,split=0){
    if(![indexed,replay].includes(method)||split<0||split>=x.seen.length)throw Error('bad query');
    const cost:Cost={pastReads:0,currentReads:0,comparisons:0,peakKeys:0,rebuild:0};
    let prior:Prior[]=[],last=new Map<string,number>();
    const rows:ReturnType<typeof view>[]=[];
    function observe(token:string,t:number){
        for(const [id,when] of last)if(t-when>=width)last.delete(id);
        if(bird(token))last.set(token,t);
        cost.peakKeys=Math.max(cost.peakKeys,last.size);
    }
    for(let t=1;t<=x.seen.length;t++){
        if(method===replay){
            prior=countPast(x,cost);
            const left=Math.max(0,t-width),ticks=x.seen.slice(left,t);
            cost.currentReads+=ticks.length;
            const support:Ref[]=[];
            for(let i=0;i<ticks.length;i++)if(bird(ticks[i])&&ticks.lastIndexOf(ticks[i])===i)
                support.push([ticks[i],left+i+1]);
            rows.push(view(t,prior,support,cost));
        }else{
            if(t===1||t===split+1){
                // Rebuild from the authorized archive. No anomaly score in the save.
                const saved:Query=JSON.parse(JSON.stringify({...x,seen:x.seen.slice(0,t-1)}));
                last=new Map();
                prior=countPast(saved,cost);
                for(let i=Math.max(0,saved.seen.length-width);i<saved.seen.length;i++){
                    observe(saved.seen[i],i+1);
                    cost.rebuild++;
                }
            }
            cost.currentReads++;
            observe(x.seen[t-1],t);
            rows.push(view(t,prior,[...last.entries()].sort(order),cost));
        }
    }
    return {decoded:{prior,rows,first:rows.find(r=>r.unusual)?.at??null},cost};
}
const make=(place:string,...counts:number[])=>counts.map(n=>({place,seen:'abcd'.slice(0,n).padEnd(4,'.')}));
const street=make('street',0,1,1,2),park=make('park',3,3,4,4);
const missing={place:'street',seen:'????'};
export const samples:Record<string,Query>={
    street:{place:'street',past:[...street,...park],seen:'abcd'},
    park:{place:'park',past:[...street,...park],seen:'abcd'},
    repeat:{place:'street',past:street,seen:'aaaa'},
    spread:{place:'street',past:street,seen:'a...b...c...d'},
    masked:{place:'street',past:street,seen:'a??d'},
    forgotten:{place:'street',past:[missing,...park],seen:'abcd'},
    familiar:{place:'street',past:[...street,{place:'street',seen:'abcd'}],seen:'abcd'},
    steady:{place:'street',past:make('street',2,2,2,2),seen:'abcd'},
    variable:{place:'street',past:make('street',0,0,4,4),seen:'abcd'},
    seenBefore:{place:'street',past:street,seen:'abb'},
    newBird:{place:'street',past:street,seen:'acb'},
};
export function queries(){
    const cases=Object.entries(samples);
    // Exhaust all four-slot mixtures of two tracks, an empty slot
    // and a denied view. Then reveal a third track and let them age.
    for(const a of 'ab.?')for(const b of 'ab.?')for(const c of 'ab.?')for(const d of 'ab.?'){
        const word=a+b+c+d;
        for(const place of ['street','park'])cases.push([place+'/'+word,{place,past:[...street,...park,missing],seen:word+'c....'}]);
    }
    return cases;
}
