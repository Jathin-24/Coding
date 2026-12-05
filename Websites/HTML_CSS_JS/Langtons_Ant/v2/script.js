const canvas = document.getElementById('antCanvas');
const ctx = canvas.getContext('2d');
const container = document.getElementById('canvas-container');

let speed = 99999999;
let zoom = 15;
let showGrid = true;
let showCoords = false;

let isRunning = false;
let intervalId = null;

// Infinite grid state: Map key = "x,y", value = state index (int)
const grid = new Map();

// Directions: 0=up, 1=right, 2=down, 3=left
const DIRS = [
  {x: 0, y: -1}, 
  {x: 1, y: 0}, 
  {x: 0, y: 1}, 
  {x: -1, y: 0}
];

// Default rule: white cell (state 0) -> turn right, black cell (state 1) -> turn left
// We'll store rules as array of objects: {color: "#fff", turn: "R" or "L"}
let rules = [
  {color: '#ffffff', turn: 'R'},
  {color: '#000000', turn: 'L'},
];

// Ants array: each with x, y, dir, color
let ants = [
  {x: 0, y: 0, dir: 0, color: '#ff0000'}
];

// Canvas pan offset
let offsetX = canvas.width / 2;
let offsetY = canvas.height / 2;

// For panning with mouse
let isPanning = false;
let startPan = {x: 0, y: 0};
let panOrigin = {x: offsetX, y: offsetY};

// Utils
function key(x, y) {
  return `${x},${y}`;
}

function parseKey(k) {
  return k.split(',').map(Number);
}

function getCellState(x, y) {
  return grid.get(key(x, y)) || 0; // default 0
}

function setCellState(x, y, state) {
  grid.set(key(x, y), state);
}

function deleteCell(x, y) {
  grid.delete(key(x, y));
}

// Simulation step for one ant
function stepAnt(ant) {
  const currentState = getCellState(ant.x, ant.y);
  const rule = rules[currentState];
  if (!rule) {
    console.warn(`No rule for state ${currentState}, skipping ant.`);
    return;
  }
  // Turn ant
  ant.dir = (ant.dir + (rule.turn === 'R' ? 1 : 3)) % 4;

  // Update cell state: increment, wrap around
  let newState = (currentState + 1) % rules.length;
  setCellState(ant.x, ant.y, newState);

  // Move ant forward
  ant.x += DIRS[ant.dir].x;
  ant.y += DIRS[ant.dir].y;
}

// Run one simulation step (all ants)
function stepSimulation() {
  ants.forEach(stepAnt);
  draw();
}

// Drawing helpers
function drawGrid() {
  if (!showGrid) return;
  ctx.strokeStyle = '#ccc';
  ctx.lineWidth = 0.5;
  const left = -offsetX / zoom;
  const top = -offsetY / zoom;
  const right = left + canvas.width / zoom;
  const bottom = top + canvas.height / zoom;

  ctx.beginPath();
  for (let x = Math.floor(left); x <= Math.ceil(right); x++) {
    const cx = Math.round(offsetX + x * zoom) + 0.5;
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, canvas.height);
  }
  for (let y = Math.floor(top); y <= Math.ceil(bottom); y++) {
    const cy = Math.round(offsetY + y * zoom) + 0.5;
    ctx.moveTo(0, cy);
    ctx.lineTo(canvas.width, cy);
  }
  ctx.stroke();
}

function drawCoordinates() {
  if (!showCoords) return;
  ctx.fillStyle = '#888';
  ctx.font = '10px monospace';
  const left = -offsetX / zoom;
  const top = -offsetY / zoom;
  const right = left + canvas.width / zoom;
  const bottom = top + canvas.height / zoom;

  for (let x = Math.floor(left); x <= Math.ceil(right); x++) {
    for (let y = Math.floor(top); y <= Math.ceil(bottom); y++) {
      const px = offsetX + x * zoom;
      const py = offsetY + y * zoom;
      ctx.fillText(`(${x},${y})`, px + 2, py + 12);
    }
  }
}

function drawCell(x, y, color) {
  const px = offsetX + x * zoom;
  const py = offsetY + y * zoom;
  ctx.fillStyle = color;
  ctx.fillRect(px, py, zoom, zoom);
}

function drawAnt(ant) {
  const px = offsetX + ant.x * zoom + zoom/2;
  const py = offsetY + ant.y * zoom + zoom/2;
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate((ant.dir * 90) * Math.PI / 180);
  ctx.fillStyle = ant.color;
  ctx.beginPath();
  ctx.moveTo(0, -zoom / 3);
  ctx.lineTo(zoom / 4, zoom / 3);
  ctx.lineTo(-zoom / 4, zoom / 3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Main draw function
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw all cells in view
  const left = Math.floor((-offsetX) / zoom) - 1;
  const top = Math.floor((-offsetY) / zoom) - 1;
  const right = Math.ceil((canvas.width - offsetX) / zoom) + 1;
  const bottom = Math.ceil((canvas.height - offsetY) / zoom) + 1;

  for (let [k, state] of grid.entries()) {
    const [x, y] = parseKey(k);
    if (x >= left && x <= right && y >= top && y <= bottom) {
      const rule = rules[state];
      ctx.fillStyle = rule ? rule.color : '#000';
      drawCell(x, y, ctx.fillStyle);
    }
  }

  // Draw ants on top
  ants.forEach(drawAnt);

  drawGrid();
  drawCoordinates();
}

// Controls and interaction setup

const startPauseBtn = document.getElementById('startPauseBtn');
const stepBtn = document.getElementById('stepBtn');
const resetBtn = document.getElementById('resetBtn');
const speedRange = document.getElementById('speedRange');
const zoomRange = document.getElementById('zoom');

const antsList = document.getElementById('antsList');
const addAntBtn = document.getElementById('addAntBtn');

const rulesList = document.getElementById('rulesList');
const addRuleBtn = document.getElementById('addRuleBtn');

const showGridCheckbox = document.getElementById('showGrid');
const showCoordsCheckbox = document.getElementById('showCoords');

const saveStateBtn = document.getElementById('saveStateBtn');
const loadStateBtn = document.getElementById('loadStateBtn');
const exportImageBtn = document.getElementById('exportImageBtn');

function updateAntsList() {
  antsList.innerHTML = '';
  ants.forEach((ant, i) => {
    const div = document.createElement('div');
    div.className = 'ant-item';

    // Color input
    const colorInput = document.createElement('input');
    colorInput.type = 'color';
    colorInput.value = ant.color;
    colorInput.title = `Change ant ${i+1} color`;
    colorInput.oninput = e => {
      ants[i].color = e.target.value;
      draw();
    };

    // Direction display
    const dirSpan = document.createElement('span');
    dirSpan.textContent = ['↑', '→', '↓', '←'][ant.dir];

    // Position display
    const posSpan = document.createElement('span');
    posSpan.textContent = `(${ant.x},${ant.y})`;

    // Remove button
    const removeBtn = document.createElement('button');
    removeBtn.textContent = '✖';
    removeBtn.title = `Remove ant ${i+1}`;
    removeBtn.onclick = () => {
      ants.splice(i, 1);
      updateAntsList();
      draw();
    };

    div.appendChild(colorInput);
    div.appendChild(dirSpan);
    div.appendChild(posSpan);
    div.appendChild(removeBtn);

    antsList.appendChild(div);
  });
}

function updateRulesList() {
  rulesList.innerHTML = '';

  rules.forEach((rule, i) => {
    const div = document.createElement('div');
    div.className = 'rule-item';

    // Color picker
    const colorInput = document.createElement('input');
    colorInput.type = 'color';
    colorInput.value = rule.color;
    colorInput.title = `Change color for state ${i}`;
    colorInput.oninput = e => {
      rules[i].color = e.target.value;
      draw();
    };

    // Turn selector
    const turnSelect = document.createElement('select');
    ['L', 'R'].forEach(turn => {
      const option = document.createElement('option');
      option.value = turn;
      option.textContent = turn === 'L' ? 'Left' : 'Right';
      if (rule.turn === turn) option.selected = true;
      turnSelect.appendChild(option);
    });
    turnSelect.onchange = e => {
      rules[i].turn = e.target.value;
    };

    // Remove button
    const removeBtn = document.createElement('button');
    removeBtn.textContent = '✖';
    removeBtn.title = `Remove rule ${i}`;
    removeBtn.onclick = () => {
      if (rules.length <= 1) {
        alert("You must have at least one rule.");
        return;
      }
      rules.splice(i, 1);
      // Remove all grid cells with state beyond rules length
      for (let key of grid.keys()) {
        if (grid.get(key) >= rules.length) grid.delete(key);
      }
      draw();
      updateRulesList();
    };

    div.appendChild(colorInput);
    div.appendChild(turnSelect);
    div.appendChild(removeBtn);

    rulesList.appendChild(div);
  });
}

function addAnt() {
  ants.push({
    x: 0,
    y: 0,
    dir: 0,
    color: '#'+Math.floor(Math.random()*16777215).toString(16).padStart(6, '0')
  });
  updateAntsList();
  draw();
}

function addRule() {
  rules.push({color: '#'+Math.floor(Math.random()*16777215).toString(16).padStart(6, '0'), turn: 'R'});
  updateRulesList();
}

function resetSimulation() {
  grid.clear();
  ants = [
    {x: 0, y: 0, dir: 0, color: '#ff0000'}
  ];
  updateAntsList();
  draw();
}

// Save/Load state (JSON)
function saveState() {
  const state = {
    rules,
    ants,
    grid: Array.from(grid.entries()),
    offsetX, offsetY,
    zoom
  };
  const json = JSON.stringify(state);
  const blob = new Blob([json], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'langtons_ant_state.json';
  a.click();
  URL.revokeObjectURL(url);
}

function loadState() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  input.onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const state = JSON.parse(reader.result);
        if (state.rules && state.ants && state.grid) {
          rules = state.rules;
          ants = state.ants;
          grid.clear();
          for (let [k, v] of state.grid) grid.set(k, v);
          offsetX = state.offsetX ?? canvas.width / 2;
          offsetY = state.offsetY ?? canvas.height / 2;
          zoom = state.zoom ?? 15;
          speedRange.value = speed = state.speed ?? 200;
          zoomRange.value = zoom;
          updateRulesList();
          updateAntsList();
          draw();
        } else {
          alert('Invalid state file!');
        }
      } catch {
        alert('Error parsing file!');
      }
    };
    reader.readAsText(file);
  };
  input.click();
}

// Export canvas as image
function exportImage() {
  const link = document.createElement('a');
  link.download = 'langtons_ant.png';
  link.href = canvas.toDataURL();
  link.click();
}

// Event listeners

startPauseBtn.onclick = () => {
  if (isRunning) {
    clearInterval(intervalId);
    isRunning = false;
    startPauseBtn.textContent = '▶️ Start';
  } else {
    intervalId = setInterval(stepSimulation, speed);
    isRunning = true;
    startPauseBtn.textContent = '⏸️ Pause';
  }
};

stepBtn.onclick = () => {
  if (!isRunning) stepSimulation();
};

resetBtn.onclick = () => {
  clearInterval(intervalId);
  isRunning = false;
  startPauseBtn.textContent = '▶️ Start';
  resetSimulation();
};

speedRange.oninput = e => {
  speed = +e.target.value;
  if (isRunning) {
    clearInterval(intervalId);
    intervalId = setInterval(stepSimulation, speed);
  }
};

zoomRange.oninput = e => {
  zoom = +e.target.value;
  draw();
};

showGridCheckbox.onchange = e => {
  showGrid = e.target.checked;
  draw();
};

showCoordsCheckbox.onchange = e => {
  showCoords = e.target.checked;
  draw();
};

addAntBtn.onclick = addAnt;
addRuleBtn.onclick = addRule;

saveStateBtn.onclick = saveState;
loadStateBtn.onclick = loadState;
exportImageBtn.onclick = exportImage;

// Panning the canvas with mouse drag
container.addEventListener('mousedown', e => {
  isPanning = true;
  container.style.cursor = 'grabbing';
  startPan = {x: e.clientX, y: e.clientY};
  panOrigin = {x: offsetX, y: offsetY};
});
window.addEventListener('mouseup', e => {
  isPanning = false;
  container.style.cursor = 'grab';
});
window.addEventListener('mousemove', e => {
  if (!isPanning) return;
  offsetX = panOrigin.x + (e.clientX - startPan.x);
  offsetY = panOrigin.y + (e.clientY - startPan.y);
  draw();
});

// Initialize UI
updateAntsList();
updateRulesList();
draw();

// ----------------------
// Interact.js draggable setup for panels
interact('.panel').draggable({
  allowFrom: 'h3',
  listeners: {
    move(event) {
      const target = event.target;
      const x = (parseFloat(target.getAttribute('data-x')) || 0) + event.dx;
      const y = (parseFloat(target.getAttribute('data-y')) || 0) + event.dy;

      target.style.transform = `translate(${x}px, ${y}px)`;
      target.setAttribute('data-x', x);
      target.setAttribute('data-y', y);
    }
  }
});
