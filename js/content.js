/* ================= CONTEÚDO ================= */
const DOC='https://developer.hashicorp.com/terraform/';
const L=[ // lições por objetivo oficial
['1a','O que é IaC','Infraestrutura descrita em arquivos de código (HCL), versionados e revisados como software. O Terraform é <b>declarativo</b>: você descreve o estado final e ele calcula os passos.',null,'intro'],
['1b','Vantagens da IaC','Ambientes reproduzíveis, histórico no Git, revisão por PR, automação em CI/CD, documentação viva e menos erro manual (e menos drift).',null,'intro'],
['1c','Multi-cloud, híbrido e agnóstico','Um só fluxo e uma só linguagem para AWS, Azure, GCP, Kubernetes, GitHub, vSphere... Cada provider tem seus próprios recursos: o Terraform <b>não traduz</b> um recurso de uma nuvem para outra.',null,'intro/use-cases'],
['2a','Instalar e versionar providers','Declare em <code>required_providers</code>. <code>~&gt; 5.40.0</code> aceita só 5.40.x; <code>~&gt; 5.40</code> aceita 5.x a partir de 5.40. O <code>init</code> grava versões e hashes em <code>.terraform.lock.hcl</code> (commite!). <code>init -upgrade</code> busca a mais nova permitida.',
`terraform {
  required_version = ">= 1.12.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.40"
    }
  }
}`,'language/providers/requirements'],
['2b','Como o Terraform usa providers','Providers são plugins que falam com as APIs. O <code>init</code> baixa para <code>.terraform/</code>. <code>hashicorp/aws</code> = <code>registry.terraform.io/hashicorp/aws</code>.',null,'language/providers'],
['2c','Vários providers','Use <code>alias</code> para mais de uma configuração do mesmo provider e escolha com <code>provider = aws.west</code>.',
`provider "aws" { region = "us-east-1" }
provider "aws" {
  alias  = "west"
  region = "us-west-2"
}
resource "aws_s3_bucket" "logs" {
  provider = aws.west
  bucket   = "logs-west"
}`,'language/providers/configuration'],
['2d','State','<code>terraform.tfstate</code> liga os recursos reais à configuração, guarda metadados (dependências) e serve de cache. Pode conter <b>segredos em texto puro</b>: proteja o state.',null,'language/state/purpose'],
['3a','Workflow','<b>Write → Plan → Apply</b>. Na CLI, o <code>init</code> vem antes do primeiro plan.',null,'intro/core-workflow'],
['3b','terraform init','Baixa providers e módulos, configura o backend e cria o lock file. Pode rodar quantas vezes quiser.',null,'cli/commands/init'],
['3c','terraform validate','Checa sintaxe e consistência interna. <b>Não</b> acessa APIs nem state remoto. Precisa de init antes.',null,'cli/commands/validate'],
['3d','terraform plan','Lê o estado real (refresh), compara e mostra <code>+</code> criar, <code>~</code> alterar, <code>-</code> destruir. <code>-out=tfplan</code> salva o plano. A ordem vem do <b>grafo de dependências</b> (paralelismo padrão: 10).',null,'cli/commands/plan'],
['3e','terraform apply','Executa o plano; pede <code>yes</code> (ou <code>-auto-approve</code>). <code>apply tfplan</code> não pergunta. <code>-replace=ADDR</code> recria um recurso (<code>taint</code> é obsoleto).',null,'cli/commands/apply'],
['3f','terraform destroy','Igual a <code>apply -destroy</code>. Para só ver o que sairia: <code>plan -destroy</code>.',null,'cli/commands/destroy'],
['3g','terraform fmt','Aplica o estilo canônico. <code>-check</code> falha no CI sem alterar arquivos; <code>-recursive</code> inclui subpastas.',null,'cli/commands/fmt'],
['4a','resource x data','<code>resource</code> cria e gerencia; <code>data</code> só lê algo que já existe.',
`data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"]
}
resource "aws_instance" "web" {
  ami           = data.aws_ami.ubuntu.id
  instance_type = "t3.micro"
}`,'language/data-sources'],
['4b','Referências','<code>tipo.nome.atributo</code>, <code>data.tipo.nome.atributo</code>, count <code>[0]</code>, for_each <code>["chave"]</code>, splat <code>[*]</code>.',null,'language/expressions/references'],
['4c','Variáveis e outputs','Precedência (menor → maior): <code>TF_VAR_x</code> → <code>terraform.tfvars</code> → <code>*.auto.tfvars</code> → <code>-var</code>/<code>-var-file</code>. Sem valor nem default, o Terraform pergunta. Output de módulo: <code>module.nome.output</code>.',null,'language/values/variables'],
['4d','Tipos complexos','<code>list</code>, <code>map</code>, <code>set</code> (sem ordem, sem repetição), <code>object</code>, <code>tuple</code> (tamanho fixo, tipos variados). <code>for_each</code> aceita map ou set: use <code>toset()</code>.',null,'language/expressions/type-constraints'],
['4e','Expressões e funções','Só funções nativas (e as de providers); não dá para criar função em HCL. Teste em <code>terraform console</code>. Condicional <code>cond ? a : b</code>, expressões <code>for</code> e blocos <code>dynamic</code>.',null,'language/functions'],
['4f','Dependências e lifecycle','Referência cria dependência implícita; <code>depends_on</code> só para dependência oculta. Lifecycle: <code>create_before_destroy</code>, <code>prevent_destroy</code>, <code>ignore_changes</code>, <code>replace_triggered_by</code>.',null,'language/meta-arguments/depends_on'],
['4g','Custom conditions','<code>validation</code> em variáveis, <code>precondition</code>/<code>postcondition</code> no <code>lifecycle</code> (bloqueiam). <code>check { assert }</code> só gera <b>aviso</b>.',
`variable "env" {
  type = string
  validation {
    condition     = contains(["dev", "prod"], var.env)
    error_message = "env deve ser dev ou prod."
  }
}`,'language/expressions/custom-conditions'],
['4h','Dados sensíveis','<code>sensitive = true</code> só esconde na tela; o valor continua no state. Use backend remoto criptografado, valores <b>ephemeral</b> (1.10+), argumentos <b>write-only</b> <code>*_wo</code> (1.11+) e Vault para buscar segredos.',null,'language/manage-sensitive-data'],
['5a','Fontes de módulo','Local <code>./mod</code>, registry <code>ns/nome/provider</code>, Git <code>git::https://...?ref=v1.0</code>, S3, HTTP. O <code>init</code> baixa.',null,'language/modules/sources'],
['5b','Escopo de variáveis','O módulo filho só enxerga o que recebe como input. O pai só enxerga os <b>outputs</b> do filho.',null,'language/modules/syntax'],
['5c','Usar módulos','Chame com <code>module "x" { source = ... }</code> e use <code>module.x.output</code>.',
`module "vpc" {
  source  = "terraform-aws-modules/vpc/aws"
  version = "~> 5.0"
  cidr    = "10.0.0.0/16"
}
output "vpc_id" { value = module.vpc.vpc_id }`,'language/modules/develop/composition'],
['5d','Versões de módulo','<code>version</code> só funciona com módulos de registry; no Git use <code>?ref=</code>. Fixe versões para evitar surpresas.',null,'language/modules/syntax'],
['6a','Backend local','Sem bloco backend, o state fica em <code>terraform.tfstate</code> no diretório atual.',null,'language/backend'],
['6b','State locking','Trava o state em operações que escrevem, evitando corrupção. Nem todo backend suporta. Destravar: <code>terraform force-unlock ID</code>.',null,'language/state/locking'],
['6c','Backend remoto','O bloco backend <b>não aceita variáveis</b>: use <code>-backend-config</code>. Trocou de backend? <code>init -migrate-state</code>. S3 trava nativo com <code>use_lockfile = true</code> (DynamoDB está obsoleto).',
`terraform {
  backend "s3" {
    bucket       = "meu-tfstate"
    key          = "prod/terraform.tfstate"
    region       = "us-east-1"
    use_lockfile = true
  }
}`,'language/backend/s3'],
['6d','Drift e refatoração','O <code>plan</code> detecta drift e propõe voltar ao código. <code>apply -refresh-only</code> só atualiza o state. <code>moved</code> renomeia sem recriar; <code>removed</code> tira do state sem destruir.',
`moved {
  from = aws_instance.web
  to   = aws_instance.app
}
removed {
  from = aws_instance.legacy
  lifecycle { destroy = false }
}`,'language/state'],
['7a','Import','Bloco <code>import</code> (1.5+) entra no plan e gera código com <code>plan -generate-config-out=gen.tf</code>. O comando <code>terraform import</code> não escreve o .tf.',
`import {
  to = aws_s3_bucket.site
  id = "meu-bucket-existente"
}`,'language/import'],
['7b','Inspecionar o state','<code>state list</code>, <code>state show</code> (leitura); <code>state mv</code>, <code>state rm</code> (alteram). <code>terraform show</code> exibe state ou plano.',null,'cli/commands/state'],
['7c','Logs detalhados','<code>TF_LOG=TRACE|DEBUG|INFO|WARN|ERROR</code> (TRACE é o mais verboso), <code>TF_LOG_PATH</code> grava em arquivo, <code>TF_LOG_CORE</code>/<code>TF_LOG_PROVIDER</code> separam.',null,'internals/debugging'],
['8a','Criar infra no HCP Terraform','Workspaces executam runs remotos. Fluxos: <b>VCS</b>, <b>CLI</b> e <b>API</b>.',null,'cloud-docs/workspaces'],
['8b','Colaboração e governança','Times e permissões, policy sets (Sentinel/OPA), variable sets, private registry, health assessments (drift) e Explorer.',null,'cloud-docs/policy-enforcement'],
['8c','Workspaces e projects','Organização → Projects → Workspaces. Cada workspace tem state, variáveis e histórico próprios. Run triggers encadeiam workspaces.',null,'cloud-docs/workspaces/settings/run-triggers'],
['8d','Integração com a CLI','<code>terraform login</code> salva o token; o bloco <code>cloud</code> liga a configuração à organização e ao workspace.',
`terraform {
  cloud {
    organization = "acme"
    workspaces { name = "network-prod" }
  }
}`,'cli/cloud']];

const Q=[];const TF=['True','False'];
function q(o,t,txt,a,k,e,c){Q.push({id:o+'.'+Q.filter(x=>x.o===o).length,o,t,txt,a,k,e,c})}
/* t: mc = uma resposta, ma = várias, tf = verdadeiro/falso. k = índices corretos */
q('1a','tf','Terraform is declarative: you describe the desired end state and Terraform determines the steps to reach it.',TF,[0],'Certo. Você declara o resultado; o Terraform compara com o state e calcula as ações.');
q('1a','mc','Which statement best describes Infrastructure as Code (IaC)?',['Managing and provisioning infrastructure through machine-readable definition files','Using a web console wizard to create servers faster','Writing application code that runs inside containers','Taking periodic snapshots of virtual machines'],[0],'IaC = infraestrutura definida em arquivos de código, versionáveis e automatizáveis.');
q('1a','tf','Applying the same configuration twice, with no changes in between, results in no additional changes on the second apply.',TF,[0],'Verdadeiro: o Terraform é idempotente. Se o real já bate com o código, o plan mostra "No changes".');
q('1b','ma','Which are benefits of Infrastructure as Code? (Choose three.)',['Infrastructure changes can be versioned and reviewed like application code','Environments can be reproduced consistently','Manual changes through the cloud console become impossible','Provisioning can be automated in CI/CD pipelines','You no longer need to understand the target platform'],[0,1,3],'IaC não bloqueia mudanças manuais (por isso existe drift) e não dispensa conhecer a plataforma.');
q('1b','mc','A production server was changed manually and no longer matches staging. Which IaC benefit helps prevent this situation?',['Reproducible environments built from the same versioned configuration','Faster SSH access to servers','Lower cloud license costs','Automatic compilation of application code'],[0],'Mesmo código versionado para todos os ambientes reduz diferenças e drift.');
q('1c','mc','How does Terraform support multi-cloud deployments?',['One configuration can use multiple providers, all managed with the same workflow','Terraform translates one generic resource type into each cloud\'s equivalent','Terraform requires a separate tool for each cloud provider','Multi-cloud deployments require HCP Terraform'],[0],'Cada provider tem seus recursos próprios; o ganho é a mesma linguagem e o mesmo fluxo para todos. Não há "tradução" automática.');
q('1c','tf','Terraform can only manage resources from public cloud providers.',TF,[1],'Falso. Há providers para Kubernetes, GitHub, DNS, vSphere, bancos, SaaS... É service-agnostic.');
q('2a','mc','Which provider versions does the constraint version = "~> 5.40.0" allow?',['>= 5.40.0 and < 5.41.0','>= 5.40.0 and < 6.0.0','Only exactly 5.40.0','Any version >= 5.40.0'],[0],'O ~> libera só o último número informado. Com três partes (5.40.0), varia só o patch.');
q('2a','mc','Which provider versions does the constraint version = "~> 5.40" allow?',['>= 5.40.0 and < 6.0.0','>= 5.40.0 and < 5.41.0','Only 5.40.x and 5.41.x','Any version, including 6.x'],[0],'Com duas partes (5.40), o ~> deixa variar o minor: 5.40, 5.41... até antes do 6.0.');
q('2a','mc','Where does Terraform record the exact provider versions and checksums selected during terraform init?',['.terraform.lock.hcl','terraform.tfstate','.terraform/providers.json','versions.tf'],[0],'O dependency lock file guarda versão e hashes dos providers (não dos módulos).');
q('2a','tf','The dependency lock file (.terraform.lock.hcl) should be committed to version control.',TF,[0],'Verdadeiro: assim todos usam as mesmas versões de providers.');
q('2a','mc','You want to move a provider to the newest version allowed by your constraints, ignoring the version recorded in the lock file. Which command should you run?',['terraform init -upgrade','terraform apply -upgrade','terraform get -update','terraform validate -upgrade'],[0],'init -upgrade reavalia as constraints e atualiza o lock file.');
q('2a','mc','What does required_version = ">= 1.12.0" inside the terraform block constrain?',['The Terraform CLI version','The AWS provider version','The version of every module','The state file format'],[0],'required_version limita a versão da CLI. Versão de provider vai em required_providers.');
q('2b','mc','What is the full source address implied by source = "hashicorp/aws"?',['registry.terraform.io/hashicorp/aws','github.com/hashicorp/aws','app.terraform.io/hashicorp/aws','releases.hashicorp.com/aws'],[0],'Sem hostname, o padrão é o registry público registry.terraform.io.');
q('2b','tf','Providers are plugins that Terraform uses to interact with the APIs of cloud platforms and other services.',TF,[0],'Verdadeiro. O core do Terraform não fala com APIs; os providers fazem isso.');
q('2c','mc','Two "aws" provider blocks exist; one has alias = "west". How does a resource use the aliased configuration?',['provider = aws.west','provider = "west"','alias = aws.west','region = aws.west'],[0],'O meta-argumento provider recebe <nome>.<alias>, sem aspas.',`provider "aws" { region = "us-east-1" }
provider "aws" {
  alias  = "west"
  region = "us-west-2"
}`);
q('2d','tf','Sensitive values used in resource arguments, such as database passwords, can be stored in plain text in the state file.',TF,[0],'Verdadeiro. Por isso o state precisa de backend criptografado e acesso restrito. Write-only e ephemeral evitam isso.');
q('2d','ma','What are purposes of Terraform state? (Choose two.)',['Mapping real-world resources to your configuration','Tracking metadata such as resource dependencies','Storing provider plugin binaries','Replacing the need for version control'],[0,1],'State mapeia recursos, guarda metadados e serve de cache. Plugins ficam em .terraform/.');
q('2d','mc','By default, where does Terraform store state?',['In terraform.tfstate in the current working directory','In HCP Terraform','Only in memory during the run','In the .terraform.lock.hcl file'],[0],'Backend local é o padrão: terraform.tfstate na pasta de trabalho.');
q('3a','mc','What is the core Terraform workflow?',['Write → Plan → Apply','Init → Apply → Write','Plan → Write → Apply','Apply → Plan → Write'],[0],'Write, Plan, Apply. Na CLI, o init prepara o diretório antes.');
q('3b','ma','Which actions does terraform init perform? (Choose three.)',['Downloads required providers','Downloads modules referenced in the configuration','Initializes the backend','Creates the infrastructure','Formats the configuration files'],[0,1,2],'init prepara o diretório. Criar infra é o apply; formatar é o fmt.');
q('3b','tf','It is safe to run terraform init multiple times in the same working directory.',TF,[0],'Verdadeiro. Rode de novo sempre que mudar providers, módulos ou backend.');
q('3c','mc','What does terraform validate check?',['Whether the configuration is syntactically valid and internally consistent','Whether real infrastructure matches the state','Whether your credentials have permission to create resources','Whether files follow the canonical format'],[0],'validate olha só o código. Permissões só aparecem no plan/apply; formato é o fmt.');
q('3c','tf','terraform validate connects to the remote backend and provider APIs to confirm that resources exist.',TF,[1],'Falso. validate não acessa serviços remotos nem o state.');
q('3d','mc','You want to save a plan and later apply exactly that plan. Which commands do you use?',['terraform plan -out=tfplan, then terraform apply tfplan','terraform plan > tfplan, then terraform apply -plan','terraform plan -save, then terraform apply -saved','terraform apply -out=tfplan'],[0],'plan -out salva; apply <arquivo> aplica exatamente aquele plano, sem pedir confirmação.');
q('3d','ma','Which commands read the current state of remote objects by default before proposing changes? (Choose two.)',['terraform plan','terraform apply','terraform fmt','terraform validate'],[0,1],'plan e apply fazem refresh por padrão. fmt e validate não acessam a infraestrutura.');
q('3d','mc','How does Terraform decide the order in which to create resources?',['It builds a dependency graph from references and depends_on, creating independent resources in parallel','It follows the order of blocks from top to bottom','It sorts resources alphabetically','It creates one resource at a time in random order'],[0],'O grafo de dependências define a ordem; recursos independentes rodam em paralelo (padrão -parallelism=10).');
q('3e','mc','Which flag skips the interactive approval prompt of terraform apply?',['-auto-approve','-force','-yes','-no-prompt'],[0],'-auto-approve. Útil em pipelines.');
q('3e','mc','One EC2 instance is unhealthy and you want Terraform to destroy and recreate only that instance. What is the recommended approach?',['terraform apply -replace="aws_instance.web"','terraform state rm aws_instance.web, then terraform apply','terraform destroy, then terraform apply','terraform apply -refresh-only'],[0],'-replace força recriar um recurso. state rm deixaria a instância antiga órfã; destroy apagaria tudo. taint está obsoleto.');
q('3f','tf','terraform destroy is equivalent to terraform apply -destroy.',TF,[0],'Verdadeiro. destroy é um atalho.');
q('3f','mc','You want to preview everything terraform destroy would remove, without removing anything. Which command?',['terraform plan -destroy','terraform destroy -dry-run','terraform show -destroy','terraform state rm'],[0],'plan -destroy mostra o plano de destruição sem executar.');
q('3g','mc','In CI, the pipeline must fail if any file is not in canonical format, without modifying the files. Which command?',['terraform fmt -check','terraform fmt','terraform validate','terraform fmt -write=true'],[0],'fmt -check retorna código diferente de zero se algo precisar de formatação, sem alterar arquivos.');
q('3g','tf','By default, terraform fmt only processes files in the current directory, not subdirectories.',TF,[0],'Verdadeiro. Use -recursive para incluir subpastas.');
q('4a','mc','What is the main difference between resource and data blocks?',['resource creates and manages objects; data only reads information about existing objects','data creates objects; resource only reads them','Both create objects, but data is faster','resource works only with AWS'],[0],'data source é só leitura.');
q('4b','mc','How do you reference the ID of this AMI in a resource argument?',['data.aws_ami.ubuntu.id','aws_ami.ubuntu.id','data.ubuntu.id','var.aws_ami.ubuntu.id'],[0],'Data sources usam o prefixo data.: data.<tipo>.<nome>.<atributo>.',`data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"]
}`);
q('4b','mc','How do you reference the private IP of the second instance?',['aws_instance.web[1].private_ip','aws_instance.web[2].private_ip','aws_instance[1].web.private_ip','aws_instance.web.private_ip[1]'],[0],'count começa no índice 0; a segunda instância é [1].',`resource "aws_instance" "web" {
  count         = 3
  ami           = "ami-123"
  instance_type = "t3.micro"
}`);
q('4b','mc','Using the same count-based resource, which expression returns a list with the IDs of all instances?',['aws_instance.web[*].id','aws_instance.web[all].id','aws_instance.web.id[*]','[aws_instance.web].id'],[0],'A expressão splat [*] coleta o atributo de todas as instâncias.');
q('4c','mc','How do you reference the port attribute of this variable?',['var.db.port','db.port','var.port','input.db.port'],[0],'Variáveis usam o prefixo var. e objetos acessam atributos com ponto.',`variable "db" {
  type = object({
    name = string
    port = number
  })
}`);
q('4c','mc','A variable is set in terraform.tfvars, in prod.auto.tfvars and with -var on the command line. Which value does Terraform use?',['The -var value from the command line','The terraform.tfvars value','The prod.auto.tfvars value','Terraform returns an error'],[0],'-var e -var-file na linha de comando têm a maior precedência.');
q('4c','mc','Which environment variable sets the input variable "region"?',['TF_VAR_region','TF_region','TERRAFORM_VAR_region','VAR_region'],[0],'Prefixo TF_VAR_ + nome da variável. É a fonte de menor precedência.');
q('4c','tf','Marking an output as sensitive = true prevents its value from being stored in the state file.',TF,[1],'Falso. sensitive só esconde da saída da CLI. O valor continua no state (e aparece com output -json ou -raw).');
q('4c','mc','A required variable has no default and no value is provided anywhere. What happens when you run terraform plan in an interactive terminal?',['Terraform prompts you to enter a value','Terraform uses null','Terraform uses an empty string','Terraform skips resources that use it'],[0],'No modo interativo ele pergunta. Com -input=false, dá erro.');
q('4d','mc','Which type is an unordered collection of unique values?',['set','list','tuple','map'],[0],'set: sem ordem e sem repetição.');
q('4d','mc','Which value types can for_each accept on a resource?',['A map, or a set of strings','A list of strings directly','A number','Only an object'],[0],'for_each recebe map ou set. Para lista, use toset(var.lista).');
q('4d','mc','Which type constraint describes a fixed-length sequence where each element can have a different type?',['tuple','list','set','map'],[0],'tuple([string, number, bool]) tem tamanho e tipos fixos por posição.');
q('4e','mc','Can you write your own custom functions in HCL within a Terraform configuration?',['No. You can use built-in functions and provider-defined functions, but not write functions in HCL','Yes, with a function block','Yes, inside a locals block','Yes, using a dynamic block'],[0],'Não existem funções definidas pelo usuário em HCL.');
q('4e','mc','Which command lets you interactively evaluate expressions and test functions?',['terraform console','terraform shell','terraform eval','terraform repl'],[0],'terraform console abre um REPL com acesso ao state e às variáveis.');
q('4e','mc','You need to generate several nested ingress blocks inside a resource from a list variable. Which feature should you use?',['A dynamic block','count on the nested block','A for_each on the variable block','A locals block'],[0],'dynamic gera blocos aninhados repetidos.');
q('4e','mc','If var.env is "dev", what is the value of instance_type?',['"t3.micro"','"m5.large"','null','An error, because conditionals need a function'],[0],'Condicional: condição ? se_verdadeiro : se_falso. "dev" == "prod" é falso.',`instance_type = var.env == "prod" ? "m5.large" : "t3.micro"`);
q('4f','mc','When should you use depends_on?',['When a dependency exists that Terraform cannot infer from references','On every resource, to be safe','To read attributes from another resource','To limit how many resources run in parallel'],[0],'Prefira referências (dependência implícita). depends_on é para dependências ocultas.');
q('4f','tf','If resource B references an attribute of resource A, Terraform automatically creates A before B.',TF,[0],'Verdadeiro: é a dependência implícita.');
q('4f','mc','A resource must be replaced, and the new one should exist before the old one is destroyed to avoid downtime. Which lifecycle argument?',['create_before_destroy','prevent_destroy','ignore_changes','replace_triggered_by'],[0],'Por padrão, o Terraform destrói antes de criar; create_before_destroy inverte.');
q('4f','mc','An external process changes a resource\'s tags and you do not want Terraform to revert them. What do you configure?',['lifecycle { ignore_changes = [tags] }','lifecycle { prevent_destroy = true }','depends_on = [tags]','sensitive = true'],[0],'ignore_changes faz o Terraform ignorar diferenças nesses atributos.');
q('4g','mc','What happens when a value fails the validation condition?',['Terraform returns an error with the error_message and stops','Terraform shows a warning and continues','Terraform truncates the value automatically','Validation is only checked during apply'],[0],'validation de variável bloqueia com erro.',`variable "name" {
  type = string
  validation {
    condition     = length(var.name) <= 10
    error_message = "Use 10 characters or fewer."
  }
}`);
q('4g','mc','Which custom condition reports a problem as a warning without blocking the apply?',['An assert in a check block','A precondition','A postcondition','A variable validation'],[0],'check blocks só avisam. precondition, postcondition e validation bloqueiam.');
q('4g','mc','Where do you declare precondition and postcondition blocks for a resource?',['Inside the resource\'s lifecycle block','Inside the terraform block','Inside the provider block','Only inside check blocks'],[0],'Ficam em lifecycle { precondition {...} postcondition {...} }.');
q('4h','ma','Which practices reduce the risk of exposing secrets? (Choose two.)',['Store state in a remote backend with encryption at rest and restricted access','Use ephemeral values or write-only arguments so secrets are not persisted in plan or state','Hard-code passwords in .tf files and commit them','Mark a variable sensitive so it is removed from state'],[0,1],'sensitive não tira do state; segredo no código vai parar no Git.');
q('4h','mc','What does sensitive = true on a variable do?',['Redacts the value from CLI output, but it is still stored in state','Encrypts the state file','Removes the value from the state file','Prevents the variable from being used in resources'],[0],'Só esconde na saída. Para não persistir, use ephemeral ou write-only.');
q('4h','mc','Which feature, available since Terraform 1.10, lets you obtain a temporary value (such as a secret from Vault) without persisting it to plan or state?',['Ephemeral resources (ephemeral blocks)','Data sources','Local values','Outputs'],[0],'Data sources gravam no state; ephemeral não.');
q('4h','mc','What characterizes a write-only argument such as password_wo?',['Terraform sends the value during apply but never stores it in plan or state','It can only be read, never set','It is stored encrypted in the state','It can only be set through environment variables'],[0],'Write-only (1.11+) aceita valor, inclusive ephemeral, sem persistir. Para atualizar, incremente o *_wo_version.');
q('5a','ma','Which are valid module source values? (Choose three.)',['"./modules/network"','"hashicorp/consul/aws"','"git::https://example.com/vpc.git?ref=v1.2.0"','"aws_vpc.main"','"var.module_path"'],[0,1,2],'Caminho local, registry e Git são fontes válidas. source não aceita referência nem variável.');
q('5d','mc','Which module sources support the version argument?',['Modules from a Terraform registry (public or private)','Local paths','Any Git repository','All module sources'],[0],'version é só para registry. Em Git, fixe com ?ref=.');
q('5d','mc','Why should you constrain module versions?',['To avoid unexpected changes when new module versions are published','Because local modules require it','To make plans run faster','Because HCP Terraform rejects modules without versions'],[0],'Fixar versão evita que uma versão nova mude sua infra sem você perceber.');
q('5b','mc','A child module needs a value that is defined as a variable in the root module. How does it get the value?',['The root passes it as an argument in the module block, mapped to the child\'s input variable','The child reads var.<name> from the root automatically','Through a data source','Through a global locals block'],[0],'Escopo isolado: o filho só vê o que recebe como input.');
q('5b','tf','A resource declared inside a child module can be referenced directly from the root module, for example aws_instance.web.',TF,[1],'Falso. O root só acessa o que o filho expõe como output: module.nome.output.');
q('5c','mc','How do you reference the vpc_id output of this module?',['module.vpc.vpc_id','output.vpc.vpc_id','vpc.vpc_id','module.vpc.outputs.vpc_id'],[0],'module.<nome>.<output>.',`module "vpc" {
  source = "./modules/vpc"
  cidr   = "10.0.0.0/16"
}`);
q('5c','mc','You added a new module block. What must you run before terraform plan?',['terraform init (or terraform get)','terraform validate','terraform fmt','Nothing, plan downloads modules automatically'],[0],'Módulos novos precisam ser baixados/instalados pelo init.');
q('6a','mc','If a configuration has no backend block, which backend does Terraform use?',['local','s3','remote','cloud'],[0],'O padrão é o backend local.');
q('6b','mc','What does state locking prevent?',['Concurrent operations writing to the same state and corrupting it','Anyone from reading the state','Resource drift','Secrets from being stored in state'],[0],'O lock impede duas operações simultâneas no mesmo state.');
q('6b','mc','A run crashed and left the state locked. Which command removes the lock?',['terraform force-unlock LOCK_ID','terraform state unlock','terraform init -unlock','Deleting the .terraform folder'],[0],'force-unlock com o ID do lock. Use só quando tiver certeza de que ninguém está rodando.');
q('6b','tf','All Terraform backends support state locking.',TF,[1],'Falso. Depende do backend; confira a documentação de cada um.');
q('6c','mc','What is wrong with this configuration?',['Backend blocks cannot reference input variables','The s3 backend is not supported','The key argument is not allowed','Nothing is wrong'],[0],'O backend é lido antes das variáveis. Use partial configuration: init -backend-config.',`terraform {
  backend "s3" {
    bucket = var.state_bucket
    key    = "prod/terraform.tfstate"
    region = "us-east-1"
  }
}`);
q('6c','mc','You changed the backend from local to S3. Which command moves the existing state to the new backend?',['terraform init -migrate-state','terraform state push','terraform apply -migrate','terraform refresh'],[0],'init detecta a mudança de backend; -migrate-state copia o state.');
q('6c','mc','In recent Terraform versions, how can the S3 backend lock state without DynamoDB?',['Set use_lockfile = true','Set lock = true','Set dynamodb_table = ""','It cannot lock without DynamoDB'],[0],'use_lockfile cria um <key>.tflock no bucket. O locking via DynamoDB está obsoleto.');
q('6d','mc','Someone changed a resource manually. You want to update the state to match reality without changing any infrastructure. Which command?',['terraform apply -refresh-only','terraform apply','terraform import','terraform state push'],[0],'Refresh-only atualiza só o state. Um apply normal tentaria desfazer a mudança.');
q('6d','mc','After detecting drift, what does a normal terraform plan propose?',['Changes that bring the infrastructure back in line with the configuration','Edits to your .tf files','Nothing, drift is ignored','Deleting the state file'],[0],'O código é a fonte da verdade: o plan propõe voltar ao que está declarado.');
q('6d','mc','You renamed aws_instance.web to aws_instance.app in the configuration. How do you avoid destroying and recreating it?',['Add a moved block from aws_instance.web to aws_instance.app','Add a removed block','Use an import block','Add depends_on'],[0],'moved informa a mudança de endereço sem recriar.');
q('6d','mc','You want Terraform to stop managing a resource without destroying it, declared in configuration. What do you use?',['A removed block with lifecycle { destroy = false }','A moved block','prevent_destroy = true','terraform destroy -target'],[0],'removed (1.7+) tira do state sem destruir. Pela CLI, o equivalente é terraform state rm.');
q('7a','mc','Which approach imports existing resources as part of a plan and can generate configuration for them?',['An import block plus terraform plan -generate-config-out=generated.tf','terraform import -generate','terraform state import','A data block'],[0],'O bloco import (1.5+) é revisado no plan e pode gerar o código.');
q('7a','tf','The terraform import CLI command automatically writes the resource configuration (.tf) for you.',TF,[1],'Falso. O comando só traz para o state; você escreve o bloco. Quem gera código é o import block com -generate-config-out.');
q('7b','mc','Which command lists all resources tracked in the state?',['terraform state list','terraform show -list','terraform output','terraform providers'],[0],'state list mostra os endereços.');
q('7b','mc','Which command shows the attributes of a single resource stored in state?',['terraform state show aws_instance.web','terraform state list aws_instance.web','terraform output aws_instance.web','terraform get aws_instance.web'],[0],'state show <endereço>.');
q('7b','ma','Which commands modify the state? (Choose two.)',['terraform state mv','terraform state rm','terraform state list','terraform state show'],[0,1],'mv e rm alteram; list e show só leem.');
q('7c','mc','Which environment variable enables detailed Terraform logs?',['TF_LOG','TF_DEBUG','TERRAFORM_LOG','TF_VERBOSE'],[0],'TF_LOG com o nível desejado.');
q('7c','mc','Which environment variable writes Terraform logs to a file?',['TF_LOG_PATH','TF_LOG_FILE','TF_OUTPUT','TF_LOGFILE'],[0],'TF_LOG_PATH, junto com TF_LOG definido.');
q('7c','mc','Which TF_LOG level is the most verbose?',['TRACE','DEBUG','INFO','WARN'],[0],'TRACE > DEBUG > INFO > WARN > ERROR.');
q('8a','ma','Which workflows can trigger runs in an HCP Terraform workspace? (Choose three.)',['VCS-driven','CLI-driven','API-driven','SSH-driven','Email-driven'],[0,1,2],'Os três fluxos: VCS, CLI e API.');
q('8a','tf','In HCP Terraform, runs execute remotely by default, so the state and the run history are kept in the workspace.',TF,[0],'Verdadeiro. Execução remota é o padrão; o workspace guarda state e histórico.');
q('8b','mc','Which HCP Terraform feature enforces rules on runs before they are applied?',['Policy sets using Sentinel or OPA','Run triggers','Variable sets','Explorer'],[0],'Policy as code: Sentinel ou OPA, avaliados durante o run.');
q('8b','mc','Which feature lets you reuse the same variables (for example, cloud credentials) across many workspaces?',['Variable sets','Run triggers','Policy sets','The private registry'],[0],'Variable sets aplicam variáveis a vários workspaces ou projects.');
q('8b','mc','Which HCP Terraform feature regularly checks workspaces for drift and failing checks?',['Health assessments','Run triggers','Cost estimation','Variable sets'],[0],'Health assessments: drift detection e continuous validation.');
q('8b','mc','Where can teams publish internal modules to share across an organization in HCP Terraform?',['The private registry','The public Terraform Registry','Explorer','Variable sets'],[0],'O private registry compartilha módulos e providers dentro da organização.');
q('8c','mc','How is HCP Terraform organized?',['Organization → Projects → Workspaces','Workspaces → Projects → Organization','Projects → Organization → Workspaces','Teams → Modules → Workspaces'],[0],'Organização contém projects, que agrupam workspaces.');
q('8c','mc','A downstream workspace should queue a run automatically after an upstream network workspace applies successfully. What do you use?',['Run triggers','Variable sets','Team access settings','Policy sets'],[0],'Run triggers encadeiam workspaces.');
q('8c','tf','Each HCP Terraform workspace has its own state, variables and run history.',TF,[0],'Verdadeiro. Diferente dos workspaces da CLI, que compartilham configuração e backend.');
q('8c','tf','Terraform CLI workspaces (terraform workspace new) in the same backend each keep a separate state.',TF,[0],'Verdadeiro. A configuração é a mesma; o state é separado. O workspace atual aparece em terraform.workspace.');
q('8d','mc','What does this block do?',['Connects the configuration to an HCP Terraform workspace for remote runs and state','Configures an S3 backend','Creates a new organization','Downloads modules from the private registry'],[0],'O bloco cloud integra a CLI ao HCP Terraform.',`terraform {
  cloud {
    organization = "acme"
    workspaces { name = "network-prod" }
  }
}`);
q('8d','mc','Which command authenticates the CLI with HCP Terraform and stores an API token locally?',['terraform login','terraform auth','terraform connect','terraform init -login'],[0],'terraform login grava o token em credentials.tfrc.json.');

