import { NextResponse } from "next/server";
import clientPromise from "../../../lib/mongodb.js";
import { v2 as cloudinary } from "cloudinary";

// Cloudinary config
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Helper
async function parseForm(req) {
  const formData = await req.formData();
  const fields = {};
  const files = {};

  for (const [key, value] of formData.entries()) {
    if (value instanceof File) files[key] = value;
    else fields[key] = value;
  }

  return { fields, files };
}

// POST: Add show
export async function POST(req) {
  try {
    const { fields, files } = await parseForm(req);
    const { title, date, time, desc } = fields;
    const posterFile = files.poster;

    if (!title || !date || !time || !desc || !posterFile) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // Convert file
    const bytes = await posterFile.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Upload to Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: "shows",
            resource_type: "image", // posters only
          },
          (err, result) => {
            if (err) reject(err);
            else resolve(result);
          }
        )
        .end(buffer);
    });

    // Save in DB
    const client = await clientPromise;
    const db = client.db("drifootune");

    const result = await db.collection("shows").insertOne({
      title,
      date,
      time,
      desc,
      poster: uploadResult.secure_url, // ✅ cloud URL
      createdAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      showId: result.insertedId,
      poster: uploadResult.secure_url,
    });

  } catch (err) {
    console.error("SHOW UPLOAD ERROR:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("drifootune");

    const shows = await db
      .collection("shows")
      .find({})
      .sort({ date: 1, time: 1 })
      .toArray();

    return NextResponse.json(shows);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}