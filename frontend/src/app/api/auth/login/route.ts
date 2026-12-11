import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ message: 'Email and password are required' }, { status: 400 });
    }

    const backendUrl = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';
    const backendResponse = await fetch(`${backendUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
      cache: 'no-store',
    });

    const data = await backendResponse.json();

    if (!backendResponse.ok) {
      return NextResponse.json(
        { message: data.message || 'Invalid email or password' },
        { status: backendResponse.status }
      );
    }

    return NextResponse.json({
      success: true,
      user: data,
      token: data.token,
      role: data.role,
    });
  } catch (error) {
    console.error('Frontend login proxy error:', error);
    return NextResponse.json(
      { message: 'Cannot connect to the authentication server' },
      { status: 503 }
    );
  }
}
