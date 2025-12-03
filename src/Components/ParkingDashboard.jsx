import React, { useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require("leaflet/dist/images/marker-icon-2x.png"),
  iconUrl: require("leaflet/dist/images/marker-icon.png"),
  shadowUrl: require("leaflet/dist/images/marker-shadow.png"),
});

const createInitialSlots = () => {
  const levels = ["A", "A", "B", "B", "C", "C"];
  const base = [];
  for (let i = 1; i <= 24; i++) {
    base.push({
      id: i,
      level: levels[Math.floor((i - 1) / 4)],
      status: Math.random() > 0.75 ? "occupied" : "available",
      vehicleType: null,
      plate: null,
      from: null,
      to: null,
      price: 0,
    });
  }
  return base;
};

const ParkingDashboard = () => {
  const [slots, setSlots] = useState(createInitialSlots);
const [locations] = useState([
  { 
    id: 1, 
    name: "JG Campus parking",  
    free: 8,
    lat: 23.04548,
    lng: 72.52964,
  },
  { 
    id: 2, 
    name: "Mall Parking", 
    free: 5,
    lat: 23.04473,
    lng: 72.53384,
  },
  { 
    id: 3, 
    name: "AMC parking",  
    free: 12,
    lat: 23.04145,
    lng: 72.50615,
  },
  { 
    id: 4, 
    name: "Sports Complex",  
    free: 4,
    lat: 23.04577,
    lng: 72.53853,
  },
]);

  const [selectedLocation, setSelectedLocation] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [filter, setFilter] = useState("all");
  const [vehicleType, setVehicleType] = useState("car");
  const [plate, setPlate] = useState("");
  const [hours, setHours] = useState(2);
  const [bookings, setBookings] = useState([]);

  const handleSelectSlot = (slot) => {
    setSelectedSlot(slot);
  };

  const filteredSlots = useMemo(() => {
    if (filter === "all") return slots;
    return slots.filter((s) => s.status === filter);
  }, [slots, filter]);

  const stats = useMemo(() => {
    const total = slots.length;
    const occupied = slots.filter((s) => s.status === "occupied").length;
    const reserved = slots.filter((s) => s.status === "reserved").length;
    const available = total - occupied - reserved;
    const occupancy = Math.round(((occupied + reserved) / total) * 100);
    return { total, occupied, reserved, available, occupancy };
  }, [slots]);

  const pricePerHour = useMemo(() => {
    if (vehicleType === "bike") return 20;
    if (vehicleType === "suv") return 50;
    return 35;
  }, [vehicleType]);

  const totalPrice = useMemo(() => {
    return pricePerHour * (Number(hours) || 0);
  }, [pricePerHour, hours]);

  const handleBook = (e) => {
    e.preventDefault();
    if (!selectedLocation || !selectedSlot) return;
    if (!plate.trim() || !hours) return;

    const updatedSlots = slots.map((s) =>
      s.id === selectedSlot.id
        ? {
            ...s,
            status: "reserved",
            vehicleType,
            plate,
            from: new Date().toLocaleTimeString(),
            to: `${hours} hr`,
            price: totalPrice,
          }
        : s
    );

    const booking = {
      id: Date.now(),
      slotId: selectedSlot.id,
      level: selectedSlot.level,
      vehicleType,
      plate,
      hours,
      price: totalPrice,
      bookedAt: new Date().toLocaleString(),
      locationName: selectedLocation?.name,
    };

    setSlots(updatedSlots);
    setBookings((prev) => [booking, ...prev]);
    setPlate("");
    setHours(2);
  };

  const handleCancelBooking = (bookingId, slotId) => {
    setBookings((prev) => prev.filter((b) => b.id !== bookingId));
    setSlots((prev) =>
      prev.map((s) =>
        s.id === slotId
          ? {
              ...s,
              status: "available",
              vehicleType: null,
              plate: null,
              from: null,
              to: null,
              price: 0,
            }
          : s
      )
    );
  };

  return (
    <div className="parking-page">
      {/* Background glows */}
      <div className="bg-glow bg-glow-green" />
      <div className="bg-glow bg-glow-pink" />
      <div className="bg-glow bg-glow-yellow" />

      {/* Header */}
      <header className="parking-header">
        <div className="brand">
          <span className="brand-logo">🚗</span>
          <div className="brand-text">
            <span className="brand-title">Smart Parking Finder</span>
            <span className="brand-subtitle">
              Real-time campus slots with pastel glass UI.
            </span>
          </div>
        </div>
        <div className="header-pill">
          <span className="no-parking-icon">🚫</span>
          <span>No more "No Parking" fines. Reserve before you arrive.</span>
        </div>
      </header>

      {/* Layout */}
      <main className="parking-layout">
        {/* Left side */}
        <section className="parking-left">
          {/* Hero */}
          <div className="hero-card glass">
            <div className="hero-content">
              <h1>
                Find a{" "}
                <span className="highlight-green">safe slot</span> in{" "}
                <span className="highlight-pink">seconds</span>.
              </h1>
              <p>
                Visual grid of levels A–C with availability, dynamic pricing,
                and a clean pastel theme ready for your college portfolio.
              </p>
              <div className="hero-meta">
                <div className="meta-chip">
                  <span className="dot dot-green" />
                  {stats.available} free slots
                </div>
                <div className="meta-chip">
                  <span className="dot dot-amber" />
                  {stats.reserved} reserved
                </div>
                <div className="meta-chip">
                  <span className="dot dot-red" />
                  {stats.occupied} occupied
                </div>
              </div>
            </div>

            <div className="hero-illustration">
              <div className="road-pill">
                <span className="road-car">🚙</span>
              </div>
              <div className="sign-card glass">
                <span className="sign-icon">🅿️</span>
                <span className="sign-label">
                  Level A • {Math.max(0, stats.available - 4)}+ free
                </span>
              </div>
              <div className="sign-card glass sign-card-warning">
                <span className="sign-icon">🚫</span>
                <span className="sign-label">No Parking Zone</span>
              </div>
            </div>
          </div>

          {/* Nearby locations */}
          <section className="locations-section glass">
            <div className="locations-header">
              <h3>Nearby parking</h3>
              <span className="locations-sub">
                Choose a location first, then reserve a slot.
              </span>
            </div>
            <div className="locations-list">
              {locations.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  className={
                    "location-card" +
                    (selectedLocation?.id === loc.id
                      ? " location-card-active"
                      : "")
                  }
                  onClick={() => setSelectedLocation(loc)}
                >
                  <div className="location-main">
                    <span className="location-name">{loc.name}</span>
                    <span className="location-distance">
                      {loc.distance} away
                    </span>
                  </div>
                  <div className="location-meta">
                    <span className="location-free">{loc.free} free</span>
                    <span className="location-cta">
                      {selectedLocation?.id === loc.id
                        ? "Selected"
                        : "Select"}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>

         {/* Map view */}
{selectedLocation && (
  <div className="map-section glass">
    <MapContainer
      center={[selectedLocation.lat, selectedLocation.lng]}
      zoom={17}
      style={{ height: "280px", borderRadius: "18px", marginTop: "8px" }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; OpenStreetMap contributors'
      />
      <Marker position={[selectedLocation.lat, selectedLocation.lng]}>
        <Popup>{selectedLocation.name}</Popup>
      </Marker>
    </MapContainer>

    {/* Get Directions button */}
    <a
      href={`https://www.google.com/maps/dir/?api=1&destination=${selectedLocation.lat},${selectedLocation.lng}`}
      target="_blank"
      rel="noopener noreferrer"
      className="directions-btn"
    >
      📍 Get Directions
    </a>
  </div>
)}

          {/* Filters */}
          <div className="toolbar-row">
            <div className="filter-group glass">
              <button
                className={`filter-chip ${
                  filter === "all" ? "filter-chip-active" : ""
                }`}
                onClick={() => setFilter("all")}
              >
                All
              </button>
              <button
                className={`filter-chip ${
                  filter === "available" ? "filter-chip-active" : ""
                }`}
                onClick={() => setFilter("available")}
              >
                Available
              </button>
              <button
                className={`filter-chip ${
                  filter === "reserved" ? "filter-chip-active" : ""
                }`}
                onClick={() => setFilter("reserved")}
              >
                Reserved
              </button>
              <button
                className={`filter-chip ${
                  filter === "occupied" ? "filter-chip-active" : ""
                }`}
                onClick={() => setFilter("occupied")}
              >
                Occupied
              </button>
            </div>
            <div className="badge-soft">
              Occupancy <span>{stats.occupancy}%</span>
            </div>
          </div>

          {/* Slots grid */}
          <div className="slots-grid glass">
            {filteredSlots.map((slot) => {
              const statusClass =
                slot.status === "available"
                  ? "slot-available"
                  : slot.status === "reserved"
                  ? "slot-reserved"
                  : "slot-occupied";

              return (
                <button
                  key={slot.id}
                  className={`parking-slot ${statusClass}`}
                  onClick={() => handleSelectSlot(slot)}
                  disabled={slot.status === "occupied"}
                >
                  <div className="slot-icon">
                    {slot.status === "available" && "🚗"}
                    {slot.status === "reserved" && "🅿️"}
                    {slot.status === "occupied" && "🚫"}
                  </div>
                  <div className="slot-meta">
                    <span className="slot-label">Slot {slot.id}</span>
                    <span className="slot-status">
                      {slot.status.toUpperCase()}
                    </span>
                    <span className="slot-level">Level {slot.level}</span>
                  </div>
                </button>
              );
            })}

            {filteredSlots.length === 0 && (
              <div className="empty-state">
                <span role="img" aria-label="no-slots">
                  😴
                </span>
                <p>No slots match this filter.</p>
              </div>
            )}
          </div>
        </section>

        {/* Right side */}
        <aside className="parking-right">
          {/* Booking card */}
          <div className="booking-card glass">
            <h2>Book your slot</h2>
            <p className="booking-subtitle">
              Select a slot on the left and confirm details here.
            </p>

            <div className="selected-chip">
              {selectedSlot ? (
                <>
                  <span className="chip-label">
                    Slot {selectedSlot.id} • Level {selectedSlot.level}
                  </span>
                  <span
                    className={`chip-status chip-${selectedSlot.status}`}
                  >
                    {selectedSlot.status}
                  </span>
                </>
              ) : (
                <span className="chip-placeholder">
                  Tap a slot in the grid to start.
                </span>
              )}
            </div>

            <form className="booking-form" onSubmit={handleBook}>
              <label className="field-label">Vehicle type</label>
              <div className="field-row">
                <button
                  type="button"
                  className={`pill-btn ${
                    vehicleType === "car" ? "pill-btn-active" : ""
                  }`}
                  onClick={() => setVehicleType("car")}
                >
                  🚗 Car
                </button>
                <button
                  type="button"
                  className={`pill-btn ${
                    vehicleType === "bike" ? "pill-btn-active" : ""
                  }`}
                  onClick={() => setVehicleType("bike")}
                >
                  🏍️ Bike
                </button>
                <button
                  type="button"
                  className={`pill-btn ${
                    vehicleType === "suv" ? "pill-btn-active" : ""
                  }`}
                  onClick={() => setVehicleType("suv")}
                >
                  🚙 SUV
                </button>
              </div>

              <label className="field-label">Vehicle plate</label>
              <input
                className="text-input"
                placeholder="GJ 05 AB 1234"
                value={plate}
                onChange={(e) => setPlate(e.target.value)}
              />

              <label className="field-label">Duration (hours)</label>
              <input
                type="number"
                min="1"
                max="12"
                className="text-input"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
              />

              <div className="price-row">
                <span className="price-label">
                  {pricePerHour} ₹ / hour
                </span>
                <span className="price-value">
                  Total:{" "}
                  <strong>
                    {isNaN(totalPrice) ? "0" : totalPrice} ₹
                  </strong>
                </span>
              </div>

              <button
                type="submit"
                className="primary-btn"
                disabled={!selectedLocation || !selectedSlot || !plate || !hours}
              >
                Confirm booking
              </button>
            </form>
          </div>

          {/* History */}
          <div className="history-card glass">
            <h3>Recent bookings</h3>
            {bookings.length === 0 && (
              <p className="history-empty">
                Your bookings will appear here.
              </p>
            )}
            <div className="history-list">
              {bookings.map((b) => (
                <div key={b.id} className="history-item">
                  <div className="history-main">
                    <span className="history-title">
                      Slot {b.slotId} • Level {b.level}
                    </span>
                    <span className="history-meta">
                      {b.locationName ? `${b.locationName} • ` : ""}
                      {b.vehicleType.toUpperCase()} • {b.hours} hr •{" "}
                      {b.price} ₹
                    </span>
                  </div>
                  <div className="history-side">
                    <span className="history-time">
                      {b.bookedAt}
                    </span>
                    <button
                      className="ghost-btn"
                      onClick={() =>
                        handleCancelBooking(b.id, b.slotId)
                      }
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
};

export default ParkingDashboard;
