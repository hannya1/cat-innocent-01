import { mkdirSync, writeFileSync } from "node:fs";
import { imageBase64 } from "./image-data.ts";

// Generated image (AI image generation, labelled as such): a serene
// orange tabby sits primly beside its toppled, empty goldfish bowl,
// wet pawprints trailing to its paws — and the unharmed, annoyed
// goldfish sits dripping on top of its head. The cat is innocent.
// The PNG is embedded base64 so the entry is a single self-contained
// program; it is decoded, validated against the gate, and written out.
// Revision: base64 rewrapped into long lines; gate bounds named below.
const image = Buffer.from(imageBase64, "base64");
const maxBytes = 1_048_576;
const maxDimension = 1024;
const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

if (image.length > maxBytes) {
  throw new Error(`image is ${image.length} bytes; gate is at most ${maxBytes}`);
}
if (image.length < 33 || !image.subarray(0, 8).equals(pngSignature)) {
  throw new Error("embedded image is not a PNG with a complete IHDR chunk");
}
if (image.readUInt32BE(8) !== 13 || image.toString("ascii", 12, 16) !== "IHDR") {
  throw new Error("PNG must begin with a 13-byte IHDR chunk");
}
const width = image.readUInt32BE(16);
const height = image.readUInt32BE(20);
if (width === 0 || height === 0 || width > maxDimension || height > maxDimension) {
  throw new Error(`invalid dimensions ${width}x${height}; gate is at most ${maxDimension}x${maxDimension}`);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.png", image);
console.log(`/output/entry.png | ${image.length} bytes | ${width}x${height}`);
