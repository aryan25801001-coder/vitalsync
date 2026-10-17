<<<<<<< HEAD
import { NextResponse } from 'next/server';
import { MOCK_REFERRALS } from '@/data/mockData';

// In-memory referral store for a local demo environment.
let referralStore = [...MOCK_REFERRALS].map((ref) => ({
  ...ref,
  referralId: ref.id,
  fromHospital: { name: ref.fromHospital },
  toHospital: { name: ref.toHospital },
  urgencyLevel: ref.urgency,
  initiatedAt: ref.initiatedAt,
  notes: ref.condition,
  fullPatientData: null,
}));

export async function GET() {
  return NextResponse.json(referralStore.slice(0, 10));
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const newReferral = {
      id: `ref_${Date.now()}`,
      referralId: body.id || `ref_${Date.now()}`,
      patientId: body.patientId,
      patientName: body.patientName || body.fullPatientData?.name || 'Unknown Patient',
      fromHospital: { name: body.fromHospital },
      toHospital: { name: body.toHospital },
      status: body.status || 'pending',
      urgency: body.urgency || 'high',
      urgencyLevel: body.urgency || 'high',
      initiatedAt: body.initiatedAt || new Date().toISOString(),
      eta: body.eta || 15,
      condition: body.condition || 'Manual Patient Entry',
      notes: body.condition || 'Manual Patient Entry',
      fullPatientData: body.fullPatientData || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    referralStore = [newReferral, ...referralStore].slice(0, 20);
    return NextResponse.json(newReferral);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('API Error:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
=======
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { ReferralHandshake } from '@/models/PatientRecord';

// GET all active referrals
export async function GET() {
  try {
    await dbConnect();
    const referrals = await ReferralHandshake.find({}).sort({ createdAt: -1 }).limit(10);
    return NextResponse.json(referrals);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST a new referral (Handshake)
export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    
    const newReferral = await ReferralHandshake.create({
      referralId: body.id,
      patientId: body.patientId,
      fromHospital: { name: body.fromHospital }, // Simplified for sync
      toHospital: { name: body.toHospital },
      status: body.status || 'pending',
      urgencyLevel: body.urgency || 'high',
      initiatedAt: new Date(),
      notes: body.condition || 'Manual Patient Entry',
      fullPatientData: body.fullPatientData,
    });
    
    return NextResponse.json(newReferral);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('API Error:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
>>>>>>> 04d88b8efaaeaef1e854a226e277518a630a9f1a
