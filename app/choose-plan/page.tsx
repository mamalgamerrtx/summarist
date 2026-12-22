"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AiFillFileText } from "react-icons/ai";
import { BsChevronDown } from "react-icons/bs";
import { FaHandshake } from "react-icons/fa";
import { RiPlantFill } from "react-icons/ri";
import Footer from "@/components/home/Footer";
import { auth } from "@/lib/firebase";
import { type Billing, PLANS } from "@/lib/plans";
import { startCheckout } from "@/lib/subscription";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { openModal } from "@/redux/modalSlice";

const FAQS = [
  {
    q: "How does the free 7-day trial work?",
    a: "Start your free 7-day trial with the Premium Plus Yearly plan. You won't be charged until the trial ends, and you can cancel any time before then without paying anything.",
  },
  {
    q: "Can I switch subscriptions from monthly to yearly, or yearly to monthly?",
    a: "You can't switch to a monthly plan while a yearly plan is active. You can move from monthly to yearly once your current month ends.",
  },
  {
    q: "What's included in the Premium plan?",
    a: "Premium unlocks every book summary in the library, with both text and audio, so you can read or listen to anything at your own pace.",
  },
  {
    q: "Can I cancel during my trial or subscription?",
    a: "Yes. If you cancel before your trial ends you won't be charged. After cancelling you keep access to the free summaries.",
  },
];

export default function ChoosePlanPage() {
  const dispatch = useAppDispatch();
  const {
    uid,
    plan: currentPlan,
    loading: userLoading,
  } = useAppSelector((s) => s.user);
  const [billing, setBilling] = useState<Billing>("yearly");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selected = PLANS[billing];
  const alreadyPremium = !!uid && currentPlan !== "basic";

  const handleCheckout = async () => {
    if (userLoading) return;
    const user = auth.currentUser;
    if (!uid || !user) return dispatch(openModal());
    setRedirecting(true);
    setError(null);
    try {
      window.location.href = await startCheckout(user, billing);
      // Keep the spinner until the browser leaves for Stripe.
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't start checkout.");
      setRedirecting(false);
    }
  };

  return (
    <div className="plan">
      <div className="plan__header--wrapper">
        <div className="plan__header">
          <h1 className="plan__title">
            Get unlimited access to many amazing books to read
          </h1>
          <div className="plan__sub--title">
            Turn ordinary moments into amazing learning opportunities
          </div>
          <figure className="plan__img--mask">
            <Image
              src="/assets/pricing-top.png"
              alt=""
              width={860}
              height={722}
              priority
            />
          </figure>
        </div>
      </div>

      <div className="row">
        <div className="container">
          <div className="plan__features--wrapper">
            <div className="plan__features">
              <figure className="plan__features--icon">
                <AiFillFileText />
              </figure>
              <div className="plan__features--text">
                <b>Key ideas in few min</b> with many books to read
              </div>
            </div>
            <div className="plan__features">
              <figure className="plan__features--icon">
                <RiPlantFill />
              </figure>
              <div className="plan__features--text">
                <b>3 million</b> people growing with Summarist everyday
              </div>
            </div>
            <div className="plan__features">
              <figure className="plan__features--icon">
                <FaHandshake />
              </figure>
              <div className="plan__features--text">
                <b>Precise recommendations</b> collections curated by experts
              </div>
            </div>
          </div>

          <h2 className="section__title">Choose the plan that fits you</h2>

          <PlanCard
            billing="yearly"
            active={billing === "yearly"}
            onSelect={setBilling}
          />
          <div className="plan__card--separator">
            <div className="plan__separator">or</div>
          </div>
          <PlanCard
            billing="monthly"
            active={billing === "monthly"}
            onSelect={setBilling}
          />

          <div className="plan__card--cta">
            {alreadyPremium ? (
              <>
                <Link className="btn plan__cta--btn" href="/for-you">
                  You&apos;re already Premium: start reading
                </Link>
                <div className="plan__disclaimer">
                  Your account has an active subscription.
                </div>
              </>
            ) : (
              <>
                <button
                  className="btn plan__cta--btn"
                  onClick={handleCheckout}
                  disabled={redirecting || userLoading}
                >
                  {redirecting ? (
                    <span className="auth__spinner" aria-label="Loading" />
                  ) : (
                    selected.cta
                  )}
                </button>
                {error && <div className="plan__error">{error}</div>}
                <div className="plan__disclaimer">{selected.disclaimer}</div>
              </>
            )}
          </div>

          <div className="faq__wrapper">
            {FAQS.map((faq, i) => {
              const open = openFaq === i;
              return (
                <div className="accordion__card" key={faq.q}>
                  <button
                    className="accordion__header"
                    onClick={() => setOpenFaq(open ? null : i)}
                    aria-expanded={open}
                  >
                    <span className="accordion__title">{faq.q}</span>
                    <BsChevronDown
                      className={`accordion__icon${open ? " accordion__icon--open" : ""}`}
                    />
                  </button>
                  <div
                    className={`accordion__collapse${open ? " accordion__collapse--open" : ""}`}
                  >
                    <div className="accordion__body">{faq.a}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

function PlanCard({
  billing,
  active,
  onSelect,
}: {
  billing: Billing;
  active: boolean;
  onSelect: (b: Billing) => void;
}) {
  const plan = PLANS[billing];
  return (
    <button
      type="button"
      className={`plan__card${active ? " plan__card--active" : ""}`}
      onClick={() => onSelect(billing)}
      aria-pressed={active}
    >
      <div className="plan__card--circle">
        {active && <div className="plan__card--dot" />}
      </div>
      <div className="plan__card--content">
        <div className="plan__card--title">{plan.title}</div>
        <div className="plan__card--price">{plan.priceLabel}</div>
        <div className="plan__card--text">{plan.note}</div>
      </div>
    </button>
  );
}
