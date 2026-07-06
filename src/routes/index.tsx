import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Contact Us — ConnectUs" },
      {
        name: "description",
        content:
          "Get in touch with ConnectUs. A clean, modern contact form with instant validation.",
      },
      { property: "og:title", content: "Contact Us — ConnectUs" },
      {
        property: "og:description",
        content:
          "Get in touch with ConnectUs. A clean, modern contact form with instant validation.",
      },
    ],
    links: [{ rel: "stylesheet", href: "/contact.css" }],
  }),
  component: ContactPage,
});

function ContactPage() {
  // Form states
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [message, setMessage] = useState("");

  // Error and status states
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState("");
  const [submitStatus, setSubmitStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Reset previous status and errors
    setErrors({});
    setGeneralError("");
    setSubmitStatus("submitting");

    const trimmedFullName = fullName.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();
    const trimmedCity = city.trim();
    const trimmedMessage = message.trim();

    // Client-side validations (replicating the original public/contact.js logic)
    let isValid = true;
    const clientErrors: Record<string, string> = {};

    // Validate full name
    if (trimmedFullName === "") {
      clientErrors.fullName = "Please enter your full name.";
      isValid = false;
    } else if (trimmedFullName.length < 2) {
      clientErrors.fullName = "Name must be at least 2 characters long.";
      isValid = false;
    } else if (!/^[a-zA-Z\s'-]+$/.test(trimmedFullName)) {
      clientErrors.fullName = "Name can only contain letters, spaces, hyphens, and apostrophes.";
      isValid = false;
    }

    // Validate phone number
    if (trimmedPhone === "") {
      clientErrors.phone = "Please enter your phone number.";
      isValid = false;
    } else if (!/^[0-9\s\+\-\(\)]{7,20}$/.test(trimmedPhone)) {
      clientErrors.phone = "Please enter a valid phone number.";
      isValid = false;
    }

    // Validate email address
    if (trimmedEmail === "") {
      clientErrors.email = "Please enter your email address.";
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      clientErrors.email = "Please enter a valid email address.";
      isValid = false;
    }

    // Validate city
    if (trimmedCity === "") {
      clientErrors.city = "Please enter your city.";
      isValid = false;
    } else if (trimmedCity.length < 2) {
      clientErrors.city = "City name must be at least 2 characters long.";
      isValid = false;
    }

    // Validate message
    if (trimmedMessage === "") {
      clientErrors.message = "Please enter a message.";
      isValid = false;
    } else if (trimmedMessage.length < 10) {
      clientErrors.message = "Message must be at least 10 characters long.";
      isValid = false;
    }

    if (!isValid) {
      setErrors(clientErrors);
      setSubmitStatus("idle");
      return;
    }

    try {
      const response = await fetch("http://13.60.254.138:5000/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: trimmedFullName,
          phone: trimmedPhone,
          email: trimmedEmail,
          city: trimmedCity,
          message: trimmedMessage,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSubmitStatus("success");
        // Clear all form inputs
        setFullName("");
        setPhone("");
        setEmail("");
        setCity("");
        setMessage("");

        // Scroll the success message into view smoothly
        setTimeout(() => {
          const successEl = document.getElementById("success-message");
          if (successEl) {
            successEl.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        }, 50);
      } else {
        setSubmitStatus("error");
        if (response.status === 400 && data.details) {
          // Map backend validation errors back to frontend fields
          const backendErrors: Record<string, string> = {};
          if (data.details.name) backendErrors.fullName = data.details.name;
          if (data.details.phone) backendErrors.phone = data.details.phone;
          if (data.details.email) backendErrors.email = data.details.email;
          if (data.details.city) backendErrors.city = data.details.city;
          if (data.details.message) backendErrors.message = data.details.message;

          setErrors(backendErrors);
          setGeneralError(data.message || "One or more fields failed validation.");
        } else {
          setGeneralError(data.message || "An error occurred while saving your message.");
        }
      }
    } catch (error) {
      setSubmitStatus("error");
      setGeneralError("Failed to connect to the server. Please check your network connection.");
    }
  };

  return (
    <>
      {/* Navigation bar */}
      <nav className="navbar">
        <div className="container nav-container">
          <a href="#" className="logo">
            Connect<span>Us</span>
          </a>
          <ul className="nav-links">
            <li><a href="#hero">Home</a></li>
            <li><a href="#about">About</a></li>
            <li><a href="#contact-info">Contact</a></li>
            <li><a href="#form-section" className="nav-cta">Get in Touch</a></li>
          </ul>
        </div>
      </nav>

      {/* Hero */}
      <header id="hero" className="hero">
        <div className="container hero-content">
          <div className="hero-text">
            <h1 className="fade-in">We'd Love to Hear From You</h1>
            <p className="fade-in delay-1">
              Whether you have a question, feedback, or just want to say hello, drop us a message and we'll get back to you as soon as possible.
            </p>
            <a href="#form-section" className="btn btn-primary fade-in delay-2">Send a Message</a>
          </div>
          <div className="hero-image fade-in delay-2">
            <img src="/assets/hero.svg" alt="Contact illustration" />
          </div>
        </div>
      </header>

      {/* About */}
      <section id="about" className="about">
        <div className="container">
          <div className="section-header">
            <h2>About This Page</h2>
            <p>
              This page is a simple, friendly way to collect contact details. It uses plain HTML, CSS, and JavaScript — no frameworks, no backend, and no data is stored or sent anywhere.
            </p>
          </div>
          <div className="features">
            <div className="feature-card">
              <div className="feature-icon">
                <img src="/assets/icon-validation.svg" alt="Validation icon" />
              </div>
              <h3>Instant Validation</h3>
              <p>Your input is checked in real time so you can fix mistakes before submitting.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <img src="/assets/icon-design.svg" alt="Design icon" />
              </div>
              <h3>Clean Design</h3>
              <p>A light, modern look that works beautifully on both desktop and mobile screens.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <img src="/assets/icon-privacy.svg" alt="Privacy icon" />
              </div>
              <h3>Privacy First</h3>
              <p>Nothing is saved to a server or local storage — your details stay on your screen.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact info */}
      <section id="contact-info" className="contact-info">
        <div className="container">
          <div className="section-header">
            <h2>Contact Information</h2>
            <p>Reach out to us through any of the channels below.</p>
          </div>
          <div className="info-cards">
            <div className="info-card">
              <div className="info-icon">
                <img src="/assets/icon-email.svg" alt="Email icon" />
              </div>
              <h3>Email</h3>
              <p>hello@connectus.example</p>
            </div>
            <div className="info-card">
              <div className="info-icon">
                <img src="/assets/icon-phone.svg" alt="Phone icon" />
              </div>
              <h3>Phone</h3>
              <p>+1 (555) 123-4567</p>
            </div>
            <div className="info-card">
              <div className="info-icon">
                <img src="/assets/icon-address.svg" alt="Address icon" />
              </div>
              <h3>Address</h3>
              <p>123 Web Street, Design City, CA 90210</p>
            </div>
          </div>
        </div>
      </section>

      {/* Form */}
      <section id="form-section" className="form-section">
        <div className="container">
          <div className="form-card">
            <div className="form-header">
              <h2>Send a Message</h2>
              <p>Fill in the form below and we'll respond shortly.</p>
            </div>

            <div 
              id="success-message" 
              className={`success-message ${submitStatus === "success" ? "visible" : ""}`} 
              role="alert"
            >
              <strong>Thank you!</strong> Your message has been received. We will get back to you soon.
            </div>

            {generalError && (
              <div 
                className="general-error-message" 
                style={{
                  backgroundColor: "#fee2e2",
                  color: "#b91c1c",
                  padding: "16px 20px",
                  borderRadius: "var(--radius-sm)",
                  marginBottom: "24px",
                  borderLeft: "4px solid var(--error)",
                  animation: "slideDown 0.4s ease"
                }} 
                role="alert"
              >
                <strong>Error!</strong> {generalError}
              </div>
            )}

            <form id="contact-form" onSubmit={handleSubmit} noValidate>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="fullName">Full Name</label>
                  <input 
                    type="text" 
                    id="fullName" 
                    name="fullName" 
                    placeholder="John Doe" 
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className={errors.fullName ? "error" : ""}
                  />
                  <span className="error-message" id="error-fullName">{errors.fullName}</span>
                </div>
                <div className="form-group">
                  <label htmlFor="phone">Phone Number</label>
                  <input 
                    type="tel" 
                    id="phone" 
                    name="phone" 
                    placeholder="+1 (555) 123-4567" 
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={errors.phone ? "error" : ""}
                  />
                  <span className="error-message" id="error-phone">{errors.phone}</span>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <input 
                    type="email" 
                    id="email" 
                    name="email" 
                    placeholder="john@example.com" 
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={errors.email ? "error" : ""}
                  />
                  <span className="error-message" id="error-email">{errors.email}</span>
                </div>
                <div className="form-group">
                  <label htmlFor="city">City</label>
                  <input 
                    type="text" 
                    id="city" 
                    name="city" 
                    placeholder="New York" 
                    autoComplete="address-level2"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className={errors.city ? "error" : ""}
                  />
                  <span className="error-message" id="error-city">{errors.city}</span>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="message">Message</label>
                <textarea 
                  id="message" 
                  name="message" 
                  rows={5} 
                  placeholder="How can we help you?" 
                  maxLength={500}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className={errors.message ? "error" : ""}
                ></textarea>
                <div className="textarea-meta">
                  <span className="error-message" id="error-message">{errors.message}</span>
                  <span 
                    className="char-count" 
                    id="char-count"
                    style={{ color: message.length >= 450 ? "#ef4444" : "#64748b" }}
                  >
                    {message.length} / 500
                  </span>
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary btn-full"
                disabled={submitStatus === "submitting"}
              >
                {submitStatus === "submitting" ? "Submitting..." : "Submit Message"}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <p>&copy; <span id="year">{new Date().getFullYear()}</span> ConnectUs. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}
