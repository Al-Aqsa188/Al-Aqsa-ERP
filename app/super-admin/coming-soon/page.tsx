"use client";

import DashboardLayout from "@/components/layout/dashboard-layout";
import { Construction } from "lucide-react";
import Link from "next/link";

export default function ComingSoon() {
  return (
    <DashboardLayout>
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 rounded-xl border border-[#E5EBE5] bg-white p-10 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FBF3E4] text-[#D19A32]">
          <Construction size={30} />
        </div>
        <h2 className="text-xl font-bold text-[#26372B]">
          Page Under Development
        </h2>
        <p className="max-w-sm text-sm text-[#849187]">
          Ye module jald hi available hoga. Filhal dashboard aur baqi active
          pages use karein.
        </p>
        <Link
          href="/super-admin"
          className="mt-2 rounded-lg bg-[#176B3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#12582F]"
        >
          Go to Dashboard
        </Link>
      </div>
    </DashboardLayout>
  );
}