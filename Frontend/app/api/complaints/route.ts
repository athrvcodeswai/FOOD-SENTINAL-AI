import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// --- RATE LIMITING SETUP ---
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; 
const MAX_REQUESTS_PER_WINDOW = 3; 

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const userRequests = rateLimitMap.get(ip) || [];
  const recentRequests = userRequests.filter((timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS);
  
  if (recentRequests.length >= MAX_REQUESTS_PER_WINDOW) {
    return false; 
  }
  
  recentRequests.push(now);
  rateLimitMap.set(ip, recentRequests);
  return true; 
}

// --- AI-ASSISTED SCREENING LOGIC ---
function analyzeComplaint(description: string) {
  const lowerDesc = description.toLowerCase();
  
  let category = "Other";
  let severity = "Low";
  let ai_flags = null;

  if (lowerDesc.includes("rat") || lowerDesc.includes("mouse") || lowerDesc.includes("cockroach") || lowerDesc.includes("pest") || lowerDesc.includes("insect") || lowerDesc.includes("bug") || lowerDesc.includes("fly")) {
    category = "Pest/Insect Issue";
  } else if (lowerDesc.includes("hair") || lowerDesc.includes("glass") || lowerDesc.includes("plastic") || lowerDesc.includes("stone") || lowerDesc.includes("metal")) {
    category = "Food Contamination";
  } else if (lowerDesc.includes("smell") || lowerDesc.includes("expire") || lowerDesc.includes("rotten") || lowerDesc.includes("sour") || lowerDesc.includes("stale") || lowerDesc.includes("fungus") || lowerDesc.includes("mold")) {
    category = "Spoiled/Expired Food";
  } else if (lowerDesc.includes("dirty") || lowerDesc.includes("wash") || lowerDesc.includes("hygiene") || lowerDesc.includes("spit") || lowerDesc.includes("gloves") || lowerDesc.includes("sweat")) {
    category = "Staff/Kitchen Hygiene";
  }

  if (category === "Pest/Insect Issue" || category === "Food Contamination" || lowerDesc.includes("sick") || lowerDesc.includes("vomit") || lowerDesc.includes("hospital") || lowerDesc.includes("poison")) {
    severity = "Critical";
  } else if (category === "Spoiled/Expired Food" || lowerDesc.includes("foul") || lowerDesc.includes("stink")) {
    severity = "High";
  } else if (category === "Staff/Kitchen Hygiene" || lowerDesc.includes("dust") || lowerDesc.includes("unclean")) {
    severity = "Medium";
  }

  if (description.length < 15) {
    ai_flags = "Flagged: Description is unusually short. Possible spam.";
  } else if (/(.)\1{4,}/.test(lowerDesc)) {
    ai_flags = "Flagged: Contains suspicious repeated characters.";
  }

  return { category, severity, ai_flags };
}
// -----------------------------------

export async function POST(request: Request) {
  try {
    const forwardedFor = request.headers.get("x-forwarded-for");
    const ip = forwardedFor ? forwardedFor.split(',')[0] : "unknown-ip";

    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "Too many complaints submitted recently. Please try again later." },
        { status: 429 } 
      );
    }

    const formData = await request.formData();
    
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const contact = formData.get("contact") as string;
    const description = formData.get("description") as string;
    const location = formData.get("location") as string;
    const photo = formData.get("photo") as File | null;
    const latStr = formData.get("lat") as string | null;
    const lngStr = formData.get("lng") as string | null;
    const lat = latStr ? parseFloat(latStr) : null;
    const lng = lngStr ? parseFloat(lngStr) : null;

    if (!name || !email || !contact || !description || !location) {
      return NextResponse.json(
        { error: "Name, email, contact, description, and location are required." },
        { status: 400 }
      );
    }

    // Run the AI analysis
    let { category, severity, ai_flags } = analyzeComplaint(description);

    // --- DUPLICATE DETECTION LOGIC ---
    // Check Supabase for existing complaints at the same location with the same category
    const { data: duplicateData, error: duplicateError } = await supabase
      .from("complaints")
      .select("id")
      .ilike("location", location) // case-insensitive match
      .eq("category", category);

    if (!duplicateError && duplicateData && duplicateData.length > 0) {
      const dupCount = duplicateData.length;
      const dupMessage = `Potential Cluster: ${dupCount} previous report(s) found matching this location and category.`;
      
      // Append the duplicate warning to any existing AI flags
      ai_flags = ai_flags ? `${ai_flags} | ${dupMessage}` : dupMessage;
    }
    // ---------------------------------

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
        category,
        severity,
        ai_flags,
        lat, // <-- Added lat
        lng, // <-- Added lng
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
