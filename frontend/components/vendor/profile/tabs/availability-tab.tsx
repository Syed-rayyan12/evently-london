"use client";

import { useState } from "react";
import AvailabilityCalendar from "@/components/shared/availability";
import type { AvailabilityStatus } from "@/data/vendor-data";

type AvailabilityTabProps = {
  statusByDate: Record<string, AvailabilityStatus>;
  eventDate?: string;
  onSendEnquiry: (date: string) => void;
  labelByDate?: Record<string, string>;
};

export default function AvailabilityTab({ statusByDate, labelByDate = {}, eventDate, onSendEnquiry }: AvailabilityTabProps) {
  const [selectedDate, setSelectedDate] = useState(eventDate ?? "");
  const [visibleDate, setVisibleDate] = useState(() => eventDate ? new Date(eventDate + "T00:00:00") : new Date());

  const goToPreviousMonth = () => {
    setVisibleDate(
      (current) => new Date(current.getFullYear(), current.getMonth() - 1, 1),
    );
  };

  const goToNextMonth = () => {
    setVisibleDate(
      (current) => new Date(current.getFullYear(), current.getMonth() + 1, 1),
    );
  };

  return (
    <div className="space-y-4 p-6">
      <p className="text-sm text-gray-600">Availability is indicative. Send an enquiry to confirm your date with the vendor before booking.</p>
     
      <div className="rounded-[8px] border border-brand-line bg-white">
        <AvailabilityCalendar
          year={visibleDate.getFullYear()}
          month={visibleDate.getMonth()}
          statusByDate={statusByDate}
          labelByDate={labelByDate}
          selectedDateKey={selectedDate}
          onSelectDate={setSelectedDate}
          onPrevMonth={goToPreviousMonth}
          onNextMonth={goToNextMonth}
        />
      </div>
      <button type="button" onClick={() => onSendEnquiry(selectedDate)} className="rounded-lg bg-[#003224] px-4 py-2 text-sm text-white">
        Send booking enquiry
      </button>
    </div>
  );
}
