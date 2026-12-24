// ===================================
// THE KEEPSAKE STUDIO
// HOMEPAGE INTERACTIONS
// ===================================

// Subtle scrolled state for sticky navbar
const siteNavbar = document.getElementById("siteNavbar") || document.querySelector(".navbar");

function updateNavbarState() {
    if (!siteNavbar) return;
    siteNavbar.classList.toggle("is-scrolled", window.scrollY > 18);
}

window.addEventListener("scroll", updateNavbarState, { passive: true });
updateNavbarState();


// Gentle scroll reveal for editorial sections & cards
const revealElements = document.querySelectorAll(".reveal");

if (revealElements.length > 0) {
    if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry, index) => {
                    if (entry.isIntersecting) {
                        const delay = Math.min(index * 70, 220);
                        entry.target.style.transitionDelay = `${delay}ms`;
                        entry.target.classList.add("is-visible");
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.14, rootMargin: "0px 0px -30px 0px" }
        );

        revealElements.forEach(el => observer.observe(el));
    } else {
        revealElements.forEach(el => el.classList.add("is-visible"));
    }
}
