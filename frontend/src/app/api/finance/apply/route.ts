import { NextResponse } from 'next/server';
import { sendFinanceApplicationEmail } from '@/lib/emailService';

export interface FinanceDeskItem {
  id: string;
  referenceCode: string;
  applicantName: string;
  phone: string;
  email?: string | null;
  productType: string;
  requestedAmount: number;
  tenureMonths: number;
  vehicleData?: {
    registrationNumber?: string;
    makeModel?: string;
    year?: number;
    employmentStatus?: string;
    monthlyIncome?: number;
  };
  status: 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'DISBURSED';
  partnerNotes?: string;
  createdAt: string;
}

// In-memory persistent list for finance applications
const FINANCE_APPLICATIONS: FinanceDeskItem[] = [
  {
    id: 'eb9a68f4-2429-41e3-bc2f-b0b0501c4bc8',
    referenceCode: 'FIN-BYMHP3',
    applicantName: 'Kevine Simbis',
    phone: '0721861278',
    email: 'simbikev@gmail.com',
    productType: 'PARTS_FINANCE',
    requestedAmount: 200000,
    tenureMonths: 12,
    vehicleData: {
      registrationNumber: 'KCC584B',
      makeModel: 'Toyota Hiace',
      year: 2017,
      employmentStatus: 'Commercial / Operator',
      monthlyIncome: 160000,
    },
    status: 'SUBMITTED',
    partnerNotes: 'Applicant confirmed via WhatsApp with ref FIN-BYMHP3. Hiace vehicle inspection pending.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'c2d93cdf-bef5-4c03-a233-18a8a2ba27e5',
    referenceCode: 'FIN-C2D93C',
    applicantName: 'David Mwangi',
    phone: '0712345678',
    email: 'david@example.com',
    productType: 'LOGBOOK_FINANCING',
    requestedAmount: 150000,
    tenureMonths: 12,
    vehicleData: {
      registrationNumber: 'KDG 123A',
      makeModel: 'Toyota Prado',
      year: 2018,
      employmentStatus: 'Employed',
      monthlyIncome: 180000,
    },
    status: 'UNDER_REVIEW',
    partnerNotes: 'Logbook valuation in progress.',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: '66c796d3-b518-4c80-b350-9b29d6e4d33a',
    referenceCode: 'FIN-66C796',
    applicantName: 'John Mwangi',
    phone: '0702420404',
    email: 'mwangi@gmail.com',
    productType: 'REPAIR_FINANCE',
    requestedAmount: 75000,
    tenureMonths: 12,
    vehicleData: {
      registrationNumber: 'KDZ 559C',
      makeModel: 'Discovery 4',
      year: 2017,
      employmentStatus: 'Employed',
      monthlyIncome: 120000,
    },
    status: 'APPROVED',
    partnerNotes: 'Garage repair estimate verified.',
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  }
];

export async function GET() {
  try {
    // Attempt to pull latest from backend Express if online
    try {
      const backendRes = await fetch('http://localhost:5000/api/finance', {
        next: { revalidate: 0 },
        signal: AbortSignal.timeout(1500)
      });
      if (backendRes.ok) {
        const data = await backendRes.json();
        if (data.applications && Array.isArray(data.applications)) {
          // Merge backend DB records with local store
          for (const app of data.applications) {
            const exists = FINANCE_APPLICATIONS.some(a => a.id === app.id || a.referenceCode === `FIN-${app.id.substring(0, 6).toUpperCase()}`);
            if (!exists) {
              FINANCE_APPLICATIONS.push({
                id: app.id,
                referenceCode: `FIN-${app.id.substring(0, 6).toUpperCase()}`,
                applicantName: app.applicantName,
                phone: app.phone,
                email: app.email,
                productType: app.productType,
                requestedAmount: app.requestedAmount,
                tenureMonths: app.tenureMonths || 12,
                vehicleData: app.vehicleData || {},
                status: app.status || 'SUBMITTED',
                partnerNotes: app.partnerNotes || '',
                createdAt: app.createdAt || new Date().toISOString()
              });
            }
          }
        }
      }
    } catch {
      // Backend offline or timeout, continue with local store
    }

    return NextResponse.json({
      success: true,
      total: FINANCE_APPLICATIONS.length,
      applications: FINANCE_APPLICATIONS,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch applications', error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      applicantName,
      phone,
      email,
      productType,
      requestedAmount,
      tenureMonths,
      vehicleData,
      monthlyInstallment,
      notes,
    } = body;

    if (!applicantName || !phone || !requestedAmount) {
      return NextResponse.json(
        { message: 'Missing required financing details (name, phone, amount)' },
        { status: 400 }
      );
    }

    // Generate unique verification & tracking code
    const randomHex = Math.random().toString(36).substring(2, 8).toUpperCase();
    const referenceCode = body.referenceCode || `FIN-${randomHex}`;

    const cleanEmail = (email || '').trim();
    let emailSent = false;
    let transportInfo = '';

    if (cleanEmail && cleanEmail.includes('@')) {
      const result = await sendFinanceApplicationEmail({
        referenceCode,
        applicantName,
        applicantEmail: cleanEmail,
        phone,
        productType: productType || 'PARTS_FINANCE',
        requestedAmount: Number(requestedAmount),
        tenureMonths: tenureMonths ? Number(tenureMonths) : 12,
        vehicleReg: vehicleData?.registrationNumber || vehicleData?.vehicleReg,
        monthlyInstallment: monthlyInstallment ? Number(monthlyInstallment) : undefined,
      });

      emailSent = result.success;
      transportInfo = result.success
        ? (result.previewMode ? 'Generated in verified preview mode.' : `Dispatched via SMTP (${result.messageId})`)
        : `SMTP fallback: ${result.error}`;
    }

    const applicationRecord: FinanceDeskItem = {
      id: `app_${Date.now()}_${randomHex}`,
      referenceCode,
      applicantName,
      phone,
      email: cleanEmail || null,
      productType: productType || 'PARTS_FINANCE',
      requestedAmount: Number(requestedAmount),
      tenureMonths: tenureMonths ? Number(tenureMonths) : 12,
      vehicleData: vehicleData || {},
      status: 'SUBMITTED',
      partnerNotes: notes || '',
      createdAt: new Date().toISOString(),
    };

    // Store in live desk list
    FINANCE_APPLICATIONS.unshift(applicationRecord);

    // Attempt to persist to backend Express database asynchronously
    try {
      fetch('http://localhost:5000/api/finance/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicantName,
          phone,
          email: cleanEmail || null,
          productType: productType || 'PARTS_FINANCE',
          requestedAmount: Number(requestedAmount),
          tenureMonths: tenureMonths ? Number(tenureMonths) : 12,
          vehicleData: vehicleData || null,
        }),
        signal: AbortSignal.timeout(2000),
      }).catch(() => {});
    } catch {
      // Non-blocking fallback
    }

    // Pre-composed WhatsApp confirmation message for the applicant
    const facilityDisplay = (productType || 'PARTS_FINANCE').replace(/_/g, ' ');
    const whatsappMessage = encodeURIComponent(
      `Habari CALREE, I have submitted a Financing Application.\n\n` +
      `*Reference Code:* ${referenceCode}\n` +
      `*Applicant:* ${applicantName}\n` +
      `*Phone:* ${phone}\n` +
      (cleanEmail ? `*Email:* ${cleanEmail}\n` : '') +
      `*Facility:* ${facilityDisplay}\n` +
      `*Amount:* KES ${Number(requestedAmount).toLocaleString()}\n` +
      `*Vehicle:* ${vehicleData?.registrationNumber || 'Pending'} (${vehicleData?.makeModel || 'N/A'})\n\n` +
      `Please verify and guide on the next steps.`
    );

    const whatsappUrl = `https://wa.me/254702420404?text=${whatsappMessage}`;

    return NextResponse.json(
      {
        success: true,
        message: 'Financing application received successfully',
        referenceCode,
        emailSent,
        transportInfo,
        application: applicationRecord,
        whatsappUrl,
        adminContact: '+254702420404',
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error in /api/finance/apply:', error);
    return NextResponse.json(
      { message: 'Failed to process finance application', error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, referenceCode, status, partnerNotes } = body;

    const item = FINANCE_APPLICATIONS.find(a => (id && a.id === id) || (referenceCode && a.referenceCode === referenceCode));
    if (!item) {
      return NextResponse.json({ message: 'Application not found' }, { status: 404 });
    }

    if (status) item.status = status;
    if (partnerNotes !== undefined) item.partnerNotes = partnerNotes;

    // Also update in backend Express if id matches
    if (id && !id.startsWith('app_')) {
      try {
        fetch(`http://localhost:5000/api/finance/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status, partnerNotes }),
          signal: AbortSignal.timeout(2000),
        }).catch(() => {});
      } catch {}
    }

    return NextResponse.json({
      success: true,
      message: 'Financing application status updated',
      application: item,
    });
  } catch (error: any) {
    return NextResponse.json({ message: 'Failed to update application', error: error.message }, { status: 500 });
  }
}
