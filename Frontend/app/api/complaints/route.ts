import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { GoogleGenerativeAI } from "@google/generative-ai";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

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

// --- AI TEXT SCREENING LOGIC ---
function analyzeComplaint(description: string) {
  const lowerDesc = description.toLowerCase();
  
  let category = "Other";
  let severity = "Low";
  let ai_flags: string | null = null;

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
    ai_flags = "Flagged: Description unusually short. Possible spam.";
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

    // Run the AI text analysis
    let { category, severity, ai_flags } = analyzeComplaint(description);

    // --- DUPLICATE DETECTION LOGIC ---
    const { data: duplicateData, error: duplicateError } = await supabase
      .from("complaints")
      .select("id")
      .ilike("location", location) 
      .eq("category", category);

    if (!duplicateError && duplicateData && duplicateData.length > 0) {
      const dupCount = duplicateData.length;
      const dupMessage = `Potential Cluster: ${dupCount} previous report(s) found matching this location and category.`;
      ai_flags = ai_flags ? `${ai_flags} | ${dupMessage}` : dupMessage;
    }
    // ---------------------------------

    let photo_url = null;

    if (photo) {
      const fileExt = photo.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      
      const arrayBuffer = await photo.arrayBuffer();
      const buffer = new Uint8Array(arrayBuffer);

      
     // --- GEMINI VISION AI LOGIC ---
      try {
        const base64Image = Buffer.from(buffer).toString("base64");
        // Reverting to the official, stable model
        const model = genAI.getGenerativeModel({ model: "gemini-3.6-flash" });
        const prompt = "Analyze this food image for safety issues. Do you see any pests (cockroaches, bugs, rodents), mold, foreign objects, or severe hygiene violations? If you find a safety issue, reply with a short, 1-2 sentence warning. If the food looks normal and safe, reply strictly with: 'No visible violations.'";
        
        const imageParts = [
          {
            inlineData: {
              data: base64Image,
              mimeType: photo.type
            }
          }
        ];
        
        console.log("Sending image to Gemini 3.6 Flash...");
        const result = await model.generateContent([prompt, ...imageParts]);
        const visionText = result.response.text().trim();
        console.log("Gemini Response:", visionText);

        if (!visionText.toLowerCase().includes("no visible violations")) {
          const visionFlag = `Vision AI Alert: ${visionText}`;
          ai_flags = ai_flags ? `${ai_flags} | ${visionFlag}` : visionFlag;
          severity = "Critical"; 
          
          if (visionText.toLowerCase().includes("bug") || visionText.toLowerCase().includes("cockroach") || visionText.toLowerCase().includes("pest")) {
            category = "Pest/Insect Issue";
          }
        }
      } catch (visionError) {
        console.error("🔥 GEMINI CRASH DETAILS:", visionError);
      }
      // -------------------------------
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
        lat,
        lng,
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