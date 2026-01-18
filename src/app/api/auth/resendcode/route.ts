import axios from "axios";
import { errorResponse, successResponse } from "@/lib/apiRespons";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email) {
      return errorResponse("Email tidak ditemukan", 404);
    }
    const apiRes = await axios.post(
      `${process.env.API}auth/resend-code-verification`,
      { email }
    );
    const user = apiRes.data;  
    if (!user?.id) {
      return errorResponse("User tidak ditemukan", 404);
    }
    
    return successResponse(
      {
        message: "Resend code success",
        userId: user.id,
        email: user.email,
      },
      200
    );
  } catch (error: any) {
    const msg = error.response?.data?.message || error.message || "Terjadi kesalahan";
    return errorResponse(msg);
  }
}
