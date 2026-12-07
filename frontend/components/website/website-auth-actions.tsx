"use client";

import Link from "next/link";
import { LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import type { SignupRole } from "@/lib/auth";
import { clearAdminSession, getAdminSession } from "@/lib/admin-session";
import { clearCustomerProfileSession, getCustomerProfileSession } from "@/lib/customer-session";
import {
  clearVendorProfileSession,
  getVendorProfileSession,
  hasApprovedVendorSession,
  hasCompletedVendorProfileSession,
} from "@/lib/vendor-session";
import { AccountLoginModal } from "./account-login-modal";
import { SignupModal } from "./signup-modal";

type WebsiteAuthActionsProps = {
  loginClassName: string;
  signupClassName: string;
  accountsMenuAbove?: boolean;
};

type ActiveSession = {
  label: string;
  href: string;
  clear: () => void;
};

function getActiveSessions(): ActiveSession[] {
  const sessions: ActiveSession[] = [];
  const admin = getAdminSession();

  if (admin?.role === "ADMIN" && admin.token) {
    sessions.push({
      label: "Admin Dashboard",
      href: "/admin-dashboard/approvals",
      clear: clearAdminSession
    });
  }

  const customer = getCustomerProfileSession();

  if (customer?.role === "CUSTOMER" && customer.id && customer.token) {
    sessions.push({
      label: "Customer Dashboard",
      href: "/customer-dashboard",
      clear: clearCustomerProfileSession
    });
  }

  const vendor = getVendorProfileSession();

  if (vendor?.role === "VENDOR" && vendor.id && vendor.token) {
    const hasCompletedProfile = hasCompletedVendorProfileSession(vendor);

    sessions.push({
      label: "Vendor Dashboard",
      href: !hasCompletedProfile
        ? "/vendor-dashboard/setup"
        : hasApprovedVendorSession(vendor)
          ? "/vendor-dashboard"
          : "/vendor-dashboard/pending-approval",
      clear: clearVendorProfileSession
    });
  }

  return sessions;
}

export function WebsiteAuthActions({
  loginClassName,
  signupClassName,
  accountsMenuAbove = false
}: WebsiteAuthActionsProps) {
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginRole, setLoginRole] = useState<SignupRole>("CUSTOMER");
  const [activeSessions, setActiveSessions] = useState<ActiveSession[]>([]);

  useEffect(() => {
    function syncSession() {
      setActiveSessions(getActiveSessions());
    }

    syncSession();
    window.addEventListener("storage", syncSession);
    window.addEventListener("pageshow", syncSession);
    window.addEventListener("focus", syncSession);
    window.addEventListener("evently.admin.updated", syncSession);
    window.addEventListener("evently.customer.updated", syncSession);
    window.addEventListener("evently.vendor.updated", syncSession);

    return () => {
      window.removeEventListener("storage", syncSession);
      window.removeEventListener("pageshow", syncSession);
      window.removeEventListener("focus", syncSession);
      window.removeEventListener("evently.admin.updated", syncSession);
      window.removeEventListener("evently.customer.updated", syncSession);
      window.removeEventListener("evently.vendor.updated", syncSession);
    };
  }, []);

  function openLogin(role: SignupRole) {
    setLoginRole(role);
    setLoginOpen(true);
  }

  return (
    <div className="flex items-center gap-2 justify-self-end">
      <AccountLoginModal
        buttonClassName={loginClassName}
        open={loginOpen}
        initialRole={loginRole}
        onOpenChange={setLoginOpen}
      />
      {activeSessions.length ? (
        <details className="relative">
          <summary className="flex h-11 cursor-pointer list-none items-center rounded-[10px] border border-brand-gold px-4">
            Accounts
          </summary>
          <ul
            className={`absolute right-0 z-50 w-64 rounded-[10px] border border-brand-gold bg-[#001B12] p-2 text-white shadow-lg ${accountsMenuAbove ? "bottom-full mb-2" : "mt-2"}`}
          >
            {activeSessions.map((session) => (
              <li key={session.label} className="flex items-center justify-between gap-2">
                <Link href={session.href} className="rounded-md px-3 py-2 hover:text-gold">
                  {session.label}
                </Link>
                <button
                  type="button"
                  aria-label={`Log out from ${session.label}`}
                  onClick={session.clear}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-md hover:text-gold"
                >
                  <LogOut className="h-5 w-5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </details>
      ) : (
        <SignupModal buttonClassName={signupClassName} onLoginRequest={openLogin} />
      )}
    </div>
  );
}
