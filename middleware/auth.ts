/** 业务页鉴权：官网 `/`、登录/注册不加本中间件，可匿名访问 */
export default defineNuxtRouteMiddleware((to) => {
  const token = process.client ? localStorage.getItem('token') : null
  if (!token && to.path !== '/login' && to.path !== '/register' && to.path !== '/') {
    return navigateTo('/login')
  }
})
