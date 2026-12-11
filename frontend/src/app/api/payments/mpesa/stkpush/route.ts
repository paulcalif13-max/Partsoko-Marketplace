import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const backendUrl = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';

    const backendResponse = await fetch(`${backendUrl}/api/payments/mpesa/stkpush`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store',
    });

    const data = await backendResponse.json();
    const accepted = backendResponse.ok && (data.ResponseCode === '0' || data.success === true);

    return NextResponse.json(
      {
        ...data,
        success: accepted,
        simulated: Boolean(data.simulated),
      },
      { status: backendResponse.ok ? 200 : backendResponse.status }
    );
  } catch (error) {
    console.error('M-Pesa proxy error:', error);
    return NextResponse.json(
      { success: false, message: 'Cannot connect to the payment server.' },
      { status: 503 }
    );
  }
}
