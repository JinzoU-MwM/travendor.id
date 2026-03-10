import { redirect } from "next/navigation";
import { getViewerContext } from "../../../../lib/auth";
import { getInquiryPathForRole } from "../../../../lib/workspaces";

export default async function BackofficeInquiryRedirect({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewerContext(`/buyer/inquiries/${id}`);
  redirect(getInquiryPathForRole(viewer.role, id));
}

