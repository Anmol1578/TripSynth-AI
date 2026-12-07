import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import BrandMark from "../components/BrandMark";

const QUICK_IDEAS = [
  {
    label: "Tokyo & Kyoto · 5d",
    title: "Tokyo & Kyoto Cultural Escape",
    prompt:
      "5-day trip split between Tokyo and Kyoto: specialty coffee, temples at dawn, Tsukiji street food, a day trip to Arashiyama, and hidden izakayas.",
  },
  {
    label: "Amalfi Coast · 4d",
    title: "Amalfi Coast & Capri",
    prompt:
      "4-day coastal itinerary from Positano to Ravello and Capri: cliffside walks, boat charter, lemon grove lunch, and sunset aperitivo spots.",
  },
  {
    label: "Swiss Alps · 6d",
    title: "Swiss Alps Scenic Rail",
    prompt:
      "6-day scenic train journey from Zurich to Lucerne, Interlaken, and Zermatt with alpine ridge hikes, lake cruises, and mountain cafés.",
  },
  {
    label: "Lisbon · 3d",
    title: "Lisbon Weekend",
    prompt:
      "3-day food and architecture weekend in Lisbon: Alfama viewpoints, Pastéis de Belém, Sintra day trip, and Time Out Market.",
  },
];

const Dashboard = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const [itineraries, setItineraries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [validationError, setValidationError] = useState("");

  // Mode: "prompt" | "upload"
  const [plannerMode, setPlannerMode] = useState("prompt");
  const [tripTitle, setTripTitle] = useState("");
  const [aiPrompt, setAiPrompt] = useState("");
  const [file, setFile] = useState(null);
  const [isDragActive, setIsDragActive] = useState(false);

  // Search & Sort
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    const fetchUserTrips = async () => {
      try {
        setLoading(true);
        const response = await API.get("/itinerary/history");
        const data =
          response.data.itineraries ||
          response.data.history ||
          response.data.data ||
          [];
        setItineraries(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error retrieving dashboard itineraries:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUserTrips();
  }, []);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      setValidationError("");
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setValidationError("");
    }
  };

  const handleExecuteFileParsing = async (e) => {
    e.preventDefault();
    if (!file) {
      setValidationError("Please choose or drop a PDF or image booking file.");
      return;
    }

    try {
      setUploading(true);
      setValidationError("");

      const formData = new FormData();
      formData.append("document", file);
      formData.append("title", tripTitle.trim() || "Imported Trip");

      const response = await API.post("/itinerary/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const savedData = response.data.itinerary || response.data;
      if (savedData && savedData.shareToken) {
        navigate(`/itinerary/share/${savedData.shareToken}`);
      } else {
        window.location.reload();
      }
    } catch (err) {
      console.error("Document Pipeline Error:", err);
      setValidationError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Could not extract itinerary from that file.",
      );
    } finally {
      setUploading(false);
    }
  };

  const handleExecutePromptSynthesis = async (e) => {
    e.preventDefault();
    if (!aiPrompt.trim()) {
      setValidationError(
        "Describe where you want to go or pick a trip idea below.",
      );
      return;
    }

    try {
      setUploading(true);
      setValidationError("");

      const response = await API.post("/itinerary/generate-prompt", {
        title: tripTitle.trim() || "Custom Trip",
        prompt: aiPrompt.trim(),
      });

      const savedData = response.data.itinerary || response.data;
      if (savedData && savedData.shareToken) {
        navigate(`/itinerary/share/${savedData.shareToken}`);
      } else {
        window.location.reload();
      }
    } catch (err) {
      console.error("AI Generation Engine Failure:", err);
      setValidationError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Failed to generate itinerary. Please try again.",
      );
    } finally {
      setUploading(false);
    }
  };

  // Metrics
  const totalTrips = itineraries.length;
  const totalDaysMapped = itineraries.reduce((sum, item) => {
    const plan = item.structuredPlan || item;
    const dayCount =
      plan.days?.length ||
      (plan.itinerary && typeof plan.itinerary === "object"
        ? Object.keys(plan.itinerary).length
        : 0);
    return sum + (Number(dayCount) || 0);
  }, 0);

  const extractedVouchers = itineraries.filter((item) => {
    const plan = item.structuredPlan || item;
    const details =
      item.extractedDetails || plan.extractedDetails || plan.ticketInfo || {};
    const confirmation =
      details.confirmationNumber ||
      details.pnr ||
      details.bookingReference ||
      details.ticketNumber;
    return !!(confirmation && confirmation !== "N/A");
  }).length;

  const filteredItineraries = itineraries
    .filter((item) => {
      const plan = item.structuredPlan || item;
      const details = item.extractedDetails || plan.extractedDetails || {};
      const titleMatch = (
        item.title ||
        plan.tripName ||
        "Untitled Trip"
      ).toLowerCase();
      const typeMatch = (details.type || "").toLowerCase();
      const confMatch = (details.confirmationNumber || "").toLowerCase();
      const searchLower = searchTerm.toLowerCase();

      return (
        titleMatch.includes(searchLower) ||
        typeMatch.includes(searchLower) ||
        confMatch.includes(searchLower)
      );
    })
    .sort((a, b) => {
      if (sortBy === "newest") {
        return (
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
        );
      }
      if (sortBy === "oldest") {
        return (
          new Date(a.createdAt || 0) -
          new Date(b.createdAt || 0)
        );
      }
      return 0;
    });

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#18181B]">
      {/* Calm Generation Overlay */}
      {uploading && (
        <div className="fixed inset-0 bg-[#FAF9F6]/85 backdrop-blur-md z-50 flex items-center justify-center p-6">
          <div className="bg-white border border-[#E6E1D6] rounded-2xl p-8 max-w-sm w-full text-center shadow-[0_20px_50px_-15px_rgba(24,24,27,0.12)] space-y-4">
            <div className="mx-auto h-10 w-10 rounded-full border-2 border-[#E4E4E7] border-t-[#0D6E6E] animate-spin" />
            <div className="space-y-1">
              <h3 className="font-serif text-2xl text-[#18181B]">
                Crafting your itinerary
              </h3>
              <p className="text-xs text-[#71717A] leading-relaxed">
                Organizing daily stops, timing, and packing essentials...
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-[#EAE6DD]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BrandMark size="sm" />
            <span className="font-semibold text-base tracking-tight text-[#18181B]">
              Wayfarer
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#E7E2D8] text-xs text-[#57534E]">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              <span className="truncate max-w-[180px]">
                {user?.name || user?.email || "Traveler"}
              </span>
            </div>
            <button
              onClick={logout}
              className="px-3 py-1.5 text-xs font-medium text-[#57534E] hover:text-[#18181B] bg-white hover:bg-[#F4F1EA] border border-[#E7E2D8] rounded-lg transition cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {/* Editorial Header + Compact Stats */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#EAE6DD]">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0D6E6E]">
              Trip Studio
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#18181B] tracking-tight">
              Where are you heading next{user?.name ? `, ${user.name.split(" ")[0]}` : ""}?
            </h1>
            <p className="text-sm text-[#71717A]">
              Generate a tailored day-by-day plan or turn a booking confirmation into a clean itinerary.
            </p>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <div className="bg-white border border-[#E7E2D8] rounded-xl px-4 py-2.5 min-w-[92px]">
              <p className="text-[11px] font-medium text-[#71717A]">Trips</p>
              <p className="text-lg font-semibold text-[#18181B] mt-0.5">
                {totalTrips}
              </p>
            </div>
            <div className="bg-white border border-[#E7E2D8] rounded-xl px-4 py-2.5 min-w-[92px]">
              <p className="text-[11px] font-medium text-[#71717A]">Days</p>
              <p className="text-lg font-semibold text-[#18181B] mt-0.5">
                {totalDaysMapped}
              </p>
            </div>
            <div className="bg-white border border-[#E7E2D8] rounded-xl px-4 py-2.5 min-w-[92px]">
              <p className="text-[11px] font-medium text-[#71717A]">Bookings</p>
              <p className="text-lg font-semibold text-[#18181B] mt-0.5">
                {extractedVouchers}
              </p>
            </div>
          </div>
        </section>

        {/* Main 2-Column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Unified Trip Creator */}
          <section className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-[#E6E1D6] rounded-2xl p-5 sm:p-6 shadow-[0_6px_24px_-12px_rgba(24,24,27,0.06)] space-y-5">
            {/* Segmented Control */}
            <div className="grid grid-cols-2 p-1 bg-[#F4F1EA] rounded-xl border border-[#EAE5DC]">
              <button
                type="button"
                onClick={() => {
                  setPlannerMode("prompt");
                  setValidationError("");
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition cursor-pointer ${
                  plannerMode === "prompt"
                    ? "bg-white text-[#18181B] shadow-xs"
                    : "text-[#71717A] hover:text-[#18181B]"
                }`}
              >
                Describe a trip
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlannerMode("upload");
                  setValidationError("");
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition cursor-pointer ${
                  plannerMode === "upload"
                    ? "bg-white text-[#18181B] shadow-xs"
                    : "text-[#71717A] hover:text-[#18181B]"
                }`}
              >
                Upload booking
              </button>
            </div>

            {validationError && (
              <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]">
                {validationError}
              </div>
            )}

            {plannerMode === "prompt" ? (
              <form
                onSubmit={handleExecutePromptSynthesis}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#3F3F46]">
                    Trip title
                  </label>
                  <input
                    type="text"
                    value={tripTitle}
                    onChange={(e) => setTripTitle(e.target.value)}
                    placeholder="e.g., Autumn in Kyoto"
                    className="w-full rounded-xl bg-[#FAF9F6] border border-[#E4E4E7] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:bg-white focus:border-[#0D6E6E] focus:ring-2 focus:ring-[#0D6E6E]/10 transition"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#3F3F46]">
                    What kind of trip are you planning?
                  </label>
                  <textarea
                    rows={4}
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="5 days in Kyoto and Osaka, slow mornings, specialty coffee, local food markets, and one day trip..."
                    className="w-full rounded-xl bg-[#FAF9F6] border border-[#E4E4E7] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:bg-white focus:border-[#0D6E6E] focus:ring-2 focus:ring-[#0D6E6E]/10 transition resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-medium text-[#71717A]">
                    Quick ideas
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_IDEAS.map((idea) => (
                      <button
                        key={idea.label}
                        type="button"
                        onClick={() => {
                          setTripTitle(idea.title);
                          setAiPrompt(idea.prompt);
                          setValidationError("");
                        }}
                        className="px-2.5 py-1 rounded-full bg-[#FAF9F6] hover:bg-[#F2EFE9] border border-[#E6E1D6] text-[11px] font-medium text-[#3F3F46] transition cursor-pointer"
                      >
                        {idea.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={uploading || !aiPrompt.trim()}
                  className="w-full rounded-xl bg-[#0D6E6E] hover:bg-[#095757] disabled:opacity-50 text-white font-semibold text-sm py-2.5 px-4 transition shadow-xs cursor-pointer disabled:cursor-not-allowed"
                >
                  Generate itinerary
                </button>
              </form>
            ) : (
              <form onSubmit={handleExecuteFileParsing} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#3F3F46]">
                    Trip title (optional)
                  </label>
                  <input
                    type="text"
                    value={tripTitle}
                    onChange={(e) => setTripTitle(e.target.value)}
                    placeholder="e.g., Lisbon Flight & Hotel"
                    className="w-full rounded-xl bg-[#FAF9F6] border border-[#E4E4E7] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:bg-white focus:border-[#0D6E6E] focus:ring-2 focus:ring-[#0D6E6E]/10 transition"
                  />
                </div>

                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  className={`relative rounded-xl border-2 border-dashed p-6 text-center transition cursor-pointer ${
                    isDragActive
                      ? "border-[#0D6E6E] bg-[#0D6E6E]/5"
                      : file
                        ? "border-[#0D6E6E]/50 bg-[#F0FDF4]/60"
                        : "border-[#E4E4E7] hover:border-[#D4D4D8] bg-[#FAF9F6]"
                  }`}
                >
                  <input
                    type="file"
                    id="dashboard-file-input"
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    onChange={handleFileChange}
                    accept=".pdf,image/*"
                  />
                  <div className="space-y-1.5 pointer-events-none">
                    <div className="mx-auto h-10 w-10 rounded-full bg-white border border-[#E6E1D6] flex items-center justify-center text-[#0D6E6E]">
                      <svg
                        className="w-5 h-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                    </div>
                    <p className="text-xs font-semibold text-[#18181B]">
                      {file ? file.name : "Drop flight or hotel PDF / image"}
                    </p>
                    <p className="text-[11px] text-[#71717A]">
                      {file
                        ? `${(file.size / 1024 / 1024).toFixed(2)} MB · Ready to extract`
                        : "PDF, PNG, or JPG up to 5 MB"}
                    </p>
                  </div>

                  {file && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setFile(null);
                      }}
                      className="absolute top-2.5 right-2.5 text-[11px] font-medium bg-white border border-[#E4E4E7] hover:border-[#FCA5A5] hover:text-[#B91C1C] text-[#52525B] px-2 py-0.5 rounded-md cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={uploading || !file}
                  className="w-full rounded-xl bg-[#0D6E6E] hover:bg-[#095757] disabled:opacity-50 text-white font-semibold text-sm py-2.5 px-4 transition shadow-xs cursor-pointer disabled:cursor-not-allowed"
                >
                  Extract &amp; build itinerary
                </button>
              </form>
            )}
          </section>

          {/* Right: Saved Trips */}
          <section className="lg:col-span-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-[#18181B]">
                Your itineraries
                <span className="ml-2 text-xs font-normal text-[#71717A]">
                  ({filteredItineraries.length})
                </span>
              </h2>

              <div className="flex items-center gap-2.5">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search trips or codes..."
                  className="w-full sm:w-52 rounded-xl bg-white border border-[#E4E4E7] px-3 py-1.5 text-xs text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#0D6E6E] transition"
                />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-xl bg-white border border-[#E4E4E7] px-3 py-1.5 text-xs font-medium text-[#3F3F46] focus:outline-none focus:border-[#0D6E6E] cursor-pointer"
                >
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-40 rounded-2xl bg-white border border-[#EAE6DD] p-5 animate-pulse space-y-3"
                  >
                    <div className="h-3 w-20 bg-[#F2EFE9] rounded" />
                    <div className="h-5 w-3/4 bg-[#F2EFE9] rounded" />
                    <div className="h-3 w-1/2 bg-[#F2EFE9] rounded" />
                  </div>
                ))}
              </div>
            ) : filteredItineraries.length === 0 ? (
              <div className="bg-white border border-dashed border-[#DFD9CE] rounded-2xl p-10 text-center space-y-2">
                <p className="font-serif text-2xl text-[#18181B]">
                  {searchTerm ? "No matching trips" : "No trips planned yet"}
                </p>
                <p className="text-xs text-[#71717A] max-w-xs mx-auto leading-relaxed">
                  {searchTerm
                    ? "Try clearing your search filter."
                    : "Use the studio on the left to generate your first itinerary or upload a booking confirmation."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredItineraries.map((item) => {
                  const plan = item.structuredPlan || item;
                  const details =
                    item.extractedDetails || plan.extractedDetails || {};
                  const title = item.title || plan.tripName || "Untitled Trip";
                  const daysCount = plan.days?.length || 0;
                  const duration =
                    plan.duration ||
                    (daysCount ? `${daysCount} Days` : "Flexible");
                  const confirmation =
                    details.confirmationNumber &&
                    details.confirmationNumber !== "N/A"
                      ? details.confirmationNumber
                      : null;
                  const createdLabel = item.createdAt
                    ? new Date(item.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })
                    : "";

                  return (
                    <button
                      key={item._id || item.shareToken}
                      type="button"
                      onClick={() =>
                        navigate(`/itinerary/share/${item.shareToken}`)
                      }
                      className="group text-left bg-white hover:border-[#0D6E6E]/50 border border-[#E6E1D6] rounded-2xl p-5 transition-all hover:shadow-[0_12px_30px_-14px_rgba(13,110,110,0.18)] flex flex-col justify-between gap-4 cursor-pointer"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FAF9F6] border border-[#E7E2D8] text-[11px] font-medium text-[#57534E]">
                            {duration}
                          </span>
                          {confirmation && (
                            <span className="font-mono text-[11px] text-[#0D6E6E] bg-[#0D6E6E]/8 px-2 py-0.5 rounded-md">
                              {confirmation}
                            </span>
                          )}
                        </div>
                        <h3 className="font-serif text-xl text-[#18181B] group-hover:text-[#0D6E6E] transition-colors line-clamp-2">
                          {title}
                        </h3>
                      </div>

                      <div className="pt-3 border-t border-[#F4F1EA] flex items-center justify-between text-xs text-[#71717A]">
                        <span>
                          {daysCount} {daysCount === 1 ? "day" : "days"}
                          {createdLabel ? ` · ${createdLabel}` : ""}
                        </span>
                        <span className="font-medium text-[#18181B] group-hover:text-[#0D6E6E] flex items-center gap-1">
                          Open
                          <span aria-hidden="true">→</span>
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
