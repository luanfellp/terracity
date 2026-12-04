/* TerraCity · editor HCL com indentação automática e destaque de sintaxe (sem dependências). */
const Editor=(()=>{
const IND='  ',PAIR={'{':'}','[':']','(':')','"':'"'};
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const KW=/^(resource|data|variable|output|locals|module|provider|terraform|moved|import|removed|check|backend|cloud|required_providers|lifecycle|validation|versioning_configuration|workspaces|true|false|null|for|in|if)$/;
function hl(src){let out='',i=0,n=src.length;
 while(i<n){const c=src[i];
  if(c==='#'||(c==='/'&&src[i+1]==='/')){let j=i;while(j<n&&src[j]!=='\n')j++;out+='<i class="tc">'+esc(src.slice(i,j))+'</i>';i=j;continue}
  if(c==='"'){let j=i+1;while(j<n&&src[j]!=='\n'&&src[j]!=='"'){if(src[j]==='\\')j++;j++}if(src[j]==='"')j++;out+='<i class="ts">'+esc(src.slice(i,j))+'</i>';i=j;continue}
  if(/[0-9]/.test(c)){let j=i;while(j<n&&/[0-9.]/.test(src[j]))j++;out+='<i class="tn">'+src.slice(i,j)+'</i>';i=j;continue}
  if(/[A-Za-z_]/.test(c)){let j=i;while(j<n&&/[A-Za-z0-9_-]/.test(src[j]))j++;const w=src.slice(i,j);out+=KW.test(w)?'<i class="tk">'+w+'</i>':esc(w);i=j;continue}
  out+=esc(c);i++}
 return out+'\n'}
/* regras puras (testáveis): recebem texto + seleção, devolvem {v,s,e} novo ou null para deixar o navegador agir */
function lineStart(v,p){return v.lastIndexOf('\n',p-1)+1}
function indentOf(v,p){const ls=lineStart(v,p);return v.slice(ls).match(/^ */)[0]}
function enter(v,s,e){const ind=indentOf(v,s),before=v.slice(0,s),after=v.slice(e),pb=before.replace(/[ ]+$/,'').slice(-1),na=after[0];
 const opens=/[{[(]$/.test(before.replace(/[ ]+$/,'').split('\n').pop()||'');
 if(opens&&pb&&PAIR[pb]&&na===PAIR[pb]){const t=before+'\n'+ind+IND+'\n'+ind+after;return{v:t,s:(before+'\n'+ind+IND).length,e:(before+'\n'+ind+IND).length}}
 const ni=opens?ind+IND:ind,t=before+'\n'+ni+after;return{v:t,s:(before+'\n'+ni).length,e:(before+'\n'+ni).length}}
function closer(v,s,e,ch){if(s===e&&v[s]===ch)return{v,s:s+1,e:s+1,skip:true};
 if('}])'.includes(ch)&&s===e){const ls=lineStart(v,s),pre=v.slice(ls,s);if(/^ +$/.test(pre)&&pre.length>=IND.length){const t=v.slice(0,s-IND.length)+ch+v.slice(e);return{v:t,s:s-IND.length+1,e:s-IND.length+1}}}return null}
function opener(v,s,e,ch){const sel=v.slice(s,e),c=PAIR[ch];
 if(ch==='"'){const prev=v[s-1];if(s===e&&prev&&/[A-Za-z0-9_"\\]/.test(prev)&&v[s]!=='"')return null}
 const nx=v[e];if(s===e&&nx&&/[A-Za-z0-9_"]/.test(nx))return null;
 const t=v.slice(0,s)+ch+sel+c+v.slice(e);return{v:t,s:s+1,e:s+1+sel.length}}
function backspace(v,s,e){if(s!==e)return null;const a=v[s-1],b=v[s];if(a&&PAIR[a]&&b===PAIR[a])return{v:v.slice(0,s-1)+v.slice(s+1),s:s-1,e:s-1};
 const ls=lineStart(v,s),pre=v.slice(ls,s);if(pre.length>0&&/^ +$/.test(pre)){const k=pre.length%IND.length||IND.length;return{v:v.slice(0,s-k)+v.slice(s),s:s-k,e:s-k}}return null}
function tab(v,s,e,back){const ls=lineStart(v,s),endIdx=(()=>{const x=v.indexOf('\n',e>s&&v[e-1]==='\n'?e-1:e);return x<0?v.length:x})();
 if(s===e&&!back)return{v:v.slice(0,s)+IND+v.slice(e),s:s+IND.length,e:s+IND.length};
 const lines=v.slice(ls,endIdx).split('\n');let ds=0,de=0;
 const out=lines.map((l,k)=>{if(!back){if(k===0)ds=IND.length;de+=IND.length;return IND+l}const m=l.match(/^ {1,2}/);const r=m?m[0].length:0;if(k===0)ds=-Math.min(r,s-ls);de-=r;return l.slice(r)});
 return{v:v.slice(0,ls)+out.join('\n')+v.slice(endIdx),s:Math.max(ls,s+ds),e:e+de}}
function paste(v,s,e,txt){let t=txt.replace(/\r\n?/g,'\n').replace(/\t/g,IND);const ind=indentOf(v,s);
 if(t.includes('\n')){const L=t.split('\n');const base=Math.min(...L.slice(1).filter(l=>l.trim()).map(l=>l.match(/^ */)[0].length),Infinity);
  const first=L[0].match(/^ */)[0].length;const cut=Math.min(base,first===0?base:first);
  t=L.map((l,k)=>k===0?l.trimStart():(isFinite(cut)?l.slice(Math.min(cut,l.match(/^ */)[0].length)):l)).map((l,k)=>k===0?l:ind+l).join('\n')}
 return{v:v.slice(0,s)+t+v.slice(e),s:s+t.length,e:s+t.length}}
function create(host,o){o=o||{};host.classList.add('ed');
 host.innerHTML='<div class="ed-box"><pre class="ed-hl" aria-hidden="true"></pre><textarea class="ed-ta" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Editor de código HCL"></textarea></div><div class="ed-keys"></div>';
 const ta=host.querySelector('textarea'),pre=host.querySelector('pre'),keys=host.querySelector('.ed-keys');
 let comp=false;ta.value=o.value||'';
 const draw=()=>{pre.innerHTML=hl(ta.value);pre.scrollTop=ta.scrollTop;pre.scrollLeft=ta.scrollLeft;const rows=ta.value.split('\n').length;ta.style.height=pre.style.height='';host.querySelector('.ed-box').style.minHeight=Math.max(8,rows+1)*1.55+1.2+'em'};
 const emit=()=>{draw();o.onChange&&o.onChange(ta.value)};
 function apply(r){if(!r)return false;const cur=ta.value;if(r.v===cur){ta.setSelectionRange(r.s,r.e);return true}
  /* tenta manter o histórico de desfazer (Ctrl+Z) via execCommand; cai para atribuição direta */
  let p=0;while(p<cur.length&&p<r.v.length&&cur[p]===r.v[p])p++;let q=0;while(q<cur.length-p&&q<r.v.length-p&&cur[cur.length-1-q]===r.v[r.v.length-1-q])q++;
  ta.setSelectionRange(p,cur.length-q);const ins=r.v.slice(p,r.v.length-q);let ok=false;
  try{ok=ins===''?document.execCommand('delete'):document.execCommand('insertText',false,ins)}catch(e){}
  if(!ok||ta.value!==r.v){ta.value=r.v}
  ta.setSelectionRange(r.s,r.e);emit();return true}
 ta.addEventListener('compositionstart',()=>comp=true);ta.addEventListener('compositionend',()=>{comp=false;emit()});
 ta.addEventListener('keydown',ev=>{if(comp||ev.isComposing||ev.keyCode===229)return;
  const v=ta.value,s=ta.selectionStart,e=ta.selectionEnd,k=ev.key;
  if(k==='Escape'){ev.stopPropagation();ta.blur();return}
  if(ev.ctrlKey||ev.metaKey||ev.altKey)return;
  let r=null;
  if(k==='Enter'&&!ev.shiftKey)r=enter(v,s,e);
  else if(k==='Tab')r=tab(v,s,e,ev.shiftKey);
  else if(k==='Backspace')r=backspace(v,s,e);
  else if(k.length===1&&PAIR[k]&&k!=='"'||k==='"'){r=opener(v,s,e,k);if(k==='"'&&s===e&&v[s]==='"')r=closer(v,s,e,'"')}
  else if(k.length===1&&'}])'.includes(k))r=closer(v,s,e,k);
  if(r){ev.preventDefault();apply(r)}});
 ta.addEventListener('paste',ev=>{const t=(ev.clipboardData||window.clipboardData).getData('text');if(t==null)return;ev.preventDefault();apply(paste(ta.value,ta.selectionStart,ta.selectionEnd,t))});
 ta.addEventListener('input',emit);ta.addEventListener('scroll',()=>{pre.scrollTop=ta.scrollTop;pre.scrollLeft=ta.scrollLeft});
 /* barra de teclas extras (celular) */
 [['⇥','tab'],['{','{'],['}','}'],['[','['],[']',']'],['"','"'],['=','='],['↵','enter']].forEach(([l,a])=>{const b=document.createElement('button');b.type='button';b.textContent=l;b.setAttribute('aria-label','Inserir '+l);b.addEventListener('mousedown',x=>x.preventDefault());
  b.onclick=()=>{ta.focus();const v=ta.value,s=ta.selectionStart,e=ta.selectionEnd;apply(a==='tab'?tab(v,s,e,false):a==='enter'?enter(v,s,e):(PAIR[a]&&a!=='"'?opener(v,s,e,a):a==='"'?opener(v,s,e,a):closer(v,s,e,a)||{v:v.slice(0,s)+a+v.slice(e),s:s+1,e:s+1}))};keys.appendChild(b)});
 draw();
 return{get value(){return ta.value},set value(x){ta.value=x;emit()},focus:()=>ta.focus(),el:ta,rules:{enter,tab,backspace,closer,opener,paste}}}
return{create,hl,rules:{enter,tab,backspace,closer,opener,paste}}})();
if(typeof module!=='undefined')module.exports=Editor;
