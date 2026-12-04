/* TerraCity · Escola do Engenheiro: fundamentos do Terraform (opcional, fora dos distritos). */
const BASICS=[
{id:'b1',icon:'📐',title:'O que é Terraform',doc:'intro',exam:'Objetivo 1a',
 eng:'Pense na planta do prédio. Em vez de empilhar tijolo na mão, você escreve a planta e o Terraform constrói. Sempre igual, quantas vezes precisar.',
 html:'<p>O <b>Terraform</b> é uma ferramenta de <b>infraestrutura como código (IaC)</b> da HashiCorp. Você descreve em arquivos legíveis (linguagem <b>HCL</b>) os recursos de nuvem e on-premises que quer, e ele cria, altera e versiona tudo.</p><p>Por baixo, o <b>Terraform Core</b> lê o código e o <b>state</b>, monta o plano e fala com as APIs através de <b>providers</b>: plugins para AWS, Azure, GCP, Kubernetes, GitHub e milhares de outros, publicados no Terraform Registry.</p>',
 mech:{type:'race'}},
{id:'b2',icon:'🎯',title:'Por que usar IaC',doc:'intro',exam:'Objetivo 1b',
 eng:'Planta no Git é obra com histórico: dá pra revisar, repetir em outro bairro e ninguém esquece a porta do banheiro. Mas atenção: IaC não é mágica.',
 html:'<p>As vantagens que a doc destaca: gerenciar muitas plataformas com <b>um fluxo só</b>, pedir <b>aprovação antes</b> de mudar, ter <b>state</b>, usar <b>módulos reutilizáveis</b> e colaborar via <b>controle de versão</b>. Na prática isso vira ambientes reproduzíveis, revisão por PR, CI/CD e menos erro manual.</p><p>E o que ela <b>não</b> faz: não bloqueia mudança manual no console (isso gera <b>drift</b>), não dispensa conhecer a nuvem e não converte recursos entre provedores.</p>',
 mech:{type:'sort',cards:[
  ['Versionar a infraestrutura no Git',1,'Isso mesmo: a planta tem histórico, autor e rollback.'],
  ['Revisar mudanças por pull request antes de aplicar',1,'Code review vale para infra também.'],
  ['Recriar o mesmo ambiente em outra região ou conta',1,'Mesmo código, mesmo resultado.'],
  ['Automatizar o provisionamento em pipelines de CI/CD',1,'Plan e apply rodam sozinhos no pipeline.'],
  ['Impede que alguém altere recursos manualmente no console',0,'Mito. Dá pra mudar no console sim, e isso causa drift. O Terraform só detecta depois.'],
  ['Dispensa conhecer como a nuvem funciona',0,'Mito. Você descreve recursos reais, então precisa entender o que está pedindo.'],
  ['Converte automaticamente um recurso da AWS em um da Azure',0,'Mito. Cada provider tem os próprios recursos. Não há tradução mágica.'],
  ['Mostra o que vai mudar antes de mudar (plan)',1,'O plan é a maquete: nada é construído até o apply.']]}},
{id:'b3',icon:'♻️',title:'Declarativo e idempotente',doc:'language',exam:'Objetivo 1a',
 eng:'Script é "construa mais um prédio" a cada rodada. Terraform é "quero 1 prédio aqui": se já tem, ele só confere e vai tomar café.',
 html:'<p><b>Imperativo</b> (um script): você escreve os <i>passos</i>. Rodou duas vezes, executou duas vezes. <b>Declarativo</b> (Terraform): você escreve o <i>resultado desejado</i> e ele compara com o state para calcular o que falta.</p><p>Por isso rodar <code>apply</code> de novo sem mudar nada dá <code>No changes</code>. Isso é <b>idempotência</b>. (Dá para escrever script idempotente, mas aí o cuidado é seu. No Terraform é o comportamento padrão.)</p>',
 mech:{type:'idem'}},
{id:'b4',icon:'🔁',title:'Write, Plan, Apply',doc:'intro',exam:'Objetivo 3a',
 eng:'Desenhar a planta, ver a maquete, só então ligar a betoneira. Pular a maquete é como obra sem conferir o terreno.',
 html:'<p>O fluxo central tem três etapas: <b>Write</b> (escrever a configuração), <b>Plan</b> (o Terraform mostra o que vai criar, alterar ou destruir) e <b>Apply</b> (executa na ordem das dependências, depois da sua aprovação).</p><p>Antes de tudo, num diretório novo, rode <code>terraform init</code>: ele baixa os providers e prepara o diretório de trabalho.</p>',
 code:'terraform init     # baixa providers\nterraform plan     # mostra a maquete\nterraform apply    # constrói (pede yes)',
 mech:{type:'order',seq:['Escrever a configuração (.tf)','terraform init','terraform plan','terraform apply'],extra:['terraform destroy','terraform output'],ok:'Isso! Write, init, plan, apply. O destroy só entra quando você quer demolir.'},
 end:{label:'⌨️ Testar no terminal',go:'term'}},
{id:'b5',icon:'🧩',title:'Anatomia do HCL',doc:'language/resources/syntax',exam:'Objetivos 2b e 4a',
 eng:'Todo bloco tem um tipo, etiquetas e argumentos: "resource (tipo da peça) aws_instance (modelo) web (apelido) { medidas }".',
 html:'<p>Um bloco tem: o <b>tipo do bloco</b> (<code>resource</code>, <code>provider</code>, <code>output</code>...), os <b>labels</b> (para resource: o tipo <code>aws_instance</code> e o nome local <code>web</code>) e o corpo com <b>argumentos</b> (<code>chave = valor</code>).</p><p>O endereço do recurso é <code>tipo.nome</code>. Para ler um atributo, use <code>aws_instance.web.id</code>. O Terraform usa essas referências para descobrir a ordem das dependências.</p>',
 code:'resource "aws_instance" "web" {\n  ami           = "ami-0abcdef"\n  instance_type = "t3.micro"\n}\n\noutput "web_id" {\n  value = aws_instance.web.id\n}',
 mech:{type:'fill',code:'{{0}} "aws_instance" "web" {\n  ami           = "ami-0abcdef"\n  {{1}} = "t3.micro"\n}\n\noutput "web_id" {\n  value = {{2}}.id\n}',b:[['resource','provider','variable','module'],['instance_type','instance_size','type','size'],['aws_instance.web','resource.web','web.aws_instance','aws_instance']],k:[0,0,0],
  ok:'Perfeito: bloco resource, argumento instance_type e a referência tipo.nome.'}},
{id:'b6',icon:'🕵️',title:'State e drift',doc:'language/state',exam:'Objetivos 2d, 6d e 7b',
 eng:'O state é o caderno de obras: liga cada linha da planta a um prédio de verdade. Se alguém mexe no prédio sem avisar, o caderno fica desatualizado. Isso é drift.',
 html:'<p>O <b>state</b> mapeia a configuração aos recursos reais e é a fonte de verdade do Terraform. Ele pode conter <b>valores sensíveis em texto puro</b>, então trate como segredo e proteja o backend.</p><p><b>Drift</b> é quando o real muda por fora do Terraform (alguém editou no console). O <code>plan</code> atualiza a visão do real e mostra a diferença. Se você só quer atualizar o state para refletir a realidade, sem mexer na infra, existe o modo <code>-refresh-only</code>.</p>',
 mech:{type:'pick',flag:'drift',pre:'<div class="card"><p><b>📄 Código:</b> <code>instance_type = "t3.micro"</code><br><b>🏢 Realidade:</b> alguém trocou no console para <code>t3.large</code><br><b>📒 State:</b> ainda diz <code>t3.micro</code></p></div>',steps:[
  {q:'Como descobrir o drift?',a:['terraform plan','terraform validate','terraform fmt','terraform init'],k:0,e:'O plan atualiza a visão do real e mostra ~ instance_type: "t3.large" -> "t3.micro". Validate só confere a sintaxe, sem falar com a nuvem.'},
  {q:'A mudança manual para t3.large era desejada. Qual o caminho certo?',a:['Atualizar o código para t3.large e rodar plan/apply','Apagar o state e começar de novo','Rodar apply sem olhar o plan','Reiniciar o servidor'],k:0,e:'Código manda: ajuste a planta para refletir o que você quer. Aí o plan mostra "No changes".'},
  {q:'Você quer só registrar a realidade no state, sem alterar a infra. O que usar?',a:['terraform apply -refresh-only','terraform destroy','terraform init -upgrade','terraform fmt -check'],k:0,e:'O modo refresh-only atualiza o state para casar com o real, sem criar nem destruir recursos.'}]}},
{id:'b7',icon:'🧰',title:'Terraform e as outras ferramentas',doc:'intro/use-cases',exam:'Objetivo 1c (contexto)',
 eng:'Cada ferramenta tem sua especialidade. Eu uso Terraform pra construir a cidade e outras pra decorar os prédios. Sem briga de torcida.',
 html:'<p>O Terraform é <b>agnóstico de plataforma</b>: o mesmo fluxo e a mesma linguagem para vários providers, cada um com seus recursos. Comparativo de bolso:</p><table><tr><td><b>CloudFormation</b></td><td>nativo da AWS, só gerencia AWS</td></tr><tr><td><b>Ansible</b></td><td>foco em configuração de servidores (também provisiona)</td></tr><tr><td><b>Pulumi</b></td><td>infra com linguagens gerais (TypeScript, Python...)</td></tr><tr><td><b>OpenTofu</b></td><td>fork open source do Terraform (surgiu após a mudança de licença da HashiCorp em 2023)</td></tr></table><p class="mu">Comparar ferramentas não é cobrado em detalhe na prova. O que cai é entender o papel do Terraform e dos providers.</p>',
 mech:{type:'pick',flag:'tools',perfect:true,steps:[
  {q:'Preciso de um fluxo único para criar recursos na AWS, no GitHub e no Kubernetes.',a:['Terraform','CloudFormation','Script de shell','Console web'],k:0,e:'Providers para cada plataforma, um só fluxo.'},
  {q:'Qual ferramenta é nativa da AWS e só gerencia recursos AWS?',a:['CloudFormation','Terraform','Pulumi','Ansible'],k:0,e:'CloudFormation é o serviço de IaC da própria AWS.'},
  {q:'Quero descrever a infra com uma linguagem de uso geral, como TypeScript ou Python.',a:['Pulumi','CloudFormation','HCL puro','OpenTofu'],k:0,e:'O Pulumi usa linguagens de programação gerais. O Terraform usa HCL.'},
  {q:'Preciso instalar pacotes e ajustar arquivos dentro de servidores que já existem.',a:['Ansible','Terraform sozinho','Pulumi','CloudFormation'],k:0,e:'Gerência de configuração é a especialidade do Ansible. Combina bem com Terraform criando a infra antes.'}]}},
{id:'b8',icon:'🏁',title:'Comandos essenciais e desafio',doc:'cli/commands',exam:'Revisão geral',
 eng:'Última parada: a caixa de ferramentas. Sete comandos resolvem 90% da obra. Passou no desafio, está pronto pra entrar nos distritos.',
 html:'<table><tr><td><code>init</code></td><td>baixa providers e prepara o diretório</td></tr><tr><td><code>validate</code></td><td>confere sintaxe e consistência, sem acessar a nuvem</td></tr><tr><td><code>fmt</code></td><td>formata no estilo canônico</td></tr><tr><td><code>plan</code></td><td>mostra o que mudaria, sem alterar nada</td></tr><tr><td><code>apply</code></td><td>executa as mudanças (pede <code>yes</code>)</td></tr><tr><td><code>destroy</code></td><td>destrói o que o state gerencia</td></tr><tr><td><code>state list</code></td><td>lista os recursos do state</td></tr></table><p>Desafio relâmpago: 10 questões no estilo da prova, sorteadas de todos os capítulos. Acertando 6 de primeira, a Escola está completa.</p>',
 mech:{type:'quiz'}}
];

/* Questões da Escola (ids f1.0, f1.1...). Ficam fora de Q: não alteram níveis dos distritos. */
const BQ=[];
function bq(ch,o,t,txt,a,k,e){BQ.push({id:'f'+ch+'.'+BQ.filter(x=>x.id.startsWith('f'+ch+'.')).length,o,t,txt,a,k,e})}
bq(1,'1a','mc','What is Terraform?',['An infrastructure as code tool that defines resources in human-readable configuration files','A container runtime for building images','A monitoring dashboard for cloud costs','A tool that only works with AWS'],[0],'Terraform é uma ferramenta de IaC para definir, alterar e versionar recursos em arquivos de configuração legíveis.');
bq(1,'1a','mc','Which component allows Terraform to interact with APIs such as AWS or GitHub?',['Providers','Variables','Outputs','Backends'],[0],'Providers são plugins que traduzem o código para chamadas de API de cada plataforma.');
bq(1,'1a','tf','Terraform configuration is written in HashiCorp Configuration Language (HCL).',TF,[0],'Verdadeiro. A linguagem principal é a HCL (existe também uma sintaxe JSON equivalente).');
bq(1,'1a','mc','Where are Terraform providers published and discovered?',['The Terraform Registry','The state file','The .terraform.lock.hcl file','The cloud provider console'],[0],'O Terraform Registry lista providers e módulos.');
bq(2,'1b','ma','Which are advantages of using Infrastructure as Code? (Choose two.)',['Changes can be reviewed and versioned like application code','Environments can be reproduced consistently','Manual console changes become impossible','Cloud knowledge is no longer required'],[0,1],'IaC dá histórico, revisão e reprodutibilidade. Não impede mudança manual nem dispensa conhecer a nuvem.');
bq(2,'1b','tf','Using Terraform prevents anyone from changing resources manually in the cloud console.',TF,[1],'Falso. Mudanças manuais continuam possíveis e causam drift, que o plan detecta depois.');
bq(2,'1b','mc','Before changing real infrastructure, Terraform can show you what it intends to do. Which feature provides this?',['The execution plan','The lock file','The provider cache','Output values'],[0],'O plan mostra o que será criado, alterado ou destruído antes de qualquer mudança.');
bq(2,'1b','mc','Which Terraform feature promotes reuse and standardization across teams?',['Modules','Outputs','The lock file','Workspaces only'],[0],'Módulos empacotam configuração reutilizável.');
bq(3,'1a','mc','Terraform is described as declarative. What does that mean?',['You describe the desired end state and Terraform works out the steps','You write each step in the exact order to run','You must write the code in a general-purpose language','Resources can only be created, never changed'],[0],'Declarativo = descrever o resultado. O Terraform compara com o state e calcula as ações.');
bq(3,'1a','tf','Running terraform apply twice in a row, without changing the configuration, creates duplicate resources.',TF,[1],'Falso. Terraform é idempotente: a segunda vez o plan mostra "No changes".');
bq(3,'1a','mc','What does terraform plan report when real infrastructure already matches the configuration?',['No changes. Your infrastructure matches the configuration.','An error asking to run init again','A list of all resources to be recreated','The state file contents'],[0],'Sem diferença entre código, state e real, não há ação.');
bq(3,'1a','tf','Idempotency means repeating the same operation produces the same result.',TF,[0],'Verdadeiro, e é o que torna seguro rodar apply várias vezes.');
bq(4,'3a','mc','What is the core Terraform workflow?',['Write, Plan, Apply','Build, Test, Deploy','Init, Destroy, Apply','Validate, Format, Push'],[0],'A doc descreve o fluxo central como Write, Plan, Apply.');
bq(4,'3a','mc','Which command prepares a working directory and downloads providers?',['terraform init','terraform plan','terraform fmt','terraform output'],[0],'O init é o primeiro comando em um diretório novo.');
bq(4,'3a','tf','terraform plan changes real infrastructure.',TF,[1],'Falso. O plan só mostra a proposta. Quem muda é o apply.');
bq(4,'3a','mc','By default, what must you do for terraform apply to proceed after it shows the plan?',['Approve it by typing yes','Run terraform init again','Delete the state file','Nothing, it always proceeds automatically'],[0],'O apply pede confirmação (yes), a não ser que use -auto-approve.');
bq(5,'4a','mc','In resource "aws_instance" "web" { ... }, what is "web"?',['The local name of the resource','The provider name','The resource type','The region'],[0],'aws_instance é o tipo. web é o nome local, usado nas referências.');
bq(5,'4b','mc','Which expression references the id attribute of resource "aws_instance" "web"?',['aws_instance.web.id','resource.web.id','web.aws_instance.id','id.aws_instance.web'],[0],'Referência: tipo.nome.atributo.');
bq(5,'4a','tf','Arguments inside a resource block use the form name = value.',TF,[0],'Verdadeiro. Ex.: instance_type = "t3.micro".');
bq(5,'4b','mc','Why does Terraform use references between resources?',['To determine dependency order','To rename resources','To copy state between backends','To disable the plan'],[0],'Referências formam o grafo de dependências e definem a ordem de criação.');
bq(6,'2d','mc','What does the Terraform state do?',['Maps configuration to real-world resources','Stores provider source code','Formats configuration files','Runs the plan in the cloud'],[0],'O state liga cada bloco do código ao recurso real.');
bq(6,'6d','mc','A teammate changed an instance type in the console. What is this situation called?',['Drift','Refactoring','Initialization','Tainting'],[0],'Drift é o real divergir do que o Terraform conhece.');
bq(6,'2d','tf','State files can contain sensitive values in plain text, so they should be protected.',TF,[0],'Verdadeiro. Proteja o backend e controle o acesso ao state.');
bq(6,'6d','mc','Which command updates the state to match real infrastructure without changing the infrastructure?',['terraform apply -refresh-only','terraform destroy','terraform init -upgrade','terraform validate'],[0],'O modo refresh-only atualiza só o state.');
bq(7,'1c','tf','Terraform can manage resources on multiple platforms using the same workflow.',TF,[0],'Verdadeiro: um fluxo, vários providers.');
bq(7,'1c','mc','Which statement about multi-cloud with Terraform is correct?',['Each provider has its own resource types; resources are not automatically translated between clouds','One resource type works identically on every cloud','Terraform converts AWS resources to Azure on apply','Terraform only supports public clouds'],[0],'Cada provider define seus recursos. O que une tudo é o fluxo e a linguagem.');
bq(7,'1c','mc','Which of these is a service-agnostic use of Terraform?',['Managing a GitHub repository and a cloud network in the same configuration','Running application unit tests','Editing a database schema by hand','Monitoring server CPU in real time'],[0],'Providers existem para nuvens, SaaS e ferramentas, não só infraestrutura de servidores.');
bq(7,'1c','tf','Terraform is limited to managing AWS resources.',TF,[1],'Falso. Há providers para AWS, Azure, GCP, Kubernetes, GitHub e muito mais.');
bq(8,'3c','mc','Which command checks syntax and internal consistency without accessing remote services?',['terraform validate','terraform plan','terraform apply','terraform state list'],[0],'O validate é local: não precisa de credenciais nem de acesso à nuvem.');
bq(8,'3g','mc','Which command rewrites configuration files to the canonical format?',['terraform fmt','terraform validate','terraform init','terraform show'],[0],'O fmt padroniza indentação e estilo.');
bq(8,'3f','mc','Which command destroys all infrastructure managed by the current configuration?',['terraform destroy','terraform plan -out','terraform state rm','terraform init'],[0],'O destroy remove o que o state gerencia, depois de pedir confirmação.');
bq(8,'7b','mc','Which command lists the resources tracked in the state?',['terraform state list','terraform output','terraform fmt','terraform providers'],[0],'state list mostra os endereços dos recursos no state.');

/* ================= ESTADO ================= */
const sbDef=()=>({done:{},seen:false,drift:0,twice:0,tools:0,bonus:false});
const sbs=()=>(S.basics=Object.assign(sbDef(),S.basics));

/* ================= TELAS ================= */
function openSchool(){const b=sbs();b.seen=true;save();const n=Object.keys(b.done).length;
 modal('🎓 Escola do Engenheiro',`${bub(n>=BASICS.length?'Você completou a Escola! Agora a cidade te espera. Pode voltar aqui quando quiser revisar.':n?sline('school',{left:BASICS.length-n}):(S.story.seen.school1?'':sline('school1')+' ')+'Nunca viu Terraform? Aqui é o ponto de partida: <b>8 capítulos curtos</b>, com mini-jogos, que explicam o que é, por que usar e como funciona. Sem pressa, e dá pra pular.')}
  <div class="meter"><i style="width:${n/BASICS.length*100}%"></i></div>
  <div class="labs">${BASICS.map((c,i)=>`<button class="btn ${b.done[c.id]?'g':'d'}" data-ch="${i}"><b>${b.done[c.id]?'✔':i+1}</b> ${c.icon} ${esc(c.title)}<br><small>${esc(c.exam)}</small></button>`).join('')}</div>
  <p class="mu">Ganha +20 XP por capítulo e +50 XP ao completar tudo. Não muda os níveis dos distritos.</p>
  <div class="row"><button class="btn g" id="sbgo">🏙️ Ir para a cidade</button></div>`);
 document.querySelectorAll('[data-ch]').forEach(x=>x.onclick=()=>openChapter(+x.dataset.ch));$('sbgo').onclick=closeModal}

function openChapter(n){const c=BASICS[n],b=sbs();
 modal(`🎓 ${n+1}/${BASICS.length} · ${c.title}`,`${bub(c.eng)}<div class="card"><h3>${c.icon} ${esc(c.title)}</h3>${c.html}${c.code?`<pre class="code">${esc(c.code)}</pre>`:''}<p class="mu">${docA(c.doc)} · ${esc(c.exam)}</p></div>
  <p class="sec">🎮 AGORA É COM VOCÊ</p><div id="mech"></div><div id="mfoot"></div>`);
 MECH[c.mech.type](c.mech,$('mech'),()=>chapterDone(n,'mfoot'))}

function markDone(n){const b=sbs(),c=BASICS[n],first=!b.done[c.id];if(first){b.done[c.id]=Date.now();S.xp+=20}
 const all=BASICS.every(x=>b.done[x.id]),bonus=all&&!b.bonus;if(bonus){b.bonus=true;S.xp+=50}
 save();checkAch();hud();return{first,all,bonus}}
function chapterDone(n,where){const r=markDone(n),c=BASICS[n],last=n>=BASICS.length-1;jingle(true);
 const nx=last?'':`<button class="btn g" id="snx">Próximo: ${esc(BASICS[n+1].title)} ▶</button>`,
  ex=c.end?`<button class="btn ${last?'d':'g'}" id="sex">${c.end.label}</button>`:'';
 const el=$(where);if(!el)return;
 el.innerHTML=`<div class="fb ok">${bub(`<b>Capítulo concluído!</b> ${r.first?'+20 XP.':'Revisão feita, boa!'} ${r.bonus?'<br>🎓 <b>Escola completa! +50 XP.</b> Agora é hora de construir a cidade.':''}`)}</div>
  <div class="row">${nx}${ex}<button class="btn d" id="ssc">🎓 Escola</button><button class="btn d" id="sct">🏙️ Cidade</button></div>`;
 if($('snx'))$('snx').onclick=()=>openChapter(n+1);if($('sex'))$('sex').onclick=()=>{closeModal();const i=$('cmd');if(i)i.focus()};
 $('ssc').onclick=openSchool;$('sct').onclick=closeModal;el.scrollIntoView({behavior:'smooth',block:'nearest'})}

/* ================= MINI-JOGOS ================= */
const MECH={
 race(m,root,done){let man=0,ap=0;
  root.innerHTML=`<p>Vamos construir <b>3 prédios</b>. De dois jeitos:</p><div class="duo2"><div class="card"><h3>🧱 Na mão (console)</h3><div class="blds" id="rA">·</div><button class="btn o" id="bA">Construir 1 prédio</button> <small id="cA" class="mu">0 cliques</small></div>
   <div class="card"><h3>📐 Pela planta (Terraform)</h3><div class="blds" id="rB">·</div><button class="btn g" id="bB">terraform apply</button> <small id="cB" class="mu">0 cliques</small></div></div><div id="rf"></div>`;
  const fin=()=>{if(man>=3&&ap){$('rf').innerHTML=bub('Viu a diferença? Na mão foram <b>3 cliques</b> (e se fossem 300?). Na planta, <b>1 apply</b> e ainda fica o histórico de como foi feito.');done()}};
  $('bA').onclick=()=>{if(man>=3)return;man++;$('rA').textContent='🏠'.repeat(man);$('cA').textContent=man+(man===1?' clique':' cliques');blip(500,.04);if(man>=3)$('bA').disabled=true;fin()};
  $('bB').onclick=()=>{if(ap)return;ap=1;$('rB').textContent='🏠🏠🏠';$('cB').textContent='1 clique';$('bB').disabled=true;blip(700,.08);fin()}},
 sort(m,root,done){let ok=0;
  root.innerHTML=`<p>Marque cada afirmação sobre IaC:</p>`+m.cards.map((c,i)=>`<div class="srow" data-i="${i}"><span>${esc(c[0])}</span><span class="sbt"><button class="btn g" data-v="1">✅ Vantagem</button><button class="btn r" data-v="0">🚫 Mito</button></span><small class="why mu"></small></div>`).join('');
  root.querySelectorAll('.srow').forEach(r=>{const c=m.cards[+r.dataset.i];r.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{if(r.dataset.d)return;const right=+b.dataset.v===c[1],w=r.querySelector('.why');
   if(right){r.dataset.d=1;r.classList.add('right');r.querySelector('.sbt').remove();w.textContent=c[2];jingle(true);if(++ok===m.cards.length)done()}else{b.disabled=true;r.classList.add('wrong');setTimeout(()=>r.classList.remove('wrong'),500);w.textContent='Hmm, pense de novo.';jingle(false)}})})},
 idem(m,root,done){let sc=0,ap=0,built=0;
  root.innerHTML=`<p>Rode cada um <b>duas vezes</b> e observe quantos prédios existem:</p><div class="duo2"><div class="card"><h3>📜 Script (imperativo)</h3><div class="blds" id="iA">·</div><button class="btn o" id="bA">▶ ./cria_servidor.sh</button><pre class="code" id="lA" style="min-height:44px"></pre></div>
   <div class="card"><h3>📐 Terraform (declarativo)</h3><div class="blds" id="iB">·</div><button class="btn g" id="bB">▶ terraform apply</button><pre class="code" id="lB" style="min-height:44px"></pre></div></div><div id="rf"></div>`;
  const fin=()=>{if(sc>=2&&ap>=2){S.basics.twice=1;save();checkAch();$('rf').innerHTML=bub('O script criou <b>'+sc+' servidores</b>: ele só segue passos. O Terraform comparou com o state e respondeu <b>No changes</b>: declarar o resultado e não os passos é o que dá idempotência.');done()}};
  $('bA').onclick=()=>{sc++;$('iA').textContent='🏠'.repeat(sc);$('lA').textContent+=`Created server-${sc}\n`;blip(450,.04);fin()};
  $('bB').onclick=()=>{ap++;if(!built){built=1;$('iB').textContent='🏠';$('lB').textContent+='aws_instance.web: Creating...\nApply complete! 1 added.\n'}else $('lB').textContent+='No changes. Your infrastructure matches the configuration.\n';blip(700,.06);fin()}},
 order(m,root,done){let order=[];const pool=shuffle([...m.seq,...(m.extra||[])]);
  root.innerHTML=`<p>Clique nos passos na ordem certa (clique de novo para tirar). Tem peças que não fazem parte:</p><div class="seq" id="seq"></div><div class="pool" id="pool"></div><div class="row"><button class="btn g" id="chk">✔ Verificar</button></div><div id="rf"></div>`;
  const draw=()=>{$('seq').innerHTML=order.length?order.map((c,j)=>`<button class="btn" data-o="${j}">${j+1}. ${esc(c)}</button>`).join(''):'<span class="mu">(vazio)</span>';
   $('pool').innerHTML=pool.filter(c=>!order.includes(c)).map(c=>`<button class="btn d" data-p="${esc(c)}">${esc(c)}</button>`).join('');
   $('seq').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{order.splice(+b.dataset.o,1);draw()});$('pool').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{order.push(b.dataset.p);blip(500,.03);draw()})};draw();
  $('chk').onclick=()=>{const ok=order.length===m.seq.length&&order.every((c,j)=>c===m.seq[j]);jingle(ok);
   $('rf').innerHTML=ok?`<div class="fb ok">${bub(m.ok)}</div>`:`<div class="fb no">${bub('Quase! Primeiro você escreve, depois prepara o diretório, olha a maquete e só então constrói.')}</div>`;if(ok)done()}},
 fill(m,root,done){let tries=0;
  const html=esc(m.code).replace(/\{\{(\d)\}\}/g,(_,n)=>`<select data-b="${n}" aria-label="Lacuna ${+n+1}"><option value="">▾ escolha</option>${shuffle(m.b[n].map((_,j)=>j)).map(j=>`<option value="${j}">${esc(m.b[n][j])}</option>`).join('')}</select>`);
  root.innerHTML=`<p>Complete as lacunas:</p><pre class="code">${html}</pre><div class="row"><button class="btn g" id="chk">✔ Verificar</button></div><div id="rf"></div>`;
  $('chk').onclick=()=>{let ok=true;tries++;root.querySelectorAll('select').forEach(s=>{const r=s.value!==''&&+s.value===m.k[+s.dataset.b];s.classList.toggle('right',r);s.classList.toggle('wrong',!r);if(!r)ok=false});jingle(ok);
   $('rf').innerHTML=ok?`<div class="fb ok">${bub(m.ok)}</div>`:`<div class="fb no">${bub(tries>=2?'Dica: o tipo do bloco vem primeiro, o argumento é o nome do campo e a referência é tipo.nome.':'Algo não bate. Releia o bloco de exemplo acima.')}</div>`;if(ok)done()}},
 pick(m,root,done){let i=0,miss=0;
  const show=()=>{const s=m.steps[i];root.innerHTML=`${i===0&&m.pre?m.pre:''}<p class="mu">Pergunta ${i+1} de ${m.steps.length}</p><p class="q">${esc(s.q)}</p><div id="opts">${shuffle(s.a.map((_,k)=>k)).map((k,j)=>`<button class="btn opt" data-k="${k}"><span class="mk">○</span><span>${j+1}. ${esc(s.a[k])}</span></button>`).join('')}</div><div id="rf"></div>`;
   root.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const right=+b.dataset.k===s.k;jingle(right);
    if(right){root.querySelectorAll('.opt').forEach(o=>o.disabled=true);b.classList.add('right');$('rf').innerHTML=`<div class="fb ok">${bub(esc(s.e))}</div><div class="row"><button class="btn g" id="nx">${i<m.steps.length-1?'Próxima ▶':'Concluir ✔'}</button></div>`;
     $('nx').onclick=()=>{if(++i<m.steps.length)show();else{if(m.flag&&(!m.perfect||!miss)){S.basics[m.flag]=1;save();checkAch()}done()}}}
    else{miss++;b.classList.add('wrong');b.disabled=true;$('rf').innerHTML=`<div class="fb no">${bub('Não foi essa. Tente outra!')}</div>`}})};show()},
 quiz(m,root,done){root.innerHTML=`<div class="row"><button class="btn g" id="qgo">🎯 Começar o desafio (10 questões)</button></div>`;
  $('qgo').onclick=()=>quiz(shuffle(BQ).slice(0,10),'Escola · desafio relâmpago')}
};

/* chamado pelo quiz() ao terminar: fecha o capítulo 8 se acertar 6 de primeira */
window.TC_quizEnd=(label,right,total)=>{if(label!=='Escola · desafio relâmpago')return;const n=BASICS.length-1,mb=$('mb');if(!mb)return;
 const pass=right>=Math.ceil(total*.6);const box=document.createElement('div');box.id='sfin';mb.appendChild(box);
 if(pass)chapterDone(n,'sfin');else box.innerHTML=`<div class="fb no">${bub(`Você acertou <b>${right}/${total}</b> de primeira. Precisa de 6 para fechar a Escola. Revise os capítulos e tente de novo!`)}</div><div class="row"><button class="btn g" id="ssc">🎓 Voltar à Escola</button></div>`;
 if(!pass)$('ssc').onclick=openSchool};
