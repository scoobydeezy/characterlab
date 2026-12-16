import { defineConfig } from 'vitest/config';

// Collection only. Provide the alternative access to the ONE pending
// collection already owned by each producer. No handler, comparison,
// serializer, scheduler or producer condition is replaced here.
const set = 'pending=new Set<string>();';
const hooks:Record<string,[string,string]> = {
    'assembled/rewardExperience.ts':[set,`'reward',pending,{ model,run,holder:C,
        version:d.harm?REWARD_HARM_VERSION:d.pairedSensing?REWARD_PAIRED_SENSING_VERSION:
        d.reportSet?REWARD_REPORT_SET_VERSION:d.information?REWARD_INFORMATION_VERSION:
        d.multiple?ACTION_REWARD_VERSION:d.observed?REWARD_EVIDENCE_VERSION:REWARD_VERSION }`],
    'assembled/personInferenceExecution.ts':[set,"'person',pending,{ model,run,holder:C,version,target:d.target }"],
    'assembled/body.ts':['const pending=new Map<string,ScheduledEvent>();',`'body',pending,{ model,run,holder:C,
        version:d.sleep?.intoxication?INTOXICATION_VERSION:d.calibration!==undefined?CALIBRATED_SENSING:
        contextForBody?ATTRIBUTION_VERSION:d.selectionCapacity===undefined?
        'assembled-character-interaction/0.1-candidate':'assembled-character-attention/0.1-candidate' }`],
    'test/fixtures/sleepDelivery.ts':['let pending: Sealed | undefined, current: sleep.SleepEvidence | undefined;',
        `'sleep',bound,{ model:modelIdentity,run:runIdentity,holder,version:sleep.INTOXICATION_VERSION,
            sealed:()=>pending?.carrier }`]
};
export default defineConfig({
    test:{ environment:'node',include:['src/test/characterDirectDelivery.test.ts'] },
    plugins:[{ name:'direct-delivery-test',enforce:'pre',transform(code,id) {
        const name = Object.keys(hooks).find(p=>id.endsWith('/src/'+p));
        if (!name) return;
        const [anchor,args] = hooks[name];
        if (code.split(anchor).length !== 2) throw Error('Ambiguous transfer site in '+name);
        const path = name.startsWith('assembled/') ? '../test/fixtures/directBinding' : './directBinding';
        return "import { connect as connectDelivery } from '"+path+"';\n"+
            code.replace(anchor,anchor+'\nconnectDelivery('+args+');\n');
    } }]
});
