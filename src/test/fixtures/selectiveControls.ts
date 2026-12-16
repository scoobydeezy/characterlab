import { expect } from 'vitest';
import { AuthoritativeState as State,type StructuralMutationDiff } from '../../substrate/state';
import { list,text,typedIdentifier,unsigned } from '../../substrate/canonicalEncoding';
import { simInstant } from '../../substrate/time';
import { gate,meter } from './selectiveGate';
import { directory,point } from './selectivePages';
import { POSITION_EPISODE } from '../../assembled/memory';

export function controls() {
    const log = meter(), calls:string[] = [];
    const owner = gate('control',{
        begin(t:bigint) { calls.push('begin '+t); },
        isLearning() { return false; },
        use() { calls.push('use'); },
        fail() { throw Error('Interrupted'); },
        prepareCommit() { calls.push('prepare'); },
        close() { calls.push('close'); }
    },[{ dueAt:simInstant(2n) }],log);
    owner.begin(1n);
    owner.isLearning();
    owner.prepareCommit();
    owner.close();
    expect(calls).toEqual([]);
    owner.begin(2n);
    expect(() => owner.prepareCommit()).toThrow('Unconsumed');
    owner.close();
    owner.begin(3n);
    expect(() => owner.fail()).toThrow('Interrupted');
    owner.close();
    owner.begin(4n);
    owner.use();
    owner.use();
    owner.prepareCommit();
    expect(() => owner.use()).toThrow('outside');
    owner.close();
    expect(calls).toEqual(['begin 3','close','begin 4','use','use','prepare','close']);
    expect(() => gate('bad',{ ...owner,commit() {} },[],log)).toThrow('Persistent');

    const source = new State([]), view = point(source,455n,2n,() => {});
    const path = { rootStateTypeId:455n,fieldId:2n,selectors:[] };
    expect(view.read(path).presence).toBe(false);
    expect(() => view.read({ ...path,fieldId:3n })).toThrow('Wrong field');
    expect(() => view.entries()).toThrow('denied');

    const dir = directory(source,log);
    const add:StructuralMutationDiff = { path:{rootStateTypeId:346n,fieldId:1n,
        selectors:[{kind:'mapKey',key:list([text(POSITION_EPISODE),text('holder'),unsigned(1)])}]},
        oldPresence:false,newPresence:true,newValue:text('new'),mutationAuthorityId:typedIdentifier(1025,text('test')) };
    dir.begin(5n);
    dir.note([add]);
    expect(dir.paths('position')).toHaveLength(0);
    dir.close();
    expect(dir.size()).toBe(0);
    dir.begin(6n);
    dir.note([add]);
    dir.commit();
    dir.close();
    expect(dir.paths('position')).toEqual([add.path]);
    expect(dir.paths('body')).toHaveLength(0);
    dir.begin(7n);
    dir.note([{ ...add,oldPresence:true,newPresence:false,oldValue:add.newValue,newValue:undefined }]);
    dir.commit();
    dir.close();
    expect(dir.size()).toBe(0);
    return { calls,guards:['due','late','persistent','absent','other field','enumerate','rollback','publish','remove'] };
}
