import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {name, email, contact, description, location, photo_url } = body;

    if (!name || !email || !contact || !description || !location) {
      return NextResponse.json(
        { error: "Name, email, contact, description, and location are required." },
        { status: 400 }
      );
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
        photo_url: photo_url || null,
      })
      .select()
      .single();

    if (error) {
      console.error("Supabase error:", error);

      return NextResponse.json(
        { error: "Failed to save complaint." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: "Complaint received successfully.",
        complaint: data,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Request error:", error);

    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400 }
    );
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