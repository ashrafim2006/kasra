'use strict';

// MathLive 0.111.4 exposes flat cursor offsets, including nested branches.
// Read the tree to choose destinations. Only edit through the mathfield API.
function createNavigation(field, sheet, format, sync) {
  const hint=document.getElementById('hoverSlot');
  const caret=document.getElementById('slotCaret');
  const rowButton=document.getElementById('addRow');
  const columnButton=document.getElementById('addColumn');
  const model=()=>field._mathfield.model;
  const offset=a=>model().offsetOf(a);
  const atCursor=()=>model().at(field.position);
  const before=a=>offset(a.leftSibling);
  const info=a=>field.getElementInfo(offset(a))?.bounds;
  const scriptKey=up=>up?'superscript':'subscript';
  const emptyGroup=a=>a?.type==='group' && a.body?.length===1;
  const isScript=a=>a?.type==='subsup';
  const isLeft=a=>isScript(a) && emptyGroup(a.leftSibling);
  const isSlot=a=>a?.type==='placeholder';
  const hasContent=branch=>branch?.length>1;
  const last=branch=>branch[branch.length-1];
  let pending=null, frame=0, cached=null;
  let pointer=null;

  function selectAtom(atom) {
    if(!atom) return;
    const i=offset(atom);
    if(isSlot(atom)) field.selection=[i-1,i];
    else field.position=i;
  }
  function enter(branch) {
    if(!branch?.length) return false;
    selectAtom(branch.find(isSlot)||last(branch));
    return true;
  }
  function place(el,p) {
    el.hidden=!p;
    if(!p) return;
    el.style.left=p.x+'px';
    el.style.top=p.y+'px';
    el.style.height=p.size+'px';
    if(el===hint) el.style.width=p.size+'px';
  }
  function hideHint() {
    hint.hidden=true;
    pointer=null;
    if(frame) cancelAnimationFrame(frame);
    frame=0;
  }
  function cancel() {
    pending=null;
    caret.hidden=true;
    field.classList.remove('waiting');
    hideHint();
  }
  function invalidate() {
    cached=null;
    cancel();
  }
  function selectedSlot() {
    const [a,b]=field.selection.ranges[0];
    const atom=model().at(b);
    return b===a+1 && isSlot(atom)?atom:null;
  }

  // Group nested overset/underset labels around the same arrow.
  function arrowInfo(atom) {
    if(!atom) return null;
    let root=atom;
    while(root.parent?.type==='overunder' && root.parentBranch==='body') root=root.parent;
    let a=root, top=null, bottom=null;
    while(a?.type==='overunder') {
      if(hasContent(a.above)) top=a.above;
      if(hasContent(a.below)) bottom=a.below;
      if(/^\\x(left|right)arrow$/.test(a.command)) break;
      if(a.body?.length!==2) return null;
      a=a.body[1];
    }
    const cmd=a?.command;
    if(!cmd || !/^\\(?:(?:long|x)?(?:left|right|leftright)arrow|rightleftharpoons|leftrightharpoons|rightleftarrows|to|gets)$/.test(cmd)) return null;
    return {root,cmd,top,bottom};
  }
  function anchor(a) {
    if(!a) return null;
    if(isScript(a)) return isLeft(a)?a.rightSibling:a.leftSibling;
    if(a.type==='first') return a.rightSibling;
    return a;
  }
  // Keep the two letters of symbols such as Na together when crossing from
  // mass/atomic number to charge. Ordinary left/right still moves one letter.
  function elementEdge(base,left) {
    const first=left?base?.leftSibling:base;
    const second=left?base:base?.rightSibling;
    if(/^[A-Z]$/.test(first?.value||'') && /^[a-z]$/.test(second?.value||''))
      return left?first:second;
    return base;
  }
  function destination(base,up,left=false) {
    if(!base || isSlot(base) || base.type==='first') return null;
    const arrow=arrowInfo(base);
    if(arrow) return {base:arrow.root,arrow,up,branch:up?arrow.top:arrow.bottom};
    const owner=left ? (isLeft(base.leftSibling)?base.leftSibling:null)
      : base.subsupPlacement!==undefined ? base : isScript(base.rightSibling)?base.rightSibling:null;
    return {base,up,left,owner,branch:owner?.[scriptKey(up)]};
  }
  function pointFor(d,bounds=info(d.base)) {
    if(!bounds || bounds.width<=0) return null;
    const size=Math.max(11,Math.min(26,bounds.height*(d.slot ? .63 : .45)));
    const x=(bounds.left+bounds.right)/2, y=(bounds.top+bounds.bottom)/2;
    if(d.slot) return {x,y,size};
    return {
      x:d.arrow?x:d.left?bounds.left-size*.47:bounds.right+size*.47,
      y:y+(d.up?-1:1)*bounds.height*.46,size
    };
  }
  function activate(d) {
    if(!d) return false;
    cancel();
    field.focus();
    if(d.slot) {selectAtom(d.slot);return true;}
    if(hasContent(d.branch)) return enter(d.branch);
    // Keep an empty optional target outside the document, including its undo stack.
    pending=d;
    const p=pointFor(d);
    field.classList.add('waiting');
    place(caret,p);
    if(!p) requestAnimationFrame(()=>{if(pending===d) place(caret,pointFor(d))});
    return true;
  }
  function branchLatex(branch) {
    if(!hasContent(branch)) return '';
    return field.getValue(offset(branch[0]),offset(last(branch)),'latex');
  }
  function labelledArrow(d,value) {
    const {cmd,top,bottom}=d.arrow;
    const above=d.up?value:branchLatex(top);
    const below=d.up?branchLatex(bottom):value;
    if(/^\\(?:(?:x|long)?(?:right|left)arrow|to|gets)$/.test(cmd)) {
      const dir=cmd.includes('left')||cmd==='\\gets'?'left':'right';
      return '\\x'+dir+'arrow'+(below?'['+below+']':'')+'{'+above+'}';
    }
    const decorated=above?'\\overset{'+above+'}{'+cmd+'}':cmd;
    return below?'\\underset{'+below+'}{'+decorated+'}':decorated;
  }
  function write(value) {
    if(!pending) return false;
    const d=pending;
    cancel();
    const pos=offset(d.base);
    if(pos<0) return false;
    field._mathfield.stopCoalescingUndo();
    const opts={format:'latex',selectionMode:'after'};
    if(d.arrow) {
      const latex=labelledArrow(d,value);
      field.selection=[before(d.base),pos];
      field.insert(latex,opts);
      const result=arrowInfo(atCursor());
      if(result) enter(d.up?result.top:result.bottom);
    } else if(d.left && !d.owner) {
      field.position=before(d.base);
      field.insert('{}'+(d.up?'^':'_')+'{'+value+'}',opts);
      enter(atCursor()[scriptKey(d.up)]);
    } else {
      field.position=d.left?before(d.owner):pos;
      field.executeCommand(d.up?'moveToSuperscript':'moveToSubscript');
      field.insert(value,{format:'latex',selectionMode:'placeholder'});
    }
    sync();
    return true;
  }

  function scriptContext(atom) {
    for(let a=atom;a?.parent;a=a.parent) {
      const branch=a.parentBranch;
      if(branch==='superscript'||branch==='subscript') {
        const owner=a.parent;
        return {base:anchor(owner),owner,left:isLeft(owner),up:branch==='superscript'};
      }
      if((branch==='above'||branch==='below') && a.parent.type==='overunder') {
        let root=a.parent;
        while(root.parent?.type==='overunder' && root.parentBranch==='body') root=root.parent;
        if(arrowInfo(root)) return {base:root,owner:root,up:branch==='above'};
      }
      if(Array.isArray(branch)||a.parent.type==='genfrac') break;
    }
    return null;
  }
  function vertical(up,left=false,explicit=false) {
    const a=selectedSlot()||atCursor();
    const context=pending||scriptContext(a);
    if(context) {
      const side=explicit?left:left||!!context.left;
      const switching=side!==!!context.left;
      if(!switching && up===context.up) return true;
      const base=switching?elementEdge(context.base,side):context.base;
      return activate(destination(base,up,side));
    }
    if(!explicit && !left) {
      for(let node=a;node?.parent;node=node.parent) {
        const branch=node.parentBranch,parent=node.parent;
        if(Array.isArray(branch)) {
          const [row,col]=branch;
          const next=row+(up?-1:1);
          if(next>=0 && next<parent.rows.length) return enter(parent.getCell(next,col));
          // At the outer rows, keep the cell. The toolbar still permits scripts here.
          return true;
        }
        if(parent.type==='genfrac') {
          if(branch===(up?'below':'above')) return enter(up?parent.above:parent.below);
          break;
        }
      }
    }
    const [start,end]=field.selection.ranges[0];
    let base=anchor(a);
    if(left && end>start && !selectedSlot()) base=anchor(model().at(start).rightSibling);
    else if(left) base=elementEdge(base,true);
    if(!base) return false;
    if(base.type==='array') {
      const row=up?base.rows.length-1:0;
      return enter(base.getCell(row,0));
    }
    if(base.type==='genfrac'&&!explicit) return enter(up?base.above:base.below);
    return activate(destination(base,up,left));
  }
  function horizontal(right) {
    const a=selectedSlot()||atCursor();
    const ctx=pending||scriptContext(a);
    if(ctx?.base) {
      const base=right && ctx.left?elementEdge(ctx.base,false):ctx.base;
      cancel();
      if(right) field.position=offset(isScript(base.rightSibling)&&!isLeft(base.rightSibling)?base.rightSibling:base);
      else field.position=before(isLeft(base.leftSibling)?base.leftSibling.leftSibling:base);
      return true;
    }
    if(!selectedSlot() && !field.selectionIsCollapsed) return false;
    // Keep ordinary left/right movement on the current line. Never descend
    // through every superscript, matrix cell or label just to cross a symbol.
    const sib=a.siblings;
    if(!sib?.length) return false;
    let target=right?a.rightSibling:a.leftSibling;
    if(!right && isScript(a) && !isLeft(a)) target=a.leftSibling?.leftSibling;
    if(!right && isLeft(target)) target=target.leftSibling?.leftSibling;
    if(right && isScript(target)) target=target.rightSibling;
    if(right && emptyGroup(target) && isLeft(target.rightSibling)) target=target.rightSibling.rightSibling;
    if(right && target?.rightSibling?.type==='subsup' && !isLeft(target.rightSibling)) target=target.rightSibling;
    if(!target || (target.type==='first' && isSlot(a))) {
      if(Array.isArray(a.parentBranch)) {
        const [row,col]=a.parentBranch;
        const next=col+(right?1:-1);
        if(next>=0 && next<a.parent.rows[row].length) return enter(a.parent.getCell(row,next));
      }
      if(a.parent?.parent) {
        field.position=right?offset(a.parent):before(a.parent);
        return true;
      }
      return false;
    }
    selectAtom(target);
    return true;
  }

  function keydown(e) {
    if(e.ctrlKey||e.metaKey||e.isComposing) return false;
    const k=e.key;
    if(!e.shiftKey && (k==='ArrowUp'||k==='ArrowDown')) return vertical(k==='ArrowUp',e.altKey);
    if(e.altKey) return false;
    if(!e.shiftKey && (k==='ArrowRight'||k==='ArrowLeft')) return horizontal(k==='ArrowRight');
    if(!pending) return false;
    if(['Escape','Backspace','Delete','Tab',' '].includes(k)) {cancel();return true;}
    if(k.length===1 && !/[\\{}_^$&#%]/.test(k)) return write(format(k));
    if(k.length===1 || ['Home','End','Enter'].includes(k)) cancel();
    return false;
  }
  function candidates() {
    if(cached) return cached;
    // Do layout reads only on pointer movement, never per typed character.
    const list=[];
    const atoms=model().atoms;
    const byId=new Map(atoms.filter(a=>a.id).map(a=>[a.id,a]));
    for(const node of field.shadowRoot.querySelectorAll('.ML__base [data-atom-id]')) {
      const atom=byId.get(node.dataset.atomId);
      if(!atom || atom.type==='first'||isScript(atom)) continue;
      const bounds=node.getBoundingClientRect();
      if(!bounds.width||!bounds.height) continue;
      if(isSlot(atom)) {
        const d={base:atom,slot:atom};
        list.push({d,p:pointFor(d,bounds)});
        continue;
      }
      if(atom.parent?.type==='overunder' || atom.type==='array' || atom.type==='genfrac') continue;
      if(atom.type==='group' && atom.body?.length>1) continue;
      const arrow=arrowInfo(atom);
      if(atom.type==='overunder' && !arrow) continue;
      for(const up of [true,false]) {
        for(const left of arrow?[false]:[false,true]) {
          const d=destination(atom,up,left);
          if(d && !hasContent(d.branch)) list.push({d,p:pointFor(d,bounds)});
        }
      }
    }
    cached=list;
    return list;
  }
  function hit(x,y) {
    const rect=field.getBoundingClientRect();
    if(x<rect.left-20||x>rect.right+20||y<rect.top-20||y>rect.bottom+20) return null;
    let nearest=null,best=Infinity;
    for(const c of candidates()) {
      const dx=x-c.p.x,dy=y-c.p.y;
      const delta=Math.hypot(dx,dy);
      const score=delta-(c.d.slot?6:0);
      if(delta<=c.p.size*.7+5 && score<best) {best=score;nearest=c}
    }
    return nearest;
  }
  function move(e) {
    if(e.buttons||e.pointerType==='touch') return hideHint();
    pointer={x:e.clientX,y:e.clientY};
    if(frame) return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      if(!pointer) return;
      const hover=hit(pointer.x,pointer.y);
      place(hint,hover?.p);
    });
  }
  function click(e) {
    if(e.button!==0||e.shiftKey) return;
    const c=hit(e.clientX,e.clientY);
    cancel();
    if(!c) return;
    const {x,y,size}=c.p;
    if(!c.d.slot && (Math.abs(e.clientX-x)>size/2+2||Math.abs(e.clientY-y)>size/2+2)) return;
    e.preventDefault();e.stopImmediatePropagation();
    activate(c.d);
  }
  function changed() {
    cached=null;
    hideHint();
    const slot=selectedSlot();
    const atom=slot||atCursor();
    const array=Array.isArray(atom?.parentBranch)?atom.parent:null;
    if(rowButton.hidden!==!array) rowButton.hidden=!array;
    const hideColumn=!array||/cases$/.test(array.environmentName||'');
    if(columnButton.hidden!==hideColumn) columnButton.hidden=hideColumn;
    if(pending) return;
    if(!slot) {caret.hidden=true;return;}
    requestAnimationFrame(()=>{
      if(selectedSlot()===slot && !pending && document.activeElement===field)
        place(caret,pointFor({base:slot,slot}));
    });
  }
  field.placeholderSymbol='\u2002';
  field.addEventListener('selection-change',changed);
  field.addEventListener('input',invalidate);
  field.addEventListener('blur',()=>{
    // Choosing the first symbol from search or the gallery must retain its destination.
    if(!document.querySelector('#gallery[open],#finder[open]')) cancel();
  });
  field.addEventListener('focus',changed);
  sheet.addEventListener('pointermove',move);
  sheet.addEventListener('pointerdown',click,true);
  sheet.addEventListener('pointerleave',hideHint);
  sheet.addEventListener('scroll',invalidate,true);
  window.addEventListener('resize',invalidate);
  field.shadowRoot.addEventListener('scroll',invalidate,true);
  new MutationObserver(()=>{cached=null}).observe(field.shadowRoot,{childList:true,subtree:true});
  return {keydown,write,vertical,cancel,changed,invalidate,active:()=>!!pending};
}
