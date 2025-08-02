import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { toast } from "sonner";

export function ProfileSetup() {
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    category: "Household" as const,
    location: "",
  });
  
  const createProfile = useMutation(api.users.createOrUpdateProfile);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.fullName.trim()) {
      toast.error("Please enter your full name");
      return;
    }

    setIsSubmitting(true);
    try {
      await createProfile({
        fullName: formData.fullName.trim(),
        phone: formData.phone.trim() || undefined,
        category: formData.category,
        location: formData.location.trim() || undefined,
      });
      toast.success("Profile created successfully!");
    } catch (error) {
      toast.error("Failed to create profile. Please try again.");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="phone-container max-w-md w-full">
        <div className="decorative-elements">
          <div className="star star-1">✨</div>
          <div className="star star-2">🌟</div>
          <div className="star star-3">⭐</div>
          <div className="star star-4">✨</div>
        </div>
        
        <div className="welcome-section">
          <div className="w-24 h-24 mx-auto bg-gradient-to-br from-green-100 to-green-200 rounded-3xl flex items-center justify-center mb-6 shadow-lg">
            <span className="text-3xl">👤</span>
          </div>
          <h2 className="welcome-title text-2xl">Complete Your Profile</h2>
          <p className="welcome-text">
            Please provide some information to get started with Ecomeal
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="form-floating">
            <input
              type="text"
              id="fullName"
              required
              value={formData.fullName}
              onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
              className="form-control w-full"
              placeholder="Enter your full name"
            />
            <label htmlFor="fullName" className="text-sm font-medium text-gray-700">
              Full Name *
            </label>
          </div>

          <div className="form-floating">
            <input
              type="tel"
              id="phone"
              value={formData.phone}
              onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
              className="form-control w-full"
              placeholder="Enter your phone number"
            />
            <label htmlFor="phone" className="text-sm font-medium text-gray-700">
              Phone Number
            </label>
          </div>

          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
              Category *
            </label>
            <select
              id="category"
              required
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ 
                ...prev, 
                category: e.target.value as typeof formData.category 
              }))}
              className="form-select w-full"
            >
              <option value="Farmer">🌾 Farmer</option>
              <option value="Restaurant">🍽️ Restaurant</option>
              <option value="Household">🏠 Household</option>
              <option value="University Restaurant">🎓 University Restaurant</option>
              <option value="Biogas Plant">⚡ Biogas Plant</option>
            </select>
          </div>

          <div className="form-floating">
            <input
              type="text"
              id="location"
              value={formData.location}
              onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
              className="form-control w-full"
              placeholder="e.g., Alger, Béjaia, Djelfa"
            />
            <label htmlFor="location" className="text-sm font-medium text-gray-700">
              Location
            </label>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary-green w-full"
          >
            {isSubmitting ? "Creating Profile..." : "Complete Profile"}
          </button>
        </form>
      </div>
    </div>
  );
}
