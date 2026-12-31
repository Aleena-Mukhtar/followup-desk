const el = (tag, className, text) => Object.assign(document.createElement(tag), { className, textContent: text });
const day = (iso) => new Date(`${iso}T00:00:00Z`);
let shown = '';

function row(person, today) {
  const quiet = Math.round((day(today) - day(person.lastContact)) / 86400000);
  const initials = person.name.split(' ').map((part) => part[0]).join('');
  const who = el('div', '', '');
  who.append(el('div', 'name', person.name), el('div', 'note', person.note));
  let pill;
  if (person.callbackOn) {
    const date = day(person.callbackOn).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
    pill = el('span', 'pill booked', `Callback ${date}`);
  } else {
    const urgency = quiet >= 10 ? ' late' : quiet >= 7 ? ' warn' : '';
    pill = el('span', `pill${urgency}`, `${quiet} ${quiet === 1 ? 'day' : 'days'} quiet`);
  }
  const item = el('li', '', '');
  item.append(el('span', 'avatar', initials), who, pill);
  return { item, quiet };
}

async function refresh() {
  const text = await (await fetch('/api/followups')).text();
  if (text === shown) return;
  shown = text;
  const { today, people } = JSON.parse(text);
  const sorted = [...people].sort((a, b) =>
    Boolean(a.callbackOn) - Boolean(b.callbackOn) || a.lastContact.localeCompare(b.lastContact));
  const rows = sorted.map((person) => ({ person, ...row(person, today) }));
  const open = rows.filter((entry) => !entry.person.callbackOn);
  document.getElementById('list').replaceChildren(...rows.map((entry) => entry.item));
  document.getElementById('waiting').textContent = open.length;
  document.getElementById('quiet').textContent = open.filter((entry) => entry.quiet >= 7).length;
  document.getElementById('booked').textContent = rows.length - open.length;
}

refresh().catch(console.error);
setInterval(() => refresh().catch(console.error), 2000);
