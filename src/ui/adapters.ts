import { prepareCharacterModel, createCharacterRun, restoreCharacterRun, characterModelIdentity, type CharacterModelSource, type CharacterModel } from '../assembled/character';
import { FULL_IMPLEMENTATION, PROFILE_IMPLEMENTATION } from './setup';
import { projectFull, inputSchedule } from './fullInspection';
import type { ProjectionContext } from './scenario';
import type { EngineAdapter } from './inspection';
/** The renderer consumes frames, never model records. Future engines supply every
 * operation here, including their own decoder; no alias stands in for optimization. */
const full: EngineAdapter = {
    prepare: source => prepareCharacterModel(source as CharacterModelSource),
    create: (model, input) => createCharacterRun(model as CharacterModel, input as Parameters<typeof createCharacterRun>[1]),
    restore: (source, input) => restoreCharacterRun(source as CharacterModelSource, input as Parameters<typeof restoreCharacterRun>[1]),
    modelIdentity: model => characterModelIdentity(model as CharacterModel),
    project: (snapshot, history, source, context) => projectFull(snapshot, history, source as CharacterModelSource, context as ProjectionContext | undefined),
    schedule: inputSchedule,
};
export function implementation(id: string): EngineAdapter {
    if (id !== FULL_IMPLEMENTATION && id !== PROFILE_IMPLEMENTATION)
        throw Error('Implementation unavailable: ' + id);
    return full;
}
