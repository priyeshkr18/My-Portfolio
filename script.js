/* =========================================
	 PORTFOLIO SCRIPT — Priyesh Choudhary
	 ========================================= */

"use strict";

/* =========================================
	 1. PRELOADER
	 ========================================= */
const preloader = document.getElementById("preloader");
const preloaderFill = document.querySelector(".preloader-fill");
const preloaderText = document.getElementById("preloader-text");

const LOAD_MESSAGES = [
	"INITIALIZING SYSTEMS...",
	"LOADING SECURITY MODULES...",
	"ESTABLISHING SECURE CONNECTION...",
	"DECRYPTING PORTFOLIO DATA...",
	"ACCESS GRANTED — WELCOME"
];

let loadProgress = 0;

function updatePreloader() {
	loadProgress += Math.random() * 18 + 5;
	if (loadProgress > 100) loadProgress = 100;

	preloaderFill.style.width = loadProgress + "%";

	const msgIndex = Math.min(
		Math.floor((loadProgress / 100) * LOAD_MESSAGES.length),
		LOAD_MESSAGES.length - 1
	);
	preloaderText.textContent = LOAD_MESSAGES[msgIndex];

	if (loadProgress < 100) {
		setTimeout(updatePreloader, 80 + Math.random() * 120);
	} else {
		setTimeout(() => {
			preloader.classList.add("hidden");
			document.body.dispatchEvent(new Event("portfolioReady"));
			initCounters();
			initSkillBars();
		}, 600);
	}
}

window.addEventListener("DOMContentLoaded", () => {
	setTimeout(updatePreloader, 200);
});

/* =========================================
	 2. MATRIX / PARTICLE CANVAS
	 ========================================= */
const canvas = document.getElementById("matrix-canvas");
const ctx = canvas.getContext("2d");

let columns = [];
let animationId;

const CHARS = "アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789ABCDEF<>{}[]|⚡🔐⚙";

function resizeCanvas() {
	canvas.width = window.innerWidth;
	canvas.height = window.innerHeight;
	const colCount = Math.floor(canvas.width / 18);
	columns = [];
	for (let i = 0; i < colCount; i++) {
		columns.push({
			x: i * 18 + 9,
			y: Math.random() * canvas.height * -1,
			speed: 0.8 + Math.random() * 2.5,
			length: 8 + Math.floor(Math.random() * 18),
			chars: [],
			opacity: 0.3 + Math.random() * 0.7
		});
		for (let j = 0; j < columns[i].length; j++) {
			columns[i].chars.push(CHARS[Math.floor(Math.random() * CHARS.length)]);
		}
	}
}

function drawMatrix() {
	ctx.clearRect(0, 0, canvas.width, canvas.height);

	columns.forEach((col) => {
		col.y += col.speed;

		// Mutate chars occasionally
		if (Math.random() < 0.08) {
			const idx = Math.floor(Math.random() * col.chars.length);
			col.chars[idx] = CHARS[Math.floor(Math.random() * CHARS.length)];
		}

		col.chars.forEach((char, i) => {
			const y = col.y - i * 18;
			if (y < -18 || y > canvas.height + 18) return;

			const alpha = i === 0
				? col.opacity
				: col.opacity * (1 - i / col.chars.length) * 0.6;

			if (i === 0) {
				ctx.fillStyle = `rgba(210, 121, 255, ${alpha})`;
				ctx.shadowBlur = 10;
				ctx.shadowColor = "rgba(210, 121, 255, 0.8)";
			} else if (i < 3) {
				ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.8})`;
				ctx.shadowBlur = 0;
			} else {
				ctx.fillStyle = `rgba(155, 48, 255, ${alpha * 0.5})`;
				ctx.shadowBlur = 0;
			}

			ctx.font = `bold 14px "JetBrains Mono", monospace`;
			ctx.fillText(char, col.x, y);
		});

		// Reset column
		if (col.y - col.chars.length * 18 > canvas.height) {
			col.y = Math.random() * canvas.height * -0.5;
			col.speed = 0.8 + Math.random() * 2.5;
			col.opacity = 0.3 + Math.random() * 0.7;
		}
	});

	ctx.shadowBlur = 0;
	animationId = requestAnimationFrame(drawMatrix);
}

resizeCanvas();
drawMatrix();

let resizeTimer;
window.addEventListener("resize", () => {
	clearTimeout(resizeTimer);
	resizeTimer = setTimeout(() => {
		cancelAnimationFrame(animationId);
		resizeCanvas();
		drawMatrix();
	}, 200);
});

/* =========================================
	 3. CUSTOM CURSOR
	 ========================================= */
const cursorDot = document.getElementById("cursor-dot");
const cursorRing = document.getElementById("cursor-ring");
const trailContainer = document.getElementById("cursor-trail-container");

let mouseX = 0, mouseY = 0;
let dotX = 0, dotY = 0;
let ringX = 0, ringY = 0;

document.addEventListener("mousemove", (e) => {
	mouseX = e.clientX;
	mouseY = e.clientY;

	cursorDot.style.left = mouseX + "px";
	cursorDot.style.top = mouseY + "px";

	// Spawn trail
	if (Math.random() > 0.6) spawnTrail(mouseX, mouseY);
});

function animateCursor() {
	ringX += (mouseX - ringX) * 0.15;
	ringY += (mouseY - ringY) * 0.15;
	cursorRing.style.left = ringX + "px";
	cursorRing.style.top = ringY + "px";
	requestAnimationFrame(animateCursor);
}
animateCursor();

function spawnTrail(x, y) {
	const trail = document.createElement("div");
	trail.className = "cursor-trail";
	trail.style.left = x + "px";
	trail.style.top = y + "px";
	trail.style.width = (2 + Math.random() * 4) + "px";
	trail.style.height = trail.style.width;
	trail.style.opacity = "0.5";
	trailContainer.appendChild(trail);
	setTimeout(() => trail.remove(), 600);
}

// Hover state
const interactiveSelectors = "a, button, .tile, .project-card, .book-card, .thought-card, .cert-chip, .tag, .timeline-card, .copy-trigger";

document.addEventListener("mouseover", (e) => {
	if (e.target.closest(interactiveSelectors)) {
		document.body.classList.add("hovered");
	}
});

document.addEventListener("mouseout", (e) => {
	if (e.target.closest(interactiveSelectors)) {
		document.body.classList.remove("hovered");
	}
});

/* =========================================
	 4. NAVIGATION
	 ========================================= */
const nav = document.getElementById("main-nav");
const hamburger = document.getElementById("nav-hamburger");
const mobileMenu = document.getElementById("mobile-menu");

window.addEventListener("scroll", () => {
	if (window.scrollY > 60) {
		nav.classList.add("scrolled");
	} else {
		nav.classList.remove("scrolled");
	}
});

hamburger.addEventListener("click", () => {
	mobileMenu.classList.toggle("open");
	const spans = hamburger.querySelectorAll("span");
	if (mobileMenu.classList.contains("open")) {
		spans[0].style.transform = "rotate(45deg) translate(5px, 5px)";
		spans[1].style.opacity = "0";
		spans[2].style.transform = "rotate(-45deg) translate(5px, -5px)";
	} else {
		spans[0].style.transform = "";
		spans[1].style.opacity = "";
		spans[2].style.transform = "";
	}
});

document.querySelectorAll(".mobile-link").forEach((link) => {
	link.addEventListener("click", () => {
		mobileMenu.classList.remove("open");
		const spans = hamburger.querySelectorAll("span");
		spans[0].style.transform = "";
		spans[1].style.opacity = "";
		spans[2].style.transform = "";
	});
});

// Active nav link on scroll
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav-link");

window.addEventListener("scroll", () => {
	let current = "";
	sections.forEach((section) => {
		const top = section.offsetTop - 120;
		if (window.scrollY >= top) current = section.getAttribute("id");
	});
	navLinks.forEach((link) => {
		link.style.color = "";
		if (link.getAttribute("href") === "#" + current) {
			link.style.color = "var(--accent)";
		}
	});
});

/* =========================================
	 5. TYPEWRITER EFFECT
	 ========================================= */
const typewriterEl = document.getElementById("typewriter-role");
const ROLES = [
	"Security Researcher",
	"Ethical Hacker",
	"Penetration Tester",
	"Red Teamer",
	"SOC Analyst",
	"Full Stack Developer"
];

let roleIdx = 0, charIdx = 0, isDeleting = false;

function typewriterTick() {
	const current = ROLES[roleIdx];

	if (isDeleting) {
		typewriterEl.textContent = current.substring(0, charIdx - 1);
		charIdx--;
	} else {
		typewriterEl.textContent = current.substring(0, charIdx + 1);
		charIdx++;
	}

	let speed = isDeleting ? 45 : 130;

	if (!isDeleting && charIdx === current.length) {
		isDeleting = true;
		speed = 2200;
	} else if (isDeleting && charIdx === 0) {
		isDeleting = false;
		roleIdx = (roleIdx + 1) % ROLES.length;
		speed = 400;
	}

	setTimeout(typewriterTick, speed);
}

typewriterTick();

/* =========================================
	 6. GLITCH EFFECT ON NAME
	 ========================================= */
const nameGlitch = document.querySelector(".name-glitch");

function triggerGlitch() {
	if (!nameGlitch) return;
	nameGlitch.classList.add("glitching");
	setTimeout(() => nameGlitch.classList.remove("glitching"), 200);
}

setInterval(() => {
	if (Math.random() > 0.65) triggerGlitch();
}, 2500);

if (nameGlitch) {
	nameGlitch.addEventListener("click", () => {
		for (let i = 0; i < 5; i++) {
			setTimeout(triggerGlitch, i * 80);
		}
	});
}

/* =========================================
	 7. SCROLL REVEAL
	 ========================================= */
const revealObserver = new IntersectionObserver(
	(entries) => {
		entries.forEach((entry) => {
			if (entry.isIntersecting) {
				entry.target.classList.add("visible");

				// Trigger skill bars when about section reveals
				if (entry.target.closest("#about")) {
					initSkillBars();
				}
			}
		});
	},
	{ threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
);

document.querySelectorAll(".reveal-up, .reveal-left, .reveal-right").forEach((el, i) => {
	if (el.closest(".hero")) {
		// Hero items reveal with staggered delay
		el.style.transitionDelay = (i * 0.12) + "s";
		setTimeout(() => el.classList.add("visible"), 200 + i * 120);
	} else {
		revealObserver.observe(el);
	}
});

/* =========================================
	 8. COUNTER ANIMATION
	 ========================================= */
function initCounters() {
	const counters = document.querySelectorAll(".stat-num[data-target]");
	counters.forEach((counter) => {
		const target = parseInt(counter.getAttribute("data-target"), 10);
		let current = 0;
		const increment = target / 40;
		const timer = setInterval(() => {
			current += increment;
			if (current >= target) {
				current = target;
				clearInterval(timer);
			}
			counter.textContent = Math.round(current);
		}, 40);
	});
}

/* =========================================
	 9. SKILL BARS
	 ========================================= */
let skillBarsInit = false;

function initSkillBars() {
	if (skillBarsInit) return;
	skillBarsInit = true;

	document.querySelectorAll(".skill-fill[data-w]").forEach((bar) => {
		const w = bar.getAttribute("data-w");
		setTimeout(() => {
			bar.style.width = w + "%";
		}, 300);
	});
}

/* =========================================
	 10. COPY TO CLIPBOARD
	 ========================================= */
document.addEventListener("click", (e) => {
	const trigger = e.target.closest(".copy-trigger");
	if (!trigger) return;

	const text = trigger.getAttribute("data-copy");
	if (!text) return;

	navigator.clipboard.writeText(text).then(() => {
		showToast("Copied: " + text);
	}).catch(() => {
		// Fallback
		const ta = document.createElement("textarea");
		ta.value = text;
		ta.style.position = "fixed";
		ta.style.opacity = "0";
		document.body.appendChild(ta);
		ta.select();
		document.execCommand("copy");
		document.body.removeChild(ta);
		showToast("Copied: " + text);
	});
});

/* =========================================
	 11. TOAST NOTIFICATION
	 ========================================= */
function showToast(message, isError = false) {
	const container = document.getElementById("toast-container");
	if (!container) return;

	const toast = document.createElement("div");
	toast.className = "toast";
	toast.textContent = message;

	if (isError) {
		toast.style.borderColor = "#ff6464";
		toast.style.color = "#ff6464";
	}

	container.appendChild(toast);

	setTimeout(() => {
		toast.style.animation = "toastSlideOut 0.35s ease-in forwards";
		toast.addEventListener("animationend", () => toast.remove());
	}, 3000);
}

/* =========================================
	 12. MODAL
	 ========================================= */
const modal = document.getElementById("modal");
const modalClose = document.getElementById("modal-close");

function openModal() {
	modal.style.display = "flex";
	document.body.style.overflow = "hidden";
}

function closeModal() {
	modal.style.display = "none";
	document.body.style.overflow = "";
}

if (modalClose) modalClose.addEventListener("click", closeModal);

if (modal) {
	modal.addEventListener("click", (e) => {
		if (e.target === modal) closeModal();
	});
}

document.addEventListener("keydown", (e) => {
	if (e.key === "Escape" && modal.style.display === "flex") closeModal();
});

/* =========================================
	 13. CERT OPENER
	 ========================================= */
function openCert(path) {
	window.open(path, "_blank");
}

/* =========================================
	 14. SECRET ADMIN KEY — TYPE "BOSS" ANYWHERE
	 ========================================= */
let keyBuffer = "";
const SECRET = "BOSS";
let adminActive = false;

document.addEventListener("keydown", (e) => {
	// Skip if typing in an input
	if (
		document.activeElement.tagName === "INPUT" ||
		document.activeElement.tagName === "TEXTAREA" ||
		document.activeElement.tagName === "SELECT"
	) return;

	keyBuffer += e.key.toUpperCase();
	if (keyBuffer.length > SECRET.length) keyBuffer = keyBuffer.slice(-SECRET.length);

	if (keyBuffer === SECRET) {
		keyBuffer = "";
		adminActive = !adminActive;
		toggleAdmin(adminActive);
	}
});

function toggleAdmin(active) {
	const adminNotify = document.getElementById("admin-notify");
	const notifyText = document.getElementById("notify-text");

	// Toggle admin panels
	const adminPanels = document.querySelectorAll(".admin-panel");
	adminPanels.forEach((panel) => {
		panel.style.display = active ? "block" : "none";
	});

	// Toggle delete buttons
	if (active) {
		document.body.classList.add("admin-active");
		notifyText.textContent = "🔐 ADMIN ACCESS GRANTED";
	} else {
		document.body.classList.remove("admin-active");
		notifyText.textContent = "🔒 TERMINAL SECURED";
	}

	adminNotify.style.display = "block";
	setTimeout(() => {
		adminNotify.style.display = "none";
	}, 2500);

	showToast(active ? "ADMIN MODE ENABLED" : "ADMIN MODE DISABLED");
}

/* =========================================
	 15. BOOKS — localStorage CRUD
	 ========================================= */
const BOOKS_KEY = "portfolio_books_v2";

const SEED_BOOKS = [
	{
		id: 1,
		title: "The Web Application Hacker's Handbook",
		author: "Stuttard & Pinto",
		genre: "Security",
		rating: 5,
		review: "The definitive guide to web app hacking. Every single page is gold — I keep coming back to it.",
		cover: null
	},
	{
		id: 2,
		title: "Hacking: The Art of Exploitation",
		author: "Jon Erickson",
		genre: "Security",
		rating: 5,
		review: "Changed how I see low-level systems. The buffer overflow chapters genuinely shifted my thinking.",
		cover: null
	},
	{
		id: 3,
		title: "The Pragmatic Programmer",
		author: "Hunt & Thomas",
		genre: "Programming",
		rating: 4,
		review: "Timeless wisdom on writing clean, maintainable code. Read it early and re-read it often.",
		cover: null
	},
	{
		id: 4,
		title: "Thinking, Fast and Slow",
		author: "Daniel Kahneman",
		genre: "Psychology",
		rating: 4,
		review: "Essential for anyone making decisions under uncertainty — which in security is basically always.",
		cover: null
	}
];

function getBooks() {
	const raw = localStorage.getItem(BOOKS_KEY);
	if (!raw) {
		localStorage.setItem(BOOKS_KEY, JSON.stringify(SEED_BOOKS));
		return SEED_BOOKS;
	}
	try { return JSON.parse(raw); }
	catch (e) { return SEED_BOOKS; }
}

function saveBooks(books) {
	localStorage.setItem(BOOKS_KEY, JSON.stringify(books));
}

function renderBooks() {
	const container = document.getElementById("books-feed");
	if (!container) return;

	const books = getBooks();
	container.innerHTML = "";

	if (!books.length) {
		container.innerHTML = `<div class="empty-state">No books yet — add one via admin mode.</div>`;
		return;
	}

	books.forEach((book, index) => {
		const stars = "★".repeat(book.rating) + "☆".repeat(5 - book.rating);
		const initials = book.title.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();

		const card = document.createElement("div");
		card.className = "book-card reveal-up";
		card.style.animationDelay = (index * 0.1) + "s";
		card.innerHTML = `
      <button class="book-delete" onclick="deleteBook(${book.id})">✕ Delete</button>
      <div class="book-header">
        <div class="book-cover">
          ${book.cover
				? `<img src="${book.cover}" alt="${book.title}" onerror="this.parentElement.textContent='${initials}'" />`
				: initials
			}
        </div>
        <div class="book-meta">
          <span class="book-genre">${book.genre}</span>
          <div class="book-title">${book.title}</div>
          <div class="book-author">${book.author}</div>
        </div>
        <div class="book-rating">${stars}</div>
      </div>
      <div class="book-review">"${book.review}"</div>
    `;
		container.appendChild(card);
		revealObserver.observe(card);
	});
}

function publishBook() {
	const title = document.getElementById("book-title").value.trim();
	const author = document.getElementById("book-author").value.trim();
	const cover = document.getElementById("book-cover").value.trim();
	const review = document.getElementById("book-review").value.trim();
	const genre = document.getElementById("book-genre").value;
	const rating = parseInt(document.getElementById("book-rating").value, 10);

	if (!title || !author || !review) {
		showToast("Fill in Title, Author, and Review", true);
		return;
	}

	const books = getBooks();
	const newBook = {
		id: Date.now(),
		title, author, cover: cover || null, review, genre, rating
	};

	books.unshift(newBook);
	saveBooks(books);

	// Reset fields
	document.getElementById("book-title").value = "";
	document.getElementById("book-author").value = "";
	document.getElementById("book-cover").value = "";
	document.getElementById("book-review").value = "";

	renderBooks();
	showToast("Book added: " + title);
}

function deleteBook(id) {
	const books = getBooks().filter(b => b.id !== id);
	saveBooks(books);
	renderBooks();
	showToast("Book removed");
}

/* =========================================
	 16. THOUGHTS / POSTS — localStorage CRUD
	 ========================================= */
const POSTS_KEY = "portfolio_thoughts_v2";

const SEED_POSTS = [
	{
		id: 1,
		type: "INSIGHT",
		title: "Why Recon Is 80% of the Work",
		body: "Most beginners rush to exploitation. But seasoned pentesters know: the quality of your attack is directly proportional to the depth of your recon. A well-mapped attack surface makes every subsequent step more precise, less noisy, and far more effective. Slow down before you fire.",
		date: "May 2025",
		likes: 14
	},
	{
		id: 2,
		type: "TOOL TIP",
		title: "Nmap Isn't Just for Port Scanning",
		body: "NSE scripts are criminally underused. nmap --script=vuln can surface known CVEs instantly. nmap --script=http-headers reveals server fingerprints. And nmap -sV --version-intensity 9 gives you service versions that open up the entire exploit database. Stop using it as a port scanner.",
		date: "April 2025",
		likes: 22
	},
	{
		id: 3,
		type: "LEARNING",
		title: "SIEM Logic Isn't Magic — It's Pattern Recognition",
		body: "After building my own mini-SIEM lab with Wazuh and Elasticsearch, the one thing that stood out: alert quality is only as good as your correlation rules. Garbage rules = alert fatigue. Tight, contextual rules = real signal. Start with authentication failures, then privilege escalation attempts. Build from there.",
		date: "March 2025",
		likes: 18
	}
];

function getPosts() {
	const raw = localStorage.getItem(POSTS_KEY);
	if (!raw) {
		localStorage.setItem(POSTS_KEY, JSON.stringify(SEED_POSTS));
		return SEED_POSTS;
	}
	try { return JSON.parse(raw); }
	catch (e) { return SEED_POSTS; }
}

function savePosts(posts) {
	localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
}

const LIKED_KEY = "portfolio_liked_v2";

function getLiked() {
	const raw = localStorage.getItem(LIKED_KEY);
	if (!raw) return {};
	try { return JSON.parse(raw); }
	catch (e) { return {}; }
}

function saveLiked(obj) {
	localStorage.setItem(LIKED_KEY, JSON.stringify(obj));
}

function renderPosts() {
	const container = document.getElementById("thoughts-feed");
	if (!container) return;

	const posts = getPosts();
	const liked = getLiked();
	container.innerHTML = "";

	if (!posts.length) {
		container.innerHTML = `<div class="empty-state">No thoughts yet — add one via admin mode.</div>`;
		return;
	}

	posts.forEach((post, index) => {
		const isLiked = !!liked[post.id];

		const card = document.createElement("div");
		card.className = "thought-card reveal-up";
		card.style.animationDelay = (index * 0.1) + "s";
		card.innerHTML = `
      <div class="thought-top">
        <span class="thought-type">${post.type}</span>
        <span class="thought-date">${post.date}</span>
      </div>
      <h3 class="thought-title">${post.title}</h3>
      <p class="thought-body">${post.body}</p>
      <div class="thought-footer">
        <button class="like-btn ${isLiked ? "liked" : ""}" onclick="handleLike(${post.id}, this)">
          ${isLiked ? "♥" : "♡"} <span class="like-count">${post.likes}</span>
        </button>
        <button class="thought-delete" onclick="deletePost(${post.id})">✕ Delete</button>
      </div>
    `;
		container.appendChild(card);
		revealObserver.observe(card);
	});
}

function publishPost() {
	const type = document.getElementById("post-type").value;
	const title = document.getElementById("post-title").value.trim();
	const body = document.getElementById("post-body").value.trim();

	if (!title || !body) {
		showToast("Fill in Title and Body", true);
		return;
	}

	const posts = getPosts();
	const now = new Date();
	const dateStr = now.toLocaleDateString("en-US", { month: "long", year: "numeric" });

	const newPost = {
		id: Date.now(),
		type, title, body,
		date: dateStr,
		likes: 0
	};

	posts.unshift(newPost);
	savePosts(posts);

	document.getElementById("post-title").value = "";
	document.getElementById("post-body").value = "";

	renderPosts();
	showToast("Post published: " + title);
}

function handleLike(id, btn) {
	const posts = getPosts();
	const liked = getLiked();
	const post = posts.find(p => p.id === id);
	if (!post) return;

	if (liked[id]) {
		post.likes = Math.max(0, post.likes - 1);
		delete liked[id];
		btn.classList.remove("liked");
		btn.querySelector(".like-count").textContent = post.likes;
		btn.innerHTML = `♡ <span class="like-count">${post.likes}</span>`;
	} else {
		post.likes++;
		liked[id] = true;
		btn.classList.add("liked");
		btn.innerHTML = `♥ <span class="like-count">${post.likes}</span>`;

		// Heart burst animation
		const rect = btn.getBoundingClientRect();
		for (let i = 0; i < 6; i++) {
			spawnHeart(rect.left + rect.width / 2, rect.top + rect.height / 2);
		}
	}

	savePosts(posts);
	saveLiked(liked);
}

function spawnHeart(x, y) {
	const heart = document.createElement("div");
	heart.style.cssText = `
    position: fixed;
    left: ${x}px; top: ${y}px;
    color: var(--accent);
    font-size: ${12 + Math.random() * 14}px;
    pointer-events: none;
    z-index: 9999;
    transform: translate(-50%, -50%);
    animation: heartFloat 1s ease-out forwards;
    user-select: none;
  `;
	heart.textContent = "♥";
	document.body.appendChild(heart);

	const dx = (Math.random() - 0.5) * 60;
	heart.animate([
		{ opacity: 1, transform: `translate(calc(-50% + ${dx * 0}px), -50%) scale(1)` },
		{ opacity: 0, transform: `translate(calc(-50% + ${dx}px), calc(-50% - 60px)) scale(0.5)` }
	], { duration: 900, easing: "ease-out", fill: "forwards" });

	setTimeout(() => heart.remove(), 950);
}

function deletePost(id) {
	const posts = getPosts().filter(p => p.id !== id);
	savePosts(posts);
	renderPosts();
	showToast("Post deleted");
}

/* =========================================
	 17. TILT EFFECT ON CARDS
	 ========================================= */
function initTilt(selector) {
	document.querySelectorAll(selector).forEach((el) => {
		el.addEventListener("mousemove", (e) => {
			const rect = el.getBoundingClientRect();
			const x = e.clientX - rect.left;
			const y = e.clientY - rect.top;
			const cx = rect.width / 2;
			const cy = rect.height / 2;
			const rotX = ((y - cy) / cy) * -8;
			const rotY = ((x - cx) / cx) * 8;
			el.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px)`;
			el.style.transition = "transform 0.1s ease";
		});

		el.addEventListener("mouseleave", () => {
			el.style.transform = "";
			el.style.transition = "all 0.5s cubic-bezier(0.25, 0.8, 0.25, 1)";
		});

		el.addEventListener("mouseenter", () => {
			el.style.transition = "transform 0.1s ease";
		});
	});
}

initTilt(".project-card, .timeline-card, .book-card, .thought-card");

/* =========================================
	 18. SMOOTH ANCHOR SCROLL
	 ========================================= */
document.querySelectorAll('a[href^="#"]').forEach((link) => {
	link.addEventListener("click", (e) => {
		const targetId = link.getAttribute("href");
		if (targetId === "#") return;
		const target = document.querySelector(targetId);
		if (!target) return;
		e.preventDefault();
		const offset = 80;
		const top = target.getBoundingClientRect().top + window.scrollY - offset;
		window.scrollTo({ top, behavior: "smooth" });
	});
});

/* =========================================
	 19. SCANLINE EFFECT ON CANVAS HOVER
	 ========================================= */
let scanlineActive = false;

document.addEventListener("keydown", (e) => {
	if (e.key === "s" && e.ctrlKey && !e.shiftKey) {
		e.preventDefault();
		scanlineActive = !scanlineActive;
		canvas.style.opacity = scanlineActive ? "0.15" : "0.07";
		showToast(scanlineActive ? "Enhanced Matrix Mode" : "Normal Mode");
	}
});

/* =========================================
	 20. PARTICLE CLICK BURST
	 ========================================= */
document.addEventListener("click", (e) => {
	if (e.target.tagName === "BUTTON" || e.target.tagName === "A") return;

	for (let i = 0; i < 5; i++) {
		const particle = document.createElement("div");
		const size = 3 + Math.random() * 5;
		particle.style.cssText = `
      position: fixed;
      left: ${e.clientX}px; top: ${e.clientY}px;
      width: ${size}px; height: ${size}px;
      background: var(--accent);
      border-radius: 50%;
      pointer-events: none;
      z-index: 9999;
      transform: translate(-50%, -50%);
    `;
		document.body.appendChild(particle);

		const angle = (Math.PI * 2 * i) / 5;
		const dist = 30 + Math.random() * 40;
		particle.animate([
			{ opacity: 0.8, transform: `translate(-50%, -50%) scale(1)` },
			{
				opacity: 0,
				transform: `translate(calc(-50% + ${Math.cos(angle) * dist}px), calc(-50% + ${Math.sin(angle) * dist}px)) scale(0)`
			}
		], { duration: 600, easing: "ease-out", fill: "forwards" });

		setTimeout(() => particle.remove(), 650);
	}
});

/* =========================================
	 21. TYPING INDICATOR IN TERMINAL INPUTS
	 ========================================= */
document.querySelectorAll(".terminal-input").forEach((input) => {
	input.addEventListener("focus", () => {
		input.style.boxShadow = "0 0 15px rgba(210,121,255,0.2)";
	});
	input.addEventListener("blur", () => {
		input.style.boxShadow = "";
	});
	input.addEventListener("keydown", (e) => {
		if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
			// Ctrl+Enter submits the nearest admin button
			const btn = input.closest(".admin-fields")?.querySelector(".admin-submit-btn");
			if (btn) btn.click();
		}
	});
});

/* =========================================
	 22. INIT
	 ========================================= */
document.addEventListener("DOMContentLoaded", () => {
	renderBooks();
	renderPosts();
});

// Also init after preloader
document.body.addEventListener("portfolioReady", () => {
	renderBooks();
	renderPosts();
});