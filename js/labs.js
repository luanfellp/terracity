/* Falas do Engenheiro: uma analogia simples por objetivo oficial */
const ENG={
'1a':'IaC é a planta do prédio. Em vez de empilhar tijolo na mão, eu escrevo a planta e o Terraform constrói igualzinho, quantas vezes eu quiser.',
'1b':'Planta no Git é obra com histórico: dá pra revisar, repetir em outro bairro e ninguém esquece a porta do banheiro.',
'1c':'Uma equipe, vários fornecedores: AWS, Azure, GitHub... Mesmo capacete e mesmo processo. Mas cada fornecedor vende o próprio material, não tem tradução mágica.',
'2a':'O ~> é tipo dizer: "pode trocar o parafuso, mas não o modelo da viga". E o lock file é a nota fiscal da obra: guarde no Git.',
'2b':'Provider é a usina que liga a cidade à rede elétrica da nuvem. Sem init, sem usina. Sem usina, sem luz.',
'2c':'Duas filiais do mesmo fornecedor? Dá um apelido (alias) pra cada e diz qual entrega em qual prédio.',
'2d':'O state é o cartório da cidade: registra quais prédios são seus. Tem senha anotada lá dentro, então tranque o cartório!',
'3a':'Escreve a planta, mostra a maquete (plan) e só então chama a betoneira (apply). Nessa ordem!',
'3b':'init é descarregar o caminhão: ferramentas (providers), peças prontas (módulos) e a chave do cartório (backend). Pode descarregar de novo sem medo.',
'3c':'validate é o revisor da planta: acha erro de desenho, mas nem sai do escritório pra olhar o terreno.',
'3d':'plan é a maquete: + vai nascer, ~ vai reformar, - vai demolir, -/+ derruba e reconstrói. Ninguém mexeu em nada ainda.',
'3e':'apply é a obra de verdade. Eu pergunto "yes?" antes, a não ser que você mande -auto-approve ou aplique um plano salvo.',
'3f':'destroy é a demolição. Quer só ver o que cairia? plan -destroy.',
'3g':'fmt é a régua que alinha tudo. No CI, -check só reclama, não arruma.',
'4a':'resource eu construo. data eu só consulto no catálogo, tipo ver qual AMI está disponível.',
'4b':'Endereço de prédio: tipo.nome.atributo. Prédio em série (count) tem número: [0], [1]... e [*] pega a rua inteira.',
'4c':'Variáveis são os pedidos do cliente; outputs são o relatório de entrega. Quem grita mais alto na linha de comando (-var) ganha.',
'4d':'list é fila, set é sacola sem repetidos, map é armário com etiqueta, object é ficha com campos, tuple é kit com peças fixas.',
'4e':'Funções são as ferramentas da caixa. Não dá pra inventar ferramenta nova em HCL, mas dá pra testar todas no terraform console.',
'4f':'Se a janela usa a parede, eu sei que a parede vem antes. depends_on é só pra dependência invisível.',
'4g':'validation e precondition são o fiscal que embarga a obra. check é o fiscal que só deixa um bilhete.',
'4h':'sensitive tapa o olho do público, mas o cartório ainda anota. Ephemeral e write-only nem chegam ao cartório.',
'5a':'Módulo é planta pronta: da gaveta (./), da loja (registry) ou do Git.',
'5b':'Cada módulo é um canteiro fechado: só entra o que você entrega no portão (inputs) e só sai o que ele expõe (outputs).',
'5c':'Chama o módulo, passa os pedidos e usa module.nome.output. Fez um bairro, faz dez iguais.',
'5d':'version só vale pra planta da loja (registry). Do Git, use ?ref=. Trave a versão: ninguém gosta de surpresa na obra.',
'6a':'Sem backend, o cartório fica na sua mesa: terraform.tfstate na pasta.',
'6b':'Lock é a placa "obra em andamento": impede duas betoneiras no mesmo lugar. Travou de vez? force-unlock.',
'6c':'Cartório remoto: S3, HCP... O endereço do cartório não aceita variável; use -backend-config.',
'6d':'Alguém mexeu no prédio sem avisar? Isso é drift. moved muda o endereço sem demolir; removed tira do cartório sem derrubar.',
'7a':'Prédio construído na mão? Adote com o bloco import, e o plan até escreve a planta pra você.',
'7b':'state list é a lista do cartório. state show é a ficha de um prédio. mv e rm mexem no registro: cuidado.',
'7c':'Deu ruim e ninguém sabe por quê? TF_LOG=TRACE liga a câmera de segurança; TF_LOG_PATH grava a fita.',
'8a':'HCP Terraform é a central de obras na nuvem: os runs rodam lá, disparados por Git, CLI ou API.',
'8b':'Policies (Sentinel/OPA) são o código de obras, variable sets são o kit padrão e o registry privado é o catálogo da empresa.',
'8c':'Organização > projects > workspaces. Cada workspace tem o próprio cartório. Run trigger: terminou a rede, começa a obra seguinte.',
'8d':'terraform login pega o crachá. O bloco cloud diz em qual canteiro (workspace) você trabalha.'};

const HI=[
 'Distrito 1! Aqui você entende POR QUE a gente constrói com código.',
 'Distrito 2: providers e state, a usina e o cartório de toda obra.',
 'Distrito 3: o ritual sagrado. init, validate, plan, apply... e às vezes destroy.',
 'Distrito 4, o maior da prova: HCL de verdade. Recursos, variáveis, tipos e condições.',
 'Distrito 5: módulos, as plantas reutilizáveis. Construa um bairro e copie dez.',
 'Distrito 6: o cartório. Backend, lock, drift e refatoração sem demolir.',
 'Distrito 7: manutenção. Adotar prédio antigo, inspecionar o registro e investigar falhas.',
 'Distrito 8: a central na nuvem. HCP Terraform, workspaces e governança.'];
const OK_Q=['Mandou bem! Tijolo no lugar.','Isso aí! Planta aprovada.','Certinho. Nem precisou de -replace.','Boa! O fiscal nem achou o que reclamar.'];
const KO_Q=['Opa, desabou um andar. Bora entender:','Quase! Olha a planta de novo:','Nada que um rollback não resolva. Veja:'];

/* Obras práticas. type: fill = completar HCL, order = ordenar comandos, pick = cenário (prever/corrigir) */
const LABS=[
{id:'p1a',d:0,o:'1a',type:'pick',title:'Script x Terraform',eng:'Dois jeitos de criar 3 servidores. O que acontece se a gente rodar tudo de novo?',
 scn:`# deploy.sh (imperativo)
for i in 1 2 3; do
  aws ec2 run-instances --image-id ami-123 --instance-type t3.micro
done

# main.tf (declarativo)
resource "aws_instance" "web" {
  count         = 3
  ami           = "ami-123"
  instance_type = "t3.micro"
}`,q:'Os 3 servidores já existem. Você roda o script e também o terraform apply de novo. O que acontece?',
 a:['O script cria mais 3 (total 6); o Terraform mostra "No changes"','Os dois criam mais 3','Os dois não fazem nada','O Terraform recria os 3 do zero'],k:0,
 exp:'Declarativo + state = idempotente. O Terraform compara o desejado (3) com o registrado (3) e não faz nada. O script só sabe executar passos.'},
{id:'p1c',d:0,o:'1c',type:'fill',title:'Site na AWS, backup na Azure',eng:'Missão multi-cloud: mesma configuração, dois fornecedores. Escolha as peças certas.',
 code:`terraform {
  required_providers {
    aws = {
      source = {{0}}
    }
    azurerm = {
      source = {{1}}
    }
  }
}

resource "aws_s3_bucket" "site" {
  bucket = "terracity-site"
}

resource {{2}} "backup" {
  # ...
}`,b:[['"hashicorp/aws"','"aws/aws"','"amazon/s3"'],['"hashicorp/azurerm"','"microsoft/azure"','"hashicorp/aws"'],['"azurerm_storage_account"','"aws_s3_bucket"','"multi_cloud_bucket"']],k:[0,0,0],
 exp:'Cada nuvem tem o próprio provider e os próprios tipos de recurso. Não existe "multi_cloud_bucket": o Terraform unifica o fluxo, não os recursos.'},
{id:'p2a',d:1,o:'2a',type:'fill',title:'Travar versões',eng:'Pedido do cliente: CLI 1.12 ou mais nova, e provider AWS da 5.40 em diante, sem pular pra 6.0.',
 code:`terraform {
  required_version = {{0}}

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = {{1}}
    }
  }
}`,b:[['">= 1.12.0"','"~> 5.40"','"= 1.0"'],['"~> 5.40"','"~> 5.40.0"','">= 5.40"']],k:[0,0],
 exp:'required_version trava a CLI. "~> 5.40" aceita 5.40 até antes de 6.0. "~> 5.40.0" ficaria só no 5.40.x; ">= 5.40" deixaria entrar a 6.0.'},
{id:'p2c',d:1,o:'2c',type:'fill',title:'Duas regiões',eng:'O prédio de DR fica em outra região. Dá um apelido pro segundo provider.',
 code:`provider "aws" {
  region = "us-east-1"
}

provider "aws" {
  {{0}}  = "west"
  region = "us-west-2"
}

resource "aws_s3_bucket" "dr" {
  provider = {{1}}
  bucket   = "terracity-dr"
}`,b:[['alias','name','id'],['aws.west','"west"','aws["west"]']],k:[0,0],
 exp:'alias nomeia a configuração extra, e o recurso escolhe com provider = aws.west (sem aspas).'},
{id:'p3a',d:2,o:'3a',type:'order',title:'Pipeline de CI',eng:'Monte o pipeline: preparar, revisar a planta, gerar a maquete salva e aplicar exatamente ela.',
 seq:['terraform init','terraform validate','terraform plan -out=tfplan','terraform apply tfplan'],extra:['terraform destroy','terraform apply -refresh-only'],
 exp:'init prepara (validate precisa dele). plan -out salva o plano; apply tfplan aplica exatamente o que foi revisado, sem perguntar.'},
{id:'p3d',d:2,o:'3d',type:'pick',title:'Preveja o plan',eng:'Trocaram a AMI do prédio. Antes de rodar, me diga o que a maquete vai mostrar.',
 scn:`resource "aws_instance" "web" {
-  ami           = "ami-111"
+  ami           = "ami-222"
   instance_type = "t3.micro"
}`,q:'Na AWS, a AMI de uma instância existente não pode ser alterada. Qual plano aparece?',
 a:['-/+ aws_instance.web must be replaced  →  Plan: 1 to add, 0 to change, 1 to destroy','~ aws_instance.web will be updated in-place  →  Plan: 0 to add, 1 to change, 0 to destroy','+ aws_instance.web will be created  →  Plan: 1 to add, 0 to change, 0 to destroy','No changes.'],k:0,
 exp:'Atributo que força substituição aparece com -/+ ("forces replacement"): conta 1 add e 1 destroy. Já instance_type muda in-place (~), como as reformas dos prédios da cidade.'},
{id:'p4a',d:3,o:'4b',type:'fill',title:'Um prédio por nome',eng:'Quero uma instância para cada nome da lista, usando a AMI mais recente do Ubuntu.',
 code:`variable "names" {
  type    = list(string)
  default = ["api", "web"]
}

data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"]
}

resource "aws_instance" "app" {
  for_each      = {{0}}
  ami           = {{1}}
  instance_type = "t3.micro"
  tags = {
    Name = {{2}}
  }
}`,b:[['toset(var.names)','var.names','length(var.names)'],['data.aws_ami.ubuntu.id','aws_ami.ubuntu.id','data.ubuntu.id'],['each.key','count.index','var.names']],k:[0,0,0],
 exp:'for_each aceita map ou set (lista precisa de toset). Data source usa o prefixo data. Dentro do for_each, use each.key / each.value.'},
{id:'p4b',d:3,o:'4d',type:'pick',title:'Conserte o erro',eng:'A obra parou com esse erro. Qual é a correção?',
 scn:`╷
│ Error: Invalid for_each argument
│
│   on main.tf line 6, in resource "aws_instance" "app":
│    6:   for_each = var.names
│
│ The given "for_each" argument value is unsuitable: the "for_each"
│ argument must be a map, or set of strings, and you have provided
│ a value of type list of string.
╵`,q:'Qual correção resolve?',a:['for_each = toset(var.names)','count = var.names','for_each = [var.names]','depends_on = [var.names]'],k:0,
 exp:'for_each só aceita map ou set de strings. toset() converte a lista (e remove duplicados).'},
{id:'p4c',d:3,o:'4h',type:'fill',title:'Fiscal e segredo',eng:'Duas regras da obra: barrar ambiente inválido e passar a senha do banco sem anotar no cartório.',
 code:`variable "env" {
  type = string
  {{0}} {
    condition     = contains(["dev", "prod"], var.env)
    error_message = "Use dev ou prod."
  }
}

variable "db_password" {
  type = string
  {{1}} = true
}

resource "aws_db_instance" "main" {
  engine              = "postgres"
  instance_class      = "db.t3.micro"
  password_wo         = var.db_password
  password_wo_version = 1
}`,b:[['validation','precondition','check'],['ephemeral','sensitive','write_only']],k:[0,0],
 exp:'validation barra valores inválidos de variável. Variável ephemeral + argumento write-only (password_wo) = a senha não vai para plan nem state. sensitive só esconderia da tela.'},
{id:'p5a',d:4,o:'5d',type:'fill',title:'Planta da loja',eng:'Vamos usar o módulo VPC do Registry, com versão travada, e mostrar o ID no relatório.',
 code:`module "vpc" {
  source  = {{0}}
  version = "~> 5.0"

  cidr = "10.0.0.0/16"
}

output "vpc_id" {
  value = {{1}}
}`,b:[['"terraform-aws-modules/vpc/aws"','"./modules/vpc"','"git::https://github.com/acme/vpc.git"'],['module.vpc.vpc_id','vpc.vpc_id','module.vpc.aws_vpc.this.id']],k:[0,0],
 exp:'version só funciona com módulo de registry. Do módulo, o root só enxerga outputs: module.vpc.vpc_id.'},
{id:'p5b',d:4,o:'5b',type:'pick',title:'Canteiro fechado',eng:'Alguém tentou pegar um recurso de dentro do módulo direto pelo root. Deu nisso:',
 scn:`module "app" {
  source = "./modules/app"
}

output "ip" {
  value = aws_instance.server.public_ip
}

│ Error: Reference to undeclared resource
│ A managed resource "aws_instance" "server" has not been
│ declared in the root module.`,q:'aws_instance.server existe dentro de ./modules/app. Como corrigir?',
 a:['Criar um output no módulo (ex.: server_ip) e usar module.app.server_ip','Usar module.app.aws_instance.server.public_ip','Adicionar depends_on = [module.app]','Rodar terraform init -upgrade'],k:0,
 exp:'O root só acessa o que o módulo filho expõe como output.'},
{id:'p6a',d:5,o:'6c',type:'fill',title:'Cartório remoto',eng:'Hora de tirar o cartório da sua mesa: S3, com trava nativa.',
 code:`terraform {
  backend {{0}} {
    bucket       = {{1}}
    key          = "city/terraform.tfstate"
    region       = "us-east-1"
    {{2}} = true
  }
}`,b:[['"s3"','"local"','"remote_state"'],['"terracity-state"','var.state_bucket','local.bucket'],['use_lockfile','lock','dynamodb_lock']],k:[0,0,0],
 exp:'O backend não aceita variáveis nem locals (use -backend-config para valores dinâmicos). use_lockfile ativa a trava nativa do S3.'},
{id:'p6b',d:5,o:'6d',type:'pick',title:'Mudança de endereço',eng:'Renomeei o prédio no código e deixei um bilhete pro Terraform. O que o plan mostra?',
 scn:`resource "aws_instance" "app" {   # antes: "web"
  ami           = "ami-123"
  instance_type = "t3.micro"
}

moved {
  from = aws_instance.web
  to   = aws_instance.app
}`,q:'Qual é o resultado do plan?',
 a:['aws_instance.web has moved to aws_instance.app  →  Plan: 0 to add, 0 to change, 0 to destroy','Plan: 1 to add, 0 to change, 1 to destroy','Plan: 1 to add, 0 to change, 0 to destroy','Error: use terraform state mv'],k:0,
 exp:'Com moved, o Terraform só atualiza o endereço no state. Sem ele, seria destroy + create.'},
{id:'p7a',d:6,o:'7a',type:'fill',title:'Adotar prédio antigo',eng:'Tem um bucket criado na mão. Vamos adotar e deixar o Terraform escrever a planta.',
 code:`{{0}} {
  to = aws_s3_bucket.legacy
  id = {{1}}
}

$ terraform plan {{2}}`,b:[['import','moved','data "aws_s3_bucket"'],['"bucket-feito-na-mao"','aws_s3_bucket.legacy.id','terraform.workspace'],['-generate-config-out=legacy.tf','-import','-refresh-only']],k:[0,0,0],
 exp:'Bloco import com o ID real do recurso + plan -generate-config-out gera o .tf. Depois é só revisar e aplicar.'},
{id:'p7b',d:6,o:'7b',type:'order',title:'Renomear pela CLI',eng:'Você já renomeou o bloco de "web" para "app" no .tf. Agora acerte o cartório sem demolir nada.',
 seq:['terraform state list','terraform state mv aws_instance.web aws_instance.app','terraform plan'],extra:['terraform state rm aws_instance.web','terraform apply -replace=aws_instance.web'],
 exp:'Confira os endereços, mova no state e rode o plan: deve dar "No changes". Em código, o equivalente é o bloco moved.'},
{id:'p7c',d:6,o:'7c',type:'pick',title:'Câmera de segurança',eng:'O plan falha sem mensagem clara e o suporte pediu um log detalhado em arquivo.',
 scn:`$ terraform plan
╷
│ Error: Plugin did not respond
╵`,q:'Qual comando gera o log pedido?',
 a:['TF_LOG=TRACE TF_LOG_PATH=./tf.log terraform plan','TF_LOG_PATH=./tf.log terraform plan','terraform plan -verbose > tf.log','terraform plan -log=trace'],k:0,
 exp:'TF_LOG liga os logs (TRACE é o nível mais detalhado). TF_LOG_PATH sozinho não grava nada: precisa do TF_LOG.'},
{id:'p8a',d:7,o:'8d',type:'fill',title:'Ligar à central',eng:'Vamos ligar a CLI ao HCP Terraform: primeiro o crachá, depois o canteiro.',
 code:`$ {{0}}

terraform {
  {{1}} {
    organization = "terracity"
    workspaces {
      {{2}} = "city-prod"
    }
  }
}`,b:[['terraform login','terraform auth','terraform init -login'],['cloud','backend "hcp"','hcp_terraform'],['name','id','project']],k:[0,0,0],
 exp:'terraform login guarda o token. O bloco cloud aponta organização e workspace; depois é rodar terraform init.'},
{id:'p8b',d:7,o:'8b',type:'pick',title:'Código de obras',eng:'A diretoria fez três pedidos. Associe cada um ao recurso certo do HCP Terraform.',
 scn:`1) Barrar instâncias maiores que m5.large antes do apply
2) Rodar o workspace "app" sozinho quando o "network" terminar
3) Usar as mesmas credenciais AWS em 20 workspaces`,q:'Qual associação está correta?',
 a:['1 Policy set (Sentinel/OPA) · 2 Run trigger · 3 Variable set','1 Run trigger · 2 Variable set · 3 Policy set','1 Variable set · 2 Policy set · 3 Run trigger','1 Health assessment · 2 Run trigger · 3 Private registry'],k:0,
 exp:'Policies impõem regras nos runs, run triggers encadeiam workspaces e variable sets compartilham variáveis.'}];
