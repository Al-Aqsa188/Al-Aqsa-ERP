import Link from "next/link";
import { FileQuestion, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F9F6] p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#E5EBE5] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FBF3E4] text-[#D19A32]">
          <FileQuestion size={32} />
        </div>
        <h1 className="mt-5 text-6xl font-bold text-[#26372B]">404</h1>
        <h2 className="mt-2 text-lg font-semibold text-[#26372B]">Page not found</h2>
        <p className="mt-1 text-sm text-[#849187]">
          The page you're looking for doesn't exist or may have been moved.
        </p>
        <Link href="/super-admin" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#176B3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#12582F]">
          <Home size={16} /> Go to Dashboard
        </Link>
      </div>
    </div>
  );
}