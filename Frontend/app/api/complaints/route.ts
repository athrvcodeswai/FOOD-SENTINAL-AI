import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { description, location } = body;

    if (!description || !location) {
      return NextResponse.json(
        { error: "Description and location are required." },
        { status: 400 }
      );
    }

    const complaintId = `FS-${Date.now()}`;

    return NextResponse.json(
      {
        message: "Complaint received successfully.",
        complaint: {
          id: complaintId,
          description,
          location,
          status: "Under Review",
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400 }
    );
  }
}