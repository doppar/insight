// Runs the script of the real toolbar.html with just enough of a browser around it, replaces the
// page the way Ripple does, and prints what happened as JSON.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const html = fs.readFileSync(path.join(__dirname, '../../resources/stubs/toolbar.html'), 'utf8');
const source = html.match(/<script>(\(function\(\)\{[\s\S]*?\}\)\(\);)<\/script>/)[1];

const element = () => ({ style: {}, setAttribute() {}, addEventListener() {}, classList: { add() {}, toggle() {}, contains: () => false } });

function newHost() {
  const host = {
    dataset: {},
    shadowRoot: null,
    textContent: 'template',
    querySelector: () => ({ content: { cloneNode: () => ({}) } }),
    attachShadow() {
      host.shadowRoot = { children: 0, appendChild() { this.children++; }, querySelector: element };
      return host.shadowRoot;
    },
  };
  return host;
}

let host = newHost();
let resets = 0;
const listeners = [];
const sandbox = { document: { getElementById: () => host } };
sandbox.window = {
  localStorage: { getItem: () => null, setItem() {} },
  addEventListener: (name, callback) => listeners.push([name, callback]),
  DopparProfiler: { resetPage() { resets++; } },
};
const navigate = () => listeners.filter(([name]) => name === 'ripple:navigated').forEach(([, callback]) => callback());

vm.runInNewContext(source, sandbox);
const results = { builtOnLoad: host.shadowRoot?.children ?? 0 };

host = newHost();
navigate();
results.builtAfterNavigation = host.shadowRoot?.children ?? 0;
results.resetsAfterNavigation = resets;

vm.runInNewContext(source, sandbox);
results.listeners = listeners.length;

host = null;
navigate();
results.pageWithoutToolbarIsHarmless = true;

process.stdout.write(JSON.stringify(results));
