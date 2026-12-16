<script setup lang="ts">
</script>

<template>
  <article class="legal">
    <h1>Novidades</h1>
    <p class="updated">O que há de novo na Central de Links. Versão atual: <strong>v1.1.0</strong>.</p>

    <div class="release">
      <h2>v1.1.0</h2>
      <p class="date">16 de dezembro de 2026</p>
      <ul>
        <li><strong>Página de novidades</strong> com o histórico de versões do produto.</li>
        <li><strong>Versão exibida no rodapé</strong>, sempre apontando para esta página.</li>
        <li><strong>Preços visíveis na página inicial</strong>, sem precisar entrar na conta.</li>
        <li><strong>Perguntas frequentes</strong> na página inicial.</li>
      </ul>
    </div>

    <div class="release">
      <h2>v1.0.0</h2>
      <p class="date">16 de dezembro de 2026</p>
      <ul>
        <li><strong>Perfil público</strong> com todos os seus links numa página só.</li>
        <li><strong>Feed</strong> dos links de quem você segue e tela <strong>Explorar</strong> para descobrir pessoas.</li>
        <li><strong>Foto de perfil</strong> e personalização do perfil público.</li>
        <li><strong>Loja</strong> com temas, remoção da marca, QR code personalizado, selo de apoiador e Pacote Fundador, com pagamento por Pix e recibo em PDF.</li>
        <li><strong>Termos de uso e Política de Privacidade</strong> publicados, com os dados da empresa no rodapé.</li>
      </ul>
    </div>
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
.legal :deep(.release) { border-left: 2px solid var(--color-border); padding: 0 0 0.25rem var(--space-md); margin: 0 0 var(--space-lg); }
.legal :deep(.release h2) { font-size: var(--font-section); margin: 0 0 var(--space-xs); }
.legal :deep(.release .date) { color: var(--color-text-muted); font-size: var(--font-small); margin-bottom: var(--space-sm); }
.legal :deep(.release ul) { margin: 0 0 0 var(--space-md); }
.legal :deep(.release li) { color: var(--color-text-muted); line-height: 1.65; margin-bottom: var(--space-xs); }
.legal :deep(.release li strong) { color: var(--color-text); }
</style>
