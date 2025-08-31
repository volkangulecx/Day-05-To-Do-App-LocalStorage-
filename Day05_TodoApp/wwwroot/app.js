const STORAGE_KEY = 'todos.v1';
let todos = [];
let filter = 'all'; // all | active | completed

const addForm = document.getElementById('addForm');
const newTodo = document.getElementById('newTodo');
const addErr = document.getElementById('addErr');
const list = document.getElementById('list');
const leftCount = document.getElementById('leftCount');
const clearCompletedBtn = document.getElementById('clearCompleted');
const statusEl = document.getElementById('status');

function load(){
  try{ todos = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch{ todos = []; }
}
function save(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(todos)); }

function render(){
  list.innerHTML = '';
  const filtered = todos.filter(t => filter==='all' ? true : filter==='active' ? !t.completed : t.completed);
  filtered.forEach((t, idx) => {
    const li = document.createElement('li');
    li.className = 'item' + (t.completed ? ' completed' : '');
    li.setAttribute('data-id', t.id);
    li.setAttribute('draggable', 'true');

    const label = document.createElement('label');
    label.className = 'item-body';
    const cb = document.createElement('input');
    cb.type = 'checkbox'; cb.checked = t.completed; cb.setAttribute('aria-label', 'Tamamlandı');
    const span = document.createElement('span'); span.className='title'; span.textContent = t.title;
    label.appendChild(cb); label.appendChild(span);

    const del = document.createElement('button');
    del.className = 'del'; del.type = 'button'; del.setAttribute('aria-label','Sil'); del.textContent='✕';

    li.appendChild(label); li.appendChild(del);
    list.appendChild(li);
  });
  const left = todos.filter(t=>!t.completed).length;
  leftCount.textContent = `${left} görev kaldı`;
}

function addTodo(title){
  const t = title.trim();
  if(!t){ addErr.textContent = 'Boş görev eklenemez'; return; }
  addErr.textContent='';
  todos.push({ id: Date.now().toString(36), title: t, completed: false });
  save(); render();
  statusEl.textContent = 'Görev eklendi';
}

function toggleTodo(id){
  const it = todos.find(x=>x.id===id); if(!it) return;
  it.completed = !it.completed; save(); render();
}

function deleteTodo(id){
  todos = todos.filter(x=>x.id!==id); save(); render();
  statusEl.textContent = 'Görev silindi';
}

function clearCompleted(){
  const had = todos.some(t=>t.completed);
  todos = todos.filter(t=>!t.completed); save(); render();
  if(had) statusEl.textContent = 'Tamamlananlar temizlendi';
}

// Drag & Drop (stretch)
let dragId = null;
list.addEventListener('dragstart', (e)=>{
  const li = e.target.closest('.item'); if(!li) return;
  dragId = li.dataset.id; li.classList.add('dragging');
});
list.addEventListener('dragend', (e)=>{
  const li = e.target.closest('.item'); if(li) li.classList.remove('dragging');
  dragId = null;
});
list.addEventListener('dragover', (e)=>{ e.preventDefault(); });
list.addEventListener('drop', (e)=>{
  e.preventDefault();
  const targetLi = e.target.closest('.item'); if(!targetLi || !dragId) return;
  const targetId = targetLi.dataset.id;
  if(targetId === dragId) return;
  const from = todos.findIndex(t=>t.id===dragId);
  const to = todos.findIndex(t=>t.id===targetId);
  const [moved] = todos.splice(from,1);
  todos.splice(to,0,moved);
  save(); render();
});

// Delegated events
list.addEventListener('change', (e)=>{
  const li = e.target.closest('.item'); if(!li) return;
  if(e.target.type === 'checkbox'){ toggleTodo(li.dataset.id); }
});
list.addEventListener('click', (e)=>{
  const li = e.target.closest('.item'); if(!li) return;
  if(e.target.classList.contains('del')){ deleteTodo(li.dataset.id); }
});

// Add form
addForm.addEventListener('submit', (e)=>{
  e.preventDefault(); addTodo(newTodo.value); addForm.reset(); newTodo.focus();
});

// Filters
for(const r of document.querySelectorAll('input[name="filter"]')){
  r.addEventListener('change', ()=>{ filter = r.value; render(); });
}

// Clear completed
clearCompletedBtn.addEventListener('click', clearCompleted);

// Init
load(); render();
