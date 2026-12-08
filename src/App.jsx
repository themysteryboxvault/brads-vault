import { useState, useEffect, useRef } from "react";
import "./App.css";
import { HashRouter, Routes, Route, Navigate, Link, useLocation } from "react-router-dom";
import ExclusiveVault from "./ExclusiveVault";
import ChaosMode from "./ChaosMode";

const products = [
  {
    id: "standard",
    name: "Standard Mystery Box",
    price: 25,
    description: "A vault of surprises packed with incredible value.",
    size: "standard",
  },
  {
    id: "premium",
    name: "Premium Mystery Box",
    price: 60,
    description: "Bigger surprises. Greater value. The ultimate mystery.",
    size: "premium",
  },
];

const exclusiveProducts = [
  { id: "gold", name: "Gold Vault", price: 100, description: "An exclusive assortment of mystery merchandise.", size: "premium", image: "vault-gold.webp" },
  { id: "diamond", name: "Diamond Vault", price: 250, description: "Our highest-tier mystery assortment.", size: "premium", image: "vault-diamond.webp" },
];
const allProducts = [...products, ...exclusiveProducts];

const money = (amount) => `${amount.toFixed(2)}`;

const cashParticles = [
  { x: -92, y: -67, spin: -38, delay: 0, coin: false },
  { x: -69, y: -103, spin: 32, delay: 24, coin: true },
  { x: -42, y: -128, spin: -45, delay: 12, coin: false },
  { x: -15, y: -94, spin: 36, delay: 42, coin: false },
  { x: 10, y: -139, spin: 55, delay: 0, coin: true },
  { x: 36, y: -113, spin: -30, delay: 36, coin: false },
  { x: 67, y: -96, spin: 42, delay: 8, coin: false },
  { x: 94, y: -61, spin: -35, delay: 20, coin: false },
  { x: 53, y: -55, spin: 80, delay: 48, coin: true },
];

// Inspired by the two-layer cursor flashlight on Jen's Cottage.
function VaultFlashlight() {
  const lightRef = useRef(null);

  useEffect(() => {
    const light = lightRef.current;
    if (!light) return;

    const preference = window.matchMedia(
      "(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)"
    );
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let frame = 0;
    let visible = false;

    function position() {
      light.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
    }

    function animate() {
      frame = 0;
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;

      if (Math.hypot(targetX - currentX, targetY - currentY) < 0.5) {
        currentX = targetX;
        currentY = targetY;
        position();
        return;
      }

      position();
      frame = window.requestAnimationFrame(animate);
    }

    function hide() {
      visible = false;
      light.style.opacity = "0";
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
    }

    function move(event) {
      if (!preference.matches || event.pointerType !== "mouse") return;

      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        currentX = targetX;
        currentY = targetY;
        position();
        light.style.opacity = "1";
        visible = true;
      }
      if (!frame) frame = window.requestAnimationFrame(animate);
    }

    function onPreferenceChange() {
      if (!preference.matches) hide();
    }

    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    preference.addEventListener("change", onPreferenceChange);

    return () => {
      hide();
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      preference.removeEventListener("change", onPreferenceChange);
    };
  }, []);

  return (
    <div className="vault-flashlight" ref={lightRef} aria-hidden="true">
      <span className="vault-flashlight-halo" />
      <span className="vault-flashlight-core" />
      <span className="vault-flashlight-ring" />
    </div>
  );
}

function CashBurst() {
  return (
    <span className="cash-burst" aria-hidden="true">
      {cashParticles.map((particle, index) => (
        <span
          key={index}
          className={`cash-particle ${particle.coin ? "cash-coin" : "cash-bill"}`}
          style={{
            "--cash-x": `${particle.x}px`,
            "--cash-y": `${particle.y}px`,
            "--cash-spin": `${particle.spin}deg`,
            "--cash-delay": `${particle.delay}ms`,
          }}
        >
          $
        </span>
      ))}
    </span>
  );
}

function MysteryBox({ size = "standard" }) {
  return (
    <div className={`box-art ${size}`} aria-hidden="true">
      <div className="box-glow" />
      <div className="mystery-package">
        <div className="package-lid" />
        <div className="package-ribbon" />
        <span className="question-mark">?</span>
        <span className="package-brand">MYSTERY BOX VAULT</span>
      </div>
    </div>
  );
}

function ProductCard({ product, addToCart }) {
  const [personalized, setPersonalized] = useState(false);
  const [totalMystery, setTotalMystery] = useState(false);
  const [gender, setGender] = useState("");
  const [age, setAge] = useState("");
  const [cashBurst, setCashBurst] = useState(null);

  useEffect(() => {
    if (cashBurst === null) return;
    const timer = setTimeout(() => setCashBurst(null), 900);
    return () => clearTimeout(timer);
  }, [cashBurst]);

  const total = product.price + (personalized ? 10 : 0);

  function handleSubmit(event) {
    event.preventDefault();

    addToCart({
      ...product,
      personalized,
      totalMystery,
      gender: personalized ? gender : null,
      age: personalized ? age : null,
      total,
      cartId: crypto.randomUUID(),
    });

    setCashBurst(crypto.randomUUID());
  }

  return (
    <article className="product-card">
      <div className="product-media">
        <MysteryBox size={product.size} />
        <img
          className="product-photo"
          src={`${import.meta.env.BASE_URL}images/${product.image || (product.id === "premium" ? "vault-premium.webp" : "vault-product.webp")}`}
          alt="Mystery Box Vault packaging concept, showing a sealed box and an open box with gold tissue and wrapped surprises"
          width={848}
          height={565}
          loading="lazy"
          onError={(event) => { event.currentTarget.hidden = true; }}
        />
      </div>

      <div className="product-content">
        <h3>{product.name}</h3>
        <p>{product.description}</p>

        <div className="product-price">${product.price}</div>

        <form onSubmit={handleSubmit}>
          <ChaosMode
            enabled={totalMystery}
            price={product.price}
            name={product.name}
            onChange={(enabled) => {
              setTotalMystery(enabled);
              if (enabled) {
                setPersonalized(false);
                setGender("");
                setAge("");
              }
            }}
          />

          <label className="customize-option">
            <input
              type="checkbox"
              checked={personalized}
              onChange={(e) => {
                setPersonalized(e.target.checked);
                if (e.target.checked) setTotalMystery(false);
              }}
            />
            <span>Personalize your box</span>
            <strong>+$10</strong>
          </label>

          {personalized && (
            <div className="personalization">
              <label htmlFor={`${product.id}-gender`}>Gender</label>

              <select
                id={`${product.id}-gender`}
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                required
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>

              <label htmlFor={`${product.id}-age`}>Recipient's Age Group</label>

              <select
                id={`${product.id}-age`}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                required
              >
                <option value="">Select age group</option>

                {[
                  { group: "Toddler", ages: "1-5" },
                  { group: "Child", ages: "6-12" },
                  { group: "Teenager", ages: "13-19" },
                  { group: "Young Adult", ages: "20-29" },
                  { group: "Adult", ages: "30-59" },
                  { group: "Senior", ages: "60+" },
                ].map(({ group, ages }) => (
                  <option key={group} value={group}>
                    Ages {ages}: {group}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="cart-celebration">
            <button className="gold-button full-width" type="submit">
              Add to Cart · {money(total)}
            </button>
            {cashBurst !== null && <CashBurst key={cashBurst} />}
          </div>
        </form>

        <small className="final-sale">All sales are final.</small>
      </div>
    </article>
  );
}

function CustomerSupport() {
  const supportEmail = "themysteryboxvault@gmail.com";

  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = "Mystery Box Vault: " + data.get("topic");
    const body = [
      "Name: " + data.get("name"),
      "Order number: " + (data.get("order") || "Not provided"),
      "",
      data.get("message"),
    ].join("\n");
    window.location.href = `mailto:${supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <section className="section" id="support">
      <div className="section-heading">
        <span className="eyebrow">WE'RE HERE TO HELP</span>
        <h2>Customer Support</h2>
        <p>Have a concern, a question, or an unusual request for your mystery box? We'd love to hear from you.</p>
      </div>
      <form className="exclusive-form" onSubmit={handleSubmit}>
        <label htmlFor="support-name">Your Name</label>
        <input id="support-name" name="name" type="text" autoComplete="name" maxLength={100} required />
        <label htmlFor="support-topic">How can we help?</label>
        <select id="support-topic" name="topic" defaultValue="" required>
          <option value="" disabled>Select a topic</option>
          <option>General Question</option>
          <option>Order Concern</option>
          <option>Special or Unusual Request</option>
          <option>Shipping Question</option>
          <option>Other</option>
        </select>
        <label htmlFor="support-order">Order Number (Optional)</label>
        <input id="support-order" name="order" type="text" maxLength={100} />
        <label htmlFor="support-message">Your Message</label>
        <textarea id="support-message" name="message" rows={5} maxLength={1500} required placeholder="Tell us how we can help..." />
        <button className="gold-button full-width" type="submit">Open Email to Send</button>
        <small className="muted">Opens your email app with your message ready to send. Please do not include payment card details or passwords.</small>
        <small className="muted" style={{overflowWrap: "anywhere"}}>
          Or email us directly at <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.
        </small>
      </form>
    </section>
  );
}

function ContestCountdown() {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    function updateCountdown() {
      const now = new Date();

      const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

      setRemaining(Math.max(0, Math.floor((nextMonth - now) / 1000)));
    }

    updateCountdown();

    const timer = setInterval(updateCountdown, 1000);

    return () => clearInterval(timer);
  }, []);

  const units = [
    ["Days", Math.floor(remaining / 86400)],
    ["Hours", Math.floor((remaining % 86400) / 3600)],
    ["Minutes", Math.floor((remaining % 3600) / 60)],
    ["Seconds", remaining % 60],
  ];

  return (
    <div className="countdown">
      {units.map(([label, value]) => (
        <div className="countdown-item" key={label}>
          <strong>{String(value).padStart(2, "0")}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

// Hash routing keeps direct links and refreshes working on static hosting.
function PageScroll() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (hash) {
        document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" });
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pathname, hash, key]);

  return null;
}

function App() {
  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("mbv-cart") || "[]");
      return Array.isArray(saved)
        ? saved.map((item) => {
            const product = allProducts.find((entry) => entry.id === item.id);
            const updated = { ...item };
            delete updated.value;
            return product
              ? { ...updated, price: product.price,
                  total: product.price + (item.personalized ? 10 : 0) }
              : updated;
          })
        : [];
    } catch {
      return [];
    }
  });

  const [acceptedPolicy, setAcceptedPolicy] = useState(false);
  const [notification, setNotification] = useState("");

  useEffect(() => {
    localStorage.setItem("mbv-cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => setNotification(""), 3000);

    return () => clearTimeout(timer);
  }, [notification]);

  const subtotal = cart.reduce((sum, item) => sum + item.total, 0);

  function addToCart(item) {
    setCart((previous) => [...previous, item]);
    setAcceptedPolicy(false);
    setNotification(`${item.name} added to your cart!`);
  }

  function removeFromCart(cartId) {
    setCart((previous) => previous.filter((item) => item.cartId !== cartId));
    setAcceptedPolicy(false);
  }

  return (
    <HashRouter>
      <PageScroll />
      <div className="site">
        <VaultFlashlight />
        <div className="announcement">
          UNLOCK THE MYSTERY. DISCOVER THE SURPRISE.
        </div>

        <header className="header">
          <Link className="logo" to="/#home">
            <span className="logo-icon">◈</span>
            <span>
              MYSTERY BOX
              <strong>VAULT</strong>
            </span>
          </Link>

          <nav className="navigation" aria-label="Main navigation">
            <Link to="/#home">Home</Link>
            <Link to="/#shop">Shop</Link>

            <Link to="/#exclusive-vault" className="exclusive-nav">
              Exclusive Vault
            </Link>

            <Link to="/#how-it-works">How It Works</Link>
            <Link to="/#contest">Monthly Contest</Link>
            <Link to="/#faq">FAQ</Link>
            <Link to="/#support">Contact</Link>
          </nav>

          <Link className="cart-button" to="/#cart">
            Cart ({cart.length})
          </Link>
        </header>

        <main>
          <Routes>
            <Route
              path="/"
              element={
                <>
                  <section className="hero" id="home">
                    <div className="hero-content">
                      <span className="eyebrow">THE SURPRISE IS WORTH IT</span>

                      <h1>
                        Unlock the Mystery.
                        <span>Discover the Value.</span>
                      </h1>

                      <p>
                        Unpredictable surprises. Discover a mystery assortment
                        of merchandise in every box. Products and quantities vary.
                      </p>

                      <Link to="/#shop" className="gold-button">
                        Unlock Your Vault
                      </Link>

                      <div className="hero-benefits">
                        <span>✓ Mystery Assortments</span>
                        <span>✓ Optional Personalization</span>
                        <span>✓ Monthly Giveaways</span>
                      </div>
                    </div>
                  </section>

                  <section className="section" id="shop">
                    <div className="section-heading">
                      <span className="eyebrow">CHOOSE YOUR SURPRISE</span>
                      <h2>Explore the Vault</h2>
                      <p>Four boxes. Endless possibilities.</p>
                    </div>

                    <div className="product-grid">
                      {products.map((product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          addToCart={addToCart}
                        />
                      ))}
                    </div>
                  </section>

                  <ExclusiveVault products={exclusiveProducts} ProductCard={ProductCard} addToCart={addToCart} />

                  <section className="section how-it-works" id="how-it-works">
                    <div className="section-heading">
                      <span className="eyebrow">THREE SIMPLE STEPS</span>
                      <h2>How It Works</h2>
                    </div>

                    <div className="steps-grid">
                      <article className="step-card">
                        <span className="step-number">01</span>
                        <h3>Choose Your Box</h3>
                        <p>
                          Choose a $25 Standard, $60 Premium, $100 Gold or $250 Diamond Vault.
                        </p>
                      </article>

                      <article className="step-card">
                        <span className="step-number">02</span>
                        <h3>Make It Personal</h3>
                        <p>
                          Customize any mystery box by age and gender for an additional $10.
                        </p>
                      </article>

                      <article className="step-card">
                        <span className="step-number">03</span>
                        <h3>Unlock the Surprise</h3>
                        <p>
                          Receive your mystery box, discover what's inside, and
                          enjoy the surprise.
                        </p>
                      </article>
                    </div>
                  </section>

                  <section className="section contest" id="contest">
                    <span className="eyebrow">ONE WINNER. EVERY MONTH.</span>

                    <h2>Unbox. Share. Win.</h2>

                    <p>
                      Show us your Mystery Box Vault unboxing for a chance to
                      win another mystery box absolutely FREE!
                    </p>

                    <div className="hashtag">#UnlockTheVault</div>

                    <p className="secondary-hashtag">
                      #MysteryBoxVault · #MysteryBoxVaultContest
                    </p>

                    <div className="contest-steps">
                      <span>01. Unbox your mystery box</span>
                      <span>
                        02. Post to at least two social media accounts
                      </span>
                      <span>03. Include all official contest hashtags</span>
                    </div>

                    <div className="contest-eligibility">
                      <h3>How to Qualify</h3>
                      <p>
                        To be eligible to win a FREE Mystery Box, you must share
                        your unboxing on at least two of your social media
                        accounts using all three official hashtags:
                      </p>

                      <p className="required-hashtags">
                        #UnlockTheVault
                        <br />
                        #MysteryBoxVault
                        <br />
                        #MysteryBoxVaultContest
                      </p>

                      <p>
                        Both posts must be publicly visible for verification.
                        One winner will be selected each month based on
                        creativity and presentation.
                      </p>
                    </div>

                    <h3>Monthly Entry Countdown</h3>

                    <ContestCountdown />

                    <p className="muted">
                      One winning unboxing will be selected each month based on
                      creativity and presentation.
                    </p>

                    <small>
                      Contest launch date and official rules coming soon.
                    </small>
                  </section>

                  <section className="section" id="winners">
                    <div className="section-heading">
                      <span className="eyebrow">THE HALL OF FAME</span>
                      <h2>Winner's Vault</h2>
                      <p>Our monthly unboxing champions.</p>
                    </div>

                    <div className="empty-state">
                      <span className="winner-icon">♛</span>
                      <h3>Our First Winner Is Coming</h3>
                      <p>
                        Your unboxing could be the first featured in the
                        Winner's Vault.
                      </p>
                    </div>
                  </section>

                  <section className="section" id="cart">
                    <div className="section-heading">
                      <span className="eyebrow">YOUR SELECTIONS</span>
                      <h2>Your Shopping Cart</h2>
                    </div>

                    <div className="cart-panel">
                      {cart.length === 0 ? (
                        <div className="empty-state">
                          <h3>Your vault is empty.</h3>
                          <p>Discover your next surprise.</p>
                          <Link className="gold-button" to="/#shop">
                            Shop Mystery Boxes
                          </Link>
                        </div>
                      ) : (
                        <>
                          {cart.map((item) => (
                            <div className="cart-item" key={item.cartId}>
                              <div>
                                <h3>{item.name}</h3>

                                <p>
                                  {item.personalized
                                    ? ["Personalized", item.gender, item.age].filter(Boolean).join(" · ")
                                    : item.totalMystery
                                      ? "Chaos Mode · Extra-random assortment"
                                      : "Standard assortment"}
                                </p>

                                {item.theme && <p>Theme: {item.theme}</p>}
                                {item.notes && <p>Additional requests: {item.notes}</p>}

                                <button
                                  className="remove-button"
                                  onClick={() => removeFromCart(item.cartId)}
                                >
                                  Remove
                                </button>
                              </div>

                              <strong>{money(item.total)}</strong>
                            </div>
                          ))}

                          <div className="cart-total">
                            <span>Subtotal</span>
                            <strong>{money(subtotal)}</strong>
                          </div>

                          <p className="muted">
                            Shipping and applicable taxes are not included.
                          </p>

                          <label className="policy-checkbox">
                            <input
                              type="checkbox"
                              checked={acceptedPolicy}
                              onChange={(e) =>
                                setAcceptedPolicy(e.target.checked)
                              }
                            />
                            I understand that all sales are final and mystery
                            box contents are a surprise.
                          </label>

                          <button className="gold-button full-width" disabled>
                            Checkout Coming Soon
                          </button>

                          <small className="checkout-note">
                            Online payments are not yet connected.
                          </small>
                        </>
                      )}
                    </div>
                  </section>

                  <section className="section" id="faq">
                    <div className="section-heading">
                      <span className="eyebrow">HAVE QUESTIONS?</span>
                      <h2>Frequently Asked Questions</h2>
                    </div>

                    <div className="faq-list">
                      <details>
                        <summary>What is inside a mystery box?</summary>
                        <p>
                          The contents are a surprise! Each box contains an
                          assortment of merchandise.
                        </p>
                      </details>

                      <details>
                        <summary>Can I personalize my mystery box?</summary>
                        <p>
                          Yes! Personalization is $10 for any mystery box. Select the recipient's
                          gender and age group: Toddler (ages 1-5), Child (ages 6-12),
                          Teenager (ages 13-19), Young Adult (ages 20-29),
                          Adult (ages 30-59), or Senior (ages 60+).
                        </p>
                      </details>

                      <details>
                        <summary>Can I return my mystery box?</summary>
                        <p>
                          All sales are final. We do not accept returns or
                          exchanges based on personal preferences. Damaged,
                          defective or incorrect orders will be addressed in
                          accordance with applicable consumer rights.
                        </p>
                      </details>

                      <details>
                        <summary>How can I win a free mystery box?</summary>
                        <p>
                          Share your unboxing on at least two of your social
                          media accounts using #UnlockTheVault, #MysteryBoxVault
                          and #MysteryBoxVaultContest. Both posts must be
                          publicly visible for verification. One winner will
                          receive a free Mystery Box each month once the contest
                          launches.
                        </p>
                      </details>

                      <details>
                        <summary>How long does shipping take?</summary>
                        <p>
                          Shipping rates and delivery estimates will be
                          announced before the store launches.
                        </p>
                      </details>
                    </div>
                  </section>

                  <CustomerSupport />
                </>
              }
            />

            <Route path="/exclusive-vault" element={<Navigate to="/#exclusive-vault" replace />} />
          </Routes>
        </main>

        <footer className="footer">
          <div className="footer-brand">
            <h3>MYSTERY BOX VAULT</h3>
            <p>Unlock the mystery. Discover the value.</p>
          </div>

          <div className="footer-links">
            <Link to="/#shop">Shop</Link>
            <Link to="/#exclusive-vault">Exclusive Vault</Link>
            <Link to="/#contest">Contest</Link>
            <Link to="/#faq">FAQ & Returns Policy</Link>
            <Link to="/#support">Customer Support</Link>
          </div>

          <p className="footer-hashtag">#UnlockTheVault</p>

          <div className="footer-signature">
            <img
              src={`${import.meta.env.BASE_URL}images/js-logo.svg`}
              alt="Jordan Slisz signature"
            />
          </div>

          <p className="designer-copyright">
            © {new Date().getFullYear()} Jordan Slisz || Mystery Box Vault ~ All
            rights reserved.
          </p>
        </footer>

        {notification && (
          <div className="notification" role="status">
            ✓ {notification}
          </div>
        )}
      </div>
    </HashRouter>
  );
}

export default App;
