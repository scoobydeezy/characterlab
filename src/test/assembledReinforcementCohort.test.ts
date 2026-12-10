/** M364: remaining fixed M293 cohort; original sources, laws and comparisons. */
import {it} from 'vitest';
import {reinforcementPair} from './assembledReinforcementCurrent.test';
it.each([4,5,6,7])('pair364_seed%s',reinforcementPair,560000);
