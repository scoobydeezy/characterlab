import { vi } from 'vitest';
import * as communication from '../assembled/communication';
import * as execution from '../assembled/communicationExecution';
import { CHANNELS } from '../assembled/communicationChannels';
import { dataText, dataItems } from '../campaign2/canonicalData';
import { surveyFamily } from './fixtures/surveyFamily';

surveyFamily('A13', record => {
    let emitting = false;
    const { communicationSetting } = communication, { createCommunicationExecution } = execution;
    vi.spyOn(communication, 'communicationSetting').mockImplementation((...args) => {
        const full = communicationSetting(...args);
        // The observation decoder and the speaker before execution see the
        // original settings. The switch affects only the phase 110 emitter.
        return { ...full, get delivery() {
            if (!emitting) return full.delivery;
            record('delivery', full.delivery, false);
            return false;
        }, get displayEnabled() {
            if (!emitting) return full.displayEnabled;
            record('display', full.displayEnabled, false);
            return false;
        } };
    });
    vi.spyOn(execution, 'createCommunicationExecution').mockImplementation((...args) => {
        const full = createCommunicationExecution(...args);
        return { ...full, observeEffect(...a) {
            emitting = true;
            try {
                const result = full.observeEffect(...a);
                if (result) {
                    const out = dataItems(result.outputs[0], 'list');
                    const channel = dataText(out[0]) === CHANNELS + '/execution';
                    if (dataItems(out[6], 'list').length || channel && dataItems(out[5], 'list').length)
                        throw Error('Unmasked emission');
                    record('envelope', channel, channel);
                }
                return result;
            } finally { emitting = false; }
        } };
    });
});
