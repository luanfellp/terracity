/* TerraCity · "Escreva você": desafios em que o aluno escreve o HCL. O corretor (hcl.js) confere a estrutura, não roda o Terraform. */
const R=(t,l,req,x)=>Object.assign({block:'resource',labels:[t,l],req},x||{});
const CODE_LABS=[
{id:'c1',d:0,o:'1a',title:'Seu primeiro bucket',eng:'Hora de pegar a caneta! Escreva a planta de um bucket S3.',
 task:'Escreva um <code>resource</code> do tipo <code>aws_s3_bucket</code> com o nome local <code>logs</code> e o argumento <code>bucket</code> igual a <code>"logs-da-cidade"</code>.',
 hints:['Formato: <code>resource "TIPO" "NOME" { ... }</code>. O argumento usa <code>=</code>.','Dentro das chaves: <code>bucket = "logs-da-cidade"</code>.'],
 skel:'resource "aws_s3_bucket" "logs" {\n  \n}',sol:'resource "aws_s3_bucket" "logs" {\n  bucket = "logs-da-cidade"\n}',
 spec:[R('aws_s3_bucket','logs',{bucket:{eq:'logs-da-cidade'}})],exp:'Bloco resource: tipo, nome local e argumentos entre chaves.'},
{id:'c2',d:1,o:'2b',title:'Configure o provider',eng:'Sem provider o Terraform não sabe falar com a nuvem. Vamos configurar a região.',
 task:'Escreva um bloco <code>provider "aws"</code> com <code>region = "sa-east-1"</code>.',
 hints:['O bloco <code>provider</code> leva um rótulo: o nome do provider.','<code>region = "sa-east-1"</code> dentro das chaves.'],
 skel:'provider "aws" {\n  \n}',sol:'provider "aws" {\n  region = "sa-east-1"\n}',
 spec:[{block:'provider',labels:['aws'],req:{region:{eq:'sa-east-1'}}}],exp:'O provider configura como o Terraform acessa a plataforma (aqui, a região).'},
{id:'c3',d:1,o:'2a',title:'Bloco terraform e versões',eng:'Travar versões evita surpresa numa atualização. Escreva o bloco terraform.',
 task:'Escreva um bloco <code>terraform</code> com <code>required_version = "&gt;= 1.12.0"</code> e, dentro de <code>required_providers</code>, o <code>aws</code> com <code>source = "hashicorp/aws"</code> e <code>version = "~&gt; 5.40"</code>.',
 hints:['<code>required_providers</code> é um bloco dentro de <code>terraform</code>; o <code>aws</code> é um mapa <code>{ source = ..., version = ... }</code>.','<code>aws = { source = "hashicorp/aws"  version = "~> 5.40" }</code> (cada item em sua linha).'],
 skel:'terraform {\n  required_version = ""\n\n  required_providers {\n    \n  }\n}',
 sol:'terraform {\n  required_version = ">= 1.12.0"\n\n  required_providers {\n    aws = {\n      source  = "hashicorp/aws"\n      version = "~> 5.40"\n    }\n  }\n}',
 spec:[{block:'terraform',req:{required_version:{eqn:'>=1.12.0'}},blocks:[{block:'required_providers',req:{aws:{map:{source:{eq:'hashicorp/aws'},version:{eqn:'~>5.40'}}}}}]}],exp:'required_version trava o Terraform; required_providers trava origem e versão do provider.'},
{id:'c4',d:1,o:'2c',title:'Provider com alias',eng:'Duas regiões, dois providers. O alias diferencia os dois.',
 task:'Escreva um segundo bloco <code>provider "aws"</code> com <code>alias = "oeste"</code> e <code>region = "us-west-2"</code>.',
 hints:['Mesmo bloco <code>provider "aws"</code>, mas com um argumento <code>alias</code>.','<code>alias = "oeste"</code> e <code>region = "us-west-2"</code>.'],
 skel:'provider "aws" {\n  \n}',sol:'provider "aws" {\n  alias  = "oeste"\n  region = "us-west-2"\n}',
 spec:[{block:'provider',labels:['aws'],req:{alias:{eq:'oeste'},region:{eq:'us-west-2'}}}],exp:'Com alias você usa várias configurações do mesmo provider (provider = aws.oeste).'},
{id:'c5',d:2,o:'3c',title:'Conserte o código quebrado',eng:'Esse bucket não passaria nem do validate. Ache os erros e corrija.',
 task:'O código abaixo tem erros de sintaxe. Corrija para ficar um <code>aws_s3_bucket</code> <code>backup</code> com <code>bucket = "backup-da-cidade"</code> e <code>tags = { Env = "prod" }</code>.',
 start:'resource "aws_s3_bucket" "backup" {\n  bucket "backup-da-cidade"\n  tags = {\n    Env = "prod"\n  \n}',
 hints:['Todo argumento usa <code>=</code>. E todo <code>{</code> precisa de um <code>}</code>.','Falta o <code>=</code> no bucket e fechar o mapa de tags.'],
 skel:'resource "aws_s3_bucket" "backup" {\n  bucket = "backup-da-cidade"\n  tags = {\n    Env = "prod"\n  }\n}',sol:'resource "aws_s3_bucket" "backup" {\n  bucket = "backup-da-cidade"\n  tags = {\n    Env = "prod"\n  }\n}',
 spec:[R('aws_s3_bucket','backup',{bucket:{eq:'backup-da-cidade'},tags:{map:{Env:{eq:'prod'}}}})],exp:'validate pega erros de sintaxe e de referência antes do plan.'},
{id:'c6',d:3,o:'4c',title:'Variável de entrada',eng:'Variável é a "furadeira com ajuste": o mesmo código, valores diferentes.',
 task:'Escreva <code>variable "region"</code> com <code>type = string</code> e <code>default = "us-east-1"</code>.',
 hints:['O tipo <code>string</code> vai sem aspas.','<code>type = string</code> e <code>default = "us-east-1"</code>.'],
 skel:'variable "region" {\n  \n}',sol:'variable "region" {\n  type    = string\n  default = "us-east-1"\n}',
 spec:[{block:'variable',labels:['region'],req:{type:{ref:'string'},default:{eq:'us-east-1'}}}],exp:'type restringe o valor; default torna a variável opcional.'},
{id:'c7',d:3,o:'4b',title:'Referencie outro recurso',eng:'Recursos se ligam por referência. O Terraform deduz a ordem sozinho.',
 task:'Escreva <code>aws_s3_bucket_versioning</code> <code>logs</code> com <code>bucket</code> apontando para o <b>id</b> do bucket <code>aws_s3_bucket.logs</code> (referência, sem aspas) e um bloco <code>versioning_configuration</code> com <code>status = "Enabled"</code>.',
 hints:['A referência tem o formato <code>tipo.nome.atributo</code>, sem aspas.','<code>bucket = aws_s3_bucket.logs.id</code>'],
 skel:'resource "aws_s3_bucket_versioning" "logs" {\n  bucket = \n\n  versioning_configuration {\n    \n  }\n}',
 sol:'resource "aws_s3_bucket_versioning" "logs" {\n  bucket = aws_s3_bucket.logs.id\n\n  versioning_configuration {\n    status = "Enabled"\n  }\n}',
 spec:[R('aws_s3_bucket_versioning','logs',{bucket:{ref:'aws_s3_bucket.logs.id'}},{blocks:[{block:'versioning_configuration',req:{status:{eq:'Enabled'}}}]})],exp:'A referência cria dependência implícita: o bucket é criado antes do versioning.'},
{id:'c8',d:3,o:'4g',title:'Validação de variável',eng:'Barre valores ruins na porta: validation.',
 task:'Escreva <code>variable "env"</code> com <code>type = string</code> e um bloco <code>validation</code> cuja <code>condition</code> use <code>contains(...)</code> e tenha uma <code>error_message</code> (texto).',
 hints:['<code>validation { condition = ... error_message = "..." }</code> dentro da variável.','<code>condition = contains(["dev", "prod"], var.env)</code>'],
 skel:'variable "env" {\n  type = string\n\n  validation {\n    \n  }\n}',
 sol:'variable "env" {\n  type = string\n\n  validation {\n    condition     = contains(["dev", "prod"], var.env)\n    error_message = "Use dev ou prod."\n  }\n}',
 spec:[{block:'variable',labels:['env'],req:{type:{ref:'string'}},blocks:[{block:'validation',req:{condition:{raw:/contains\(/,hint:'`contains(...)`'},error_message:{type:'string'}}}]}],exp:'validation roda antes do plan e mostra a sua mensagem de erro.'},
{id:'c9',d:4,o:'5c',title:'Módulo local',eng:'Módulo é uma planta reutilizável.',
 task:'Escreva <code>module "rede"</code> com <code>source = "./modules/rede"</code> e <code>cidr = "10.0.0.0/16"</code>.',
 hints:['<code>module "NOME" { source = ... }</code>; os demais argumentos são as variáveis do módulo.','<code>source = "./modules/rede"</code> e <code>cidr = "10.0.0.0/16"</code>.'],
 skel:'module "rede" {\n  \n}',sol:'module "rede" {\n  source = "./modules/rede"\n  cidr   = "10.0.0.0/16"\n}',
 spec:[{block:'module',labels:['rede'],req:{source:{eq:'./modules/rede'},cidr:{eq:'10.0.0.0/16'}}}],exp:'source aponta de onde vem o módulo; os outros argumentos são suas variáveis.'},
{id:'c10',d:4,o:'5d',title:'Módulo do Registry',eng:'Módulo público do Registry: lembre de travar a versão.',
 task:'Escreva <code>module "vpc"</code> com <code>source = "terraform-aws-modules/vpc/aws"</code> e <code>version = "~&gt; 5.0"</code>.',
 hints:['Módulo do Registry usa <code>version</code>; módulo local, não.','<code>version = "~> 5.0"</code>'],
 skel:'module "vpc" {\n  \n}',sol:'module "vpc" {\n  source  = "terraform-aws-modules/vpc/aws"\n  version = "~> 5.0"\n}',
 spec:[{block:'module',labels:['vpc'],req:{source:{eq:'terraform-aws-modules/vpc/aws'},version:{eqn:'~>5.0'}}}],exp:'Só módulos de registry aceitam o argumento version.'},
{id:'c11',d:5,o:'6c',title:'Backend remoto S3',eng:'O state vai para um cofre remoto, com trava.',
 task:'Dentro de <code>terraform</code>, escreva <code>backend "s3"</code> com <code>bucket = "estado-da-cidade"</code>, <code>key = "prod/terraform.tfstate"</code>, <code>region = "us-east-1"</code> e <code>use_lockfile = true</code>.',
 hints:['O backend é um bloco dentro do bloco <code>terraform</code>. Valores fixos, sem <code>var.</code>.','<code>use_lockfile = true</code> (sem aspas) liga o lock nativo no S3.'],
 skel:'terraform {\n  backend "s3" {\n    \n  }\n}',
 sol:'terraform {\n  backend "s3" {\n    bucket       = "estado-da-cidade"\n    key          = "prod/terraform.tfstate"\n    region       = "us-east-1"\n    use_lockfile = true\n  }\n}',
 spec:[{block:'terraform',blocks:[{block:'backend',labels:['s3'],noVars:true,req:{bucket:{eq:'estado-da-cidade'},key:{eq:'prod/terraform.tfstate'},region:{eq:'us-east-1'},use_lockfile:{eq:true}}}]}],exp:'Backend não aceita variáveis. use_lockfile evita dois applies ao mesmo tempo.'},
{id:'c12',d:5,o:'6d',title:'Renomear sem destruir',eng:'Mudou o nome do recurso no código? Avise o Terraform com moved.',
 task:'Escreva um bloco <code>moved</code> com <code>from = aws_s3_bucket.logs</code> e <code>to = aws_s3_bucket.registros</code> (sem aspas).',
 hints:['<code>moved { from = ... to = ... }</code>','Os endereços são referências, sem aspas.'],
 skel:'moved {\n  \n}',sol:'moved {\n  from = aws_s3_bucket.logs\n  to   = aws_s3_bucket.registros\n}',
 spec:[{block:'moved',req:{from:{ref:'aws_s3_bucket.logs'},to:{ref:'aws_s3_bucket.registros'}}}],exp:'moved muda o endereço no state sem destruir nem recriar o recurso.'},
{id:'c13',d:6,o:'7a',title:'Importar recurso existente',eng:'O bucket já existe na AWS. Traga-o para o Terraform.',
 task:'Escreva um bloco <code>import</code> com <code>to = aws_s3_bucket.logs</code> e <code>id = "logs-da-cidade"</code>.',
 hints:['<code>to</code> é o endereço no código (sem aspas); <code>id</code> é o identificador real (texto).','<code>import { to = ... id = "..." }</code>'],
 skel:'import {\n  \n}',sol:'import {\n  to = aws_s3_bucket.logs\n  id = "logs-da-cidade"\n}',
 spec:[{block:'import',req:{to:{ref:'aws_s3_bucket.logs'},id:{eq:'logs-da-cidade'}}}],exp:'O bloco import entra no plan, então dá pra revisar antes de importar.'},
{id:'c14',d:6,o:'4f',title:'Proteja contra destroy',eng:'Esse bucket guarda dados valiosos: proteja.',
 task:'Escreva <code>aws_s3_bucket</code> <code>dados</code> com <code>bucket = "dados-da-cidade"</code> e um bloco <code>lifecycle</code> com <code>prevent_destroy = true</code>.',
 hints:['<code>lifecycle</code> é um bloco dentro do resource.','<code>prevent_destroy = true</code>, sem aspas.'],
 skel:'resource "aws_s3_bucket" "dados" {\n  bucket = ""\n\n  lifecycle {\n    \n  }\n}',
 sol:'resource "aws_s3_bucket" "dados" {\n  bucket = "dados-da-cidade"\n\n  lifecycle {\n    prevent_destroy = true\n  }\n}',
 spec:[R('aws_s3_bucket','dados',{bucket:{eq:'dados-da-cidade'}},{blocks:[{block:'lifecycle',req:{prevent_destroy:{eq:true}}}]})],exp:'prevent_destroy faz o plan falhar se algo tentar destruir o recurso.'},
{id:'c15',d:7,o:'8d',title:'HCP Terraform',eng:'Estado e execuções na nuvem da HashiCorp.',
 task:'Dentro de <code>terraform</code>, escreva um bloco <code>cloud</code> com <code>organization = "cidade"</code> e um bloco <code>workspaces</code> com <code>name = "prod"</code>.',
 hints:['<code>cloud { organization = ... workspaces { ... } }</code>','<code>workspaces { name = "prod" }</code>'],
 skel:'terraform {\n  cloud {\n    \n  }\n}',sol:'terraform {\n  cloud {\n    organization = "cidade"\n\n    workspaces {\n      name = "prod"\n    }\n  }\n}',
 spec:[{block:'terraform',blocks:[{block:'cloud',req:{organization:{eq:'cidade'}},blocks:[{block:'workspaces',req:{name:{eq:'prod'}}}]}]}],exp:'O bloco cloud conecta ao HCP Terraform (state remoto, runs e políticas).'}
];
const codeDef=()=>({done:{},draft:{},hints:{},clean:0,nohint:0});
const codeOf=i=>CODE_LABS.filter(c=>c.d===i),codeDone=i=>codeOf(i).filter(c=>S.code&&S.code.done[c.id]).length;
const built=i=>Math.min(4,labsDone(i)+codeDone(i));
function codeCard(i){const cs=codeOf(i);if(!cs.length)return'';
 return`<div class="card"><h3>⌨️ Escreva você</h3><p class="mu">Escreva o HCL de verdade, com indentação automática. Conta como obra (+1 nível).</p><div class="labs">${cs.map(c=>`<button class="btn ${S.code.done[c.id]?'g':'o'}" data-code="${c.id}">${S.code.done[c.id]?'✔':'✍️'} ${esc(c.title)}<br><small>Escrever código · ${c.o}</small></button>`).join('')}</div></div>`}
function codeLab(c,di){let tries=0,hint=0,skel=false,sol=false;const done=!!S.code.done[c.id];
 modal('✍️ '+c.title,`${bub(once('code1')+' '+esc(c.eng))}<p>${c.task}</p><div id="edh"></div><div id="fb"></div>
  <div class="row"><button class="btn g" id="cv">✔ Verificar</button><button class="btn o" id="ch">💡 Dica</button><button class="btn o" id="cs" hidden>👀 Ver solução</button><button class="btn o" id="cb">◀ Distrito</button></div>
  <p class="mu">Dica: <b>Enter</b> mantém a indentação, <b>Tab</b>/<b>Shift+Tab</b> recuam, <b>Esc</b> sai do editor. O corretor confere a estrutura; não roda o Terraform.</p>`);
 const ed=Editor.create($('edh'),{value:S.code.draft[c.id]||c.start||'',onChange:v=>{clearTimeout(codeLab.t);codeLab.t=setTimeout(()=>{if(v.length<=2048){if(v.trim())S.code.draft[c.id]=v;else delete S.code.draft[c.id];save()}},600)}});
 const fb=h=>$('fb').innerHTML=h;
 $('cb').onclick=()=>openDistrict(di);
 $('ch').onclick=()=>{if(hint<c.hints.length){fb(`<div class="fb">${bub('💡 '+c.hints[hint])}</div>`);hint++;S.code.hints[c.id]=hint}else if(!skel){skel=true;ed.value=c.skel;fb(`<div class="fb">${bub('Coloquei o esqueleto no editor. Preencha o que falta.')}</div>`)}else fb(`<div class="fb">${bub('Sem mais dicas. Tente conferir de novo ou veja a solução.')}</div>`);if(hint>=c.hints.length||tries>=3)$('cs').hidden=false};
 $('cs').onclick=()=>{sol=true;ed.value=c.sol;fb(`<div class="fb">${bub('Esta é uma solução possível. Leia com calma e tente verificar.')}</div>`)};
 $('cv').onclick=()=>{tries++;const r=HCL.check(ed.value,c.spec,{});
  if(r.ok){const first=!S.code.done[c.id],h=S.code.hints[c.id]||0,xp=sol?15:h?30:40;
   if(first){S.code.done[c.id]=true;S.xp+=xp;if(!h&&!sol&&tries===1)S.code.clean++;if(!h&&!sol)S.code.nohint++;delete S.code.draft[c.id];tick();save();track('lab',{id:c.id,o:c.o,tries,kind:'code',hints:h})}
   fb(`<div class="fb ok">${bub(`<b>${pickR(OK_Q)}</b> ${esc(c.exp)}`)}<p>${first?`+${xp} XP · <b>+1 nível aprovado</b> no distrito.`:'Já concluída antes.'}</p></div>`)}
  else{const m=r.msgs;fb(`<div class="fb no">${bub('<b>Quase.</b> '+esc(m[0]).replace(/`([^`]+)`/g,'<code>$1</code>')+(m.length>1?` <span class="mu">(e mais ${m.length-1} detalhe${m.length>2?'s':''})</span>`:''))}</div>`);if(tries>=3)$('cs').hidden=false}}}
