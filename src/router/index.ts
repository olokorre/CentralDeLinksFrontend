import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const PageNotFound = () => import('../views/erros/404View.vue')

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: () => import('../components/layout/PublicLayout.vue'),
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('../views/HomeView.vue')
        },
        {
          path: 'u/:nick',
          name: 'profile',
          component: () => import('../views/ProfileView.vue')
        },
        {
          path: 'login',
          name: 'login',
          component: () => import('../views/auth/LoginView.vue')
        },
        {
          path: 'register',
          name: 'Register',
          component: () => import('../views/auth/RegisterView.vue')
        },
        {
          path: 'termos',
          name: 'termos',
          component: () => import('../views/legal/TermosView.vue')
        },
        {
          path: 'privacidade',
          name: 'privacidade',
          component: () => import('../views/legal/PrivacidadeView.vue')
        },
        {
          path: 'novidades',
          name: 'novidades',
          component: () => import('../views/legal/NovidadesView.vue')
        },
        {
          path: 'ajuda',
          name: 'ajuda',
          component: () => import('../views/legal/AjudaView.vue')
        },
        {
          path: 'extensao',
          name: 'extensao',
          component: () => import('../views/ExtensaoView.vue')
        }
      ]
    },
    {
      path: '/',
      component: () => import('../components/layout/AppLayout.vue'),
      meta: { layout: 'app' },
      children: [
        {
          path: 'inicio',
          name: 'inicio',
          component: () => import('../views/HomeLogadaView.vue')
        },
        {
          path: 'links',
          name: 'gridLinks',
          component: () => import('../views/links/GridView.vue')
        },
        {
          path: 'feed',
          name: 'feed',
          component: () => import('../views/FeedView.vue')
        },
        {
          path: 'link',
          name: 'formLinks',
          component: () => import('../views/links/FormView.vue')
        },
        {
          path: 'link/:id/edit',
          name: 'editLink',
          component: () => import('../views/links/FormView.vue')
        },
        {
          path: 'link/:id',
          name: 'shareLink',
          component: () => import('../views/links/ShareView.vue')
        },
        {
          path: 'pessoas',
          name: 'pessoas',
          component: () => import('../views/PessoasView.vue')
        },
        {
          path: 'explorar',
          name: 'explorar',
          component: () => import('../views/ExplorarView.vue')
        },
        {
          path: 'search',
          redirect: { name: 'pessoas' }
        },
        {
          path: 'loja',
          name: 'loja',
          component: () => import('../views/StoreView.vue')
        },
        {
          path: 'perfil',
          name: 'editProfile',
          component: () => import('../views/EditProfileView.vue')
        },
        {
          path: 'configuracoes',
          name: 'configuracoes',
          component: () => import('../views/ConfiguracoesView.vue')
        }
      ]
    },
    {
      path: '/:notFound',
      component: PageNotFound
    }
  ]
})

const protectedRoutes = ['gridLinks', 'feed', 'formLinks', 'editLink', 'shareLink', 'inicio', 'configuracoes', 'pessoas', 'explorar', 'editProfile', 'loja'];
const guestRoutes = ['login', 'Register'];

router.beforeEach((to) => {
  const auth = useAuthStore();
  if (protectedRoutes.includes(String(to.name)) && !auth.token) {
    return { name: 'login' };
  }
  if (guestRoutes.includes(String(to.name)) && auth.token) {
    return { name: 'gridLinks' };
  }
  if (to.name === 'home' && auth.token) {
    return { name: 'inicio' };
  }
})

export default router