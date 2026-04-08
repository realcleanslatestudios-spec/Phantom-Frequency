import { useEffect, useState } from "react";
import "@/App.css";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";

// IMPORTANT: Add your PayPal Client ID here
const PAYPAL_CLIENT_ID = process.env.REACT_APP_PAYPAL_CLIENT_ID || "YOUR_PAYPAL_CLIENT_ID_HERE";

function App() {
  const [showModal, setShowModal] = useState(false);
  const [orderDetails, setOrderDetails] = useState({
    name: "",
    email: "",
    projectType: "",
    description: ""
  });
  const [showPayment, setShowPayment] = useState(false);
  const [orderSubmitted, setOrderSubmitted] = useState(false);

  useEffect(() => {
    // Scroll reveal animation
    const observerOptions = {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, observerOptions);

    document.querySelectorAll('.reveal').forEach((el) => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setOrderDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    // Validate form
    if (orderDetails.name && orderDetails.email && orderDetails.projectType && orderDetails.description) {
      setShowPayment(true);
    } else {
      alert("Please fill in all fields before proceeding to payment.");
    }
  };

  const handleOpenModal = () => {
    setShowModal(true);
    setShowPayment(false);
    setOrderSubmitted(false);
    setOrderDetails({
      name: "",
      email: "",
      projectType: "",
      description: ""
    });
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setShowPayment(false);
    setOrderSubmitted(false);
  };

  return (
    <div className="App">
      {/* HERO SECTION */}
      <section id="hero">
        <div className="hero-bg">
          <div className="orb orb-1"></div>
          <div className="orb orb-2"></div>
          <div className="orb orb-3"></div>
        </div>

        <img src="/phantom-quill-logo.png" alt="Phantom Quill" className="logo-img" />

        <p className="hero-eyebrow">Phantom Quill &nbsp;·&nbsp; phantomquill.net</p>
        <h1 className="hero-title">
          Your Story Deserves More
          <em>Than a Placeholder Plot.</em>
        </h1>
        <p className="hero-sub">
          We write screenplays, game storylines, scripts, lore, and character backstories — the kind of writing that makes your world feel real and your audience forget to blink.
        </p>
        <p className="hero-body">
          Whether it's a gritty indie film, an epic RPG, or anything in between, we bring the depth, detail, and craft your project needs to stand out.
        </p>
        <div className="btn-group">
          <a href="https://discord.gg/U6RAhWp8rD" target="_blank" rel="noopener noreferrer" className="btn btn-primary">
            💬 Join Our Discord
          </a>
          <button className="btn btn-outline" onClick={handleOpenModal}>
            ✍️ Get Ghostwriting Services
          </button>
        </div>
        <div className="scroll-hint">
          <div className="scroll-line"></div>
        </div>
      </section>

      <div className="divider"></div>

      {/* SERVICES SECTION */}
      <section id="services">
        <div className="container">
          <p className="section-label reveal">What We Craft</p>
          <h2 className="section-title reveal">
            Words That Build <em>Worlds</em>
          </h2>
          <div className="services-grid">
            <div className="service-card reveal reveal-delay-1">
              <span className="service-icon">🎬</span>
              <div className="service-name">Screenplays & Scripts</div>
              <p className="service-desc">
                Feature films, short films, pilots, and web series. Dialogue that crackles, scenes that breathe, structure that holds.
              </p>
            </div>
            <div className="service-card reveal reveal-delay-2">
              <span className="service-icon">🗺️</span>
              <div className="service-name">Game Storylines & Lore</div>
              <p className="service-desc">
                World-building and narrative design for RPGs, indie games, and tabletop campaigns. Worlds that feel like they existed long before your players arrived.
              </p>
            </div>
            <div className="service-card reveal reveal-delay-3">
              <span className="service-icon">🧬</span>
              <div className="service-name">Character Backstories</div>
              <p className="service-desc">
                Histories that inform choices. Wounds that shape arcs. Characters your audience will remember long after the credits roll.
              </p>
            </div>
            <div className="service-card reveal reveal-delay-4">
              <span className="service-icon">✍️</span>
              <div className="service-name">Custom Written Content</div>
              <p className="service-desc">
                Flexible commissions — if it needs writing and it needs soul, we can do it. Built entirely around your vision.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="divider"></div>

      {/* WHY SECTION */}
      <section id="why">
        <div className="container">
          <p className="section-label reveal">Our Promise</p>
          <h2 className="section-title reveal">
            Built Around <em>Your Vision</em>
          </h2>
          <div className="why-layout">
            <div className="why-quote reveal">
              Flexible style. Fast turnaround. Built around your vision. Every project gets the depth, detail, and craft it deserves — no placeholders, no shortcuts.
            </div>
            <ul className="why-bullets">
              <li className="reveal reveal-delay-1">
                <span className="check">✅</span>
                <span><strong>Screenplays & Scripts</strong> — cinematic stories that move</span>
              </li>
              <li className="reveal reveal-delay-2">
                <span className="check">✅</span>
                <span><strong>Game Storylines & Lore</strong> — worlds with history and consequence</span>
              </li>
              <li className="reveal reveal-delay-3">
                <span className="check">✅</span>
                <span><strong>Character Backstories</strong> — people, not archetypes</span>
              </li>
              <li className="reveal reveal-delay-4">
                <span className="check">✅</span>
                <span><strong>Custom Written Content</strong> — anything your project needs</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <div className="divider"></div>

      {/* ABOUT SECTION */}
      <section id="about">
        <div className="container">
          <p className="section-label reveal">About Us</p>
          <h2 className="section-title reveal">
            The <em>Studio</em>
          </h2>
          <div className="about-body reveal">
            <p>
              Phantom Quill is an independent creative writing studio passionate about storytelling across every medium. We work with filmmakers, game developers, and independent creators who refuse to settle for generic narratives.
            </p>
            <p>
              Beyond client work, we publish our own original content — including books available on Amazon — so we know exactly what it takes to build stories that connect with real audiences.
            </p>
            <p>
              We lead with craft, listen to your vision, and deliver writing that earns its place in your project.
            </p>
          </div>
          <div style={{ marginTop: '2.5rem' }} className="reveal">
            <a href="https://p.me-page.com/EricUrielHendrickson-ChvE" target="_blank" rel="noopener noreferrer" className="btn btn-outline">
              Meet the Founder →
            </a>
          </div>
        </div>
      </section>

      <div className="divider"></div>

      {/* CONNECT SECTION */}
      <section id="connect">
        <div className="connect-border"></div>
        <div className="connect-inner">
          <p className="section-label reveal" style={{ justifyContent: 'center' }}>Get Started</p>
          <h2 className="section-title reveal">
            Let's Tell <em>Your Story</em>
          </h2>
          <p className="reveal" style={{ fontSize: '1.1rem', color: 'var(--text-dim)', maxWidth: '520px', margin: '0 auto' }}>
            Join the community, hire a writer, or explore our published work — the next chapter starts here.
          </p>
          <div className="links-grid">
            <a href="https://discord.gg/U6RAhWp8rD" target="_blank" rel="noopener noreferrer" className="link-card reveal reveal-delay-1">
              <span className="link-icon">💬</span>
              <span className="link-label">Discord</span>
              <span className="link-desc">Join our server — chat, collab, and community</span>
            </a>
            <button className="link-card reveal reveal-delay-2" onClick={handleOpenModal}>
              <span className="link-icon">✍️</span>
              <span className="link-label">Get Ghostwriting Services</span>
              <span className="link-desc">Commission your project — $30, pay via PayPal</span>
            </button>
            <a href="https://www.amazon.com/stores/Eric-Uriel-Hendrickson/author/B0GSRRZFK4" target="_blank" rel="noopener noreferrer" className="link-card reveal reveal-delay-4">
              <span className="link-icon">📚</span>
              <span className="link-label">Our Books</span>
              <span className="link-desc">Browse our published titles on Amazon</span>
            </a>
          </div>
        </div>
      </section>

      {/* ORDER MODAL */}
      {showModal && (
        <PayPalScriptProvider options={{ "client-id": PAYPAL_CLIENT_ID, currency: "USD" }}>
          <div className="modal-overlay" onClick={handleCloseModal}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={handleCloseModal}>×</button>
              
              {!orderSubmitted ? (
                <>
                  <h3 className="modal-title">Get Ghostwriting Services</h3>
                  <p className="modal-desc">
                    Tell us about your project and proceed with payment — $30 via PayPal.
                  </p>

                  {!showPayment ? (
                    <form onSubmit={handleFormSubmit} className="order-form">
                      <div className="form-group">
                        <label htmlFor="name">Your Name *</label>
                        <input
                          type="text"
                          id="name"
                          name="name"
                          value={orderDetails.name}
                          onChange={handleInputChange}
                          placeholder="Enter your full name"
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="email">Email Address *</label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={orderDetails.email}
                          onChange={handleInputChange}
                          placeholder="your.email@example.com"
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="projectType">Project Type *</label>
                        <select
                          id="projectType"
                          name="projectType"
                          value={orderDetails.projectType}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select a project type</option>
                          <option value="screenplay">Screenplay / Script</option>
                          <option value="game-lore">Game Storyline / Lore</option>
                          <option value="character">Character Backstory</option>
                          <option value="custom">Custom Content</option>
                          <option value="other">Other</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label htmlFor="description">Project Description *</label>
                        <textarea
                          id="description"
                          name="description"
                          value={orderDetails.description}
                          onChange={handleInputChange}
                          placeholder="Describe what you'd like us to write for you. Include any specific requirements, tone, style, or details that will help us understand your vision."
                          rows="6"
                          required
                        />
                      </div>

                      <button type="submit" className="btn btn-primary btn-block">
                        Continue to Payment →
                      </button>
                    </form>
                  ) : (
                    <div className="payment-section">
                      <div className="order-summary">
                        <h4>Order Summary</h4>
                        <div className="summary-row">
                          <span>Name:</span>
                          <span>{orderDetails.name}</span>
                        </div>
                        <div className="summary-row">
                          <span>Email:</span>
                          <span>{orderDetails.email}</span>
                        </div>
                        <div className="summary-row">
                          <span>Project Type:</span>
                          <span>{orderDetails.projectType}</span>
                        </div>
                        <div className="summary-row">
                          <span>Description:</span>
                          <span className="description-preview">{orderDetails.description}</span>
                        </div>
                        <div className="summary-row total">
                          <span>Total:</span>
                          <span>$30.00 USD</span>
                        </div>
                      </div>

                      <div className="paypal-button-container">
                        <PayPalButtons
                          style={{ layout: "vertical", label: "pay" }}
                          createOrder={(data, actions) => {
                            return actions.order.create({
                              purchase_units: [
                                {
                                  amount: {
                                    value: "30.00",
                                    currency_code: "USD"
                                  },
                                  description: `Phantom Quill Ghostwriting - ${orderDetails.projectType}`,
                                  custom_id: JSON.stringify({
                                    name: orderDetails.name,
                                    email: orderDetails.email,
                                    projectType: orderDetails.projectType,
                                    description: orderDetails.description
                                  })
                                }
                              ]
                            });
                          }}
                          onApprove={(data, actions) => {
                            return actions.order.capture().then((details) => {
                              setOrderSubmitted(true);
                              // You can send the order details to your backend here
                              console.log("Payment successful!", details);
                              console.log("Order details:", orderDetails);
                            });
                          }}
                          onError={(err) => {
                            console.error("PayPal error:", err);
                            alert("Payment failed. Please try again or contact support.");
                          }}
                        />
                      </div>

                      <button 
                        className="btn btn-outline btn-block" 
                        style={{ marginTop: '1rem' }}
                        onClick={() => setShowPayment(false)}
                      >
                        ← Back to Form
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="success-message">
                  <div className="success-icon">✅</div>
                  <h3 className="modal-title">Payment Successful!</h3>
                  <p className="modal-desc">
                    Thank you, {orderDetails.name}! We've received your payment and project details.
                  </p>
                  <div className="success-info">
                    <p>We'll reach out to you at <strong>{orderDetails.email}</strong> within 24 hours to discuss your project and get started.</p>
                    <p>Your confirmation has been sent to your email.</p>
                  </div>
                  <button className="btn btn-primary btn-block" onClick={handleCloseModal}>
                    Close
                  </button>
                  <p className="modal-footer">
                    Questions? <a href="https://discord.gg/U6RAhWp8rD" target="_blank" rel="noopener noreferrer">Join our Discord</a>
                  </p>
                </div>
              )}
            </div>
          </div>
        </PayPalScriptProvider>
      )}
    </div>
  );
}

export default App;
