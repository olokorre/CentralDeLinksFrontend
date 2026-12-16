<script setup lang="ts">
</script>

<template>
  <article class="legal">
    <h1>Ajuda</h1>
    <p class="updated">Seu perfil de links em um endereço só, com camada social.</p>

    <section class="help-block">
      <h2>Criar conta e perfil</h2>
      <ol>
        <li>Acesse centraldelinks.xyz e crie sua conta com um nick e senha.</li>
        <li>Em Meu perfil, escreva sua bio e envie uma foto de perfil.</li>
        <li>Seu perfil público fica em centraldelinks.xyz/u/seunick. É esse endereço que você compartilha.</li>
      </ol>
    </section>

    <section class="help-block">
      <h2>Adicionar links</h2>
      <ol>
        <li>Em Meus links, clique em novo link e informe título e endereço.</li>
        <li>Escolha a visibilidade: link público aparece no seu perfil; link privado fica só para você.</li>
        <li>Edite, reordene ou apague quando quiser. Confira o resultado abrindo seu perfil público.</li>
      </ol>
    </section>

    <section class="help-block">
      <h2>Explorar e seguir pessoas</h2>
      <ol>
        <li>Em Explorar, veja perfis com links públicos ou bio.</li>
        <li>Clique no nick para abrir o perfil da pessoa.</li>
        <li>Use Seguir para acompanhar; os links de quem você segue aparecem no seu Feed.</li>
      </ol>
    </section>

    <section class="help-block">
      <h2>Loja: compra única, sem assinatura</h2>
      <p>Na loja você compra recursos uma vez e eles são seus para sempre, sem mensalidade:</p>
      <ul>
        <li>Temas de perfil (Aurora, Oceano, Grafite).</li>
        <li>Remover a marca da Central do rodapé do seu perfil público.</li>
        <li>QR code customizado do seu perfil.</li>
        <li>Selo de apoiador.</li>
        <li>Pacote fundador, com os itens da loja e temas futuros.</li>
      </ul>
      <p>O pagamento é via Pix. Em Minhas compras você vê o histórico e baixa o recibo em PDF de cada compra.</p>
    </section>

    <section class="help-block">
      <h2>Suporte</h2>
      <p>Dúvidas: <a href="mailto:contato@pontoturno.com.br">contato@pontoturno.com.br</a>.</p>
    </section>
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
.help-block { border-left: 2px solid var(--color-border); padding: 0 0 0.25rem var(--space-md); margin: 0 0 var(--space-lg); }
.help-block h2 { font-size: var(--font-section); margin: 0 0 var(--space-sm); }
.help-block ol, .help-block ul { margin: 0 0 0 var(--space-md); }
.help-block li { color: var(--color-text-muted); line-height: 1.65; margin-bottom: var(--space-xs); }
.help-block p { color: var(--color-text-muted); line-height: 1.65; margin: 0 0 var(--space-xs); }
.help-block p strong, .help-block li strong { color: var(--color-text); }
.help-block a { color: var(--color-primary); }
</style>
