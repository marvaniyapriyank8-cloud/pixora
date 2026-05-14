const ImageKit = require("@imagekit/nodejs/index.js");

const imagekit = new ImageKit({
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
});

async function uploadFile(buffer, originalName) {
  // Generate a unique filename to avoid overwrites
  const uniqueName = `${Date.now()}-${originalName || "image.jpg"}`;

  const result = await imagekit.files.upload({
    file: buffer.toString("base64"),
    fileName: uniqueName,
    folder: "/posts",
  });

  return result;
}

module.exports = uploadFile;