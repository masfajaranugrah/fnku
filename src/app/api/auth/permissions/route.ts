// app/api/auth/permissions/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export const runtime = 'nodejs';

interface JwtPayload {
  id: string;
  email: string;
  fullName: string;
  roleId: string;
  companyId: string;
  departmentId: string;
  paketId: string;
  status: boolean;
}

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('accessToken')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized', message: 'No token found' },
        { status: 401 }
      );
    }

    // Decode JWT
    let payload: JwtPayload;
    try {
      const base64Url = token.split('.')[1];
      if (!base64Url) {
        throw new Error('Invalid token format');
      }

      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const decoded = Buffer.from(base64, 'base64').toString('utf-8');
      payload = JSON.parse(decoded);
    } catch (decodeError: any) {
      return NextResponse.json(
        { error: 'Invalid token', message: decodeError.message },
        { status: 401 }
      );
    }

    // Check environment variable
    if (!process.env.API) {
      return NextResponse.json(
        { error: 'Configuration error', message: 'API URL not configured' },
        { status: 500 }
      );
    }

    // Fetch role dari backend
    let roleData;
    try {
      const roleResponse = await fetch(
        `${process.env.API}/roles/${payload.roleId}/${payload.companyId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!roleResponse.ok) {
        throw new Error(`Failed to fetch role: ${roleResponse.status}`);
      }

      roleData = await roleResponse.json();
    } catch (roleError: any) {
      return NextResponse.json(
        { error: 'Failed to fetch role', message: roleError.message },
        { status: 500 }
      );
    }

    const roleName = roleData.data?.name || roleData.roleName || roleData.role;

    if (!roleName) {
      return NextResponse.json(
        { error: 'Invalid role data', message: 'Role name not found' },
        { status: 500 }
      );
    }

    // Jika HR_ADMIN, return semua permissions
    if (roleName === 'HR_ADMIN') {
      return NextResponse.json({
        role: roleName,
        permissions: [
          'MEMBER',
          'ROLE',
          'PERMISSION',
          'DEPARTMENT',
          'ABSENSI',
          'SPRINT',
          'KPI',
          'LAPORAN',
          'LANGGANAN',
          'SETTINGS',
        ],
      });
    }

    // Jika bukan HR_ADMIN, fetch permissions dari /member/me
    try {
      const permResponse = await fetch(
        `${process.env.API}/member/me`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!permResponse.ok) {
        throw new Error(`Failed to fetch permissions: ${permResponse.status}`);
      }

      const permData = await permResponse.json();

      return NextResponse.json({
        role: roleName,
        permissions: permData.data?.permissions || [],
      });
    } catch (permError: any) {
      return NextResponse.json(
        { error: 'Failed to fetch permissions', message: permError.message },
        { status: 500 }
      );
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}
