import { useEffect } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { getAdminSession, getCustomerSession } from '@/api/client'
import { isAdminRole } from '@/api/types'

export const Route = createFileRoute('/admin/login')({
  component: AdminLoginRedirect,
})

/**
 * Legacy /admin/login route now routes silently to the unified /account portal
 * (or straight to /admin if an authenticated admin session already exists)
 * so no dedicated admin login surface is exposed to automated brute-force scanners.
 */
function AdminLoginRedirect() {
  const navigate = useNavigate()

  useEffect(() => {
    const adminSession = getAdminSession()
    const customerSession = getCustomerSession()
    const hasAdminAccess =
      (adminSession?.authenticated && isAdminRole(adminSession.user?.role)) ||
      (customerSession?.authenticated && isAdminRole(customerSession.user?.role))

    navigate({
      to: hasAdminAccess ? '/admin' : '/account',
      replace: true,
    })
  }, [navigate])

  return null
}
