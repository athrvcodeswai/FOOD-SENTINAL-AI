import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: Request) {
  try {
    // 1. Read the FormData instead of JSON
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

    // 2. If a photo was attached, upload it to Supabase Storage
    if (photo) {
      const fileExt = photo.name.split('.').pop();
      // Generate a random file name to prevent overwriting
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      
      const arrayBuffer = await photo.arrayBuffer();
      const buffer = new Uint8Array(arrayBuffer);

      const { data: uploadData, error: uploadError } = await supabase
        .storage
        .from("complaints") // Matches your bucket name
        .upload(fileName, buffer, {
          contentType: photo.type,
        });

      if (uploadError) {
        console.error("Storage upload error:", uploadError);
        return NextResponse.json({ error: "Failed to upload photo." }, { status: 500 });
      }

      // 3. Get the public URL to save in the database
      const { data: publicUrlData } = supabase.storage
        .from("complaints")
        .getPublicUrl(fileName);

      photo_url = publicUrlData.publicUrl;
    }

    const complaintId = `FS-${Date.now()}`;

    // 4. Save everything to the database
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
        photo_url: photo_url, // Now contains the actual Storage URL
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
    .select("created_at, id, description, location, status, photo_url") // ONLY select public-safe fields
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