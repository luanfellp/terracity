/* TerraCity · mini-parser de HCL e corretor didático. NÃO é o Terraform: confere só o que cada desafio pede. */
const HCL=(()=>{
const OPS=['==','!=','<=','>=','&&','||','<','>','+','-','*','/','%'];
function tokenize(s){const T=[],E=[];let i=0,line=1;const n=s.length,push=(t,v,a,b)=>T.push({t,v,a,b,line});
 while(i<n){const c=s[i];
  if(c==='\n'){push('nl','\n',i,i+1);line++;i++;continue}
  if(c===' '||c==='\t'||c==='\r'){i++;continue}
  if(c==='#'||(c==='/'&&s[i+1]==='/')){while(i<n&&s[i]!=='\n')i++;continue}
  if(c==='/'&&s[i+1]==='*'){const e=s.indexOf('*/',i+2);if(e<0){E.push({line,msg:'Comentário `/*` aberto e nunca fechado.'});i=n}else{line+=(s.slice(i,e).match(/\n/g)||[]).length;i=e+2}continue}
  if(c==='"'){let j=i+1,depth=0,ok=false,val='';
   while(j<n){const d=s[j];if(d==='\n')break;
    if(d==='\\'){val+=d+(s[j+1]||'');j+=2;continue}
    if(depth===0&&d==='"'){ok=true;break}
    if(d==='$'&&s[j+1]==='{'){depth++;val+='${';j+=2;continue}
    if(depth>0&&d==='{')depth++;if(depth>0&&d==='}')depth--;
    val+=d;j++}
   if(!ok){E.push({line,msg:'Aspas abertas: faltou fechar o `"` desta linha.'});i=j;continue}
   push('str',val,i,j+1);i=j+1;continue}
  if(c==="'"){E.push({line,msg:'Aspas simples não valem em HCL. Use aspas duplas (").'});i++;while(i<n&&s[i]!=="'"&&s[i]!=='\n')i++;if(s[i]==="'")i++;continue}
  if(c==='<'&&s[i+1]==='<'){const m=s.slice(i).match(/^<<(-?)([A-Za-z_][A-Za-z0-9_]*)\n/);
   if(m){const id=m[2],st=i+m[0].length;let k=st,found=-1,ln=line+1;
    while(k<=n){let e=s.indexOf('\n',k);if(e<0)e=n;if(s.slice(k,e).trim()===id){found=k;break}k=e+1;ln++;if(e>=n)break}
    if(found<0){E.push({line,msg:'Heredoc `<<'+id+'` sem a linha final `'+id+'`.'});i=n;continue}
    let e=s.indexOf('\n',found);if(e<0)e=n;push('str',s.slice(st,found),i,e);line=ln;i=e;continue}}
  if(/[0-9]/.test(c)){const m=s.slice(i).match(/^\d+(\.\d+)?([eE][+-]?\d+)?/)[0];push('num',m,i,i+m.length);i+=m.length;continue}
  if(/[A-Za-z_]/.test(c)){let j=i+1;while(j<n&&/[A-Za-z0-9_-]/.test(s[j]))j++;push('id',s.slice(i,j),i,j);i=j;continue}
  const two=s.slice(i,i+2);if(['==','!=','<=','>=','&&','||','=>'].includes(two)){push('p',two,i,i+2);i+=2;continue}
  if(s.slice(i,i+3)==='...'){push('p','...',i,i+3);i+=3;continue}
  if('={}[](),.:?*+-/%<>!'.includes(c)){push('p',c,i,i+1);i++;continue}
  E.push({line,msg:'Caractere estranho: `'+c+'`.'});i++}
 return{T,E}}

function parse(src){const{T,E}=tokenize(src),errs=E.slice();let p=0,nlSkip=0;
 const err=(line,msg)=>errs.push({line,msg});
 const raw=()=>T[p],peek=()=>{if(nlSkip)while(T[p]&&T[p].t==='nl')p++;return T[p]};
 const isP=(t,v)=>t&&t.t==='p'&&t.v===v;
 const skipLine=()=>{while(T[p]&&T[p].t!=='nl'){if(isP(T[p],'}'))return;p++}};
 const skipNl=()=>{while(T[p]&&T[p].t==='nl')p++};
 const node=(k,v,a,extra)=>Object.assign({k,v,src:src.slice(a,T[p-1].b)},extra||{});
 function expr(){const a=(peek()||{}).a;let n=primary();if(!n)return null;let ops=false;
  for(;;){const t=peek();if(t&&t.t==='p'&&OPS.includes(t.v)){p++;ops=true;if(!primary())break}
   else if(isP(t,'?')){p++;ops=true;expr();if(isP(peek(),':')){p++;expr()}break}else break}
  return ops?node('raw',src.slice(a,T[p-1].b),a):n}
 function closeAt(open,close){let d=0;for(;p<T.length;p++){const t=T[p];if(isP(t,open))d++;else if(isP(t,close)){d--;if(d<=0){p++;return}}}}
 function primary(){const t=peek();if(!t)return null;const a=t.a;
  if(t.t==='str'){p++;const m=t.v.match(/^\$\{([^{}]*)\}$/);return m?node('ref',m[1].trim(),a,{viaInterp:true}):node('str',t.v,a,{interp:t.v.includes('${')})}
  if(t.t==='num'){p++;return node('num',+t.v,a)}
  if(t.t==='id'){p++;
   if(t.v==='true'||t.v==='false')return node('bool',t.v==='true',a);
   if(t.v==='null')return node('null',null,a);
   if(isP(raw(),'(')){p++;nlSkip++;const args=[];
    while(peek()&&!isP(peek(),')')){const e=expr();if(!e)break;args.push(e);if(isP(peek(),','))p++;else break}
    if(isP(peek(),')'))p++;else err(t.line,'Faltou fechar o `)` da chamada `'+t.v+'(`.');nlSkip--;return node('call',t.v,a,{name:t.v,args})}
   let v=t.v;
   for(;;){const q=raw();
    if(isP(q,'.')&&T[p+1]&&(T[p+1].t==='id'||T[p+1].t==='num'||isP(T[p+1],'*'))){v+='.'+T[p+1].v;p+=2}
    else if(isP(q,'[')){const st=p;p++;nlSkip++;if(isP(peek(),'*')){p++;v+='[*]'}else{const e=expr();v+='['+(e?e.src:'')+']'}
     if(isP(peek(),']'))p++;else{p=st;closeAt('[',']')}nlSkip--}
    else break}
   return node('ref',v,a)}
  if(isP(t,'[')){p++;nlSkip++;const items=[];
   if(peek()&&peek().t==='id'&&peek().v==='for'){p--;closeAt('[',']');nlSkip--;return node('raw','',a)}
   while(peek()&&!isP(peek(),']')){const e=expr();if(!e)break;items.push(e);if(isP(peek(),','))p++;else break}
   if(isP(peek(),']'))p++;else err(t.line,'Faltou fechar o `]` da lista aberta nesta linha.');nlSkip--;return node('list',null,a,{items})}
  if(isP(t,'{')){p++;const save=nlSkip;nlSkip=0;const entries={};
   for(;;){skipNl();const k=raw();if(!k||isP(k,'}'))break;if(isP(k,',')){p++;continue}
    let key=null;if(k.t==='id'||k.t==='str')key=k.v;else{err(k.line,'Esperava o nome de uma chave.');skipLine();continue}p++;
    if(isP(raw(),'=')||isP(raw(),':'))p++;else{err(k.line,'Faltou o `=` depois da chave `'+key+'`.');skipLine();continue}
    nlSkip++;const e=expr();nlSkip--;if(e)entries[key]=e}
   if(isP(raw(),'}'))p++;else err(t.line,'A `{` da linha '+t.line+' nunca foi fechada.');nlSkip=save;return node('map',null,a,{entries})}
  if(isP(t,'(')){p++;nlSkip++;const e=expr();if(isP(peek(),')'))p++;nlSkip--;return e}
  if(isP(t,'-')||isP(t,'!')){p++;const e=primary();return e&&e.k==='num'&&t.v==='-'?node('num',-e.v,a):node('raw','',a)}
  return null}
 function body(inBlock,openLine){const attrs=[],blocks=[];
  for(;;){skipNl();const t=raw();
   if(!t){if(inBlock)err(openLine,'A `{` da linha '+openLine+' nunca foi fechada.');break}
   if(isP(t,'}')){if(inBlock){p++;break}err(t.line,'`}` sobrando: não tem `{` aberta para fechar.');p++;continue}
   if(t.t!=='id'){err(t.line,'Esperava o nome de um argumento ou bloco, mas achei `'+t.v+'`.');skipLine();continue}
   p++;const name=t.v,n=raw();
   if(isP(n,'=')){p++;const e=expr();if(!e){err(t.line,'Faltou o valor depois de `'+name+' =`.');skipLine();continue}
    attrs.push({name,node:e,line:t.line});const a=raw();
    if(a&&a.t!=='nl'&&!isP(a,'}')){err(a.line,'Depois do valor de `'+name+'` esperava o fim da linha, mas achei `'+a.v+'`.');skipLine()}continue}
   const labels=[];let unq=false;
   while(raw()&&(raw().t==='str'||raw().t==='id')&&raw().line===t.line){if(raw().t==='id')unq=true;labels.push(raw().v);p++}
   const o=raw();
   if(isP(o,'{')&&o.line===t.line){p++;if(unq)err(t.line,'Escreva os rótulos entre aspas, como na doc: `'+name+' "'+(labels[0]||'')+'" ...`.');
    const b=body(true,o.line);blocks.push({type:name,labels,body:b,line:t.line});continue}
   const nx=raw();
   if(!labels.length&&nx&&nx.t!=='nl'||labels.length&&!isP(o,'{'))err(t.line,(labels.length?((unq||(inBlock&&labels.length===1))?'Faltou o `=` entre `'+name+'` e o valor.':'O bloco `'+name+'` precisa abrir com `{` na mesma linha.'):'Faltou o `=` entre `'+name+'` e o valor.'));
   else err(t.line,'`'+name+'` precisa de `=` (argumento) ou de `{` (bloco).');
   skipLine()}
  return{attrs,blocks}}
 const ast=body(false,0);errs.sort((a,b)=>a.line-b.line);return{ast,errors:errs}}

/* ---------- corretor ---------- */
const show=n=>n.k==='str'?'"'+n.v+'"':n.k==='ref'?n.v:n.k==='num'||n.k==='bool'?String(n.v):(n.src||'').slice(0,40)||'?';
const norm=s=>String(s).replace(/\s+/g,'');
const refRe=p=>new RegExp('^'+p.replace(/[.[\]()]/g,m=>'\\'+m).replace(/\*/g,'[^.\\[\\]]+')+'$');
function checkVal(n,vs){
 if('eq' in vs||'eqn' in vs){const eq='eq' in vs?vs.eq:vs.eqn,isN='eqn' in vs;
  if(typeof eq==='boolean'){if(n.k==='bool')return n.v===eq?null:'espera `'+eq+'`.';if(n.k==='str'&&n.v===String(eq))return 'espera `'+eq+'` sem aspas (é verdadeiro/falso, não texto).';return 'espera `'+eq+'`, você pôs `'+show(n)+'`.'}
  if(typeof eq==='number'){if(n.k==='num')return n.v===eq?null:'espera '+eq+', você pôs '+n.v+'.';if(n.k==='str'&&n.v===String(eq))return 'espera '+eq+' sem aspas (é número).';return 'espera '+eq+', você pôs `'+show(n)+'`.'}
  if(n.k==='ref'&&(n.v===eq))return 'espera o texto `"'+eq+'"` entre aspas, não uma referência.';
  if(n.k!=='str')return 'espera o texto `"'+eq+'"`, você pôs `'+show(n)+'`.';
  if(isN?norm(n.v)===norm(eq):n.v===eq)return null;
  if(n.v.toLowerCase()===String(eq).toLowerCase())return 'espera `"'+eq+'"` (maiúscula e minúscula importam), você pôs `"'+n.v+'"`.';
  return 'espera `"'+eq+'"`, você pôs `"'+n.v+'"`.'}
 if(vs.oneOf){if(n.k==='str'&&vs.oneOf.some(x=>norm(x)===norm(n.v)))return null;return 'espera um destes: '+vs.oneOf.map(x=>'`"'+x+'"`').join(', ')+'. Você pôs `'+show(n)+'`.'}
 if(vs.re){const t=n.k==='str'?n.v:(n.src||'');return vs.re.test(t)?null:'não está no formato esperado ('+(vs.hint||'confira o enunciado')+'). Você pôs `'+show(n)+'`.'}
 if(vs.raw)return vs.raw.test(norm(n.src||''))||vs.raw.test(n.src||'')?null:'precisa usar '+(vs.hint||'a expressão pedida')+'. Você pôs `'+show(n)+'`.';
 if(vs.ref){if(n.k==='ref'&&refRe(vs.ref).test(n.v))return null;
  if(n.k==='str'&&refRe(vs.ref).test(n.v))return 'não leva aspas: escreva `'+n.v+'` sem aspas (é referência, não texto).';
  if(n.k==='str'||n.k==='num'||n.k==='bool')return 'era pra usar a referência `'+vs.ref.replace(/\*/g,'…')+'`, sem escrever o valor fixo.';
  return 'espera `'+vs.ref.replace(/\*/g,'…')+'`, você pôs `'+show(n)+'`.'}
 if(vs.type){const ok={string:n.k==='str',number:n.k==='num',bool:n.k==='bool',list:n.k==='list',map:n.k==='map'}[vs.type];
  if(ok)return null;if(vs.type==='bool'&&n.k==='str'&&/^(true|false)$/.test(n.v))return 'espera `'+n.v+'` sem aspas (bool, não texto).';return 'espera um valor do tipo '+vs.type+'.'}
 if(vs.map){if(n.k!=='map')return 'espera um mapa `{ chave = valor }`.';
  for(const k in vs.map){const e=n.entries[k];if(!e)return 'falta a chave `'+k+'` dentro de `{ }`.';const m=checkVal(e,vs.map[k]);if(m)return 'na chave `'+k+'`: '+m}return null}
 if(vs.list){if(n.k!=='list')return 'espera uma lista `[ ... ]`.';
  if(vs.list.len!==undefined&&n.items.length!==vs.list.len)return 'espera '+vs.list.len+' item(ns), você pôs '+n.items.length+'.';
  for(const c of vs.list.contains||[])if(!n.items.some(i=>i.k==='str'&&i.v===c))return 'falta o item `"'+c+'"` na lista.';return null}
 if(vs.call){if(n.k==='call'&&n.name===vs.call)return null;return 'espera uma chamada de `'+vs.call+'(...)`.'}
 return null}
function checkBody(b,bs,msgs,name){
 const at=k=>b.attrs.find(a=>a.name===k);
 for(const k in bs.req||{}){const a=at(k);if(!a){msgs.push('Falta o argumento `'+k+'` dentro de `'+name+'`.');continue}const m=checkVal(a.node,bs.req[k]);if(m)msgs.push('Linha '+a.line+': `'+k+'` '+m)}
 for(const k of bs.forbid||[])if(at(k))msgs.push('Linha '+at(k).line+': esse pedido não usa `'+k+'`.');
 if(bs.strict){const ok=new Set([...Object.keys(bs.req||{}),...(bs.opt||[])]);b.attrs.forEach(a=>{if(!ok.has(a.name))msgs.push('Linha '+a.line+': `'+a.name+'` não faz parte do pedido.')})}
 if(bs.noVars)b.attrs.forEach(a=>{if(/(^|[^\w.])var\./.test(a.node.src||''))msgs.push('Linha '+a.line+': o backend não aceita variáveis (`var.`). Use valor fixo ou `-backend-config`.')});
 for(const sb of bs.blocks||[])checkBlock(b,sb,msgs,name)}
function checkBlock(scope,bs,msgs,path){const lab=bs.labels||[],name=bs.block+lab.map(l=>' "'+l+'"').join('');
 const cands=scope.blocks.filter(b=>b.type===bs.block),exact=cands.filter(b=>b.labels.length===lab.length&&b.labels.every((x,i)=>x===lab[i]));
 if(!exact.length){if(cands.length){const b=cands[0];msgs.push('Linha '+b.line+': o bloco `'+bs.block+'` está com o rótulo `'+b.labels.join(' ')+'`, mas o pedido era `'+lab.join(' ')+'`.')}
  else msgs.push('Falta o bloco `'+name+'`'+(path?' dentro de `'+path+'`':'')+'.');return}
 let best=null;for(const b of exact){const m=[];checkBody(b.body,bs,m,name);if(!best||m.length<best.length)best=m;if(!m.length)break}msgs.push(...best)}
function check(src,spec,opt){opt=opt||{};if(!String(src).trim())return{ok:false,msgs:['O editor está vazio. Escreva o bloco pedido.']};
 const{ast,errors}=parse(src);if(errors.length)return{ok:false,syntax:true,msgs:errors.map(e=>'Linha '+e.line+': '+e.msg)};
 const msgs=[];spec.forEach(bs=>checkBlock(ast,bs,msgs,''));
 if(opt.extra==='deny')ast.blocks.forEach(b=>{if(!spec.some(s=>s.block===b.type&&(s.labels||[]).join()===b.labels.join()))msgs.push('Linha '+b.line+': esse bloco `'+b.type+'` não faz parte do pedido.')});
 return{ok:!msgs.length,msgs}}
return{tokenize,parse,check}})();
if(typeof module!=='undefined')module.exports=HCL;
