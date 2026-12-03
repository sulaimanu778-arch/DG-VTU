// DG Travel MVP demo. Sample data is not live inventory.
const sampleTrips = [
  { destination: "Kano", operator: "Demo operator A", time: "7:30 AM", duration: "Approx. 2–3 hours", fare: 5000, seats: 8, pickup: "Katsina central motor park" },
  { destination: "Abuja", operator: "Demo operator B", time: "6:00 AM", duration: "Approx. 6–8 hours", fare: 18000, seats: 6, pickup: "Katsina central motor park" },
  { destination: "Lagos", operator: "Demo operator C", time: "5:30 AM", duration: "Approx. 12–16 hours", fare: 35000, seats: 4, pickup: "Katsina central motor park" },
  { destination: "Kaduna", operator: "Demo operator A", time: "8:00 AM", duration: "Approx. 4–5 hours", fare: 10000, seats: 7, pickup: "Katsina central motor park" },
  { destination: "Zaria", operator: "Demo operator B", time: "9:00 AM", duration: "Approx. 3–4 hours", fare: 8000, seats: 5, pickup: "Katsina central motor park" },
  { destination: "Jos", operator: "Demo operator C", time: "6:30 AM", duration: "Approx. 6–8 hours", fare: 16000, seats: 5, pickup: "Katsina central motor park" },
  { destination: "Sokoto", operator: "Demo operator A", time: "7:00 AM", duration: "Approx. 5–7 hours", fare: 14000, seats: 9, pickup: "Katsina central motor park" }
];

const results = document.querySelector("#trip-results");
const count = document.querySelector("#result-count");
const empty = document.querySelector("#empty-state");
const searchForm = document.querySelector("#search-form");
const dateInput = document.querySelector("#travel-date");
const dialog = document.querySelector("#booking-dialog");
const bookingForm = document.querySelector("#booking-form");
const feedback = document.querySelector("#booking-feedback");
let activeTrip = null;

const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
dateInput.min = localToday;
dateInput.value = localToday;

function naira(value) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value);
}

function renderTrips(trips, destination = "") {
  results.innerHTML = "";
  count.textContent = `${trips.length} sample ${trips.length === 1 ? "trip" : "trips"}`;
  empty.classList.toggle("hidden", trips.length !== 0);
  if (destination) document.querySelector("#results-title").textContent = `Sample routes to ${destination}`;
  else document.querySelector("#results-title").textContent = "Explore sample routes";

  trips.forEach((trip) => {
    const card = document.createElement("article");
    card.className = "trip-card";
    card.innerHTML = `
      <div class="trip-top">
        <div><div class="route-name">Katsina <span aria-hidden="true">→</span> ${trip.destination}</div><div class="muted">${trip.operator}</div></div>
        <span class="pill">DEMO DATA</span>
      </div>
      <div class="trip-meta">
        <div><span class="meta-label">Departure</span><span class="meta-value">${trip.time}</span></div>
        <div><span class="meta-label">Travel time</span><span class="meta-value">${trip.duration}</span></div>
        <div><span class="meta-label">Pickup point</span><span class="meta-value">${trip.pickup}</span></div>
        <div><span class="meta-label">Sample seats</span><span class="meta-value">${trip.seats}</span></div>
      </div>
      <div class="fare">${naira(trip.fare)} <small>/ passenger (sample)</small></div>
      <button class="primary full" type="button">Request booking</button>`;
    card.querySelector("button").addEventListener("click", () => openBooking(trip));
    results.appendChild(card);
  });
}

function openBooking(trip) {
  activeTrip = trip;
  feedback.textContent = "";
  bookingForm.reset();
  document.querySelector("#selected-trip-summary").textContent =
    `Katsina → ${trip.destination} • ${trip.time} • ${naira(trip.fare)} sample fare • ${dateInput.value || "date not selected"}`;
  if (typeof dialog.showModal === "function") dialog.showModal();
  else alert("Your browser does not support this booking dialog. Please use a modern browser.");
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const destination = document.querySelector("#destination").value;
  const date = dateInput.value;
  if (!destination || !date) return;
  const found = sampleTrips.filter((trip) => trip.destination === destination);
  renderTrips(found, destination);
  document.querySelector("#trips").scrollIntoView({ behavior: "smooth" });
});

document.querySelector("#close-dialog").addEventListener("click", () => dialog.close());

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!activeTrip) return;
  const request = {
    id: `DG-${Date.now().toString().slice(-8)}`,
    name: document.querySelector("#passenger-name").value.trim(),
    phone: document.querySelector("#passenger-phone").value.trim(),
    email: document.querySelector("#passenger-email").value.trim(),
    origin: "Katsina",
    destination: activeTrip.destination,
    date: dateInput.value,
    createdAt: new Date().toISOString(),
    status: "DEMO ONLY — NOT CONFIRMED"
  };
  // Local browser storage is only for demonstration; never use this for real passenger data.
  const existing = JSON.parse(localStorage.getItem("dgTravelDemoRequests") || "[]");
  existing.push(request);
  localStorage.setItem("dgTravelDemoRequests", JSON.stringify(existing));
  feedback.textContent = `Demo request ${request.id} saved on this device only. No seat is reserved.`;
});

renderTrips(sampleTrips);
