// assets/js/main.js

// GSAP and ScrollTrigger are already loaded via CDN in index.html
const gsap = window.gsap
const ScrollTrigger = window.ScrollTrigger

gsap.registerPlugin(ScrollTrigger)

// --- 1. GSAP ANIMATIONS ---
// Page Load Overlay Removal
gsap.to("#pageOverlay", {
  opacity: 0,
  duration: 1,
  ease: "power2.out",
  onComplete: () => {
    const overlay = document.getElementById("pageOverlay")
    if (overlay) overlay.style.display = "none"
  },
})

// Scroll Fade Up Effects
gsap.utils.toArray(".animate-item").forEach((item, i) => {
  gsap.from(item, {
    scrollTrigger: { trigger: item, start: "top 85%", toggleActions: "play none none none" },
    y: 50,
    opacity: 0,
    duration: 0.8,
    delay: 0.1,
    ease: "power3.out",
  })
})

// --- 2. DARK MODE & LOGO SWAP ---
const html = document.documentElement
const toggleBtn = document.getElementById("theme-toggle")
const sunIcon = document.getElementById("sun-icon")
const moonIcon = document.getElementById("moon-icon")
const logoImg = document.getElementById("navbar-logo")

function updateLogo(isDark) {
  if (!logoImg) return
  logoImg.src = isDark ? "assets/images/logo-dark.png" : "assets/images/logo-light.png"
}

// Check Preference on Load
if (
  localStorage.theme === "dark" ||
  (!("theme" in localStorage) && window.matchMedia("(prefers-color-scheme: dark)").matches)
) {
  html.classList.add("dark")
  if (sunIcon) sunIcon.classList.remove("hidden")
  updateLogo(true)
} else {
  html.classList.remove("dark")
  if (moonIcon) moonIcon.classList.remove("hidden")
  updateLogo(false)
}

// Toggle Click Event
if (toggleBtn) {
  toggleBtn.addEventListener("click", () => {
    if (html.classList.contains("dark")) {
      html.classList.remove("dark")
      localStorage.setItem("theme", "light")
      sunIcon.classList.add("hidden")
      moonIcon.classList.remove("hidden")
      updateLogo(false)
    } else {
      html.classList.add("dark")
      localStorage.setItem("theme", "dark")
      moonIcon.classList.add("hidden")
      sunIcon.classList.remove("hidden")
      updateLogo(true)
    }
  })
}

// --- 3. INTERACTIVE MOBILE MENU ---
const mobileBtn = document.getElementById("mobile-menu-btn")
const mobileMenu = document.getElementById("mobile-menu")
const iconMenu = document.getElementById("icon-menu")
const iconClose = document.getElementById("icon-close")
let isMenuOpen = false

if (mobileBtn && mobileMenu) {
  mobileBtn.addEventListener("click", () => {
    isMenuOpen = !isMenuOpen

    if (isMenuOpen) {
      // OPEN: Remove hidden class then animate
      mobileMenu.classList.remove("hidden")
      gsap.fromTo(
        mobileMenu,
        { height: 0, opacity: 0 },
        { height: "auto", opacity: 1, duration: 0.4, ease: "power2.out" },
      )

      // Swap Icons with Rotation
      iconMenu.classList.add("hidden")
      iconClose.classList.remove("hidden")
      gsap.fromTo(iconClose, { rotation: -90 }, { rotation: 0, duration: 0.3 })
    } else {
      // CLOSE: Animate height to 0 then hide
      gsap.to(mobileMenu, {
        height: 0,
        opacity: 0,
        duration: 0.3,
        ease: "power2.in",
        onComplete: () => mobileMenu.classList.add("hidden"),
      })

      // Swap Icons
      iconClose.classList.add("hidden")
      iconMenu.classList.remove("hidden")
      gsap.fromTo(iconMenu, { rotation: 90 }, { rotation: 0, duration: 0.3 })
    }
  })
}

// --- 4. AUTO ACTIVE LINK HIGHLIGHTER ---
// This automatically finds which page you are on and colors the link Blue
const currentPath = window.location.pathname.split("/").pop() || "index.html"
const navLinks = document.querySelectorAll(".nav-link, .mobile-link")

navLinks.forEach((link) => {
  // Check if the link href matches the current file name
  if (link.getAttribute("href") === currentPath) {
    // Add active styles (Blue & Bold)
    link.classList.add("text-accent", "dark:text-blue-400", "font-bold")
    // Remove default inactive styles
    link.classList.remove("text-neutral-600", "dark:text-neutral-400")
  }
})

// --- 5. SMOOTH PAGE TRANSITIONS WITH DYNAMIC LOADING ---
const pageContent = document.getElementById("page-content")

// Store the original content (safe)
const originalContent = pageContent ? pageContent.innerHTML : null

// Page content mapping
const pageMap = {
  "index.html": "home",
  "about.html": "about",
  "services.html": "services",
  "team.html": "team",
  "contact.html": "contact",
}

// Intercept navigation links
if (pageContent) {
  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href")

      // Don't intercept if it's not an internal page
      if (!href || href.startsWith("http") || href.startsWith("#")) return

      e.preventDefault()
      if (window.location.pathname.split("/").pop() === href) return // already on page
      loadPage(href)

      // Close mobile menu if open
      if (mobileMenu && !mobileMenu.classList.contains("hidden")) {
        isMenuOpen = false
        gsap.to(mobileMenu, {
          height: 0,
          opacity: 0,
          duration: 0.3,
          ease: "power2.in",
          onComplete: () => mobileMenu.classList.add("hidden"),
        })
        iconClose.classList.add("hidden")
        iconMenu.classList.remove("hidden")
      }
    })
  })
}

function loadPage(filename) {
  if (!pageContent) {
    // fallback: if no dynamic container, navigate normally
    window.location.href = filename
    return
  }

  // Push history state
  history.pushState({ path: filename }, "", filename)

  // Fade out current content
  gsap.to(pageContent, {
    opacity: 0,
    duration: 0.3,
    ease: "power2.in",
    onComplete: () => {
      // Fetch and load new page content
      fetch(filename)
        .then((response) => response.text())
        .then((html) => {
          // Parse the fetched HTML
          const parser = new DOMParser()
          const doc = parser.parseFromString(html, "text/html")

          // 1) Try get #page-content
          let newContent = doc.getElementById("page-content")?.innerHTML

          // 2) If missing, collect body children except nav/footer
          if (!newContent) {
            const bodyChildren = Array.from(doc.body.children || [])
            const filtered = bodyChildren.filter((el) => {
              const tag = (el.tagName || "").toLowerCase()
              return tag !== "nav" && tag !== "footer"
            })
            newContent = filtered.map((el) => el.outerHTML).join("")
          }

          if (newContent) {
            pageContent.innerHTML = newContent

            // Update document title if provided
            if (doc.title) document.title = doc.title

            // Update active link
            updateActiveLink(filename)

            // Re-register animations for new content
            reloadAnimations()

            // Execute any scripts found in fetched doc (external & inline)
            const fetchedScripts = Array.from(doc.scripts || [])
            fetchedScripts.forEach((s) => {
              const src = s.getAttribute("src")
              if (src) {
                // Avoid duplicate loading
                if (!document.querySelector(`script[src="${src}"]`)) {
                  const scriptEl = document.createElement("script")
                  scriptEl.src = src
                  scriptEl.async = false
                  document.body.appendChild(scriptEl)
                }
              } else if (s.textContent && s.textContent.trim()) {
                const inline = document.createElement("script")
                inline.textContent = s.textContent
                document.body.appendChild(inline)
              }
            })

            // Scroll to top
            window.scrollTo({ top: 0, behavior: "smooth" })

            // Fade in new content
            gsap.to(pageContent, {
              opacity: 1,
              duration: 0.4,
              ease: "power2.out",
            })
          } else {
            // If we couldn't extract content, fallback to full navigation
            window.location.href = filename
          }
        })
        .catch((err) => {
          console.error("Error loading page:", err)
          window.location.href = filename // fallback
        })
    },
  })
}

function updateActiveLink(filename) {
  navLinks.forEach((link) => {
    link.classList.remove("text-accent", "dark:text-blue-400", "font-bold")
    link.classList.add("text-neutral-600", "dark:text-neutral-400")

    if (link.getAttribute("href") === filename) {
      link.classList.add("text-accent", "dark:text-blue-400", "font-bold")
      link.classList.remove("text-neutral-600", "dark:text-neutral-400")
    }
  })
}

function reloadAnimations() {
  // Clear previous scroll triggers
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill())

  // Re-register scroll animations for new content
  gsap.utils.toArray(".animate-item").forEach((item, i) => {
    gsap.from(item, {
      scrollTrigger: { trigger: item, start: "top 85%", toggleActions: "play none none none" },
      y: 50,
      opacity: 0,
      duration: 0.8,
      delay: 0.1,
      ease: "power3.out",
    })
  })
}

// Update history and handle back/forward buttons
window.addEventListener("popstate", () => {
  const current = window.location.pathname.split("/").pop() || "index.html"
  if (pageContent) {
    loadPage(current)
  } else {
    // no dynamic container on this page — do full navigation
    window.location.href = current
  }
})
