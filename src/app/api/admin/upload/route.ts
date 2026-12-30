import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { uploadFoto, deleteFoto } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Selecione uma foto." }, { status: 400 });
    const url = await uploadFoto(file);
    return NextResponse.json({ url }, { status: 201 });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Falha ao enviar a foto.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  const { url } = await req.json().catch(() => ({}));
  if (typeof url === "string" && url) {
    await deleteFoto(url).catch(() => {});
  }
  return NextResponse.json({ ok: true });
}
