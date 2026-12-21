<script setup lang="ts">
import { RouterLink } from 'vue-router'

const exampleNick = 'exemplo'
const mockLinks = [
  { url: 'https://github.com', label: 'Meu GitHub' },
  { url: 'https://twitter.com', label: 'Meu Twitter' },
  { url: 'https://linkedin.com', label: 'Meu LinkedIn' },
]
</script>

<template>
  <div class="landing">
    <section class="hero">
      <h1 class="hero__title">Todos os seus links numa página só.</h1>
      <p class="hero__subtitle">
        Crie um perfil público com todos os seus links importantes.
        Compartilhe com quem quiser, num só lugar.
      </p>
      <div class="hero__actions">
        <RouterLink to="/register" class="hero__cta hero__cta--primary">
          Criar conta grátis
        </RouterLink>
        <RouterLink :to="`/u/${exampleNick}`" class="hero__cta hero__cta--secondary">
          Ver exemplo
        </RouterLink>
      </div>
    </section>

    <section class="mock-profile">
      <div class="mock-profile__card">
        <div class="mock-profile__avatar"></div>
        <p class="mock-profile__nick">@exemplo</p>
        <p class="mock-profile__bio">
          Desenvolvedora e criadora de conteúdo. Links úteis aqui.
        </p>
        <div class="mock-profile__links">
          <a
            v-for="link in mockLinks"
            :key="link.url"
            :href="link.url"
            class="mock-profile__link"
            target="_blank"
            rel="noopener"
          >
            {{ link.label }}
          </a>
        </div>
      </div>
    </section>

    <section class="benefits">
      <h2 class="benefits__title">Por que criar sua página?</h2>
      <div class="benefits__grid">
        <div class="benefit-card">
          <div class="benefit-card__icon">&#128279;</div>
          <h3 class="benefit-card__title">Perfil público link-in-bio</h3>
          <p class="benefit-card__text">
            Todos os seus links organizados num perfil único, pronto pra
            compartilhar.
          </p>
        </div>
        <div class="benefit-card">
          <div class="benefit-card__icon">&#128242;</div>
          <h3 class="benefit-card__title">Feed de quem você segue</h3>
          <p class="benefit-card__text">
            Siga pessoas e veja os links que elas compartilham num só feed.
          </p>
        </div>
        <div class="benefit-card">
          <div class="benefit-card__icon">&#128640;</div>
          <h3 class="benefit-card__title">Compartilhar seus links</h3>
          <p class="benefit-card__text">
            Compartilhe links com seguidores e amigos de forma simples e
            rápida.
          </p>
        </div>
      </div>
    </section>

    <section class="store-preview">
      <h2 class="store-preview__title">Personalize seu perfil</h2>
      <p class="store-preview__subtitle">
        Itens avulsos, pagos uma vez por Pix. Sem assinatura.
      </p>
      <div class="store-preview__grid">
        <div class="store-item">
          <span class="store-item__name">Temas (Aurora, Oceano, Grafite)</span>
          <span class="store-item__price">R$ 9,90</span>
        </div>
        <div class="store-item">
          <span class="store-item__name">Remover a marca</span>
          <span class="store-item__price">R$ 14,90</span>
        </div>
        <div class="store-item">
          <span class="store-item__name">QR code personalizado</span>
          <span class="store-item__price">R$ 9,90</span>
        </div>
        <div class="store-item">
          <span class="store-item__name">Selo de apoiador</span>
          <span class="store-item__price">R$ 19,90</span>
        </div>
        <div class="store-item">
          <span class="store-item__name">Pacote Fundador (todos os itens + temas futuros)</span>
          <span class="store-item__price">R$ 99,90</span>
        </div>
      </div>
      <p class="store-preview__note">
        Os preços estão aqui, sem precisar entrar na conta.
        <RouterLink to="/register" class="store-preview__link">Criar conta para comprar</RouterLink>
      </p>
    </section>

    <section class="extension">
      <div class="extension__card">
        <div class="extension__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <rect
              x="2"
              y="4"
              width="20"
              height="16"
              rx="2.5"
              stroke="currentColor"
              stroke-width="1.8"
            />
            <path d="M2 8h20" stroke="currentColor" stroke-width="1.8" />
            <path
              d="M12 11v6M9 14h6"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
        </div>
        <div class="extension__body">
          <h2 class="extension__title">Leve a Central com você</h2>
          <p class="extension__text">
            Salve qualquer página na sua Central em um clique, sem abrir o
            site. Extensão para Chrome, Edge e Brave.
          </p>
        </div>
        <RouterLink to="/extensao" class="extension__cta">
          Ver extensão
        </RouterLink>
      </div>
    </section>

    <section class="faq">
      <h2 class="faq__title">Perguntas frequentes</h2>
      <details class="faq__item">
        <summary>Como funciona a Central de Links?</summary>
        <p>Você cria sua conta, monta o perfil com os seus links e compartilha o endereço centraldelinks.xyz/u/seunick. Quem abrir a página vê todos os seus links num só lugar.</p>
      </details>
      <details class="faq__item">
        <summary>É grátis?</summary>
        <p>Sim. Criar a conta e publicar o perfil é grátis e sem limite de links. Os itens da Loja (temas, remover a marca, QR code, selo de apoiador e Pacote Fundador) são compras únicas e opcionais.</p>
      </details>
      <details class="faq__item">
        <summary>Preciso assinar alguma coisa?</summary>
        <p>Não. Não existe assinatura: você paga uma vez por item, se quiser, e ele fica na sua conta.</p>
      </details>
      <details class="faq__item">
        <summary>Como faço para comprar um item?</summary>
        <p>Dentro da conta, na Loja, com pagamento por Pix. O item é liberado depois da confirmação do pagamento e o recibo em PDF fica no seu histórico de compras.</p>
      </details>
      <details class="faq__item">
        <summary>Onde ficam os meus dados?</summary>
        <p>Na sua conta, e o tratamento segue a nossa <RouterLink to="/privacidade">Política de Privacidade</RouterLink>.</p>
      </details>
    </section>

    <footer class="landing-footer">
      <span class="landing-footer__text">
        Feito com &#9829; por Central de Links ·
        <RouterLink to="/novidades" class="landing-footer__link">v1.1.0</RouterLink>
      </span>
      <nav class="landing-footer__links">
        <RouterLink to="/ajuda" class="landing-footer__link">Ajuda</RouterLink>
        <RouterLink to="/novidades" class="landing-footer__link">Novidades</RouterLink>
        <RouterLink to="/extensao" class="landing-footer__link">Extensão</RouterLink>
        <RouterLink to="/termos" class="landing-footer__link">Termos de uso</RouterLink>
        <RouterLink to="/privacidade" class="landing-footer__link">Privacidade</RouterLink>
        <a href="mailto:contato@pontoturno.com.br" class="landing-footer__link">Suporte</a>
      </nav>
      <span class="landing-footer__legal">
        53.068.459 ANDREI RUAN STEFFENS · CNPJ 53.068.459/0001-93 · Rua José Lolatto, 25, São Miguel · Concórdia/SC · CEP 89711-006
      </span>
    </footer>
  </div>
</template>

<style scoped>
.landing {
  max-width: var(--content-max-width);
  margin: 0 auto;
  padding: var(--space-xl) var(--content-padding);
}

.hero {
  text-align: center;
  padding: var(--space-xl) 0;
}

.hero__title {
  font-size: 2.5rem;
  font-weight: 700;
  line-height: 1.2;
  margin-bottom: var(--space-md);
  color: var(--color-text);
}

.hero__subtitle {
  font-size: var(--font-body);
  color: var(--color-text-secondary);
  max-width: 480px;
  margin: 0 auto var(--space-lg);
}

.hero__actions {
  display: flex;
  justify-content: center;
  gap: var(--space-md);
  flex-wrap: wrap;
}

.hero__cta {
  display: inline-flex;
  align-items: center;
  padding: var(--space-sm) var(--space-lg);
  border-radius: var(--radius-md);
  font-weight: 600;
  font-size: var(--font-body);
  text-decoration: none;
  transition: background 0.2s, color 0.2s;
}

.hero__cta--primary {
  background: var(--color-primary);
  color: #fff;
}

.hero__cta--primary:hover {
  background: var(--color-primary-hover);
  color: #fff;
}

.hero__cta--secondary {
  background: transparent;
  color: var(--color-primary);
  border: 2px solid var(--color-primary);
}

.hero__cta--secondary:hover {
  background: var(--color-primary-bg);
}

.mock-profile {
  display: flex;
  justify-content: center;
  padding: var(--space-xl) 0;
}

.mock-profile__card {
  width: 100%;
  max-width: 400px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  text-align: center;
  box-shadow: var(--shadow-md);
}

.mock-profile__avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: var(--color-bg-mute);
  margin: 0 auto var(--space-md);
  border: 3px solid var(--color-primary-bg);
}

.mock-profile__nick {
  font-size: var(--font-section);
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: var(--space-xs);
}

.mock-profile__bio {
  font-size: var(--font-body-sm);
  color: var(--color-text-secondary);
  margin-bottom: var(--space-md);
}

.mock-profile__links {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.mock-profile__link {
  display: block;
  padding: var(--space-sm) var(--space-md);
  background: var(--color-bg-soft);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  color: var(--color-text);
  font-weight: 500;
  text-decoration: none;
  transition: border-color 0.2s, background 0.2s;
}

.mock-profile__link:hover {
  border-color: var(--color-primary);
  background: var(--color-primary-bg);
  color: var(--color-primary);
}

.benefits {
  padding: var(--space-xl) 0;
}

.benefits__title {
  text-align: center;
  font-size: var(--font-title);
  font-weight: 600;
  margin-bottom: var(--space-lg);
}

.benefits__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: var(--space-lg);
}

.benefit-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  text-align: center;
  transition: box-shadow 0.2s;
}

.benefit-card:hover {
  box-shadow: var(--shadow-md);
}

.benefit-card__icon {
  font-size: 2rem;
  margin-bottom: var(--space-sm);
}

.benefit-card__title {
  font-size: var(--font-body);
  font-weight: 600;
  margin-bottom: var(--space-xs);
}

.benefit-card__text {
  font-size: var(--font-body-sm);
  color: var(--color-text-secondary);
  line-height: 1.5;
}

.landing-footer {
  text-align: center;
  padding: var(--space-lg) 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-xs);
}

.landing-footer__text {
  font-size: var(--font-small);
  color: var(--color-text-muted);
}

.landing-footer__links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
}

.landing-footer__link {
  font-size: var(--font-small);
  color: var(--color-text-secondary);
  text-decoration: none;
}

.landing-footer__link:hover {
  color: var(--color-primary);
  text-decoration: underline;
}

.landing-footer__legal {
  font-size: var(--font-small);
  color: var(--color-text-muted);
  max-width: 60ch;
}

.store-preview {
  padding: var(--space-xl) 0;
}

.store-preview__title {
  text-align: center;
  font-size: var(--font-title);
  font-weight: 600;
  margin-bottom: var(--space-xs);
}

.store-preview__subtitle {
  text-align: center;
  color: var(--color-text-secondary);
  font-size: var(--font-body-sm);
  margin-bottom: var(--space-lg);
}

.store-preview__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--space-md);
}

.store-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-md) var(--space-lg);
}

.store-item__name {
  font-weight: 500;
  color: var(--color-text);
  font-size: var(--font-body-sm);
}

.store-item__price {
  font-weight: 700;
  color: var(--color-primary);
  white-space: nowrap;
}

.store-preview__note {
  text-align: center;
  color: var(--color-text-secondary);
  font-size: var(--font-body-sm);
  margin-top: var(--space-lg);
}

.store-preview__link {
  color: var(--color-primary);
  font-weight: 600;
  text-decoration: none;
}

.store-preview__link:hover {
  text-decoration: underline;
}

.extension {
  padding: var(--space-xl) 0;
}

.extension__card {
  display: flex;
  align-items: center;
  gap: var(--space-lg);
  max-width: 760px;
  margin: 0 auto;
  background: var(--color-primary-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  flex-wrap: wrap;
}

.extension__icon {
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  color: var(--color-primary);
}

.extension__icon svg {
  width: 100%;
  height: 100%;
}

.extension__body {
  flex: 1;
  min-width: 220px;
}

.extension__title {
  font-size: var(--font-section);
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: var(--space-xs);
}

.extension__text {
  font-size: var(--font-body-sm);
  color: var(--color-text-secondary);
}

.extension__cta {
  display: inline-flex;
  align-items: center;
  padding: var(--space-sm) var(--space-lg);
  border-radius: var(--radius-md);
  background: var(--color-primary);
  color: #fff;
  font-weight: 600;
  font-size: var(--font-body-sm);
  text-decoration: none;
  white-space: nowrap;
  transition: background 0.2s;
}

.extension__cta:hover {
  background: var(--color-primary-hover);
  color: #fff;
}

.faq {
  padding: var(--space-xl) 0;
  max-width: 760px;
  margin: 0 auto;
}

.faq__title {
  text-align: center;
  font-size: var(--font-title);
  font-weight: 600;
  margin-bottom: var(--space-lg);
}

.faq__item {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-md) var(--space-lg);
  margin-bottom: var(--space-sm);
}

.faq__item summary {
  cursor: pointer;
  font-weight: 600;
  list-style: none;
  color: var(--color-text);
}

.faq__item summary::-webkit-details-marker {
  display: none;
}

.faq__item p {
  color: var(--color-text-secondary);
  font-size: var(--font-body-sm);
  line-height: 1.6;
  margin-top: var(--space-sm);
}
</style>
