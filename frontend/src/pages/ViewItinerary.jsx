import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import BrandMark from "../components/BrandMark";

const ViewItinerary = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [checkedItems, setCheckedItems] = useState({});

  useEffect(() => {
    const fetchSharedPlan = async () => {
      try {
        setLoading(true);
        const response = await API.get(`/itinerary/share/${token}`);
        const doc = response.data.itinerary || response.data;
        setItinerary(doc);

        const plan = doc?.structuredPlan || doc;
        if (Array.isArray(plan?.packingList)) {
          const initial = {};
          plan.packingList.forEach((entry, idx) => {
            initial[idx] = !!entry.isCompleted;
          });
          setCheckedItems(initial);
        }
      } catch (err) {
        console.error("Fetch share plan error:", err);
        setError(
          err.response?.data?.message ||
            "This itinerary link has expired or does not exist.",
        );
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchSharedPlan();
  }, [token]);

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const exportToPDF = () => {
    window.print();
  };

  const exportToICS = () => {
    if (!itinerary) return;
    const plan = itinerary.structuredPlan || itinerary;
    const daysArray = plan.days || [];
    const details = plan.extractedDetails || {};

    let baseDateStr = details.startDate
      ? details.startDate.replace(/[^0-9]/g, "")
      : "";
    if (baseDateStr.length !== 8) {
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, "0");
      const dd = String(today.getDate()).padStart(2, "0");
      baseDateStr = `${yyyy}${mm}${dd}`;
    }

    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//TripSynth//Travel Itinerary//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
    ];

    daysArray.forEach((day, dIdx) => {
      const currentEventDate = new Date(
        baseDateStr.substring(0, 4),
        parseInt(baseDateStr.substring(4, 6), 10) - 1,
        parseInt(baseDateStr.substring(6, 8), 10) + dIdx,
      );

      const yyyy = currentEventDate.getFullYear();
      const mm = String(currentEventDate.getMonth() + 1).padStart(2, "0");
      const dd = String(currentEventDate.getDate()).padStart(2, "0");
      const dateStamp = `${yyyy}${mm}${dd}`;

      day.activities?.forEach((act, aIdx) => {
        const summary = `${day.title || `Day ${dIdx + 1}`} - ${act.time || "Activity"}`;
        const description = (act.activity || "")
          .replace(/,/g, "\\,")
          .replace(/;/g, "\\;");

        icsContent.push("BEGIN:VEVENT");
        icsContent.push(`UID:${token}-${dIdx}-${aIdx}@tripsynth.app`);
        icsContent.push(`DTSTAMP:${dateStamp}T000000Z`);
        icsContent.push(`DTSTART;VALUE=DATE:${dateStamp}`);
        icsContent.push(`SUMMARY:${summary}`);
        icsContent.push(`DESCRIPTION:${description}`);
        icsContent.push("END:VEVENT");
      });
    });

    icsContent.push("END:VCALENDAR");

    const blob = new Blob([icsContent.join("\r\n")], {
      type: "text/calendar;charset=utf-8;",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);

    const filename = (itinerary.title || plan.tripName || "travel-plan")
      .toLowerCase()
      .replace(/\s+/g, "-");
    link.setAttribute("download", `${filename}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-6 space-y-3">
        <div className="h-9 w-9 rounded-full border-2 border-[#E4E4E7] border-t-[#0D6E6E] animate-spin" />
        <p className="text-xs font-medium text-[#71717A]">
          Loading itinerary...
        </p>
      </div>
    );
  }

  if (error || !itinerary) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <BrandMark />
        <div className="space-y-1">
          <h1 className="font-serif text-2xl text-[#18181B]">
            Itinerary not found
          </h1>
          <p className="text-xs text-[#71717A] max-w-xs mx-auto leading-relaxed">
            {error || "Unable to load this trip."}
          </p>
        </div>
        <button
          onClick={() => navigate("/dashboard")}
          className="px-4 py-2 rounded-xl bg-[#0D6E6E] hover:bg-[#095757] text-white text-xs font-semibold transition cursor-pointer"
        >
          Back to trips
        </button>
      </div>
    );
  }

  const plan = itinerary.structuredPlan || itinerary;
  const daysArray = plan.days || [];
  const packingList = plan.packingList || [];
  const details =
    itinerary.extractedDetails ||
    plan.extractedDetails ||
    plan.ticketInfo ||
    {};
  const hasVoucher =
    details.confirmationNumber && details.confirmationNumber !== "N/A";
  const tripTitle = itinerary.title || plan.tripName || "Your Trip";
  const completedCount = Object.values(checkedItems).filter(Boolean).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#18181B]">
      {/* Sticky Top Action Bar */}
      <Navbar
        rightContent={
          <div className="flex items-center justify-between w-full max-w-4xl ml-4">
            <button
              onClick={() => navigate("/dashboard")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534E] hover:text-[#18181B] transition cursor-pointer"
            >
              <span aria-hidden="true">←</span>
              <span>All trips</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyShareLink}
                className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#F4F1EA] border border-[#E7E2D8] text-xs font-medium text-[#18181B] transition cursor-pointer"
              >
                {copied ? "Link copied!" : "Copy share link"}
              </button>
              <button
                onClick={exportToICS}
                className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#F4F1EA] border border-[#E7E2D8] text-xs font-medium text-[#18181B] transition cursor-pointer"
              >
                Add to calendar (.ics)
              </button>
              <button
                onClick={exportToPDF}
                className="px-3.5 py-1.5 rounded-lg bg-[#0D6E6E] hover:bg-[#095757] text-white text-xs font-semibold transition cursor-pointer"
              >
                Print / PDF
              </button>
            </div>
          </div>
        }
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
        {/* Editorial Trip Header */}
        <section className="bg-white border border-[#E6E1D6] rounded-2xl p-6 sm:p-8 shadow-[0_6px_24px_-12px_rgba(24,24,27,0.06)] space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#0D6E6E]/10 text-[#0D6E6E] text-xs font-semibold">
              {plan.duration || `${daysArray.length} Days`}
            </span>
            {details.type && (
              <span className="px-3 py-1 rounded-full bg-[#FAF9F6] border border-[#E7E2D8] text-xs font-medium text-[#57534E]">
                {details.type}
              </span>
            )}
            {details.startDate && details.startDate !== "N/A" && (
              <span className="px-3 py-1 rounded-full bg-[#FAF9F6] border border-[#E7E2D8] text-xs font-medium text-[#57534E]">
                Starts {details.startDate}
              </span>
            )}
            {hasVoucher && (
              <span className="px-3 py-1 rounded-full bg-[#F0FDF4] border border-[#BBF7D0] font-mono text-xs font-medium text-[#166534]">
                Ref: {details.confirmationNumber}
              </span>
            )}
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl text-[#18181B] tracking-tight leading-[1.1]">
            {tripTitle}
          </h1>
        </section>

        {/* Two-column body: Day-by-day Timeline + Packing Checklist */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Day-by-Day Timeline */}
          <section className="lg:col-span-8 space-y-6">
            {daysArray.map((day, idx) => (
              <div
                key={day.dayNumber || idx}
                className="print-break-avoid bg-white border border-[#E6E1D6] rounded-2xl p-6 space-y-5"
              >
                <div className="flex items-baseline justify-between gap-4 border-b border-[#F4F1EA] pb-3.5">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0D6E6E]">
                      Day {day.dayNumber || idx + 1}
                    </p>
                    <h2 className="font-serif text-2xl text-[#18181B] mt-0.5">
                      {day.title}
                    </h2>
                  </div>
                  <span className="text-xs text-[#71717A] shrink-0">
                    {day.activities?.length || 0} stops
                  </span>
                </div>

                <div className="space-y-4">
                  {day.activities?.map((act, aIdx) => (
                    <div
                      key={aIdx}
                      className="flex items-start gap-4 group"
                    >
                      <span className="font-mono text-xs font-medium text-[#0D6E6E] bg-[#0D6E6E]/8 px-2.5 py-1 rounded-md shrink-0 mt-0.5 min-w-[72px] text-center">
                        {act.time || "Anytime"}
                      </span>
                      <p className="text-sm text-[#27272A] leading-relaxed">
                        {act.activity}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </section>

          {/* Packing Checklist Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            {packingList.length > 0 && (
              <div className="print-break-avoid bg-white border border-[#E6E1D6] rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#F4F1EA] pb-3">
                  <h2 className="text-sm font-semibold text-[#18181B]">
                    Packing checklist
                  </h2>
                  <span className="text-xs font-mono text-[#71717A]">
                    {completedCount}/{packingList.length}
                  </span>
                </div>

                <ul className="space-y-2.5">
                  {packingList.map((entry, idx) => {
                    const checked = !!checkedItems[idx];
                    return (
                      <li key={idx}>
                        <label className="flex items-start gap-2.5 cursor-pointer select-none group">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setCheckedItems((prev) => ({
                                ...prev,
                                [idx]: !prev[idx],
                              }))
                            }
                            className="mt-0.5 h-4 w-4 rounded border-[#D4D4D8] accent-[#0D6E6E] cursor-pointer"
                          />
                          <span
                            className={`text-sm leading-snug transition ${
                              checked
                                ? "line-through text-[#A1A1AA]"
                                : "text-[#27272A] group-hover:text-[#0D6E6E]"
                            }`}
                          >
                            {entry.item}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ViewItinerary;
