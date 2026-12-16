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

    <footer class="landing-footer">
      <span class="landing-footer__text">
        Feito com &#9829; por Central de Links
      </span>
      <nav class="landing-footer__links">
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
</style>