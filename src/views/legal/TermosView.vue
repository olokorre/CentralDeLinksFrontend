<script setup lang="ts">
</script>

<template>
  <article class="legal">
    <h1>Termos de uso</h1>
    <p class="updated">Última atualização: 16 de dezembro de 2026</p>
<h2>1. Aceitação</h2>
  <p>Ao criar uma conta ou usar a Central de Links, você concorda com estes Termos de
  uso e com a <RouterLink to="/privacidade">Política de Privacidade</RouterLink>.
  Se não concordar, não use o serviço.</p>

  <h2>2. Quem somos</h2>
  <p>A Central de Links é oferecida por 53.068.459 ANDREI RUAN STEFFENS (MEI), CNPJ 53.068.459/0001-93, com endereço em Rua José Lolatto, 25, São Miguel, Concórdia/SC, CEP 89711-006. Contato e suporte:
  <a href="mailto:contato@pontoturno.com.br">contato@pontoturno.com.br</a>.</p>

  <h2>3. O que o serviço faz</h2>
  <p>A Central de Links é uma página de links para você reunir e divulgar seus endereços em um só lugar, com perfil público, aparência personalizada e recursos opcionais comprados na Loja.</p>

  <h2>4. Conta e cadastro</h2>
  <p>Você é responsável pela veracidade dos dados informados, pela guarda da sua
  senha e por tudo que acontecer na sua conta. O uso é destinado a maiores de 18
  anos ou a menores devidamente autorizados por quem responde por eles. Você
  pode encerrar sua conta quando quiser; podemos suspender ou encerrar contas
  que violem estes Termos ou a lei.</p>

  <h2>5. Preços e pagamento</h2>
  <p>Os itens da Loja (temas, marca própria, QR code e afins) são compras únicas pagas por Pix, processadas pela AbacatePay. O item é liberado na sua conta após a confirmação do pagamento e o recibo fica no seu histórico de compras.</p>

  <h2>6. Uso aceitável</h2>
  <p>Você concorda em não usar a Central de Links para conteúdo ou prática ilegal,
  para tentar burlar limites de uso ou de créditos, para acessar dados de outras
  contas, para copiar ou fazer engenharia reversa da plataforma, nem para
  enviar spam. </p>

  <h2>7. Seu conteúdo</h2>
  <p>O conteúdo que você cria continua sendo seu. Para o serviço funcionar, você
  nos autoriza a armazenar e exibir esse conteúdo da forma como o produto
  opera. Você declara ter o direito de usar o que envia.</p>

  <h2>8. Disponibilidade e suporte</h2>
  <p>Trabalhamos para manter o serviço disponível, mas não há garantia de
  funcionamento ininterrupto: manutenções planejadas e falhas de terceiros
  podem causar indisponibilidade temporária. O suporte é feito por
  <a href="mailto:contato@pontoturno.com.br">contato@pontoturno.com.br</a>, em dias úteis.</p>

  <h2>9. Propriedade intelectual</h2>
  <p>A marca, o código e o layout da Central de Links são nossos. O uso do serviço
  não transfere nenhum direito sobre eles.</p>

  <h2>10. Limitação de responsabilidade</h2>
  <p>Não respondemos pelo conteúdo dos links publicados pelos usuários, nem por indisponibilidade causada por terceiros. Nossa responsabilidade total, em qualquer hipótese, fica limitada ao valor pago pelo usuário no período de 12 meses anterior ao evento.</p>

  <h2>11. Mudanças nestes Termos</h2>
  <p>Podemos atualizar estes Termos. Mudanças relevantes serão avisadas no site
  ou no painel com antecedência razoável. Continuar usando o serviço após a
  mudança vale como aceite.</p>

  <h2>12. Legislação e foro</h2>
  <p>Estes Termos seguem a legislação brasileira. Fica eleito o foro da comarca
  de Concórdia/SC para resolver eventuais conflitos, ressalvado o direito do
  consumidor de buscar o seu próprio domicílio.</p>
  </article>
</template>

<style scoped>
.legal {
  max-width: 820px;
  margin: 0 auto;
  padding: var(--space-xl) var(--content-padding) 64px;
}
.legal h1 { font-size: var(--font-title); margin-bottom: var(--space-xs); }
.legal .updated { color: var(--color-text-muted); font-size: var(--font-small); margin-bottom: var(--space-lg); }
.legal :deep(h2) { font-size: var(--font-section); margin: var(--space-lg) 0 var(--space-xs); }
.legal :deep(p), .legal :deep(li) { color: var(--color-text-muted); line-height: 1.65; }
.legal :deep(ul) { margin: var(--space-xs) 0 var(--space-md) var(--space-md); }
</style>
