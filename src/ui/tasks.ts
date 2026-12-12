import { defaultProfile, parseProfileNumber, type Profile } from './profile';
import type { Setup } from './setup';

type Goal = {
  name: string;
  action: string;
  range: [string, string];
  deadline: string;
  gain?: string;
  delay?: string;
};
export type Assignment = {
  id: string;
  goals: [Goal, Goal];
  description: string;
};
const social: Assignment = {
  id: 'social',
  description: 'Both goals depend on evidence about the familiar person. Compare a single approach with a follow-up.',
  goals: [
    { name: 'Seek cooperation', action: 'Make 1 contact', range: ['4','6'], deadline: '30' },
    { name: 'Check for conflict', action: 'Make 2 contacts', range: ['7','9'], deadline: '30' }
  ]
};
const shift: Assignment = {
  id: 'shift',
  description: 'Balance a short handoff against finishing the full round. A successful handoff restores some reserve immediately.',
  goals: [
    { name: 'Hand off early', action: 'Hand off 1 unit', range: ['4','5'], deadline: '9', gain: '2' },
    { name: 'Finish the round', action: 'Process 2 units', range: ['8','10'], deadline: '12' }
  ]
};
const assignments: Partial<Record<Setup['situation'], Assignment>> = {
  'demanding-work': {
    id: 'work',
    description: 'Balance precision against throughput. Both jobs involve practice and an extra ¼ difficulty, capped at 1.',
    goals: [
      { name: 'Meet the tolerance', action: 'Fit 1 part', range: ['4.5','5.5'], deadline: '10' },
      { name: 'Fill the quota', action: 'Process 2 parts', range: ['9','10'], deadline: '14' }
    ]
  },
  'body-check': {
    id: 'reserve',
    description: 'Compare a small immediate refill with a larger delayed refill while bodily readings are imprecise.',
    goals: [
      { name: 'Refuel now', action: 'Take 1 portion', range: ['4','5'], deadline: '10', gain: '8' },
      { name: 'Build a buffer', action: 'Prepare 2 portions', range: ['7','10'], deadline: '16', gain: '20', delay: '2' }
    ]
  },
  'late-shift': shift,
  'rest-break': shift,
  'reward-exposure': {
    id: 'reward',
    description: 'The short job earns reward feedback. The alternative delivers reserve. Exposure at instant 2 is supplied separately.',
    goals: [
      { name: 'Earn a reward', action: 'Claim 1 reward', range: ['4','7'], deadline: '11' },
      { name: 'Stock up', action: 'Collect 2 portions', range: ['8','9'], deadline: '15', gain: '6' }
    ]
  }
};
export const assignmentFor = (s: Setup) => s.legacyTasks ? social : assignments[s.situation] ?? social;

// Scene defaults are separate from the character. A personal criterion (e.g.
// the perfectionist's tolerance) takes precedence as one complete interval.
export function taskDefaults(s: Setup): Profile {
  const p = { ...s.profile }, assignment = assignmentFor(s);
  if (assignment === social) return p;
  const unchanged = (k: string) => {
    try { return parseProfileNumber(p[k]).equals(parseProfileNumber(defaultProfile[k])); }
    catch { return false; }
  };
  assignment.goals.forEach((goal, i) => {
    const task = i ? 'taskB' : 'taskA', action = i ? 'second' : 'first';
    if (unchanged(task+'Minimum') && unchanged(task+'Maximum')) {
      [p[task+'Minimum'], p[task+'Maximum']] = goal.range;
    }
    if (unchanged(task+'Deadline') && unchanged(task+'From')) p[task+'Deadline'] = goal.deadline;
    if (goal.gain && unchanged(action+'Gain')) {
      try {
        p[action+'Gain'] = parseProfileNumber(goal.gain).compare(parseProfileNumber(p.capacity)) > 0 ? p.capacity : goal.gain;
      } catch { /* Capacity validation stays visible while typing. */ }
    }
    if (goal.delay && unchanged(action+'Delay')) p[action+'Delay'] = goal.delay;
  });
  return p;
}
export const isTaskField = (k: string) => /^(task[AB](Minimum|Maximum|From|Deadline)|(first|second)(Delay|Gain))$/.test(k);
export const effectiveProfile = (s: Setup): Profile => ({ ...taskDefaults(s), ...s.taskEdits });
export function fieldName(s: Setup, name: string) {
  const [first,second] = assignmentFor(s).goals;
  return name.replace('First task', first.name).replace('Second task', second.name)
    .replace('Make 1 contact',first.action).replace('Make 2 contacts',second.action);
}
export function changeSituation(s: Setup, situation: Setup['situation']): Setup {
  const { legacyTasks, taskEdits, ...base } = s;
  return situation === s.situation && !legacyTasks ? s : { ...base, situation };
}
export const procedureName = (id: string) => {
  for (const a of Object.values(assignments)) {
    if (id === 'definition/procedure/'+a.id+'-a') return a.goals[0].action;
    if (id === 'definition/procedure/'+a.id+'-b') return a.goals[1].action;
  }
  return id;
};
