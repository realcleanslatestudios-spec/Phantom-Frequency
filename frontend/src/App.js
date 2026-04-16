import { useEffect, useState } from "react";
import "@/App.css";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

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
  const [isProcessing, setIsProcessing] = useState(false);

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

    // Check if returning from Stripe payment
    const urlParams = new URLSearchParams(window.location.search);
    const paymentStatus = urlParams.get('payment');
    const sessionId = urlParams.get('session_id');

    if (paymentStatus === 'success' && sessionId) {
      // Poll for payment status
      pollPaymentStatus(sessionId);
    } else if (paymentStatus === 'cancelled') {
      // Mark payment as cancelled in database
      if (sessionId) {
        cancelPayment(sessionId);
      }
      setShowModal(true);
      setShowPayment(false);
      alert('Payment was cancelled. Your order was not processed. Please try again when ready.');
      // Clean URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    return () => observer.disconnect();
  }, []);

  const cancelPayment = async (sessionId) => {
    try {
      await axios.post(`${API}/payments/cancel/${sessionId}`);
    } catch (error) {
      console.error('Error cancelling payment:', error);
    }
  };

  const pollPaymentStatus = async (sessionId, attempts = 0) => {
    const maxAttempts = 5;

    if (attempts >= maxAttempts) {
      alert('Payment verification timed out. If you completed the payment, please contact us with your order details.');
      window.history.replaceState({}, document.title, window.location.pathname);
      return;
    }

    try {
      const response = await axios.get(`${API}/payments/status/${sessionId}`);
      
      if (response.data.payment_status === 'paid') {
        // Payment successful - show success message
        setOrderSubmitted(true);
        setShowModal(true);
        // Store order details from metadata
        if (response.data.metadata) {
          setOrderDetails({
            name: response.data.metadata.name || '',
            email: response.data.metadata.email || '',
            projectType: response.data.metadata.project_type || '',
            description: response.data.metadata.description || ''
          });
        }
        // Clean URL
        window.history.replaceState({}, document.title, window.location.pathname);
      } else if (response.data.status === 'expired') {
        // Payment session expired
        alert('Payment session expired. Your order was not processed. Please try again.');
        window.history.replaceState({}, document.title, window.location.pathname);
      } else if (response.data.payment_status === 'failed') {
        // Payment failed
        alert('Payment failed. Your order was not processed. Please try again or contact support.');
        window.history.replaceState({}, document.title, window.location.pathname);
      } else if (response.data.payment_status === 'unpaid') {
        // Continue polling if still unpaid
        setTimeout(() => pollPaymentStatus(sessionId, attempts + 1), 2000);
      } else {
        // Unknown status - continue polling
        setTimeout(() => pollPaymentStatus(sessionId, attempts + 1), 2000);
      }
    } catch (error) {
      console.error('Error checking payment status:', error);
      if (attempts < maxAttempts - 1) {
        setTimeout(() => pollPaymentStatus(sessionId, attempts + 1), 2000);
      } else {
        alert('Error verifying payment. If you completed the payment, please contact us with your order details.');
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }
  };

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

  const handlePayment = async () => {
    setIsProcessing(true);
    
    try {
      // Validate all fields are filled
      if (!orderDetails.name || !orderDetails.email || !orderDetails.projectType || !orderDetails.description) {
        alert('Please fill in all fields before proceeding to payment.');
        setIsProcessing(false);
        return;
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(orderDetails.email)) {
        alert('Please enter a valid email address.');
        setIsProcessing(false);
        return;
      }
      
      // Get origin URL
      const originUrl = window.location.origin;
      
      // Create checkout session
      const response = await axios.post(`${API}/payments/create-checkout`, {
        name: orderDetails.name,
        email: orderDetails.email,
        project_type: orderDetails.projectType,
        description: orderDetails.description,
        origin_url: originUrl
      });
      
      if (response.data.url) {
        // Redirect to Stripe checkout
        window.location.href = response.data.url;
      } else {
        throw new Error('No checkout URL received from server');
      }
    } catch (error) {
      console.error('Payment error:', error);
      let errorMessage = 'Failed to initiate payment. Please try again.';
      
      if (error.response && error.response.data && error.response.data.detail) {
        errorMessage = `Payment error: ${error.response.data.detail}`;
      } else if (error.message) {
        errorMessage = `Payment error: ${error.message}`;
      }
      
      alert(errorMessage);
      setIsProcessing(false);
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
          I write screenplays, game storylines, scripts, lore, and character backstories — the kind of writing that makes your world feel real and your audience forget to blink.
        </p>
        <p className="hero-body">
          Whether it's a gritty indie film, an epic RPG, or anything in between, I bring the depth, detail, and craft your project needs to stand out.
        </p>
        <div className="btn-group">
          <a href="https://discord.gg/U6RAhWp8rD" target="_blank" rel="noopener noreferrer" className="btn btn-primary">
            💬 Join My Discord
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
          <p className="section-label reveal">What I Craft</p>
          <h2 className="section-title reveal">
            Words That Build <em>Worlds</em>
          </h2>
          <p className="services-intro reveal">
            I work with clients on projects that call for genuine craft. Here's what I bring to the table:
          </p>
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
                Flexible commissions — if it needs writing and it needs soul, I can do it. Built entirely around your vision.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="divider"></div>

      {/* WHY SECTION */}
      <section id="why">
        <div className="container">
          <p className="section-label reveal">My Promise</p>
          <h2 className="section-title reveal">
            Built Around <em>Your Vision</em>
          </h2>
          <div className="why-layout">
            <div className="why-quote reveal">
              Flexible style. Built around your vision. Every project gets the depth, detail, and craft it deserves — no placeholders, no shortcuts.
            </div>
            <ul className="why-bullets">
              <li className="reveal reveal-delay-1">
                <span className="check">✦</span>
                <span><strong>Screenplays & Scripts</strong> — cinematic stories that move</span>
              </li>
              <li className="reveal reveal-delay-2">
                <span className="check">✦</span>
                <span><strong>Game Storylines & Lore</strong> — worlds with history and consequence</span>
              </li>
              <li className="reveal reveal-delay-3">
                <span className="check">✦</span>
                <span><strong>Character Backstories</strong> — people, not archetypes</span>
              </li>
              <li className="reveal reveal-delay-4">
                <span className="check">✦</span>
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
          <div>
            <p className="section-label reveal">About Me</p>
            <h2 className="section-title reveal">
              The <em>Writer</em>
            </h2>
          </div>
          <div>
            <div className="about-body reveal">
              <p>
                I'm Eric Uriel Hendrickson — an independent creative writer passionate about storytelling across every medium. I work with filmmakers, game developers, and independent creators who refuse to settle for generic narratives.
              </p>
              <p>
                Beyond client work, I publish my own original content — including books available on Amazon — so I know exactly what it takes to build stories that connect with real audiences.
              </p>
              <p>
                I lead with craft, listen to your vision, and deliver writing that earns its place in your project.
              </p>
            </div>
            <div className="reveal" style={{ marginTop: '2.5rem' }}>
              <a href="https://p.me-page.com/EricUrielHendrickson-ChvE" target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                Meet Me →
              </a>
            </div>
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
          <p className="reveal" style={{ fontSize: '1.05rem', color: 'var(--text-dim)', maxWidth: '520px', margin: '0 auto 3.5rem' }}>
            Hire me, join my community, or explore my published work — the next chapter starts here.
          </p>
          <div className="links-grid">
            <a href="https://discord.gg/U6RAhWp8rD" target="_blank" rel="noopener noreferrer" className="link-card reveal reveal-delay-1">
              <span className="link-icon">💬</span>
              <span className="link-label">Discord</span>
              <span className="link-desc">Join my server — chat, collab, and community</span>
            </a>
            <button className="link-card reveal reveal-delay-2" onClick={handleOpenModal}>
              <span className="link-icon">✍️</span>
              <span className="link-label">Get Ghostwriting Services</span>
              <span className="link-desc">Commission your project — $30, pay via Stripe</span>
            </button>
            <a href="https://www.amazon.com/stores/Eric-Uriel-Hendrickson/author/B0GSRRZFK4" target="_blank" rel="noopener noreferrer" className="link-card reveal reveal-delay-4">
              <span className="link-icon">📚</span>
              <span className="link-label">My Books</span>
              <span className="link-desc">Browse my published titles on Amazon</span>
            </a>
          </div>
        </div>
      </section>

      {/* ORDER MODAL */}
      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={handleCloseModal}>×</button>
            
            {!orderSubmitted ? (
              <>
                <h3 className="modal-title">Start Your Ghostwriting Order</h3>
                <p className="modal-desc">
                  Tell me who you are, what you need, and the project details. When you click pay, you'll be sent to Stripe to finish checkout.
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
                        placeholder="Share the tone, genre, scope, deadlines, characters, world details, or anything else that matters."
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

                    <button 
                      className="btn btn-primary btn-block" 
                      onClick={handlePayment}
                      disabled={isProcessing}
                    >
                      {isProcessing ? 'Processing...' : 'Pay with Stripe →'}
                    </button>

                    <button 
                      className="btn btn-outline btn-block" 
                      style={{ marginTop: '1rem' }}
                      onClick={() => setShowPayment(false)}
                      disabled={isProcessing}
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
                  Thank you, {orderDetails.name}! I've received your payment and project details.
                </p>
                <div className="success-info">
                  <p>I'll reach out to you at <strong>{orderDetails.email}</strong> within 24 hours to discuss your project and get started.</p>
                  <p>Your confirmation has been sent to your email.</p>
                </div>
                <button className="btn btn-primary btn-block" onClick={handleCloseModal}>
                  Close
                </button>
                <p className="modal-footer">
                  Questions? <a href="https://discord.gg/U6RAhWp8rD" target="_blank" rel="noopener noreferrer">Join my Discord</a>
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
