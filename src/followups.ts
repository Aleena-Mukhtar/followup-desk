// The follow-up list and the two things the chat can do with it. All names and notes are invented sample data.

export type Followup = {
  id: number;
  name: string;
  note: string;
  lastContact: string; // YYYY-MM-DD
  callbackOn: string | null;
};

export function sampleFollowups(): Followup[] {
  return [
    { id: 1, name: 'Sara K.', note: 'Asked for pricing of the yearly plan', lastContact: '2026-12-18', callbackOn: null },
    { id: 2, name: 'Omar R.', note: 'Wants a demo for his team', lastContact: '2026-12-29', callbackOn: null },
    { id: 3, name: 'Hina S.', note: 'Invoice shows the wrong company name', lastContact: '2026-12-21', callbackOn: null },
    { id: 4, name: 'Bilal A.', note: 'Comparing us with another tool', lastContact: '2026-12-30', callbackOn: null },
  ];
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** People with no callback booked who were last contacted at least `quietDays` ago, longest wait first. */
export function waiting(list: Followup[], quietDays: number, today: Date): Followup[] {
  return list
    .filter((item) => item.callbackOn === null)
    .filter((item) => (today.getTime() - Date.parse(item.lastContact)) / DAY_MS >= quietDays)
    .sort((a, b) => a.lastContact.localeCompare(b.lastContact));
}

/** Books a callback, or says why it cannot, so the model can correct itself. */
export function bookCallback(list: Followup[], id: number, date: string, today: Date): Followup | { error: string } {
  const item = list.find((entry) => entry.id === id);
  if (!item) {
    return { error: `There is no follow-up with id ${id}.` };
  }
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    return { error: `"${date}" is not a real date in the form YYYY-MM-DD.` };
  }
  if (date < today.toISOString().slice(0, 10)) {
    return { error: `${date} is in the past.` };
  }
  item.callbackOn = date;
  return item;
}
