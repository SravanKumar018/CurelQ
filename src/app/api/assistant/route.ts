import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isStrictAuthEnabled } from '@/lib/supabase/auth-helpers';

interface AssistantRequestBody {
  message: string;
  patientName?: string;
  activeConditions?: string[];
}

export async function POST(req: NextRequest) {
  try {
    if (isStrictAuthEnabled()) {
      const supabase = await createClient();
      if (supabase) {
        const { data, error } = await supabase.auth.getClaims();
        if (error || !data?.claims?.sub) {
          return NextResponse.json(
            { error: 'Unauthorized — please sign in via Supabase Auth.' },
            { status: 401 }
          );
        }
      }
    }

    const body = (await req.json()) as AssistantRequestBody;
    const text = (body.message || '').toLowerCase();
    const patient = body.patientName || 'there';
    const conditions = body.activeConditions?.length
      ? body.activeConditions.join(', ')
      : 'your recorded health profile';

    let reply = '';
    let suggestBooking = false;
    let suggestedDepartment = 'ENT & Head-Neck';

    if (
      text.includes('chest pain') ||
      text.includes('shortness of breath') ||
      text.includes('difficulty breathing') ||
      text.includes('severe bleeding') ||
      text.includes('faint')
    ) {
      reply = `⚠️ Urgent Safety Notice: Because you mentioned symptoms that may require immediate medical evaluation (${body.message.slice(0, 60)}), please seek emergency care or call our 24/7 Emergency Desk right away. Do not wait for an online consultation.`;
      suggestBooking = true;
      suggestedDepartment = 'Cardiology';
    } else if (
      text.includes('sinus') ||
      text.includes('congestion') ||
      text.includes('nose') ||
      text.includes('headache') ||
      text.includes('pressure')
    ) {
      reply = `Hi ${patient}, keeping your history (${conditions}) in mind, here are safe precautionary steps while waiting for Dr. Arjun Mehta:\n\n• **Steam inhalation** for 10–12 minutes twice daily to ease maxillary pressure.\n• **Lukewarm saline nasal rinse** using distilled/boiled-cooled water before using your prescribed nasal spray.\n• **Hydration & rest** — drink warm fluids and keep your head slightly elevated while sleeping.\n• Avoid dust/smoke triggers and stick strictly to your prescribed Fluticasone and evening antihistamine.\n\nIf you develop fever above 101°F, facial swelling, or worsening pain, please book an urgent ENT slot.`;
      suggestBooking = true;
      suggestedDepartment = 'ENT & Head-Neck';
    } else if (
      text.includes('medicine') ||
      text.includes('tablet') ||
      text.includes('spray') ||
      text.includes('dose') ||
      text.includes('missed')
    ) {
      reply = `Hi ${patient}! General safe medication guidance:\n\n• Never double up on a missed dose of your steroid spray or tablet.\n• Check your **Medications & Schedule** tab for exact Morning / Afternoon / Night timing.\n• Take Montelukast + Levocetirizine after dinner as prescribed (it may cause mild drowsiness).\n\nWant me to help you book a quick follow-up with Dr. Arjun Mehta to review your dosage?`;
      suggestBooking = true;
      suggestedDepartment = 'ENT & Head-Neck';
    } else if (
      text.includes('report') ||
      text.includes('lab') ||
      text.includes('ct') ||
      text.includes('result') ||
      text.includes('pdf')
    ) {
      reply = `Your **CT Paranasal Sinuses** report is marked **Lab Ready**! You can open the **Lab Reports** tab to preview the summary and download a clean printable PDF copy. For a full clinical interpretation, I recommend reviewing it with Dr. Arjun Mehta during your upcoming visit.`;
      suggestBooking = true;
      suggestedDepartment = 'ENT & Head-Neck';
    } else if (
      text.includes('fever') ||
      text.includes('cough') ||
      text.includes('cold') ||
      text.includes('throat')
    ) {
      reply = `Hi ${patient}, for mild fever or upper-respiratory discomfort:\n\n• Rest well and sip warm water, clear soups, or electrolyte fluids.\n• Warm salt-water gargles help soothe throat irritation.\n• Monitor your temperature every 6 hours and log any changes.\n\nIf fever persists beyond 48 hours or crosses 101.5°F, please schedule an in-person consultation.`;
      suggestBooking = true;
      suggestedDepartment = 'Internal Medicine';
    } else if (text.includes('book') || text.includes('appointment') || text.includes('doctor')) {
      reply = `I'd be happy to help you schedule a visit! Tap **Book Appointment** below to pick Dr. Arjun Mehta or another specialist, choose your preferred date & time, and receive an instant confirmation.`;
      suggestBooking = true;
      suggestedDepartment = 'ENT & Head-Neck';
    } else {
      reply = `Hi ${patient}! I'm your MedPulse Care Assistant. While your doctor is unavailable, I can offer safe precautionary guidance, walk you through your active conditions (${conditions}), remind you about your medication schedule, or help you book an appointment.\n\nPlease note: I do not replace a doctor's diagnosis. What symptoms or questions can I help with?`;
      suggestBooking = false;
    }

    return NextResponse.json({
      reply,
      suggestBooking,
      suggestedDepartment,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Assistant error' },
      { status: 500 }
    );
  }
}
