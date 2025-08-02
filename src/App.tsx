import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { EcomealApp } from "./EcomealApp";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Authenticated>
        <EcomealApp />
      </Authenticated>
      
      <Unauthenticated>
        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="phone-container">
            <div className="decorative-elements">
              <div className="star star-1">✨</div>
              <div className="star star-2">🌟</div>
              <div className="star star-3">⭐</div>
              <div className="star star-4">✨</div>
            </div>
            <WelcomeContent />
          </div>
        </div>
      </Unauthenticated>
      
      <Toaster />
    </div>
  );
}

function WelcomeContent() {
  return (
    <div className="welcome-section">
      <div className="space-y-6">
        <div className="w-48 h-48 mx-auto bg-gradient-to-br from-green-100 to-green-200 rounded-3xl flex items-center justify-center mb-8 shadow-lg">
          <span className="text-6xl animate-bounce">🌱</span>
        </div>
        
        <div className="space-y-4">
          <h1 className="welcome-title fade-in-up">Hello</h1>
          <p className="welcome-text fade-in-up">
            Welcome to Ecomeal, a platform<br />
            that helps reduce food waste
          </p>
        </div>

        <div className="fade-in-up">
          <SignInForm />
        </div>

        <div className="social-login fade-in-up">
          <p className="social-text">Contact us</p>
          <div className="social-icons">
            <a href="#" className="social-btn facebook">
              <i className="fab fa-facebook-f"></i>
            </a>
            <a href="#" className="social-btn google">
              <i className="fab fa-google"></i>
            </a>
            <a href="https://www.instagram.com/decode_hack2025?igsh=ZGppaXljNzU4ajJi" 
               target="_blank" 
               className="social-btn instagram">
              <i className="fab fa-instagram"></i>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
