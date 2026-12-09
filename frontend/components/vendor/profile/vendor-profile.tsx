"use client";

import { type FormEvent, useEffect, useState } from "react";
import Breadcrumbs from "@/components/shared/bread-crumbs";
import type {
  VendorProfile as VendorProfileData,
  VendorPackage,
  VendorService,
} from "@/data/vendor-data";
import { createCustomerEnquiry, saveVendorToShortlist } from "@/lib/customer";
import { getCustomerProfileSession } from "@/lib/customer-session";
import type { PublicVendorDetail } from "@/lib/public-vendors";
import ReviewFormSection from "./review-form-section";
import AboutTab from "./tabs/about-tab";
import AvailabilityTab from "./tabs/availability-tab";
import PortfolioTab from "./tabs/portfolio-tab";
import ReviewsTab from "./tabs/review-tab";
import ServicesTab from "./tabs/service-tab";
import TabNav from "./service-tab-nav";
import type { VendorProfileTab } from "./service-tab-nav";
import VendorHeader from "./vendor-header";

type VendorProfileProps = {
  eventDate?: string;
  vendor: VendorProfileData | PublicVendorDetail;
};

export default function VendorProfile({ vendor, eventDate }: VendorProfileProps) {
  const [activeTab, setActiveTab] = useState<VendorProfileTab>(eventDate ? "Availability" : "About");
  const [reviews, setReviews] = useState(vendor.reviews);
  const [quoteService, setQuoteService] = useState<VendorService | null>(null);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [selectedPackageId, setSelectedPackageId] = useState("");
  const [quoteEventType, setQuoteEventType] = useState("");
  const [quoteEventDate, setQuoteEventDate] = useState("");
  const [quoteGuestCount, setQuoteGuestCount] = useState("");
  const [quoteLocation, setQuoteLocation] = useState("");
  const [quoteNeeds, setQuoteNeeds] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [enquirySent, setEnquirySent] = useState(false);
  const [isSubmittingQuote, setIsSubmittingQuote] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const resetQuoteFields = () => {
    setQuoteEventType("");
    setQuoteEventDate("");
    setQuoteGuestCount("");
    setQuoteLocation("");
    setQuoteNeeds("");
  };

  useEffect(() => {
    if (!enquirySent) return;

    const timeout = window.setTimeout(() => setEnquirySent(false), 2000);
    return () => window.clearTimeout(timeout);
  }, [enquirySent]);

  const openEnquiry = (service?: VendorService, date = eventDate ?? "") => {
    setQuoteService(service ?? null);
    setSelectedPackageId("");
    resetQuoteFields();
    setQuoteEventDate(date);
    setStatusMessage("");
    setEnquirySent(false);
    setIsQuoteModalOpen(true);
  };

  const closeEnquiry = () => {
    setStatusMessage("");
    setIsQuoteModalOpen(false);
  };

  const quotePackages = getQuotePackages(vendor, quoteService ?? undefined);
  const serviceIndex = vendor.services.findIndex((service) => service === quoteService);

  const selectedPackage = quotePackages.find(
    (packageItem) => getPackageValue(packageItem) === selectedPackageId
  );

  async function handleSaveVendor() {
    const session = getCustomerProfileSession();

    if (!session?.token) {
      setStatusMessage("Please login as a customer before shortlisting this vendor.");
      return;
    }

    try {
      await saveVendorToShortlist(String(vendor.id), session);
      setIsSaved(true);
      setStatusMessage("Vendor saved to your shortlist.");
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : "Unable to save vendor.");
    }
  }

  async function handleSubmitQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const session = getCustomerProfileSession();

    if (!session?.token) {
      setStatusMessage("Please log in as a customer before sending an enquiry.");
      return;
    }

    setIsSubmittingQuote(true);
    setStatusMessage("");

    try {
      const serviceLine = quoteService ? `Service: ${quoteService.title}` : `Vendor: ${vendor.name}`;
      const packageLine = selectedPackage ? `Package: ${selectedPackage.name}` : "Package: Custom quote";
      const enquiryMessage = [
        serviceLine,
        packageLine,
        `Event Type: ${formatQuoteValue(quoteEventType)}`,
        `Event Date: ${formatQuoteValue(quoteEventDate)}`,
        `Guest Count: ${formatQuoteValue(quoteGuestCount)}`,
        `Location: ${formatQuoteValue(quoteLocation)}`,
        `Requirements: ${formatQuoteValue(quoteNeeds)}`
      ].join("\n");

      await createCustomerEnquiry(
        {
          vendorId: String(vendor.id),
          packageId: selectedPackage?.id,
          packageName: selectedPackage?.name,
          requestedDate: quoteEventDate,
          message: enquiryMessage
        },
        session
      );
      setEnquirySent(true);
      setIsQuoteModalOpen(false);
      resetQuoteFields();
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : "Unable to send enquiry.");
    } finally {
      setIsSubmittingQuote(false);
    }
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case "About":
        return <AboutTab about={vendor.about} />;
      case "Services":
        return (
          <ServicesTab
            services={vendor.services}
            onSendEnquiry={openEnquiry}
          />
        );
      case "Portfolio":
        return <PortfolioTab images={vendor.portfolio} />;
      case "Reviews":
        return (
          <ReviewsTab reviews={reviews} />
        );
      case "Availability":
        return (
          <AvailabilityTab
            eventDate={eventDate}
            onSendEnquiry={(date) => openEnquiry(undefined, date)}
            statusByDate={vendor.availability}
            labelByDate={vendor.availabilityLabels}
          />
        );
      default:
        return null;
    }
  };

  return (
    <main className="bg-[#F9F8F4] px-5 py-10 lg:px-8">
      <div className="mx-auto flex max-w-[90%] flex-col gap-5">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Vendors", href: "/vendor" },
            { label: `${vendor.name} Vendor Profile` },
          ]}
        />

        <VendorHeader
          vendor={vendor}
          onSendEnquiry={() => openEnquiry()}
          onSaveVendor={handleSaveVendor}
          isSaved={isSaved}
        />

        {enquirySent && (
          <div role="status" className="fixed inset-x-4 bottom-4 z-[110] mx-auto w-fit max-w-[calc(100%-2rem)] rounded-lg bg-[#003224] px-4 py-3 text-sm font-semibold text-white shadow-lg">
            Your enquiry was sent to the vendor.
          </div>
        )}

        {statusMessage && !isQuoteModalOpen ? (
          <div
            className="rounded-[10px] border border-brand-line bg-white px-4 py-3 font-inter text-sm font-semibold text-[#003224]"
            aria-live="polite"
          >
            {statusMessage}
          </div>
        ) : null}

        <section className="overflow-hidden rounded-[10px] border border-brand-line bg-white">
          <TabNav activeTab={activeTab} onChange={setActiveTab} />
          {renderTabContent()}
        </section>

        <ReviewFormSection
          vendorId={String(vendor.id)}
          onReviewCreated={(review) =>
            setReviews((current) => [
              review,
              ...current.filter((item) => item.name !== review.name)
            ])
          }
        />
      </div>

      {isQuoteModalOpen ? (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 p-4 sm:p-6">
          <form
            onSubmit={handleSubmitQuote}
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-enquiry-title"
            className="flex max-h-full w-full max-w-xl flex-col overflow-hidden rounded-[12px] bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-brand-line px-5 py-4 sm:px-6">
              <div>
                <h2 id="booking-enquiry-title" className="font-pt-serif text-[28px] font-normal text-ink">
                  Send booking enquiry
                </h2>
                <p className="mt-1 font-inter text-sm text-muted">
                  {vendor.name}
                </p>
              </div>
              <button
                type="button"
                onClick={closeEnquiry}
                className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-brand-line font-inter text-xl text-ink"
                aria-label="Close enquiry form"
              >
                x
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
              <div className="grid gap-4">
                {statusMessage && <p role="status" className="text-sm text-ink">{statusMessage}</p>}
                {vendor.services.length > 0 && (
                  <label className="block">
                    <span className="font-inter text-sm font-semibold text-ink">Service</span>
                    <select
                      value={serviceIndex < 0 ? "" : String(serviceIndex)}
                      onChange={(event) => {
                        const index = event.target.value;
                        setQuoteService(index === "" ? null : vendor.services[Number(index)]);
                        setSelectedPackageId("");
                      }}
                      className="mt-2 h-12 w-full rounded-[8px] border border-brand-line bg-white px-3 font-inter text-sm text-ink outline-none focus:border-[#003224]"
                    >
                      <option value="">Any service</option>
                      {vendor.services.map((service, index) => (
                        <option key={service.id ?? index} value={String(index)}>{service.title}</option>
                      ))}
                    </select>
                  </label>
                )}

                <label className="block">
                  <span className="font-inter text-sm font-semibold text-ink">Package</span>
                  <select
                    value={selectedPackageId}
                    onChange={(event) => setSelectedPackageId(event.target.value)}
                    className="mt-2 h-12 w-full rounded-[8px] border border-brand-line bg-white px-3 font-inter text-sm text-ink outline-none focus:border-[#003224]"
                  >
                    <option value="">Custom quote</option>
                    {quotePackages.map((packageItem) => (
                      <option key={getPackageValue(packageItem)} value={getPackageValue(packageItem)}>
                        {packageItem.name} - {packageItem.price}
                      </option>
                    ))}
                  </select>
                </label>

                {selectedPackage ? (
                  <div className="rounded-[8px] bg-[#F9F8F4] p-3">
                    <p className="font-inter text-sm font-semibold text-[#003224]">
                      {selectedPackage.price}
                    </p>
                    <p className="mt-1 font-inter text-sm leading-6 text-muted">
                      {selectedPackage.description || "Package details available on request."}
                    </p>
                  </div>
                ) : null}

                <label className="block">
                  <span className="font-inter text-sm font-semibold text-ink">
                    Event Type
                  </span>
                  <input
                    type="text"
                    value={quoteEventType}
                    onChange={(event) => setQuoteEventType(event.target.value)}
                    placeholder="Wedding, birthday, corporate event"
                    className="mt-2 h-12 w-full rounded-[8px] border border-brand-line px-3 font-inter text-sm text-ink outline-none focus:border-[#003224]"
                  />
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="font-inter text-sm font-semibold text-ink">
                      Event Date
                    </span>
                    <input
                      type="date"
                      value={quoteEventDate}
                      required
                      onChange={(event) => setQuoteEventDate(event.target.value)}
                      className="mt-2 h-12 w-full rounded-[8px] border border-brand-line px-3 font-inter text-sm text-ink outline-none focus:border-[#003224]"
                    />
                  </label>

                  <label className="block">
                    <span className="font-inter text-sm font-semibold text-ink">
                      Guest Count
                    </span>
                    <input
                      type="text"
                      value={quoteGuestCount}
                      onChange={(event) => setQuoteGuestCount(event.target.value)}
                      placeholder="Example: 150 guests"
                      className="mt-2 h-12 w-full rounded-[8px] border border-brand-line px-3 font-inter text-sm text-ink outline-none focus:border-[#003224]"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="font-inter text-sm font-semibold text-ink">
                    Location
                  </span>
                  <input
                    type="text"
                    value={quoteLocation}
                    onChange={(event) => setQuoteLocation(event.target.value)}
                    placeholder="Event city or venue"
                    className="mt-2 h-12 w-full rounded-[8px] border border-brand-line px-3 font-inter text-sm text-ink outline-none focus:border-[#003224]"
                  />
                </label>

                <label className="block">
                  <span className="font-inter text-sm font-semibold text-ink">
                    What do you need?
                  </span>
                  <textarea
                    value={quoteNeeds}
                    onChange={(event) => setQuoteNeeds(event.target.value)}
                    minLength={3}
                    required
                    rows={4}
                    placeholder="Tell the vendor what you want included."
                    className="mt-2 w-full resize-none rounded-[8px] border border-brand-line px-3 py-3 font-inter text-sm text-ink outline-none focus:border-[#003224]"
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-brand-line px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
              <button
                type="button"
                onClick={closeEnquiry}
                className="rounded-[8px] border border-brand-line px-5 py-2.5 font-inter text-sm font-semibold text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmittingQuote}
                className="rounded-[8px] bg-[#003224] px-5 py-2.5 font-inter text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmittingQuote ? "Sending..." : "Send enquiry"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </main>
  );
}

function formatQuoteValue(value: string) {
  return value.trim().replace(/\s+/g, " ") || "Not provided";
}

function getQuotePackages(
  vendor: VendorProfileData | PublicVendorDetail,
  service?: VendorService
): VendorPackage[] {
  if (service?.packages?.length) {
    return service.packages;
  }

  if (service?.id) {
    return vendor.packages.filter(
      (packageItem) => packageItem.serviceId === service.id
    );
  }

  return vendor.packages;
}

function getPackageValue(packageItem: VendorPackage) {
  return packageItem.id ?? packageItem.name;
}
