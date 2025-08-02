import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { toast } from "sonner";

export function FoodAdsList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  
  const ads = useQuery(api.foodAds.getAvailableAds, { limit: 20 });
  const searchResults = useQuery(
    api.foodAds.searchAds, 
    searchTerm.trim() ? { 
      searchTerm: searchTerm.trim(),
      location: selectedLocation || undefined 
    } : "skip"
  );
  
  const bookAd = useMutation(api.bookings.bookAd);
  const [bookingAdId, setBookingAdId] = useState<string | null>(null);

  const displayAds = searchTerm.trim() ? searchResults : ads;

  const handleBookAd = async (adId: string) => {
    setBookingAdId(adId);
    try {
      await bookAd({ adId: adId as any });
      toast.success("Food ad booked successfully! The publisher will be notified.");
    } catch (error: any) {
      toast.error(error.message || "Failed to book the ad");
    } finally {
      setBookingAdId(null);
    }
  };

  if (displayAds === undefined) {
    return (
      <div className="flex justify-center py-12">
        <div className="loading-spinner w-8 h-8"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Enhanced Search and Filters */}
      <div className="enhanced-card p-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">
          🍽️ Available Food
        </h2>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="🔍 Search for food..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-control w-full"
            />
          </div>
          <div className="sm:w-48">
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="form-select w-full"
            >
              <option value="">📍 All Locations</option>
              <option value="Alger">Alger</option>
              <option value="Béjaia">Béjaia</option>
              <option value="Djelfa">Djelfa</option>
              <option value="Oran">Oran</option>
              <option value="Constantine">Constantine</option>
            </select>
          </div>
        </div>
      </div>

      {/* Enhanced Ads Grid */}
      {displayAds.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-32 h-32 mx-auto bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mb-6 shadow-lg">
            <span className="text-4xl">🍽️</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-4">No food ads found</h3>
          <p className="text-gray-600 text-lg">
            {searchTerm ? "Try adjusting your search terms" : "Be the first to share food!"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {displayAds.map((ad) => (
            <div key={ad._id} className="enhanced-card overflow-hidden">
              {ad.imageUrl && (
                <div className="aspect-video w-full overflow-hidden">
                  <img
                    src={ad.imageUrl}
                    alt={ad.title}
                    className="w-full h-full object-cover transition-transform hover:scale-105"
                  />
                </div>
              )}
              
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-bold text-xl text-gray-900 line-clamp-2">{ad.title}</h3>
                  <span className={`status-badge status-${ad.status} ml-2`}>
                    {ad.status}
                  </span>
                </div>
                
                <p className="text-gray-600 mb-4 line-clamp-2">{ad.description}</p>
                
                <div className="space-y-3 text-sm text-gray-500 mb-6">
                  <div className="flex items-center">
                    <span className="mr-3 text-lg">📍</span>
                    <span className="font-medium">{ad.location}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="mr-3 text-lg">👤</span>
                    <span>{ad.publisherName} ({ad.publisherCategory})</span>
                  </div>
                  <div className="flex items-center">
                    <span className="mr-3 text-lg">🕒</span>
                    <span>{new Date(ad._creationTime).toLocaleDateString()}</span>
                  </div>
                  {ad.quantity && (
                    <div className="flex items-center">
                      <span className="mr-3 text-lg">📦</span>
                      <span className="font-medium">{ad.quantity}</span>
                    </div>
                  )}
                  {ad.expiryDate && (
                    <div className="flex items-center">
                      <span className="mr-3 text-lg">⏰</span>
                      <span className="font-medium">Best before: {new Date(ad.expiryDate).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
                
                <button
                  onClick={() => handleBookAd(ad._id)}
                  disabled={bookingAdId === ad._id}
                  className="btn-primary-green w-full"
                >
                  {bookingAdId === ad._id ? "Booking..." : "📞 Book Now"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
