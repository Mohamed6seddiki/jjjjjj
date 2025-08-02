import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignOutButton } from "./SignOutButton";
import { ProfileSetup } from "./ProfileSetup";
import { FoodAdsList } from "./FoodAdsList";
import { CreateAdModal } from "./CreateAdModal";
import { UserDashboard } from "./UserDashboard";
import { toast } from "sonner";

export function EcomealApp() {
  const [activeTab, setActiveTab] = useState<"home" | "dashboard" | "create">("home");
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  const userProfile = useQuery(api.users.getCurrentUserProfile);

  if (userProfile === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center hero-section">
        <div className="loading-spinner w-12 h-12"></div>
      </div>
    );
  }

  // إذا لم يكمل المستخدم ملفه الشخصي
  if (!userProfile?.profile) {
    return <ProfileSetup />;
  }

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #f8f9fa, #e9ecef)' }}>
      {/* Enhanced Navigation */}
      <nav className="enhanced-navbar sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <h1 className="text-2xl font-bold text-white flex items-center">
                🌱 Ecomeal
              </h1>
              
              <div className="hidden md:flex space-x-6">
                <button
                  onClick={() => setActiveTab("home")}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    activeTab === "home" 
                      ? "bg-white/20 text-white shadow-lg" 
                      : "text-white/80 hover:text-white hover:bg-white/10"
                  }`}
                >
                  Home
                </button>
                <button
                  onClick={() => setActiveTab("dashboard")}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    activeTab === "dashboard" 
                      ? "bg-white/20 text-white shadow-lg" 
                      : "text-white/80 hover:text-white hover:bg-white/10"
                  }`}
                >
                  My Dashboard
                </button>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowCreateModal(true)}
                className="btn-primary-green flex items-center space-x-2"
              >
                <span>➕</span>
                <span className="hidden sm:inline">Add Food Ad</span>
              </button>
              
              <div className="flex items-center space-x-2">
                <span className="text-sm text-white/80 hidden sm:inline">
                  {userProfile.profile.fullName}
                </span>
                <SignOutButton />
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "home" && (
          <div className="space-y-8">
            {/* Enhanced Hero Section */}
            <div className="hero-section rounded-3xl p-12 text-center text-white relative overflow-hidden">
              <div className="hero-content space-y-6">
                <div className="w-48 h-48 mx-auto bg-white/20 rounded-full flex items-center justify-center mb-8 backdrop-blur-sm">
                  <span className="text-6xl">🌱</span>
                </div>
                <h1 className="text-4xl md:text-5xl font-bold fade-in-up">
                  Welcome to Ecomeal
                </h1>
                <p className="text-xl max-w-3xl mx-auto fade-in-up">
                  A platform that helps reduce food waste by connecting people who have extra food 
                  with those who need it. Together, we can save meals, help others, and protect the environment.
                </p>
                <div className="flex justify-center space-x-4 fade-in-up">
                  <button 
                    onClick={() => setShowCreateModal(true)}
                    className="btn-primary-green"
                  >
                    Share Food Now
                  </button>
                  <button 
                    onClick={() => setActiveTab("dashboard")}
                    className="btn-outline-green bg-white/10 border-white text-white hover:bg-white hover:text-green-600"
                  >
                    View Dashboard
                  </button>
                </div>
              </div>
            </div>

            {/* Food Ads */}
            <FoodAdsList />
          </div>
        )}

        {activeTab === "dashboard" && <UserDashboard />}
      </main>

      {/* Create Ad Modal */}
      {showCreateModal && (
        <CreateAdModal 
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            toast.success("Food ad created successfully!");
          }}
        />
      )}

      {/* Enhanced Mobile Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t shadow-2xl rounded-t-3xl">
        <div className="flex justify-around py-4">
          <button
            onClick={() => setActiveTab("home")}
            className={`flex flex-col items-center py-2 px-4 rounded-2xl transition-all ${
              activeTab === "home" 
                ? "text-green-600 bg-green-50 shadow-lg transform -translate-y-1" 
                : "text-gray-600"
            }`}
          >
            <span className="text-xl mb-1">🏠</span>
            <span className="text-xs font-medium">Home</span>
          </button>
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`flex flex-col items-center py-2 px-4 rounded-2xl transition-all ${
              activeTab === "dashboard" 
                ? "text-green-600 bg-green-50 shadow-lg transform -translate-y-1" 
                : "text-gray-600"
            }`}
          >
            <span className="text-xl mb-1">📊</span>
            <span className="text-xs font-medium">Dashboard</span>
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex flex-col items-center py-2 px-4 text-green-600 bg-green-50 rounded-2xl shadow-lg transform -translate-y-2"
          >
            <span className="text-xl mb-1">➕</span>
            <span className="text-xs font-medium">Add</span>
          </button>
        </div>
      </div>
    </div>
  );
}
