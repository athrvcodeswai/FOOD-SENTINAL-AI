import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// --- RATE LIMITING SETUP ---
// Store IP addresses and their submission timestamps
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS_PER_WINDOW = 3; // Max 3 complaints per 15 minutes

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const userRequests = rateLimitMap.get(ip) || [];
  
  // Filter out requests older than 15 minutes
  const recentRequests = userRequests.filter((timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS);
  
  if (recentRequests.length >= MAX_REQUESTS_PER_WINDOW) {
    return false; // Rate limit exceeded
  }
  
  // Add the new request timestamp and update the map
  recentRequests.push(now);
  rateLimitMap.set(ip, recentRequests);
  return true; // Allowed
}
// ---------------------------

export async function POST(request: Request) {
  try {
    // --- RATE LIMITING CHECK ---
    // In Next.js, we get the IP from the headers (especially when hosted on Vercel/similar)
    const forwardedFor = request.headers.get("x-forwarded-for");
    const ip = forwardedFor ? forwardedFor.split(',')[0] : "unknown-ip";

    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "Too many complaints submitted recently. Please try again later." },
        { status: 429 } // 429 is the standard HTTP status for rate limiting
      );
    }
    // ---------------------------

    const formData = await request.formData();
    
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const contact = formData.get("contact") as string;
    const description = formData.get("description") as string;
    const location = formData.get("location") as string;
    const photo = formData.get("photo") as File | null;

    if (!name || !email || !contact || !description || !location) {
      return NextResponse.json(
        { error: "Name, email, contact, description, and location are required." },
        { status: 400 }
      );
    }

    let photo_url = null;

    if (photo) {
      const fileExt = photo.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      
      const arrayBuffer = await photo.arrayBuffer();
      const buffer = new Uint8Array(arrayBuffer);

      const { data: uploadData, error: uploadError } = await supabase
        .storage
        .from("complaints")
        .upload(fileName, buffer, {
          contentType: photo.type,
        });

      if (uploadError) {
        console.error("Storage upload error:", uploadError);
        return NextResponse.json({ error: "Failed to upload photo." }, { status: 500 });
      }

      const { data: publicUrlData } = supabase.storage
        .from("complaints")
        .getPublicUrl(fileName);

      photo_url = publicUrlData.publicUrl;
    }

    const complaintId = `FS-${Date.now()}`;

    const { data, error } = await supabase
      .from("complaints")
      .insert({
        id: complaintId,
        description,
        location,
        name,
        email,
        contact,
        status: "under_review",
        photo_url: photo_url,
      })
      .select()
      .single();

    if (error) {
      console.error("Supabase error:", error);
      return NextResponse.json({ error: "Failed to save complaint." }, { status: 500 });
    }

    return NextResponse.json(
      { message: "Complaint received successfully.", complaint: data },
      { status: 201 }
    );
  } catch (error) {
    console.error("Request error:", error);
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const complaintId = searchParams.get("id");

  if (!complaintId) {
    return NextResponse.json(
      { error: "Complaint ID is required." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("complaints")
    .select("id, description, location, status, photo_url") 
    .eq("id", complaintId)
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Complaint not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    complaint: data,
  });
}