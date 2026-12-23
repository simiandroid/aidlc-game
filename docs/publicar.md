# Publicar em escape.aidlc.live

Depois da configuração, cada push na `main` testa, gera e sobe o jogo. O GitHub entra na AWS com acesso temporário (OIDC), então não há chave guardada em lugar nenhum.

## Configurar uma vez

**1. Criar a pilha na AWS.** No console, escolha a região **N. Virginia (us-east-1)** e abra CloudFormation, Create stack, With new resources. Envie o arquivo `infra/escape.yaml`, use o nome `escape-aidlc` e aceite a criação de recursos do IAM. Se a conta já tiver o provedor `token.actions.githubusercontent.com` (IAM, Identity providers), escolha `nao` em `CriarProvedorGitHub`.

**2. Validar o certificado.** A pilha fica parada em `Certificado` até o DNS ser validado. Abra o Certificate Manager na mesma região, entre no certificado e copie o CNAME. No Squarespace, abra Domains, `aidlc.live`, DNS, Add record:

| Campo | Valor |
| --- | --- |
| Type | CNAME |
| Host | o nome copiado, sem `.aidlc.live` no fim (fica parecido com `_abc123.escape`) |
| Data | o valor copiado, que termina em `acm-validations.aws` |

Mantenha esse registro: o certificado se renova por ele. A pilha termina sozinha depois que a AWS enxerga o registro.

**3. Apontar o domínio.** Na aba Outputs da pilha, copie `EnderecoCloudFront` e crie o segundo registro no Squarespace:

| Campo | Valor |
| --- | --- |
| Type | CNAME |
| Host | `escape` |
| Data | o endereço copiado, que termina em `cloudfront.net` |

**4. Ligar a esteira.** No GitHub, abra Settings, Secrets and variables, Actions, aba Variables, e crie `AWS_ROLE_ARN` com o valor de `RoleArn` dos Outputs. Depois abra Actions, Publicar, Run workflow.

## Se algo falhar

- **`Not authorized to perform sts:AssumeRoleWithWebIdentity`**: a role só aceita a `main` deste repositório. Se ele for renomeado, transferido ou recriado, atualize o parâmetro `AssuntoGitHub` na pilha.
- **A pilha falha em `ProvedorGitHub`**: a conta já tem o provedor. Apague a pilha e crie de novo com `CriarProvedorGitHub` em `nao`.
- **A pilha não sai de `Certificado`**: confira o Host no Squarespace. O erro comum é repetir `.aidlc.live` no fim.
- **O job `publicar` aparece como ignorado**: falta a variável `AWS_ROLE_ARN`.

Voltar a uma versão anterior é reverter o commit na `main`. O bucket fica na conta mesmo se a pilha for apagada.
