// R9. M527 inputs vary only through native declarations, world events,
// sampling and the existing deliberation calendar. No cognitive state edits.
import {expect} from 'vitest';
import {fixture,taskA,taskB,rec,f,key,items,decode,enc,list,text,signed,u,q,sid,type CanonicalValue as V}
    from './assembledTemporalOriginal';
import {current} from './assembledProspectionCarry';
import {finalHabit} from './assembledHabitFinal';
import {make} from '../temporalGoalFixtures';
import {changeDefinition} from './assembledCharacter';
import {AuthoritativeState,restoreAuthoritativeState} from '../../substrate/state';
import {embodiedRecord} from '../../campaign3/embodiedCodecs';
import {cognitiveRecord as r} from '../../assembled/codecs';
import {BODY_SAMPLE,BODY_OBSERVER,BODY_DEFINITION,compileBodyDeclaration} from '../../assembled/body';
import {NEED_RESPONSES} from '../../assembled/need';
import {WORK_SOURCE} from '../../assembled/workMaintenance';
import {DELIBERATION_EVENT} from '../../campaign2/orderedInputs';
import {IDENTITY_CONTEXT} from '../../assembled/identityEligibility';
import {SELF_CONTEXT} from '../../assembled/selfBelief';
import {VALUES_CONTEXT} from '../../assembled/values';
import {INTERFERENCE_CONTEXT} from '../../assembled/interferenceExpectation';
import {CAUSAL_CONTEXT} from '../../assembled/causalAttribution';
import {readQ} from '../../campaign2/cognitiveMath';

export {taskA,taskB};
export type Arm='quiet'|'fast'|'missing'|'cue'|'hidden'|'both'|'blocked'|'unheard';
const rows=(v:V)=>items(v,'list');
const same=(a:V,b:V)=>key(a)===key(b);
export function setup(name:Arm){
    const rapid=['fast','missing','both'].includes(name),cue=name==='cue'||name==='both';
    const frames=make(at=>({accessShort:at===3&&cue,actualLong:at!==4||name!=='blocked',
        receipt:at!==4||name!=='unheard'}));
    const base=finalHabit(current(fixture(frames,'HorizonRelative')));
    expect(base.d.runSeed).toEqual(new Uint8Array(32).fill(7));
    const slots=[...rows(decode(base.s.registry))];
    // One task slot after the existing reserve. Card B remains present
    // when the more salient A card is shown.
    const body=[...rows(slots[6])];
    body.splice(1,7,q(100,1),q(rapid?5:1,2),q(1,1),q(60,1),true,true,signed(0));
    slots[6]=list(body);
    const decl=compileBodyDeclaration(slots[6],true);
    const initial=q(65,1);
    const anchors=restoreAuthoritativeState(decode(base.d.initialState)).entries();
    const reserve=anchors.filter(x=>x.path.rootStateTypeId===455n&&x.path.fieldId===1n);
    expect(reserve).toHaveLength(1);
    const state=new AuthoritativeState(anchors.map(e=>e===reserve[0]?
        {...e,value:embodiedRecord(454,[initial,signed(0)])}:e));
    const short=sid(1027,'definition/task-instruction-one');
    slots[58]=list([text(NEED_RESPONSES),list([short])]);
    const registry=enc(list(slots));
    const s=changeDefinition({...base.s,registry},'definition/task-workspace',2n,u(2));
    const defs=items(rows(decode(s.registry))[0],'set').filter(v=>typeof v!=='boolean'&&
        v.kind==='record'&&v.schema.typeId===171n).map(v=>rec(v,171n));
    const definition=(name:string)=>f(defs.find(v=>same(f(v,1n),sid(1027,'definition/'+name)))!,4n);
    expect(f(rec(definition('task-workspace'),378n),4n)).toBe(true);
    expect(f(rec(definition('task-instruction-one'),389n),1n)).toEqual(sid(1027,'definition/protocol-contact-one'));
    const dice=rec(definition('task-reason-dice'),437n);
    expect(readQ(f(dice,2n)).numerator).toBe(0n);
    const inputs:V[]=[],decision=[DELIBERATION_EVENT,IDENTITY_CONTEXT,SELF_CONTEXT,VALUES_CONTEXT,
        INTERFERENCE_CONTEXT,CAUSAL_CONTEXT];
    for(const v of rows(decode(base.d.orderedInputs))){
        const a=[...rows(v)];
        if(same(a[2],BODY_SAMPLE))continue;
        if(same(a[0],signed(3))){
            if(decision.some(t=>same(a[2],t)))continue;
            if(same(a[2],WORK_SOURCE)&&(cue||name==='hidden')){
                const board=[...rows(a[3])];
                board[4]=list(rows(board[4]).map(v=>{
                    const card=rows(v);
                    return same(card[0],u(1))?list([u(1),cue,u(3)]):v;
                }));
                a[3]=list(board);
            }
        }
        inputs.push(list(a));
    }
    for(let at=2;at<=7;at++)if(name!=='missing'||at!==4)
        inputs.push(list([signed(at),u(10),BODY_SAMPLE,r(459,[BODY_OBSERVER,BODY_DEFINITION]),list([])]));
    const d={...base.d,initialState:enc(state.canonicalValue()),orderedInputs:enc(list(inputs))};
    return {s,d,dice,anchor:{...decl,at:0n,bias:decl.calibration!,reserve:readQ(initial)}};
}
