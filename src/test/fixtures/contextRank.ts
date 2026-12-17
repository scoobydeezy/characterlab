// Experimental, test-only. Each caller supplies a single authorized
// context. Nothing here edits perception, creates an option or draws.
export const full='characterlab/contextScan/1',compact='characterlab/contextTails/1';
export const decoder='contextRank/1';
export type Limits={lo:number;hi:number};
export type Rank={n:number;least:number;most:number;status:'unknown'|'uncertain'|'unusual'|'ordinary'};
export type Method=typeof full|typeof compact;
const valid=(x:Limits,width:number)=>Number.isInteger(x.lo)&&Number.isInteger(x.hi)&&
    x.lo>=0&&x.lo<=x.hi&&x.hi<=width;

// Tail counts with ties. Test cutoff only. One additional place for the
// current experience protects against treating a cold start as certainty.
export function rank(n:number,least:number,most:number):Rank{
    if(![n,least,most].every(Number.isSafeInteger)||least<0||least>most||most>n)
        throw Error('inconsistent support');
    const status=!n?'unknown':4*(most+1)<=n+1?'unusual':4*(least+1)>n+1?'ordinary':'uncertain';
    return {n,least,most,status};
}
export function learn(method:Method,width:number,prior:readonly Limits[]){
    if(![full,compact].includes(method)||!Number.isInteger(width)||width<1||width>16||
        prior.some(x=>!valid(x,width)))throw Error('bad exposure');
    const cost={build:0,reads:0,cells:0};
    const tails=(edge:'lo'|'hi')=>{
        const bins=Array<number>(width+1).fill(0);
        for(const x of prior){bins[x[edge]]++;cost.build++;}
        for(let i=width;i>0;i--){bins[i-1]+=bins[i];cost.build++;}
        cost.cells+=bins.length;
        return bins;
    };
    const lo=method===compact?tails('lo'):null,hi=method===compact?tails('hi'):null;
    function query(x:Limits){
        if(!valid(x,width))throw Error('bad query');
        if(lo&&hi){
            cost.reads+=2;
            return rank(lo[0],lo[x.hi],hi[x.lo]);
        }
        let least=0,most=0;
        for(const p of prior){
            if(p.lo>=x.hi)least++;
            if(p.hi>=x.lo)most++;
            cost.reads+=2;
        }
        return rank(prior.length,least,most);
    }
    return {query,cost};
}

export type Memory={observer:string;place:string;walk:number;seen:string};
export function window(seen:string){
    // One opportunity per position. '.' observed empty, '?' unreadable.
    // Letter tokens are stable observer-side tracks within a walk.
    if(!/^[a-z.?]{1,4}$/.test(seen))throw Error('invalid reading');
    const ids=new Set([...seen].filter(c=>c!=='.'&&c!=='?'));
    return {lo:ids.size,hi:ids.size+[...seen].filter(c=>c==='?').length};
}
export function compareWalk(method:Method,archive:readonly Memory[],current:Memory){
    const comparable=archive.filter(x=>x.observer===current.observer&&x.place===current.place&&x.walk<current.walk);
    if(new Set(comparable.map(x=>x.walk)).size!==comparable.length||
        comparable.some(x=>x.seen.length!==4))throw Error('duplicate or incomplete walk');
    const prior=comparable.map(x=>window(x.seen)),index=learn(method,4,prior);
    const steps=[...current.seen].map((_,i)=>{
        const x=window(current.seen.slice(Math.max(0,i-3),i+1));
        return {at:i+1,...x,...index.query(x)};
    });
    return {result:{supports:comparable.map(x=>x.walk),steps,
        first:steps.find(s=>s.status==='unusual')?.at??null},cost:index.cost};
}

// One observation is one acknowledged outcome, never a tick without
// feedback. Resolve the most recent signed change against earlier
// outcomes for the same task (caller) and route (below). The bounded
// specialization needs no histogram for this binary query.
export type Feedback={at:bigint;route:number;success:boolean};
export function failureRank(method:Method,prior:number,started:bigint,rows:readonly Feedback[]){
    const last=rows.at(-1);
    if(!last||last.at<started||last.route!==prior||last.success||prior>1)return;
    if(method===full){
        const old=rows.slice(0,-1).filter(r=>r.route===prior)
            .map(r=>({lo:Number(!r.success),hi:Number(!r.success)}));
        return learn(full,1,old).query({lo:1,hi:1});
    }
    if(method!==compact)throw Error('method');
    let n=0,fail=0;
    for(let i=0;i<rows.length-1;i++)if(rows[i].route===prior){
        n++;if(!rows[i].success)fail++;
    }
    return rank(n,fail,fail);
}
