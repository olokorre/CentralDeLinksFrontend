<script setup lang="ts">
import { RouterLink } from 'vue-router'

const features = [
  {
    title: 'Salvar em um clique',
    text: 'Pega a URL e o título da aba ativa e adiciona como link na sua conta, sem abrir o site.'
  },
  {
    title: 'Seus links por perto',
    text: 'Abre a lista dos seus links direto no popup e leva você para editar o que quiser.'
  },
  {
    title: 'Seu endereço público',
    text: 'Copia o link do seu perfil (centraldelinks.xyz/u/seunick) para colar onde quiser.'
  }
]
</script>

<template>
  <article class="extensao">
    <header class="extensao__head">
      <p class="extensao__eyebrow">Extensão para o navegador</p>
      <h1 class="extensao__title">Salve a página atual na sua Central em um clique.</h1>
      <p class="extensao__lead">
        A extensão pega a URL (e o título) da aba ativa e adiciona na sua
        conta, sem abrir o site. Também lista os seus links e copia o seu
        endereço público.
      </p>
      <div class="extensao__actions">
        <a
          class="extensao__btn extensao__btn--primary"
          href="/central-de-links-extensao.zip"
          download
        >
          Baixar a extensão (.zip)
        </a>
        <RouterLink class="extensao__btn extensao__btn--ghost" to="/register">
          Criar conta grátis
        </RouterLink>
      </div>
      <p class="extensao__note">
        Funciona no Chrome, Edge, Brave e outros navegadores baseados no
        Chromium. A publicação na Chrome Web Store está em preparação —
        enquanto isso, instale pelo modo desenvolvedor seguindo o passo a
        passo abaixo.
      </p>
    </header>

    <section class="extensao__grid">
      <div v-for="f in features" :key="f.title" class="feature-card">
        <h2 class="feature-card__title">{{ f.title }}</h2>
        <p class="feature-card__text">{{ f.text }}</p>
      </div>
    </section>

    <section class="extensao__block">
      <h2 class="extensao__h2">Como instalar (passo a passo)</h2>
      <ol class="extensao__steps">
        <li>
          Baixe o arquivo <strong>central-de-links-extensao.zip</strong> e
          descompacte numa pasta que você não vá apagar (ex.:
          <em>Documentos/CentralDeLinks</em>).
        </li>
        <li>
          No navegador, abra <code>chrome://extensions</code> — no Edge é
          <code>edge://extensions</code> e no Brave é
          <code>brave://extensions</code>.
        </li>
        <li>
          Ligue o <strong>Modo do desenvolvedor</strong> no canto superior
          direito da página.
        </li>
        <li>
          Clique em <strong>Carregar sem compactação</strong> e escolha a
          pasta que você descompactou.
        </li>
        <li>
          Clique no ícone da Central na barra do navegador (use o alfinete
          para fixá-lo) e entre com o seu <strong>nick e senha</strong> da
          Central.
        </li>
      </ol>
      <p class="extensao__hint">
        Pronto. Abra qualquer página e clique em
        <strong>Salvar esta página</strong>.
      </p>
    </section>

    <section class="extensao__block">
      <h2 class="extensao__h2">Perguntas rápidas</h2>
      <details class="extensao__faq-item">
        <summary>Preciso pagar algo?</summary>
        <p>Não. A extensão é gratuita e usa a mesma conta da Central. Os itens da Loja continuam sendo compras opcionais.</p>
      </details>
      <details class="extensao__faq-item">
        <summary>E no Firefox?</summary>
        <p>A versão para o Firefox ainda não está publicada no addons.mozilla.org. Por enquanto, a extensão é para navegadores baseados no Chromium (Chrome, Edge, Brave).</p>
      </details>
      <details class="extensao__faq-item">
        <summary>Meus dados ficam seguros?</summary>
        <p>A extensão guarda o seu token de acesso no próprio navegador e só conversa com a API da Central. O tratamento segue a nossa <RouterLink to="/privacidade">Política de Privacidade</RouterLink>.</p>
      </details>
      <details class="extensao__faq-item">
        <summary>Onde vejo o código?</summary>
        <p>O código é aberto e fica no <a href="https://github.com/olokorre/CentralDeLinksExtensao" target="_blank" rel="noopener">repositório da extensão no GitHub</a>.</p>
      </details>
    </section>
  </article>
</template>

<style scoped>
.extensao {
  max-width: 820px;
  margin: 0 auto;
  padding: var(--space-xl) var(--content-padding) 64px;
}

.extensao__eyebrow {
  font-size: var(--font-small);
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-primary);
  margin-bottom: var(--space-sm);
}

.extensao__title {
  font-size: 2rem;
  font-weight: 700;
  line-height: 1.25;
  color: var(--color-text);
  margin-bottom: var(--space-md);
}

.extensao__lead {
  font-size: var(--font-body);
  color: var(--color-text-secondary);
  margin-bottom: var(--space-lg);
}

.extensao__actions {
  display: flex;
  gap: var(--space-md);
  flex-wrap: wrap;
  margin-bottom: var(--space-md);
}

.extensao__btn {
  display: inline-flex;
  align-items: center;
  padding: var(--space-sm) var(--space-lg);
  border-radius: var(--radius-md);
  font-weight: 600;
  font-size: var(--font-body);
  text-decoration: none;
  transition: background 0.2s, color 0.2s;
}

.extensao__btn--primary {
  background: var(--color-primary);
  color: #fff;
}

.extensao__btn--primary:hover {
  background: var(--color-primary-hover);
  color: #fff;
}

.extensao__btn--ghost {
  background: transparent;
  color: var(--color-primary);
  border: 2px solid var(--color-primary);
}

.extensao__btn--ghost:hover {
  background: var(--color-primary-bg);
}

.extensao__note {
  font-size: var(--font-small);
  color: var(--color-text-muted);
  max-width: 620px;
}

.extensao__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: var(--space-md);
  margin: var(--space-xl) 0;
}

.feature-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-lg);
}

.feature-card__title {
  font-size: var(--font-body);
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: var(--space-sm);
}

.feature-card__text {
  font-size: var(--font-body-sm);
  color: var(--color-text-secondary);
}

.extensao__block {
  margin-top: var(--space-xl);
}

.extensao__h2 {
  font-size: var(--font-section);
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: var(--space-md);
}

.extensao__steps {
  list-style: decimal;
  padding-left: var(--space-lg);
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.extensao__steps li {
  font-size: var(--font-body);
  color: var(--color-text);
  line-height: 1.5;
}

.extensao__steps code {
  background: var(--color-bg-soft);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  padding: 1px 6px;
  font-size: var(--font-small);
  word-break: break-all;
}

.extensao__hint {
  margin-top: var(--space-md);
  font-size: var(--font-body-sm);
  color: var(--color-text-secondary);
}

.extensao__faq-item {
  border-bottom: 1px solid var(--color-border);
  padding: var(--space-md) 0;
}

.extensao__faq-item summary {
  cursor: pointer;
  font-weight: 600;
  color: var(--color-text);
}

.extensao__faq-item p {
  margin-top: var(--space-sm);
  font-size: var(--font-body-sm);
  color: var(--color-text-secondary);
}
</style>
