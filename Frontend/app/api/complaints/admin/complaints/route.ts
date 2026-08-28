import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export const dynamic = 'force-dynamic'; // Ensures this route isn't cached so the dashboard is always up-to-date

export async function GET() {
  try {
    // Select ALL columns for the admin view and order by ID descending (newest first)
    const { data, error } = await supabase
      .from("complaints")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      console.error("Admin fetch error:", error);
      return NextResponse.json(
        { error: "Failed to retrieve complaints for dashboard." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      complaints: data,
    });
  } catch (error) {
    console.error("Admin API error:", error);
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400 }
    );
  }
}
export async function PATCH(request: Request) {
  try {
    const { id, status } = await request.json();

    if (!id || !status) {
      return NextResponse.json(
        { error: "Complaint ID and new status are required." },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from("complaints")
      .update({ status })
      .eq("id", id);

    if (error) {
      console.error("Supabase update error:", error);
      return NextResponse.json(
        { error: "Failed to update complaint status." },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: "Status updated successfully." });
  } catch (error) {
    console.error("PATCH error:", error);
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400 }
    );
  }
}