import { NextResponse } from "next/server";
import clientPromise from "../../../lib/mongodb";
import { v2 as cloudinary } from "cloudinary";

// Cloudinary config
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// GET media
export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("drifootune");

    const media = await db.collection("media").find({}).toArray();

    return NextResponse.json(media);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST media
export async function POST(req) {
  try {
    const formData = await req.formData();

    const type = formData.get("type");
    const title = formData.get("title");
    const desc = formData.get("desc");
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ error: "File required" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Upload to Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            resource_type: "auto", // 🔥 supports image + video
            folder: "media",
          },
          (err, result) => {
            if (err) reject(err);
            else resolve(result);
          }
        )
        .end(buffer);
    });

    const client = await clientPromise;
    const db = client.db("drifootune");

    const newMedia = {
      type,
      title,
      desc,
      src: uploadResult.secure_url, // ✅ CLOUD URL
      createdAt: new Date(),
    };

    await db.collection("media").insertOne(newMedia);

    return NextResponse.json(newMedia);
  } catch (err) {
    console.error("MEDIA UPLOAD ERROR:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}