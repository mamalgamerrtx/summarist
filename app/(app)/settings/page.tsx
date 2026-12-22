"use client";

import Link from "next/link";
import LoginPrompt from "@/components/auth/LoginPrompt";
import { useAppSelector } from "@/redux/hooks";

export default function SettingsPage() {
  const { uid, email, plan, loading } = useAppSelector((s) => s.user);

  return (
    <div className="row">
      <div className="container">
        <h1 className="section__title page__title">Settings</h1>
        {loading ? (
          <>
            <SettingSkeleton />
            <SettingSkeleton />
          </>
        ) : !uid ? (
          <LoginPrompt text="Log in to your account to see your details." />
        ) : (
          <>
            <div className="setting__content">
              <div className="settings__sub--title">Your Subscription plan</div>
              <div className="settings__text">{plan}</div>
              {plan === "basic" && (
                <Link
                  className="btn settings__upgrade--btn"
                  href="/choose-plan"
                >
                  Upgrade to Premium
                </Link>
              )}
            </div>
            <div className="setting__content">
              <div className="settings__sub--title">Email</div>
              <div className="settings__text">{email}</div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function SettingSkeleton() {
  return (
    <div className="setting__content" aria-hidden="true">
      <div
        className="skeleton"
        style={{ width: 180, height: 20, marginBottom: 8 }}
      />
      <div className="skeleton" style={{ width: 220, height: 18 }} />
    </div>
  );
}
