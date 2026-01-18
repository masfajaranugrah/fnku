import { NextResponse } from "next/server";

export async function PUT(req: Request, { params }: { params: { companyId: string; userId: string } }) {
  try {
    const body = await req.json();
    const { waktuPulang } = body;

    if (!waktuPulang) {
      return NextResponse.json({ message: "Waktu pulang wajib diisi" }, { status: 400 });
    }

    // Simulasi update ke database
    const result = {
      message: `Absensi pulang user ${params.userId} di company ${params.companyId} berhasil`,
      data: {
        waktuPulang,
      },
    };


    return NextResponse.json(result, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ message: "Gagal update absensi pulang" }, { status: 500 });
  }
}