import { NextResponse } from "next/server";
import { getViewerContext } from "../../../../lib/auth";
import { getWorkspaceInquiryThread } from "../../../../lib/workspaces";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewerContext(`/buyer/inquiries/${id}`);

  if (!viewer.isAuthenticated || !viewer.user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const inquiry = await getWorkspaceInquiryThread(viewer, id);
  if (!inquiry) {
    return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
  }

  return NextResponse.json({ inquiry });
}

