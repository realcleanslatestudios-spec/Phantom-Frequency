import { useEffect, useState } from "react";
import "@/App.css";

function App() {
  const [showModal, setShowModal] = useState(false);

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
          <button className="btn btn-outline" onClick={() => setShowModal(true)}>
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
            <button className="link-card reveal reveal-delay-2" onClick={() => setShowModal(true)}>
              <span className="link-icon">✍️</span>
              <span className="link-label">Get Ghostwriting Services</span>
              <span className="link-desc">Commission your project — $30, pay via PayPal</span>
            </button>
            <a href="https://www.amazon.com/stores/Eric-Uriel-Hendrickson/author/B0GSRRZFK4" target="_blank" rel="noopener noreferrer" className="link-card reveal reveal-delay-4">
              <span className="link-icon">📚</span>
              <span className="link-label">Books</span>
              <span className="link-desc">Browse published titles on Amazon</span>
            </a>
          </div>
        </div>
      </section>

      {/* ORDER MODAL */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            <h3 className="modal-title">Get Ghostwriting Services</h3>
            <p className="modal-desc">
              Ready to bring your story to life? Our ghostwriting services are available for $30 per project.
            </p>
            <div className="modal-info">
              <p><strong>What's included:</strong></p>
              <ul>
                <li>Professional screenplay, script, or narrative writing</li>
                <li>Custom character backstories and world-building</li>
                <li>Fast turnaround and flexible style</li>
                <li>Full creative collaboration</li>
              </ul>
            </div>
            <p className="modal-payment">
              Payment is processed securely via PayPal. Click below to get started!
            </p>
            <a href="https://paypal.me/yourpaypallink" target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-block">
              Pay $30 via PayPal
            </a>
            <p className="modal-footer">
              Have questions? <a href="https://discord.gg/U6RAhWp8rD" target="_blank" rel="noopener noreferrer">Join our Discord</a> to chat with us first!
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;