import {it,expect} from 'vitest';
import {social,sparse} from './fixtures/sparseSocial';
import {receipt} from './fixtures/researchReceipt';
import {attachmentCue,ATTACHMENT} from '../assembled/attachment';
import {dataKey as key,dataItems} from '../campaign2/canonicalData';
import {list,signed,text,typedIdentifier,unsigned as u,type CanonicalValue as V} from '../substrate/canonicalEncoding';

const a=text('observer'),b=text('target'),c=text('other');
const opt=(x?:V)=>list(x===undefined?[]:[x]);
const own=list([u(1),a,b,signed(1),true,true,u(1),list([u(1),true,true,true]),
    list([u(1),true,false,opt(u(1)),opt(true),opt(true),opt(),opt(list([u(0),u(2)]))])]);
const person=list([u(2),a,b,signed(2),u(1),u(2),opt(),opt(),opt(u(2)),opt(),
    list([true,true,opt(u(1)),opt(true),opt(),opt(),opt(false)])]);
function visible(observer:V,target:V,rows:V[]){
    return rows.filter(v=>{const x=dataItems(v,'list');return key(x[1])===key(observer)&&key(x[2])===key(target);});
}
it('R28 social judgments on first contact and after loss',async()=>{
    const data={empty:0,cue:0,history:0,knownZero:0,unknown:0,comfort:0,unsafe:0,isolation:0};
    await receipt('R28',['src/test/characterR28.test.ts','src/test/fixtures/sparseSocial.ts',
        'src/assembled/attachment.ts','src/assembled/relationship.ts'],data,async()=>{
        const both=[false,true],cues:(V|undefined)[]=[undefined];
        for(const access of both)for(const near of both)for(const danger of both)for(const allowed of both)
        for(const incident of [undefined,1,2]){
            const value=attachmentCue(list([text(ATTACHMENT),b,near,false,true,access,true,
                list([!danger,danger,allowed,opt(incident?u(incident):undefined)])]),[b],true,true);
            cues.push(list([text('cue'),typedIdentifier(1115,u(cues.length)),a,b,signed(3),value.safe,value.detail!,value.incident]));
        }
        for(const cue of cues){
            // First contact, each source separately, both, then independent removal.
            for(const [self,other] of [[false,false],[true,false],[true,true],[false,true],[false,false]]){
                const left=self?[own]:[],right=other?[person]:[];
                const {value,path}=sparse(left,right,cue);
                expect(value).toEqual(social(left,right,cue));
                if(path==='history'){data.history++;continue;}
                if(path==='empty')data.empty++;else data.cue++;
                if(value.attachment.missing===undefined)data.unknown++;else data.knownZero++;
                const q=value.dimensions.values.comfort;
                if(q!==undefined){data.comfort++;if(!q.numerator)data.unsafe++;}
            }
        }
        for(const [holder,target] of [[b,a],[c,b],[a,c]]){
            const result=sparse(visible(holder,target,[own]),visible(holder,target,[person]));
            expect(result.value).toEqual(social([],[])); data.isolation++;
        }
    },x=>{
        expect([x.empty,x.cue,x.history,x.isolation]).toEqual([2,96,147,3]);
        expect([x.unknown,x.knownZero,x.comfort,x.unsafe]).toEqual([50,48,24,12]);
    });
},90000);
