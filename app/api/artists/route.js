import { NextResponse } from "next/server";
import clientPromise from "../../../lib/mongodb.js";
import { v2 as cloudinary } from "cloudinary";

// Cloudinary config
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// GET: fetch artists
export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("drifootune");

    const artists = await db.collection("artists").find({}).toArray();

    return NextResponse.json(artists);
  } catch (err) {
    return NextResponse.json(
      { message: "Failed to fetch artists", error: err.message },
      { status: 500 }
    );
  }
}

// POST: add artist (Cloudinary upload)
export async function POST(req) {
  try {
    const formData = await req.formData();

    const name = formData.get("name");
    const instrument = formData.get("instrument");
    const desc = formData.get("desc");
    const imageFile = formData.get("image");

    if (!name || !instrument || !desc || !imageFile) {
      return NextResponse.json(
        { message: "All fields are required" },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const bytes = await imageFile.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Upload to Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream({ folder: "artists" }, (err, result) => {
          if (err) reject(err);
          else resolve(result);
        })
        .end(buffer);
    });

    const client = await clientPromise;
    const db = client.db("drifootune");

    const result = await db.collection("artists").insertOne({
      name,
      instrument,
      desc,
      image: uploadResult.secure_url, // ✅ SAVE CLOUD URL
    });

    return NextResponse.json({
      success: true,
      artistId: result.insertedId,
      image: uploadResult.secure_url, // ✅ SEND TO FRONTEND
    });

  } catch (err) {
    console.error("UPLOAD ERROR:", err);
    return NextResponse.json(
      { message: "Failed to add artist", error: err.message },
      { status: 500 }
    );
  }
}