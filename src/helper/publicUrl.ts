// URL pública de um perfil da Central de Links.
//
// A vitrine pública mora no SITE (ex.: https://centraldelinks.xyz), NÃO na API
// (ex.: https://api.centraldelinks.xyz). Montar essa URL a partir de
// `configuration.baseUrl` (o host da API) produz um link quebrado
// (`https://api.centraldelinks.xyz/u/<nick>`), que é o bug corrigido aqui.
//
// Fonte única: toda tela que copia/compartilha/QR-codeia o perfil deve chamar
// esta função — nunca remontar a URL na mão.
export function buildPublicProfileUrl(nick: string, origin?: string): string {
  const base = origin ?? window.location.origin
  const clean = (nick ?? '').trim().replace(/^@+/, '').trim()
  return `${base}/u/${encodeURIComponent(clean)}`
}
