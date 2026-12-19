'use strict'

const $ = s => document.querySelector(s)
const $$ = s => Array.from(document.querySelectorAll(s))
const storageKey = 'project-compass.workspace.v1'
const svg = name => '<svg class="icon" aria-hidden="true" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>'
const entities = {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => entities[ch])
const uniqueID = () => 'item-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2)
const starterTasks = () => steps.map(step => ({id:step.id, title:step.title, done:false}))
const blank = () => ({title:'', subject:'', deadline:'', goal:'', notes:'', tasks:starterTasks(), sources:[]})
const dialog = $('#modal')
const form = $('#modal-form')
const routes = ['planner','guide','ideas','notes']
const fields = $$('[data-field]')
let currentView, activeTip = 0, category = 'All', toastTimer, saveTimer
let corrupt = false
let state = load()
let openStep = steps.find(s => !state.tasks.find(t => t.id === s.id)?.done)?.id ?? steps[0].id

function load() {
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw === null) return blank()
    corrupt = true
    const saved = JSON.parse(raw)
    const isText = v => typeof v === 'string'
    if (!saved || !['title','subject','goal','deadline','notes'].every(k => isText(saved[k])) ||
       !Array.isArray(saved.tasks) || !Array.isArray(saved.sources) ||
       !saved.tasks.every(t => t && isText(t.id) && isText(t.title) && typeof t.done === 'boolean') ||
       !saved.sources.every(s => s && ['id','title','author','year','publisher','url','use'].every(k => isText(s[k])))) {
      throw Error('Unrecognized project data')
    }
    corrupt = false
    return saved
  } catch {
    return blank()
  }
}

function save(quiet = false) {
  clearTimeout(saveTimer)
  let saved = false
  try {
    if (!corrupt) {
      localStorage.setItem(storageKey, JSON.stringify(state))
      saved = true
    }
  } catch { /* The workspace still works in memory if storage is blocked or full. */ }
  const warning = $('#warning')
  warning.hidden = saved
  const status = $('#status')
  status.classList.toggle('unsaved', !saved)
  if (!saved) {
    warning.textContent = corrupt
      ? 'The saved project could not be read. It has been left untouched. Download any new work before leaving or resetting.'
      : 'Browser storage is unavailable or full. Changes are only in this tab. Download your project before leaving.'
    status.innerHTML = svg('TriangleAlert')+'<span>Not saved</span>'
    status.setAttribute('aria-label','Not saved. Local saving information')
  } else {
    warning.textContent = ''
    status.innerHTML = svg('CircleCheck')+'<span>Saved locally</span>'
    status.setAttribute('aria-label','Saved locally. Local saving information')
    if (!quiet) {
      status.classList.add('fresh')
      saveTimer = setTimeout(()=>status.classList.remove('fresh'), 900)
    }
  }
}

function toast(message) {
  clearTimeout(toastTimer)
  const box = $('#toast')
  box.textContent = message
  box.classList.add('show')
  toastTimer = setTimeout(()=>{box.classList.remove('show'); box.textContent=''}, 3200)
}

function goToView() {
  const hash = location.hash.slice(1)
  if (hash === 'main') {
    $('#main').focus()
    history.replaceState(null,'','#'+currentView)
    return
  }
  const next = routes.includes(hash) ? hash : 'planner'
  if (dialog.open) dialog.close()
  routes.forEach(id => {
    $('#'+id).hidden = id !== next
    const link = $('nav a[href="#'+id+'"]')
    if (id === next) link.setAttribute('aria-current','page')
    else link.removeAttribute('aria-current')
  })
  if (next === 'guide') drawGuide()
  document.title = $('#'+next+'-title').textContent.trim()+' · Project Compass'
  if (currentView) {
    window.scrollTo(0,0)
    $('#'+next+'-title').focus({preventScroll:true})
  }
  currentView = next
}

function fieldInfo() {
  $('#char-count').textContent = state.goal.length+' / 500'
  const n = state.notes.trim() ? state.notes.trim().split(/\s+/).length : 0
  $('#words').textContent = n+' word'+(n===1?'':'s')
  const date = $('#deadline')
  date.parentElement.classList.toggle('has-value', !!date.value)
  const when = $('#when')
  when.textContent = ''
  if (date.value && date.validity.valid) {
    const today = new Date()
    const now = Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())
    const days = Math.round((date.valueAsNumber-now)/86400000)
    when.textContent = days === 0 ? 'Due today' : days === 1 ? 'Due tomorrow' : days < 0
      ? Math.abs(days)+' day'+(days===-1?'':'s')+' overdue' : days+' days left'
    when.classList.toggle('late', days<0)
  }
}
function fillFields() {
  fields.forEach(f=>{ f.value = state[f.dataset.field] })
  fieldInfo()
}
function editField(e) {
  const field = e.target
  if (field.type==='date' && !field.validity.valid) {
    $('#when').textContent='Enter a valid date'
    $('#when').classList.add('late')
    return
  }
  state[field.dataset.field] = field.value
  fieldInfo()
  save()
}

function openDialog(title, body, onSubmit, focusTarget) {
  if (dialog.open) dialog.close()
  $('#modal-title').textContent = title
  form.innerHTML = body
  form.onsubmit = e => {
    e.preventDefault()
    if (onSubmit) onSubmit(new FormData(form))
  }
  form.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=()=>dialog.close())
  form.querySelectorAll('input[required]').forEach(input=>{
    input.oninput = ()=>input.setCustomValidity(input.value && !input.value.trim()?'Please enter some text.':'')
  })
  dialog.showModal()
  if (focusTarget) $(focusTarget).focus()
}
function buttons(text, dangerous=false) {
  return '<div class="modal-actions"><button type="button" class="btn secondary" data-cancel>Cancel</button><button class="btn '+(dangerous?'danger':'primary')+'" type="submit">'+text+'</button></div>'
}
function confirmAction(title, message, action, confirm) {
  openDialog(title,'<p>'+message+'</p>'+buttons(action,true),()=>{
    dialog.close()
    confirm()
  },'[data-cancel]')
}

function progress() {
  const n = state.tasks.length
  const done = state.tasks.filter(t => t.done).length
  const pct = n ? Math.round(done*100/n) : 0
  $('#completed').textContent = done+' of '+n+' task'+(n===1?'':'s')+' completed'
  $('#percentage').textContent = pct+'%'
  $('#progress').value = pct
  $('#progress').setAttribute('aria-valuetext', $('#completed').textContent)
  $('#all-done').hidden = !n || done!==n
  $('#empty-tasks').hidden = !!n
}

function drawTasks() {
  $('#task-list').innerHTML = state.tasks.map((t,i)=>`
    <li class="task">
      <label><input type="checkbox" ${t.done?'checked':''} data-task="${i}"><span>${esc(t.title)}</span></label>
      <button class="icon-btn more" id="task-btn-${i}" aria-label="Options for ${esc(t.title)}" aria-expanded="false" aria-controls="menu-${i}">${svg('Ellipsis')}</button>
      <div class="popup" id="menu-${i}" hidden>
        <button data-edit="${i}">${svg('Pencil')}Edit task</button>
        <button data-remove="${i}" class="red">${svg('Trash2')}Delete task</button>
      </div>
    </li>`).join('')
  progress()
}
function toggleTask(task,done) {
  task.done = done
  save()
  const next = steps.find(s=> !state.tasks.find(t=> t.id===s.id)?.done)
  if (next && currentView!=='guide') openStep=next.id
}
function hidePopup(restore=false) {
  const button = $('.more[aria-expanded="true"]')
  if (!button) return
  button.setAttribute('aria-expanded','false')
  button.nextElementSibling.hidden=true
  if (restore) button.focus()
}
function taskEditor(i) {
  const task = state.tasks[i]
  const title = task?'Edit task':'Add task'
  openDialog(title,`<label>Task name<input name="title" id="task-name" type="text" placeholder="e.g. Sketch the design" value="${esc(task?.title)}" maxlength="180" required autocomplete="off"></label>`+buttons(task?'Save changes':'Add task'), data=>{
    const value = data.get('title').trim()
    if (!value) return
    if (task) task.title=value
    else state.tasks.push({id:uniqueID(),title:value,done:false})
    dialog.close()
    save()
    drawTasks()
    $('#task-btn-'+(task?i:state.tasks.length-1)).focus()
    toast(task?'Task updated':'Task added')
  },'#task-name')
}
function taskClick(e) {
  const button = e.target.closest('button')
  if (!button) { hidePopup(); return }
  if (button.matches('.more')) {
    const wasOpen = button.getAttribute('aria-expanded')==='true'
    hidePopup()
    if (!wasOpen) {
      button.setAttribute('aria-expanded','true')
      const menu = button.nextElementSibling
      menu.hidden = false
      menu.classList.remove('above')
      if (menu.getBoundingClientRect().bottom>innerHeight-8) menu.classList.add('above')
      menu.firstElementChild.focus({preventScroll:true})
    }
  } else {
    hidePopup(true)
    if (button.hasAttribute('data-edit')) taskEditor(Number(button.dataset.edit))
    if (button.hasAttribute('data-remove')) {
      const index = Number(button.dataset.remove)
      confirmAction('Delete task?', 'Remove “'+esc(state.tasks[index].title)+'” from the checklist?', 'Delete task', ()=>{
        state.tasks.splice(index,1)
        save()
        drawTasks()
        ;($('#task-btn-'+Math.min(index,state.tasks.length-1))||$('#add-task')).focus()
        toast('Task deleted')
      })
    }
  }
}

function drawGuide() {
  $('#steps').innerHTML = steps.map((s,i)=>{
    const task = state.tasks.find(t=>t.id===s.id)
    const done = !!task?.done
    const action = done?'Mark incomplete':task?'Mark complete':'Add to checklist'
    return `<details class="card step" ${openStep===s.id?'open':''} data-step="${s.id}">
      <summary><span class="tile ${done?'green':s.tone}">${svg(done?'CircleCheckBig':s.icon)}</span>
        <span class="step-name"><span>Step ${i+1} of 5${done?' · Completed':''}</span><strong>${s.title}</strong></span>${svg('ChevronDown')}</summary>
      <div class="lesson">
        <p>${s.intro}</p>
        <ul>${s.actions.map(item=>'<li>'+item+'</li>').join('')}</ul>
        <p class="outcome"><strong>Before you move on</strong> ${s.outcome}</p>
        ${task && task.title!==s.title?'<p class="muted">Linked task “'+esc(task.title)+'”</p>':''}
        <div class="actions"><button id="step-${s.id}" class="btn primary" data-toggle="${s.id}">${svg(!task?'Plus':done?'RotateCcw':'Check')}${action}</button>
          <a class="btn secondary" href="#${s.link}">${s.label}</a></div>
      </div>
    </details>`
  }).join('')
  $$('.step').forEach(el=>el.addEventListener('toggle',()=>{
    if (!el.isConnected || !el.open) return
    openStep=el.dataset.step
    $$('.step').forEach(other=>{if(other!==el) other.open=false})
  }))
}
function handleStep(e) {
  const button = e.target.closest('[data-toggle]')
  if(!button) return
  const id=button.dataset.toggle
  const task=state.tasks.find(t=>t.id===id)
  if (task) toggleTask(task,!task.done)
  else {
    state.tasks.push({id,title:steps.find(s=>s.id===id).title,done:false})
    save()
  }
  const next = steps[steps.findIndex(s=>s.id===id)+1]
  openStep=task?.done && next?next.id:id
  drawTasks()
  drawGuide()
  const focus = openStep!==id ? $('.step[open] summary') : $('#step-'+id)
  focus.focus({preventScroll:true})
  if(openStep!==id) focus.scrollIntoView({block:'start'})
  toast(task?.done?'Step completed':task?'Step marked incomplete':'Step added to checklist')
}

function filterIdeas() {
  const terms = $('#query').value.trim().toLowerCase().split(/\s+/)
  const list = ideas.filter(idea=>{
    const searchable=[idea.title,idea.subject,idea.first,idea.goal].join(' ').toLowerCase()
    return (category==='All'||idea.subject===category) && terms.every(t=>searchable.includes(t))
  })
  $$('#filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===category)))
  $('#results').textContent = list.length+' idea'+(list.length===1?'':'s')
  $('#no-results').hidden = list.length!==0
  $('#idea-grid').innerHTML = list.map(idea=>`<article class="card idea">
    <div class="subject"><span class="tile ${idea.tone}">${svg(idea.icon)}</span>${esc(idea.subject)}</div>
    <h2>${esc(idea.title)}</h2><p>${esc(idea.goal)}</p>
    <p class="first"><strong>First step</strong> ${esc(idea.first)}</p>
    <button class="btn compact" data-idea="${ideas.indexOf(idea)}" aria-label="Use idea: ${esc(idea.title)}">${svg('Plus')}Use idea</button>
  </article>`).join('')
}

function useIdea(idea) {
  const existing=state.title||state.subject||state.goal
  const duplicate=state.tasks.some(t=>t.title===idea.first)
  openDialog('Use this idea?',`
    <div class="choice"><strong>${esc(idea.title)}</strong><p>${esc(idea.goal)}</p></div>
    <p>${existing?'This will replace your current project title, subject and goal.':'This fills in your project title, subject and goal.'} Your deadline, existing tasks, notes and sources will stay the same.</p>
    ${duplicate?'':`<label class="option"><input type="checkbox" name="first" checked> Add the first step to my checklist</label>`}
    ${buttons('Use idea')}`, data=>{
    state.title=idea.title
    state.subject=idea.subject
    state.goal=idea.goal
    if (data.has('first') && !duplicate) state.tasks.unshift({id:uniqueID(),title:idea.first,done:false})
    dialog.close()
    fillFields()
    drawTasks()
    save()
    location.hash='planner'
    toast('Idea added to your planner')
  },'[data-cancel]')
}

function citation(s) {
  const end = text => text && /[.!?]$/.test(text)?text:text?text+'.':''
  const date='('+(s.year||'n.d.')+').'
  return (s.author ? [end(s.author),date,end(s.title),end(s.publisher),s.url] :
    [end(s.title),date,end(s.publisher),s.url]).filter(Boolean).join(' ')
}
function drawSources() {
  $('#empty-sources').hidden = state.sources.length>0
  $('#copy').hidden = !state.sources.length
  $('#source-list').innerHTML = state.sources.map((s,i)=>`<li>
    <div class="source-head"><h3>${esc(s.title)}</h3>
      <button class="icon-btn" aria-label="Edit source ${esc(s.title)}" data-edit-source="${i}">${svg('Pencil')}</button>
      <button class="icon-btn red" aria-label="Delete source ${esc(s.title)}" data-delete-source="${i}">${svg('Trash2')}</button>
    </div>
    <p>${esc(citation({...s,url:''}))}
      ${/^https?:\/\//i.test(s.url)?'<a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.url)+'</a>':''}</p>
    ${s.use?'<p class="use"><strong>Used for</strong> '+esc(s.use)+'</p>':''}
  </li>`).join('')
}

function sourceEditor(i) {
  const s=state.sources[i]
  const field=(key,label,placeholder,max=180)=>`<label>${label}<input type="${key==='url'?'url':'text'}" maxlength="${max}" id="src-${key}" name="${key}" placeholder="${placeholder}" value="${esc(s?.[key])}" ${key==='title'?'required':''}></label>`
  openDialog(s?'Edit source':'Add source',`
    <div class="fields">
      ${field('title','Source title (required)','Article, book, video or interview')}
      <div class="row">
        ${field('author','Author or group','Who created it?')}
        ${field('year','Year or date','e.g. 2025',40)}
      </div>
      ${field('publisher','Publisher or website','Where was it published?')}
      ${field('url','Link','https://example.org/article',2048)}
      <label>How did you use it?<textarea name="use" rows="2" maxlength="1200" placeholder="Idea, quote or data and page number">${esc(s?.use)}</textarea></label>
    </div>${buttons(s?'Save changes':'Add source')}`, data=>{
      const source=Object.fromEntries([...data].map(([k,v])=>[k,v.trim()]))
      if (!source.title) return
      if (source.url) {
        try {
          const parsed = new URL(source.url)
          if (!/^https?:\/\//i.test(source.url)||!parsed.hostname) throw Error()
        } catch {
          $('#src-url').setCustomValidity('Enter a web address beginning with https:// or http://')
          $('#src-url').reportValidity()
          return
        }
      }
      source.id = s?.id ?? uniqueID()
      if (s) state.sources[i]=source
      else state.sources.push(source)
      dialog.close()
      save()
      drawSources()
      if(s) $('[data-edit-source="'+i+'"]').focus()
      toast(s?'Source updated':'Source added')
    },'#src-title')
  $('#src-url').oninput=e=>e.target.setCustomValidity('')
}
function sourceClick(e) {
  const b=e.target.closest('button')
  if(!b) return
  if(b.hasAttribute('data-edit-source')) sourceEditor(Number(b.dataset.editSource))
  else if (b.hasAttribute('data-delete-source')) {
    const i=Number(b.dataset.deleteSource)
    confirmAction('Delete source?', 'Remove “'+esc(state.sources[i].title)+'” from your references?', 'Delete source', ()=>{
      state.sources.splice(i,1)
      drawSources()
      save()
      $('#add-source').focus()
      toast('Source deleted')
    })
  }
}

async function copyReferences() {
  const text=state.sources.map(citation).join('\n\n')
  try {
    await navigator.clipboard.writeText(text)
    toast('References copied')
  } catch {
    openDialog('Copy references','<p>Select and copy your references below.</p><textarea rows="6" id="refs" readonly>'+esc(text)+'</textarea><button type="button" class="btn primary" data-cancel>Done</button>')
    $('#refs').select()
  }
}

function download() {
  const data=[
    state.title.trim()||'Untitled project',
    'Subject: '+(state.subject||'Not set'), 'Deadline: '+(state.deadline||'Not set'),
    '\nPROJECT GOAL',state.goal||'No goal yet.',
    '\nTASK CHECKLIST', $('#completed').textContent,
    ...state.tasks.map(t=>(t.done?'[x] ':'[ ] ')+t.title),
    '\nNOTES',state.notes||'No notes yet.',
    '\nSOURCES',state.sources.length?state.sources.map(s=>citation(s)+(s.use?'\nUsed for: '+s.use:'')).join('\n\n'):'No sources yet.'
  ].join('\n')
  const url=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}))
  const a=document.createElement('a')
  a.download='Project-Compass.txt'
  a.href=url
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}

function reset() {
  confirmAction('Reset project?',
    'This permanently clears your project details, tasks, notes and sources in this browser and restores the five starter tasks. Download a copy first if you need one.',
    'Reset project',()=>{
      state=blank()
      corrupt=false
      category='All'
      $('#query').value=''
      activeTip=0
      openStep=steps[0].id
      save()
      refresh()
      if(currentView!=='planner') location.hash='planner'
      else {
        window.scrollTo(0,0)
        $('#planner-title').focus()
      }
      toast('Planner reset')
    })
}
function settings() {
  const stored = $('#warning').hidden
  openDialog('Project settings',`
    <div class="choice"><strong>${stored?'Saved locally':'Local saving unavailable'}</strong>
      <p>${stored?'Changes save automatically in this browser on this device. Clearing site data or ending a private session can erase your work.':esc($('#warning').textContent)}</p></div>
    <p>This planner holds one project at a time. Download a text copy of your project details, tasks, notes and references before starting a new one.</p>
    <div class="settings-row"><button type="button" class="btn primary" id="download-modal">${svg('Download')}Download project</button>
    <button type="button" class="btn secondary red" id="reset-modal">${svg('RotateCcw')}Reset project</button></div>`)
  $('#download-modal').onclick=download
  $('#reset-modal').onclick=reset
}
function refresh() {
  fillFields()
  drawTasks()
  drawSources()
  filterIdeas()
  $('#tip-text').textContent=tips[activeTip]
}

$$('[data-icon]').forEach(i=>i.outerHTML=svg(i.dataset.icon))
$('#filters').innerHTML = ['All',...new Set(ideas.map(i=>i.subject))].map(s=>'<button>'+esc(s)+'</button>').join('')
fields.forEach(f=>f.addEventListener('input',editField))
$('#deadline').addEventListener('change',editField)
$('#task-list').onclick=taskClick
$('#task-list').onchange=e=>{
  const checkbox=e.target
  toggleTask(state.tasks[Number(checkbox.dataset.task)],checkbox.checked)
  progress()
  toast($('#completed').textContent)
}
$('#add-task').onclick=()=>taskEditor()
$('#restore-tasks').onclick=()=>{
  state.tasks=starterTasks()
  save()
  drawTasks()
  $('#add-task').focus()
  toast('Starter tasks restored')
}
$('#tip-next').onclick=()=>{
  activeTip=(activeTip+1)%tips.length
  $('#tip-text').textContent=tips[activeTip]
}
$('#steps').onclick=handleStep
$('#query').oninput=filterIdeas
$('#filters').onclick=e=>{
  if (e.target.matches('button')) {
    category=e.target.textContent
    filterIdeas()
  }
}
$('#clear-filters').onclick=()=>{
  category='All'
  $('#query').value=''
  filterIdeas()
  $('#query').focus()
}
$('#idea-grid').onclick=e=>{
  const btn=e.target.closest('[data-idea]')
  if(btn) useIdea(ideas[Number(btn.dataset.idea)])
}
$('#source-list').onclick=sourceClick
$('#add-source').onclick=()=>sourceEditor()
$('#copy').onclick=copyReferences
$('#close').onclick=()=>dialog.close()
$('#status').onclick=$('#settings').onclick=settings
$('#export').onclick=download
$('#reset').onclick=reset
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && !dialog.open) hidePopup(true)
})
document.addEventListener('click',e=>{if(!e.target.closest('.task')) hidePopup()})
document.addEventListener('focusin',e=>{
  const button = $('.more[aria-expanded="true"]')
  if (button && !button.parentElement.contains(e.target)) hidePopup()
})
window.addEventListener('hashchange',goToView)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)fieldInfo()})
save(true)
refresh()
if(location.hash==='#main') history.replaceState(null,'','#planner')
goToView()
