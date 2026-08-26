import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { AdminHeader } from '@/components/admin/AdminHeader';


interface ExploreEvent {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  city: string;
  event_date: string;
  image_url: string | null;
  external_url: string | null;
  is_active: boolean;
}

const AdminThisWeek = () => {
  const [events, setEvents] = useState<ExploreEvent[]>([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [city, setCity] = useState("Madison, WI");
  const [eventDate, setEventDate] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [externalUrl, setExternalUrl] = useState("");

  const [submitting, setSubmitting] = useState(false);

  const loadEvents = async () => {
    const { data, error } = await supabase
      .from("explore_events")
      .select("*")
      .order("event_date", { ascending: true });

    if (error) {
      console.error("Could not load events:", error);
      toast.error("Could not load events");
      return;
    }

    setEvents((data ?? []) as ExploreEvent[]);
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleSubmit = async () => {
    if (!title.trim() || !eventDate) {
      toast.error("Event title and date are required");
      return;
    }

    setSubmitting(true);

    const { error } = await supabase
      .from("explore_events")
      .insert({
        title: title.trim(),
        description: description.trim() || null,
        location: location.trim() || null,
        city,
        event_date: new Date(eventDate).toISOString(),
        image_url: imageUrl.trim() || null,
        external_url: externalUrl.trim() || null,
        is_active: true,
      });

    setSubmitting(false);

    if (error) {
      console.error("Could not create event:", error);
      toast.error("Could not create event");
      return;
    }

    toast.success("Event published!");

    setTitle("");
    setDescription("");
    setLocation("");
    setEventDate("");
    setImageUrl("");
    setExternalUrl("");

    await loadEvents();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminHeader />
  
      <div className="px-6 py-8">
        <div className="mx-auto max-w-4xl">

        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-purple-600">
            Explore
          </p>

          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            This Week
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Publish local events that appear in the Viralist Explore feed.
          </p>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">
            Add an event
          </h2>

          <div className="mt-5 grid gap-4 md:grid-cols-2">

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Event title"
              className="h-12 rounded-xl border border-gray-200 px-4 outline-none focus:ring-2 focus:ring-purple-200"
            />

            <input
              type="datetime-local"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="h-12 rounded-xl border border-gray-200 px-4 outline-none focus:ring-2 focus:ring-purple-200"
            />

            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location"
              className="h-12 rounded-xl border border-gray-200 px-4 outline-none focus:ring-2 focus:ring-purple-200"
            />

            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City"
              className="h-12 rounded-xl border border-gray-200 px-4 outline-none focus:ring-2 focus:ring-purple-200"
            />

            <input
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Image URL (optional)"
              className="h-12 rounded-xl border border-gray-200 px-4 outline-none focus:ring-2 focus:ring-purple-200"
            />

            <input
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder="Event link (optional)"
              className="h-12 rounded-xl border border-gray-200 px-4 outline-none focus:ring-2 focus:ring-purple-200"
            />
          </div>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Event description"
            rows={4}
            className="mt-4 w-full rounded-xl border border-gray-200 p-4 outline-none resize-none focus:ring-2 focus:ring-purple-200"
          />

          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="
              mt-5
              w-full
              rounded-xl
              bg-gradient-to-r
              from-purple-600
              via-pink-500
              to-orange-400
              py-3
              font-semibold
              text-white
              disabled:opacity-50
            "
          >
            {submitting ? "Publishing..." : "Publish Event"}
          </button>
        </div>

        <div className="mt-8">
          <h2 className="text-lg font-bold text-gray-900">
            Published events
          </h2>

          <div className="mt-4 space-y-3">
            {events.length === 0 ? (
              <div className="rounded-2xl bg-white p-5 text-sm text-gray-500">
                No events yet.
              </div>
            ) : (
              events.map((event) => (
                <div
                  key={event.id}
                  className="rounded-2xl bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-gray-900">
                        {event.title}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        {new Date(event.event_date).toLocaleString()}
                      </p>

                      {event.location && (
                        <p className="mt-1 text-sm text-gray-500">
                          📍 {event.location}
                        </p>
                      )}
                    </div>

                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        event.is_active
                          ? "bg-green-50 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {event.is_active ? "Active" : "Hidden"}
                    </span>
                  </div>

                  {event.description && (
                    <p className="mt-3 text-sm text-gray-600">
                      {event.description}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

      </div>
      </div>
    </div>
  );
};

export default AdminThisWeek;