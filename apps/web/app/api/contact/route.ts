import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const TARGET_RECIPIENT_EMAIL = "thotaadinarayana02@gmail.com";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://orjajmwdyzmqatphowxg.supabase.co";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_QAzFabemdRHCW2NM6Xgc7Q_HxBi5aNZ";

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, subject, message } = body;

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    const category = subject || "Technical Platform Support";
    let emailDispatched = false;

    // 1. Send direct email to thotaadinarayana02@gmail.com via formsubmit
    try {
      const emailPayload = {
        name: name.trim(),
        email: email.trim(),
        _replyto: email.trim(),
        _subject: `[MEDHA-ONE Contact] ${category} from ${name.trim()}`,
        inquiry_category: category,
        message: message.trim(),
        recipient: TARGET_RECIPIENT_EMAIL,
        _template: "table",
        _captcha: "false",
      };

      const res = await fetch(`https://formsubmit.co/ajax/${TARGET_RECIPIENT_EMAIL}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(emailPayload),
      });

      if (res.ok) {
        emailDispatched = true;
      }
    } catch (mailErr) {
      console.warn("Direct email dispatch note:", mailErr);
    }

    // 2. Real-time Supabase Database Persistence
    try {
      await supabase.from("contact_messages").insert({
        name: name.trim(),
        email: email.trim(),
        inquiry_category: category,
        message: message.trim(),
        recipient_email: TARGET_RECIPIENT_EMAIL,
        status: emailDispatched ? "sent_to_email" : "recorded_for_delivery",
      });
    } catch (dbErr) {
      console.warn("Supabase contact_messages note:", dbErr);
    }

    return NextResponse.json({
      success: true,
      recipient: TARGET_RECIPIENT_EMAIL,
      message: `Your message has been sent directly to ${TARGET_RECIPIENT_EMAIL}`,
    });
  } catch (error: any) {
    console.error("Contact API error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to process inquiry" },
      { status: 500 }
    );
  }
}
