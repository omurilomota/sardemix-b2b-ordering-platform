import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

export const FOTOS_BUCKET = "fotos";

const endpoint = process.env.AWS_ENDPOINT_URL_S3?.trim();

export function isStorageConfigured(): boolean {
  return Boolean(endpoint && process.env.AWS_ACCESS_KEY_ID?.trim() && process.env.AWS_SECRET_ACCESS_KEY?.trim());
}

function client(): S3Client {
  if (!isStorageConfigured()) throw new Error("Armazenamento de fotos não configurado.");
  // Neon Object Storage usa endereçamento path-style e SigV4.
  return new S3Client({
    forcePathStyle: true,
    region: process.env.AWS_REGION?.trim(),
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID!.trim(),
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!.trim(),
    },
  });
}

export function publicUrl(key: string): string {
  if (!endpoint) throw new Error("AWS_ENDPOINT_URL_S3 não configurada.");
  return `${endpoint.replace(/\/$/, "")}/${FOTOS_BUCKET}/${key}`;
}

const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

const MAX_BYTES = 8 * 1024 * 1024;

export async function uploadFoto(file: File): Promise<string> {
  const ext = ALLOWED[file.type];
  if (!ext) throw new Error("Envie uma imagem JPG, PNG, WebP, GIF ou AVIF.");
  if (file.size > MAX_BYTES) throw new Error("A imagem deve ter no máximo 8 MB.");
  if (file.size === 0) throw new Error("Arquivo vazio.");

  const key = `produtos/${crypto.randomUUID()}.${ext}`;
  const body = Buffer.from(await file.arrayBuffer());

  await client().send(new PutObjectCommand({
    Bucket: FOTOS_BUCKET,
    Key: key,
    Body: body,
    ContentType: file.type,
    CacheControl: "public, max-age=31536000, immutable",
  }));

  return publicUrl(key);
}

export async function deleteFoto(url: string): Promise<void> {
  if (!endpoint || !url.startsWith(endpoint)) return;
  const prefix = `${endpoint.replace(/\/$/, "")}/${FOTOS_BUCKET}/`;
  if (!url.startsWith(prefix)) return;
  const key = decodeURIComponent(url.slice(prefix.length));
  if (!key.startsWith("produtos/")) return;
  await client().send(new DeleteObjectCommand({ Bucket: FOTOS_BUCKET, Key: key }));
}
