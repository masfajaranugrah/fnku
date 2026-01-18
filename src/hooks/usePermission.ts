// hooks/usePermissions.ts
'use client';

import { useEffect, useState, useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';

// Daftar public routes yang tidak perlu auth
const PUBLIC_ROUTES = [
  '/authentication/sign-in',
  '/authentication/sign-up',
  '/authentication/forgot-password',
  '/authentication/reset-password',
  '/authentication/verification',
  '/authentication/resend-code',
  '/authentication/confirm-email',
  '/login',
  '/register',
];

export const usePermissions = () => {
  const pathname = usePathname();
  const router = useRouter();
  const [permissions, setPermissions] = useState<string[]>([]);
  const [role, setRole] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isPublicRoute = useCallback(() => {
    return PUBLIC_ROUTES.some(route => pathname.startsWith(route));
  }, [pathname]);

  useEffect(() => {
    // Skip jika di public route
    if (isPublicRoute()) {
      setLoading(false);
      return;
    }

    let isMounted = true; // Prevent state update after unmount
    let redirectTimeout: NodeJS.Timeout;

    const fetchPermissions = async () => {
      try {
        console.log('🔍 Fetching permissions from:', '/api/auth/permissions');

        // Panggil Next.js API route (bisa akses httpOnly cookies)
        const response = await fetch('/api/auth/permissions', {
          method: 'GET',
          credentials: 'include', // Penting untuk kirim cookies
          headers: {
            'Content-Type': 'application/json',
          },
        });

        console.log('📡 Response status:', response.status);

        // Handle 401 - Unauthorized
        if (response.status === 401) {
          console.log('❌ Unauthorized - redirecting to login');

          if (isMounted && !isPublicRoute()) {
            // Delay redirect untuk prevent loop
            redirectTimeout = setTimeout(() => {
              router.push('/authentication/sign-in');
            }, 100);
          }
          return;
        }

        // Handle other errors
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          // Log sebagai warning, bukan error (untuk mengurangi noise di console)
          if (Object.keys(errorData).length > 0) {
            console.warn('⚠️ API warning:', errorData);
          }
          throw new Error(
            errorData.message || `HTTP ${response.status}: Failed to fetch permissions`
          );
        }

        const data = await response.json();
        console.log('✅ Permissions loaded:', data);

        // Validate response data
        if (!data || typeof data !== 'object') {
          throw new Error('Invalid response format');
        }

        if (!data.role) {
          console.warn('⚠️ No role in response, using default');
        }

        if (!Array.isArray(data.permissions)) {
          console.warn('⚠️ Permissions is not an array, using empty array');
          data.permissions = [];
        }

        // Only update state if component is still mounted
        if (isMounted) {
          setRole(data.role || 'Unknown');
          setPermissions(data.permissions);
          setError(null);
        }
      } catch (err: any) {
        console.error('❌ Error fetching permissions:', err);

        if (isMounted) {
          setError(err.message || 'Failed to fetch permissions');

          // Jika error dan bukan di public route, redirect ke login setelah delay
          if (!isPublicRoute()) {
            redirectTimeout = setTimeout(() => {
              router.push('/authentication/sign-in');
            }, 2000); // 2 detik delay
          }
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchPermissions();

    // Cleanup function
    return () => {
      isMounted = false;
      if (redirectTimeout) {
        clearTimeout(redirectTimeout);
      }
    };
  }, [pathname, router, isPublicRoute]);

  const hasPermission = useCallback((perm: string): boolean => {
    if (!perm) return false;

    // Case insensitive check
    const upperPerm = perm.toUpperCase();
    return permissions.some(p => p.toUpperCase() === upperPerm);
  }, [permissions]);

  const hasAnyPermission = useCallback((perms: string[]): boolean => {
    return perms.some(perm => hasPermission(perm));
  }, [hasPermission]);

  const hasAllPermissions = useCallback((perms: string[]): boolean => {
    return perms.every(perm => hasPermission(perm));
  }, [hasPermission]);

  return {
    permissions,
    role,
    loading,
    error,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
  };
};
