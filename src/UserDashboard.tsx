import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { toast } from "sonner";

export function UserDashboard() {
  const [activeTab, setActiveTab] = useState<"myAds" | "myBookings" | "receivedBookings">("myAds");
  
  const userAds = useQuery(api.foodAds.getUserAds);
  const userBookings = useQuery(api.bookings.getUserBookings);
  const receivedBookings = useQuery(api.bookings.getPublisherBookings);
  
  const updateAdStatus = useMutation(api.foodAds.updateAdStatus);
  const updateBookingStatus = useMutation(api.bookings.updateBookingStatus);
  const deleteAd = useMutation(api.foodAds.deleteAd);

  const handleUpdateAdStatus = async (adId: string, status: "available" | "booked" | "completed") => {
    try {
      await updateAdStatus({ adId: adId as any, status });
      toast.success("Ad status updated successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to update ad status");
    }
  };

  const handleUpdateBookingStatus = async (bookingId: string, status: "pending" | "confirmed" | "completed" | "cancelled") => {
    try {
      await updateBookingStatus({ bookingId: bookingId as any, status });
      toast.success("Booking status updated successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to update booking status");
    }
  };

  const handleDeleteAd = async (adId: string) => {
    if (!confirm("Are you sure you want to delete this ad?")) return;
    
    try {
      await deleteAd({ adId: adId as any });
      toast.success("Ad deleted successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to delete ad");
    }
  };

  if (userAds === undefined || userBookings === undefined || receivedBookings === undefined) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">My Dashboard</h2>
        
        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab("myAds")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "myAds"
                  ? "border-green-500 text-green-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              My Ads ({userAds.length})
            </button>
            <button
              onClick={() => setActiveTab("myBookings")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "myBookings"
                  ? "border-green-500 text-green-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              My Bookings ({userBookings.length})
            </button>
            <button
              onClick={() => setActiveTab("receivedBookings")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "receivedBookings"
                  ? "border-green-500 text-green-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Received Bookings ({receivedBookings.length})
            </button>
          </nav>
        </div>

        {/* My Ads Tab */}
        {activeTab === "myAds" && (
          <div className="space-y-4">
            {userAds.length === 0 ? (
              <div className="text-center py-8">
                <span className="text-4xl mb-4 block">📝</span>
                <p className="text-gray-600">You haven't posted any ads yet</p>
              </div>
            ) : (
              userAds.map((ad) => (
                <div key={ad._id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-lg">{ad.title}</h3>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        ad.status === "available" ? "bg-green-100 text-green-800" :
                        ad.status === "booked" ? "bg-yellow-100 text-yellow-800" :
                        "bg-gray-100 text-gray-800"
                      }`}>
                        {ad.status}
                      </span>
                      <select
                        value={ad.status}
                        onChange={(e) => handleUpdateAdStatus(ad._id, e.target.value as any)}
                        className="text-xs border rounded px-2 py-1"
                      >
                        <option value="available">Available</option>
                        <option value="booked">Booked</option>
                        <option value="completed">Completed</option>
                      </select>
                      <button
                        onClick={() => handleDeleteAd(ad._id)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <p className="text-gray-600 mb-2">{ad.description}</p>
                  <div className="text-sm text-gray-500">
                    <span>📍 {ad.location}</span>
                    <span className="ml-4">🕒 {new Date(ad._creationTime).toLocaleDateString()}</span>
                    {ad.quantity && <span className="ml-4">📦 {ad.quantity}</span>}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* My Bookings Tab */}
        {activeTab === "myBookings" && (
          <div className="space-y-4">
            {userBookings.length === 0 ? (
              <div className="text-center py-8">
                <span className="text-4xl mb-4 block">📋</span>
                <p className="text-gray-600">You haven't made any bookings yet</p>
              </div>
            ) : (
              userBookings.map((booking) => (
                <div key={booking._id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-lg">{booking.ad?.title}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      booking.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                      booking.status === "confirmed" ? "bg-blue-100 text-blue-800" :
                      booking.status === "completed" ? "bg-green-100 text-green-800" :
                      "bg-red-100 text-red-800"
                    }`}>
                      {booking.status}
                    </span>
                  </div>
                  {booking.ad && (
                    <>
                      <p className="text-gray-600 mb-2">{booking.ad.description}</p>
                      <div className="text-sm text-gray-500 mb-3">
                        <span>📍 {booking.ad.location}</span>
                        <span className="ml-4">🕒 {new Date(booking._creationTime).toLocaleDateString()}</span>
                      </div>
                    </>
                  )}
                  {booking.status === "pending" && (
                    <button
                      onClick={() => handleUpdateBookingStatus(booking._id, "cancelled")}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Received Bookings Tab */}
        {activeTab === "receivedBookings" && (
          <div className="space-y-4">
            {receivedBookings.length === 0 ? (
              <div className="text-center py-8">
                <span className="text-4xl mb-4 block">📬</span>
                <p className="text-gray-600">No bookings received yet</p>
              </div>
            ) : (
              receivedBookings.map((booking) => (
                <div key={booking._id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-lg">{booking.ad?.title}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      booking.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                      booking.status === "confirmed" ? "bg-blue-100 text-blue-800" :
                      booking.status === "completed" ? "bg-green-100 text-green-800" :
                      "bg-red-100 text-red-800"
                    }`}>
                      {booking.status}
                    </span>
                  </div>
                  <div className="text-sm text-gray-600 mb-3">
                    <p><strong>Booked by:</strong> {booking.bookerName}</p>
                    {booking.bookerPhone && <p><strong>Phone:</strong> {booking.bookerPhone}</p>}
                    <p><strong>Booking Date:</strong> {new Date(booking._creationTime).toLocaleDateString()}</p>
                    {booking.notes && <p><strong>Notes:</strong> {booking.notes}</p>}
                  </div>
                  {booking.status === "pending" && (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleUpdateBookingStatus(booking._id, "confirmed")}
                        className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => handleUpdateBookingStatus(booking._id, "cancelled")}
                        className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                      >
                        Decline
                      </button>
                    </div>
                  )}
                  {booking.status === "confirmed" && (
                    <button
                      onClick={() => handleUpdateBookingStatus(booking._id, "completed")}
                      className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                    >
                      Mark as Completed
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
