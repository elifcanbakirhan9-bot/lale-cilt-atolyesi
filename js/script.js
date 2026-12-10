const services = [
	{
		id: "cilt-analizi",
		name: "Cilt analizi & bakım",
		duration: 60,
		price: 950,
		description: "Cildini tanıdığımız, ihtiyacına uygun bakım adımlarını birlikte belirlediğimiz seans.",
		image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=760&q=80",
		alt: "Uzman eşliğinde cilt bakımı"
	},
	{
		id: "nem-ritueli",
		name: "Nem ritüeli",
		duration: 50,
		price: 800,
		description: "Cildine ferahlık ve nem desteği veren, nazik bir yüz bakım ritüeli.",
		image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=760&q=80",
		alt: "Cilt bakımında kullanılan serum ve bakım ürünleri"
	},
	{
		id: "aroma-masaji",
		name: "Yüz masajı",
		duration: 40,
		price: 650,
		description: "Günün temposuna ara vermen için rahatlatıcı, yüz ve boyun masajı.",
		image: "https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&w=760&q=80",
		alt: "Sakin bir bakım alanında dinlenme"
	}
];

const appointmentKey = "laleAppointments";
const accountKey = "laleDemoAccount";

function readStorage(key, fallback) {
	try {
		const stored = localStorage.getItem(key);
		return stored ? JSON.parse(stored) : fallback;
	} catch {
		return fallback;
	}
}

function writeStorage(key, value) {
	try {
		localStorage.setItem(key, JSON.stringify(value));
		return true;
	} catch {
		return false;
	}
}

function escapeHTML(value) {
	return String(value).replace(/[&<>"']/g, (character) => ({
		"&": "&amp;",
		"<": "&lt;",
		">": "&gt;",
		'"': "&quot;",
		"'": "&#39;"
	})[character]);
}

function formatPrice(price) {
	return new Intl.NumberFormat("tr-TR").format(price) + " TL";
}

function renderServices() {
	const homeList = document.querySelector("#home-services");
	if (homeList) {
		homeList.innerHTML = services.map((service) => `
			<article class="service-card">
				<img src="${service.image}" alt="${service.alt}" loading="lazy">
				<div class="service-card-copy">
					<div class="service-card-meta"><span>${service.duration} DAKİKA</span><span>${formatPrice(service.price)}</span></div>
					<h3>${service.name}</h3>
					<p>${service.description}</p>
					<a class="text-link" href="booking.html">Bu bakımı seç <span aria-hidden="true">↗</span></a>
				</div>
			</article>`).join("");
	}

	const serviceSelect = document.querySelector("#service-select");
	if (serviceSelect) {
		services.forEach((service) => {
			const option = document.createElement("option");
			option.value = service.id;
			option.textContent = `${service.name} · ${service.duration} dk · ${formatPrice(service.price)}`;
			serviceSelect.append(option);
		});
	}
}

function showMessage(element, message, isError = false) {
	if (!element) return;
	element.textContent = message;
	element.classList.toggle("error-message", isError);
}

function validateForm(form) {
	let valid = true;
	const fields = [...form.querySelectorAll("input, select, textarea")];

	fields.forEach((field) => {
		const error = field.type === "checkbox"
			? form.querySelector(".consent-error")
			: field.closest(".field")?.querySelector(".field-error");
		let message = "";
		const value = field.type === "checkbox" ? field.checked : field.value.trim();

		if (field.required && !value) {
			message = field.type === "checkbox" ? "Devam etmek için onay vermelisin." : "Bu alanı doldurmalısın.";
		} else if (field.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
			message = "Geçerli bir e-posta adresi yazmalısın.";
		} else if (field.type === "tel" && value && value.replace(/\D/g, "").length < 10) {
			message = "Geçerli bir telefon numarası yazmalısın.";
		} else if (field.type === "date" && value && field.min && value < field.min) {
			message = "Bugün veya ileri bir tarih seçmelisin.";
		} else if (field.minLength > 0 && value && value.length < field.minLength) {
			message = `En az ${field.minLength} karakter yazmalısın.`;
		}

		field.setAttribute("aria-invalid", String(Boolean(message)));
		if (error) error.textContent = message;
		if (message) valid = false;
	});

	return valid;
}

function setMinimumBookingDate() {
	const dateInput = document.querySelector("#booking-date");
	if (!dateInput) return;
	const today = new Date();
	const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
	dateInput.min = localToday;
}

function updateTimeOptions() {
	const dateInput = document.querySelector("#booking-date");
	const timeSelect = document.querySelector("#time-select");
	if (!dateInput || !timeSelect) return;

	timeSelect.innerHTML = '<option value="">Saat seçin</option>';
	if (!dateInput.value) return;

	const selectedDate = new Date(`${dateInput.value}T12:00:00`);
	const day = selectedDate.getDay();
	if (day === 0) {
		timeSelect.innerHTML = '<option value="">Pazar günleri kapalıyız</option>';
		return;
	}

	const lastHour = day === 6 ? 15 : 17;
	const bookedTimes = readStorage(appointmentKey, [])
		.filter((appointment) => appointment.date === dateInput.value)
		.map((appointment) => appointment.time);

	for (let hour = 10; hour <= lastHour; hour += 1) {
		const time = `${String(hour).padStart(2, "0")}:00`;
		if (bookedTimes.includes(time)) continue;
		const option = document.createElement("option");
		option.value = time;
		option.textContent = time;
		timeSelect.append(option);
	}

	if (timeSelect.options.length === 1) {
		timeSelect.innerHTML = '<option value="">Bu gün için uygun saat kalmadı</option>';
	}
}

function handleBooking() {
	const form = document.querySelector("#booking-form");
	if (!form) return;
	const message = document.querySelector("#booking-message");
	const dateInput = document.querySelector("#booking-date");

	dateInput.addEventListener("change", updateTimeOptions);
	form.addEventListener("input", (event) => {
		event.target.removeAttribute("aria-invalid");
		const error = event.target.closest(".field")?.querySelector(".field-error");
		if (error) error.textContent = "";
		showMessage(message, "");
	});

	form.addEventListener("submit", (event) => {
		event.preventDefault();
		showMessage(message, "");
		if (!validateForm(form)) {
			showMessage(message, "Eksik veya hatalı alanları kontrol et.", true);
			form.querySelector('[aria-invalid="true"]')?.focus();
			return;
		}

		const formData = new FormData(form);
		const service = services.find((item) => item.id === formData.get("service"));
		const appointments = readStorage(appointmentKey, []);
		const appointment = {
			id: `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
			name: String(formData.get("name")).trim(),
			phone: String(formData.get("phone")).trim(),
			serviceId: service.id,
			serviceName: service.name,
			price: service.price,
			date: String(formData.get("date")),
			time: String(formData.get("time")),
			note: String(formData.get("note")).trim(),
			status: "Bekliyor"
		};

		if (appointments.some((item) => item.date === appointment.date && item.time === appointment.time)) {
			updateTimeOptions();
			showMessage(message, "Bu saat az önce doldu. Lütfen başka bir saat seç.", true);
			return;
		}
		if (!writeStorage(appointmentKey, [...appointments, appointment])) {
			showMessage(message, "Tarayıcıda saklama izni yok. Ayarlarını kontrol edip tekrar dene.", true);
			return;
		}

		form.reset();
		updateTimeOptions();
		showMessage(message, "Randevu talebin alındı. Teyit için seni telefonla arayacağız.");
	});
}

function formatAppointmentDate(date) {
	return new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short" }).format(new Date(`${date}T12:00:00`));
}

function renderAppointments(filter = "all") {
	const list = document.querySelector("#appointment-list");
	if (!list) return;

	const appointments = readStorage(appointmentKey, []).sort((first, second) =>
		`${first.date} ${first.time}`.localeCompare(`${second.date} ${second.time}`)
	);
	const today = new Date();
	const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
	const upcoming = appointments.filter((appointment) => appointment.date >= localToday);
	document.querySelector("#stat-total").textContent = String(appointments.length);
	document.querySelector("#stat-pending").textContent = String(appointments.filter((item) => item.status === "Bekliyor").length);
	document.querySelector("#stat-upcoming").textContent = String(upcoming.length);

	const visible = appointments.filter((appointment) => {
		if (filter === "upcoming") return appointment.date >= localToday;
		if (filter === "past") return appointment.date < localToday;
		return true;
	});

	if (visible.length === 0) {
		list.innerHTML = `<div class="empty-state"><h3>${filter === "past" ? "Geçmiş randevun yok." : "Takviminde henüz bir randevu yok."}</h3><p>Kendine ayıracağın güzel bir saat seçebilirsin.</p><a class="text-link" href="booking.html">Randevu oluştur <span aria-hidden="true">↗</span></a></div>`;
		return;
	}

	list.innerHTML = visible.map((appointment) => `
		<article class="appointment-row">
			<div class="appointment-date">${escapeHTML(formatAppointmentDate(appointment.date))}<small>${escapeHTML(appointment.time)}</small></div>
			<div class="appointment-service"><strong>${escapeHTML(appointment.serviceName)}</strong><span>${formatPrice(Number(appointment.price))}</span></div>
			<div class="appointment-customer"><strong>${escapeHTML(appointment.name)}</strong><span>${escapeHTML(appointment.phone)}</span></div>
			<span class="appointment-status">${escapeHTML(appointment.status)}</span>
			<button class="remove-appointment" type="button" data-remove="${escapeHTML(appointment.id)}" aria-label="${escapeHTML(appointment.serviceName)} randevu talebini sil" title="Randevuyu sil">×</button>
		</article>`).join("");
}

function handleDashboard() {
	const list = document.querySelector("#appointment-list");
	if (!list) return;
	const filter = document.querySelector("#appointment-filter");
	filter.addEventListener("change", () => renderAppointments(filter.value));
	list.addEventListener("click", (event) => {
		const removeButton = event.target.closest("[data-remove]");
		if (!removeButton) return;
		const appointments = readStorage(appointmentKey, []).filter((item) => item.id !== removeButton.dataset.remove);
		writeStorage(appointmentKey, appointments);
		renderAppointments(filter.value);
	});
	renderAppointments(filter.value);
}

async function hashPassword(password, salt) {
	const encoder = new TextEncoder();
	const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
	const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" }, key, 256);
	return [...new Uint8Array(bits)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function bytesToHex(bytes) {
	return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function handleAccountForms() {
	const registerForm = document.querySelector("#register-form");
	if (registerForm) {
		const message = document.querySelector("#register-message");
		registerForm.addEventListener("submit", async (event) => {
			event.preventDefault();
			showMessage(message, "");
			if (!validateForm(registerForm)) {
				showMessage(message, "Eksik veya hatalı alanları kontrol et.", true);
				registerForm.querySelector('[aria-invalid="true"]')?.focus();
				return;
			}
			if (!crypto?.subtle) {
				showMessage(message, "Güvenli kayıt için sayfayı localhost veya HTTPS üzerinden açmalısın.", true);
				return;
			}

			const data = new FormData(registerForm);
			const accounts = readStorage(accountKey, []);
			const email = String(data.get("email")).trim().toLowerCase();
			if (accounts.some((account) => account.email === email)) {
				showMessage(message, "Bu e-posta ile bir demo hesabı zaten var. Giriş yapabilirsin.", true);
				return;
			}

			try {
				const salt = crypto.getRandomValues(new Uint8Array(16));
				const passwordHash = await hashPassword(String(data.get("password")), salt);
				const account = { name: String(data.get("name")).trim(), email, salt: bytesToHex(salt), passwordHash };
				if (!writeStorage(accountKey, [...accounts, account])) {
					showMessage(message, "Tarayıcıda saklama izni yok. Ayarlarını kontrol edip tekrar dene.", true);
					return;
				}
				registerForm.reset();
				showMessage(message, "Demo hesabın oluşturuldu. Şimdi giriş yapabilirsin.");
			} catch {
				showMessage(message, "Hesap oluşturulamadı. Biraz sonra tekrar dene.", true);
			}
		});
	}

	const loginForm = document.querySelector("#login-form");
	if (loginForm) {
		const message = document.querySelector("#login-message");
		loginForm.addEventListener("submit", async (event) => {
			event.preventDefault();
			showMessage(message, "");
			if (!validateForm(loginForm)) {
				showMessage(message, "E-posta veya şifre alanını kontrol et.", true);
				loginForm.querySelector('[aria-invalid="true"]')?.focus();
				return;
			}
			if (!crypto?.subtle) {
				showMessage(message, "Giriş için sayfayı localhost veya HTTPS üzerinden açmalısın.", true);
				return;
			}

			const data = new FormData(loginForm);
			const email = String(data.get("email")).trim().toLowerCase();
			const account = readStorage(accountKey, []).find((item) => item.email === email);
			if (!account) {
				showMessage(message, "Bu e-posta ile demo hesabı bulunamadı. Önce hesap oluştur.", true);
				return;
			}
			try {
				const salt = Uint8Array.from(account.salt.match(/.{2}/g), (byte) => parseInt(byte, 16));
				const candidate = await hashPassword(String(data.get("password")), salt);
				if (candidate !== account.passwordHash) {
					showMessage(message, "Şifre eşleşmedi. Tekrar kontrol et.", true);
					return;
				}
				sessionStorage.setItem("laleSession", JSON.stringify({ name: account.name, email: account.email }));
				showMessage(message, `Merhaba ${account.name.split(" ")[0]}, demo oturumu açıldı.`);
			} catch {
				showMessage(message, "Giriş yapılamadı. Biraz sonra tekrar dene.", true);
			}
		});
	}

	const contactForm = document.querySelector("#contact-form");
	if (contactForm) {
		const message = document.querySelector("#contact-message");
		contactForm.addEventListener("submit", (event) => {
			event.preventDefault();
			showMessage(message, "");
			if (!validateForm(contactForm)) {
				showMessage(message, "Eksik veya hatalı alanları kontrol et.", true);
				contactForm.querySelector('[aria-invalid="true"]')?.focus();
				return;
			}
			contactForm.reset();
			showMessage(message, "Mesajın hazır. Bu demo form sunucuya gönderim yapmıyor.");
		});
	}
}

function initializeNavigation() {
	const toggle = document.querySelector(".menu-toggle");
	const navigation = document.querySelector(".site-nav");
	if (!toggle || !navigation) return;
	toggle.addEventListener("click", () => {
		const isOpen = toggle.getAttribute("aria-expanded") === "true";
		toggle.setAttribute("aria-expanded", String(!isOpen));
		toggle.setAttribute("aria-label", isOpen ? "Menüyü aç" : "Menüyü kapat");
		navigation.classList.toggle("is-open", !isOpen);
	});
}

function initializePageMotion() {
	if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
	const revealItems = document.querySelectorAll(".section-wrap, .form-panel, .values-grid article, .contact-item");
	const observer = new IntersectionObserver((entries, currentObserver) => {
		entries.forEach((entry) => {
			if (!entry.isIntersecting) return;
			entry.target.animate([
				{ opacity: 0, transform: "translateY(12px)" },
				{ opacity: 1, transform: "translateY(0)" }
			], { duration: 500, easing: "cubic-bezier(.2,.7,.25,1)", fill: "both" });
			currentObserver.unobserve(entry.target);
		});
	}, { threshold: 0.1 });
	revealItems.forEach((item) => observer.observe(item));
}

document.addEventListener("DOMContentLoaded", () => {
	document.querySelectorAll("[data-year]").forEach((item) => {
		item.textContent = String(new Date().getFullYear());
	});
	renderServices();
	setMinimumBookingDate();
	handleBooking();
	handleDashboard();
	handleAccountForms();
	initializeNavigation();
	initializePageMotion();
});
