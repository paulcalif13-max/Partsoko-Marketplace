import { Request, Response } from 'express';
import prisma from '../config/db';
import { AuthRequest } from '../middleware/authMiddleware';

// @desc    Submit auto financing application (Logbook, Repair, Parts, Import)
// @route   POST /api/finance/apply
// @access  Public / Authenticated
export const submitFinanceApplication = async (req: Request, res: Response) => {
  try {
    const {
      applicantName,
      fullName,
      name,
      phone,
      phoneNumber,
      email,
      productType,
      serviceType,
      requestedAmount,
      amount,
      amountRequested,
      tenureMonths,
      vehicleData,
      userId,
      consent
    } = req.body;

    const applicant = (applicantName || fullName || name || '').trim();
    const contactPhone = (phone || phoneNumber || '').trim();
    const prodType = (productType || serviceType || 'PARTS_FINANCE').trim();
    const reqAmount = Number(requestedAmount || amount || amountRequested);

    if (!applicant || !contactPhone || !reqAmount || isNaN(reqAmount)) {
      return res.status(400).json({ message: 'Missing required financing application details (name, phone, amount)' });
    }

    if (!consent || consent.accepted !== true || !consent.version) {
      return res.status(400).json({ message: 'Consent to share your application with partner lenders is required.' });
    }

    const application = await prisma.financeApplication.create({
      data: {
        applicantName: applicant,
        phone: contactPhone,
        email: email || null,
        productType: prodType,
        requestedAmount: reqAmount,
        tenureMonths: tenureMonths ? Number(tenureMonths) : 12,
        vehicleData: vehicleData || null,
        userId: userId || null,
        consentAt: new Date(),
        consentVersion: String(consent.version),
        status: 'SUBMITTED'
      }
    });

    const referenceCode = `FIN-${application.id.substring(0, 6).toUpperCase()}`;

    // WhatsApp confirmation URL
    const whatsappMsg = encodeURIComponent(
      `Habari CALREE, I have submitted a Financing Application.\n\n` +
      `*Reference Code:* ${referenceCode}\n` +
      `*Applicant:* ${applicant}\n` +
      `*Phone:* ${contactPhone}\n` +
      `*Amount:* KES ${reqAmount.toLocaleString()}\n` +
      `*Facility:* ${prodType}\n\n` +
      `Please verify and guide on the next appraisal steps.`
    );
    const whatsappUrl = `https://wa.me/254702420404?text=${whatsappMsg}`;

    res.status(201).json({
      success: true,
      message: 'Financing application received successfully',
      referenceCode,
      application,
      whatsappUrl,
      supportWhatsApp: '+254 702 420 404'
    });
  } catch (error) {
    console.error('Error in submitFinanceApplication:', error);
    res.status(500).json({ message: 'Failed to submit finance application' });
  }
};

// @desc    Get user's financing applications
// @route   GET /api/finance/my-applications
// @access  Private
export const getMyFinanceApplications = async (req: AuthRequest, res: Response) => {
  try {
    const apps = await prisma.financeApplication.findMany({
      where: { userId: req.user?.id },
      orderBy: { createdAt: 'desc' }
    });
    res.json(apps);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch finance applications' });
  }
};

// @desc    Get all financing applications (for Admin Command Center)
// @route   GET /api/finance or GET /api/finance/all
// @access  Public / Admin
export const getAllFinanceApplications = async (req: Request, res: Response) => {
  try {
    const apps = await prisma.financeApplication.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json({
      success: true,
      total: apps.length,
      applications: apps
    });
  } catch (error) {
    console.error('Error fetching finance applications:', error);
    res.status(500).json({ message: 'Failed to fetch finance applications' });
  }
};

// @desc    Update finance application status & partner notes
// @route   PUT /api/finance/:id
// @access  Public / Admin
export const updateFinanceApplicationStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, partnerNotes } = req.body;

    const updated = await prisma.financeApplication.update({
      where: { id },
      data: {
        ...(status && { status }),
        ...(partnerNotes !== undefined && { partnerNotes })
      }
    });

    res.json({
      success: true,
      application: updated
    });
  } catch (error) {
    console.error('Error updating finance application:', error);
    res.status(500).json({ message: 'Failed to update finance application' });
  }
};

