// TasteBridge article interactions. All reader choices stay in this page.
(() => {
const story = document.getElementById('tb-story');
if (!story) return;
(() => {
  const demo = story.querySelector('#vote-demo');
  if (!demo) return;
  const votes = { a: null, b: null };
  let last = null;
  const buttons = [...demo.querySelectorAll('[data-voter]')];
  const undo = demo.querySelector('#vote-undo');
  const status = demo.querySelector('#vote-status');
  const next = () => !votes.a ? 'a' : !votes.b ? 'b' : null;
  const label = { yes: 'interested', pass: 'not interested', unsure: 'not sure' };
  function render() {
    const turn = next();
    for (const button of buttons) {
      const { voter, vote } = button.dataset;
      const selected = votes[voter] === vote;
      button.setAttribute('aria-pressed', String(selected));
      button.disabled = !selected && voter !== turn;
    }
    undo.disabled = !last;
    const pass = votes.a === 'pass' || votes.b === 'pass';
    const match = votes.a === 'yes' && votes.b === 'yes';
    if (turn === 'a') status.textContent = votes.b
      ? 'Reader A’s vote is cleared. Reader B’s vote is still selected.'
      : 'Reader A’s turn';
    else if (turn === 'b') status.textContent = `Reader A is ${label[votes.a]}. Reader B’s turn.`;
    else if (pass) status.textContent = 'Both readers voted. With a pass, the app shows the next book.';
    else if (match) status.textContent = 'Two yes votes. You can choose this book together.';
    else status.textContent = 'No one passed, but you don’t have two yes votes. The book stays open.';
    demo.dataset.outcome = turn ? 'open' : pass ? 'pass' : match ? 'match' : 'open';
  }
  const focusTurn = () => {
    const target = buttons.find(button => button.dataset.voter === next() && !button.disabled);
    if (target) target.focus();
    else buttons.find(button => button.getAttribute('aria-pressed') === 'true')?.focus();
  };
  for (const button of buttons) button.addEventListener('click', () => {
    const { voter, vote } = button.dataset;
    const before = votes[voter];
    if (before !== vote && voter !== next()) return;
    last = { voter, before };
    votes[voter] = before === vote ? null : vote;
    render();
    if (before === vote && !button.disabled) button.focus();
    else if (next()) focusTurn();
    else undo.focus();
  });
  undo.addEventListener('click', () => {
    if (!last) return;
    votes[last.voter] = last.before;
    last = null;
    render();
    focusTurn();
  });
  const openFromLink = () => { if (location.hash === '#vote-demo') demo.open = true; };
  window.addEventListener('hashchange', openFromLink);
  for (const link of story.querySelectorAll('a[href$="#vote-demo"]')) link.addEventListener('click', () => { demo.open = true; });
  openFromLink();
  render();
})();
(() => {
  const captions = {
    bridge: {
      a: 'Eco’s novel and Christie’s mystery share three tags — Mystery, Crime and Classics.',
      b: 'Eco’s novel and Tolkien’s fantasy share one tag, Classics.',
      both: 'Eco’s novel shares three tags with the Christie book and one with the Tolkien book.'
    },
    galaxy: {
      a: 'The blue point marks The Tombs of Atuan, the closest book from Reader A’s shelf to this suggestion in the model.',
      b: 'The coral point marks Ship of Magic, the closest book from Reader B’s shelf to this suggestion in the model.',
      pick: 'The Dragonbone Chair came first on this pair’s shortlist.'
    }
  };
  for (const figure of story.querySelectorAll('[data-explorer]')) {
    const copy = captions[figure.dataset.explorer];
    const buttons = [...figure.querySelectorAll('[data-view-button]')];
    const readout = figure.querySelector('.explorer-note');
    if (!copy || !readout) continue;
    const show = key => {
      if (!Object.hasOwn(copy, key)) return;
      figure.dataset.view = key;
      for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.viewButton === key));
      if (readout.textContent !== copy[key]) readout.textContent = copy[key];
    };
    for (const button of buttons) button.addEventListener('click', () => show(button.dataset.viewButton));
    show(figure.dataset.view);
  }
})();
(() => {
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function cue(el){if(!el||reduced.matches)return;el.classList.remove('visual-update');void el.offsetWidth;el.classList.add('visual-update');}
const vote=story.querySelector('#vote-status');
if(vote)new MutationObserver(()=>cue(vote)).observe(vote,{childList:true,characterData:true,subtree:true});
for(const el of story.querySelectorAll('.explorer-note')) new MutationObserver(()=>cue(el)).observe(el,{childList:true,characterData:true,subtree:true});
for(const input of story.querySelectorAll('input[name="rank-mode"]')) input.addEventListener('change',()=>{
  const example = story.querySelector('.rank-example.' + input.id);
  const book = example.querySelector('div > strong').textContent;
  story.querySelector('#ranking-change').textContent = 'Earlier model, first pick: ' + book + '. Public app, in order: ' + Array.from(example.querySelectorAll('li'), el => el.innerText).join(', ') + '.';
  cue(example);
});
if('IntersectionObserver'in window && !reduced.matches){
const io=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('in-view');io.unobserve(e.target);}}, {threshold:.3});
story.querySelectorAll('.flow-reveal').forEach(el=>io.observe(el));
}
})();
(() => {
  const pane = story.querySelector('#playable');
  if (!pane) return;
  const state = {mode:'screen', phase:'a', submitted:[], votes:[]};
  const phases=['a','b','review','vote-a','vote-b','outcome'];
  const readers = {
    a: {
      label: 'Reader A',
      shelf: 'Mystery',
      books: [
        'And Then There Were None', 'Murder on the Orient Express', 'The Mysterious Affair at Styles',
        'The Murder of Roger Ackroyd', 'Murder at the Vicarage'
      ]
    },
    b: {
      label: 'Reader B',
      shelf: 'Fantasy',
      books: [
        'The Hobbit', 'The Fellowship of the Ring', 'The Return of the King',
        'The Two Towers', 'The Silmarillion'
      ]
    }
  };
  const groups=Array.from(pane.querySelectorAll('[data-step]'));
  const modeBtns=Array.from(pane.querySelectorAll('[data-play-mode]'));
  const out=pane.querySelector('#play-progress');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const nextTitles={a:'Add Reader A’s favorites',b:'Add Reader B’s favorites',review:'Both shelves are ready', 'vote-a':'Reader A: Cast a vote','vote-b':'Reader B: Cast a vote',outcome:'See what happens'};
  function render(focus=false){
    for(const btn of modeBtns) btn.setAttribute('aria-pressed',String(btn.dataset.playMode===state.mode));
    groups.forEach(g=>{g.hidden=g.dataset.step!==state.phase});
    const active=groups.find(g=>!g.hidden);
    pane.querySelector('#play-handoff').textContent=state.mode==='screen'?'Pass the screen to Reader B to add the second shelf.':'You’re the invited reader now. Add your five books.';
    pane.querySelector('#play-mode-explanation').textContent=state.mode==='screen'?'Start with Reader A’s books, then pass the screen to Reader B.':'Start with Reader A. After the first shelf, you’ll take the invited reader’s turn here.';
    out.textContent='Step '+(phases.indexOf(state.phase)+1)+' of '+phases.length+': '+nextTitles[state.phase];
    if(state.phase==='outcome') {
      const both=state.votes.length===2&&state.votes.every(x=>x==='yes');
      pane.querySelector('#play-result-title').textContent=both?'You both said yes':'Not a match this round';
      pane.querySelector('#play-result-copy').textContent=both?'The Name of the Rose is your shared pick.':'In the app, a pass brings up the next book. Choose Start over to vote again.';
    }
    if(focus){
      if(!reduced.matches&&active.animate)active.animate([{opacity:.55,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:225,easing:'ease-out'});
      active.querySelector('h3').focus({preventScroll:true});
    }
  }
  for(const btn of modeBtns)btn.addEventListener('click',()=>{state.mode=btn.dataset.playMode;state.phase='a';state.submitted=[];state.votes=[];render()});
  for(const [id,r] of Object.entries(readers)){
    const list=pane.querySelector('[data-books="'+id+'"]');
    for(const book of r.books){const li=document.createElement('li');li.textContent=book;list.append(li);}
  }
  pane.addEventListener('click',e=>{
    const btn=e.target.closest('button[data-act]');
    if(!btn||btn.closest('[hidden]'))return;
    const {act,value}=btn.dataset;
    if(act==='a'&&state.phase==='a'){state.submitted=['a'];state.phase='b';}
    else if(act==='b'&&state.phase==='b'&&state.submitted.includes('a')){state.submitted.push('b');state.phase='review';}
    else if(act==='start-vote'&&state.phase==='review'){state.phase='vote-a';}
    else if(act==='vote-a'&&state.phase==='vote-a'){state.votes=[value];state.phase='vote-b';}
    else if(act==='vote-b'&&state.phase==='vote-b'){state.votes.push(value);state.phase='outcome';}
    else if(act==='reset'){state.phase='a';state.votes=[];state.submitted=[];}
    else return;
    render(true);
  });
  render();
})();
(() => {
  const reveal=()=>{const id=location.hash.slice(1);
    if(!['walkthrough','results-table','vote-demo'].includes(id))return;
    story.querySelector('#' + id).open=true;
  };
  window.addEventListener('hashchange',reveal);
  for(const d of story.querySelectorAll('details[id]'))for(const a of story.querySelectorAll('a[href$="#'+d.id+'"]'))a.addEventListener('click',()=>{d.open=true});
  reveal();
})();
})();
