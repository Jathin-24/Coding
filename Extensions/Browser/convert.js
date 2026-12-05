const fs = require('fs');

function convertLine(line, id) {
  if (line.startsWith('||')) {
    const domain = line.slice(2).replace('^', '');
    return {
      id,
      priority: 1,
      action: { type: "block" },
      condition: {
        urlFilter: domain,
        resourceTypes: ["xmlhttprequest", "script", "image", "media"]
      }
    };
  }
  return null;
}

const lines = fs.readFileSync('easylist.txt', 'utf8').split('\n');
const rules = [];
let id = 5000;

for (const line of lines) {
  const rule = convertLine(line.trim(), id++);
  if (rule) rules.push(rule);
}

fs.writeFileSync('rules.json', JSON.stringify(rules, null, 2));
console.log(`Converted ${rules.length} rules`);