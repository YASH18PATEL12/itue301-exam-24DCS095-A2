import { useEffect, useState } from 'react';
import { API } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  PackagePlus,
  IndianRupee,
  CheckCircle2,
  MapPin,
  Scale,
  Truck,
  Zap,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';

export default function BookParcelPage() {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [form, setForm] = useState({
    originHubId: '',
    destinationCity: '',
    weightKg: '1',
    serviceType: 'standard',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API}/hubs`)
      .then((response) => response.json())
      .then((data) => setHubs(data.data || []))
      .catch(() => setError('Could not load pickup hubs. Please refresh the page.'));
  }, []);

  const weight = Number(form.weightKg) || 0;
  const weightCharge = weight * 20;
  const estimate = Math.round((50 + weightCharge) * (form.serviceType === 'express' ? 1.5 : 1));

  async function submit(event) {
    event.preventDefault();
    setMessage('');
    setError('');

    try {
      const response = await fetch(`${API}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...form, weightKg: Number(form.weightKg) }),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || 'Booking failed. Please try again.');

      setMessage(`Parcel booked! Tracking ID: ${data.data.trackingId}`);
      setForm({ ...form, destinationCity: '' });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page bookingPage">
      <div className="pageHead bookingPageHead">
        <div>
          <div className="eyebrow">SIMPLE • SAFE • RELIABLE</div>
          <h1>Book your parcel</h1>
          <p>Share a few details and we’ll take care of the delivery.</p>
        </div>
        <div className="headIcon"><PackagePlus /></div>
      </div>

      <div className="bookingGrid">
        <form className="panel bookingForm bookingFormPremium" onSubmit={submit}>
          <div className="bookingFormTitle">
            <div className="bookingTitleIcon"><PackagePlus /></div>
            <div>
              <h2>Shipment details</h2>
              <p className="muted">Enter the pickup, destination and parcel information.</p>
            </div>
          </div>

          <div className="bookingSectionLabel"><MapPin size={15} /> ROUTE INFORMATION</div>

          <label>
            Pickup hub
            <select
              required
              value={form.originHubId}
              onChange={(event) => setForm({ ...form, originHubId: event.target.value })}
            >
              <option value="">Choose your nearest pickup hub</option>
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                  {hub.name} · {hub.city}{!hub.isOperational ? ' (Unavailable)' : ''}
                </option>
              ))}
            </select>
            <span className="fieldHint">{hubs.length ? `${hubs.filter((hub) => hub.isOperational).length} pickup hubs currently available` : 'Loading available pickup hubs...'}</span>
          </label>

          <label>
            Destination city
            <input
              required
              placeholder="Enter delivery city, e.g. Mumbai"
              value={form.destinationCity}
              onChange={(event) => setForm({ ...form, destinationCity: event.target.value })}
            />
          </label>

          <div className="bookingSectionLabel bookingParcelLabel"><Scale size={15} /> PARCEL INFORMATION</div>

          <div className="twoFields bookingFields">
            <label>
              Parcel weight
              <div className="inputWithSuffix">
                <input
                  type="number"
                  min="0.1"
                  max="30"
                  step="0.1"
                  required
                  value={form.weightKg}
                  onChange={(event) => setForm({ ...form, weightKg: event.target.value })}
                />
                <span>KG</span>
              </div>
              <span className="fieldHint">You can book parcels up to 30 kg.</span>
            </label>

            <label>
              Delivery service
              <select
                value={form.serviceType}
                onChange={(event) => setForm({ ...form, serviceType: event.target.value })}
              >
                <option value="standard">Standard delivery</option>
                <option value="express">Express delivery</option>
              </select>
              <span className="fieldHint">Choose the speed that suits you.</span>
            </label>
          </div>

          <div className="serviceChoiceNote">
            {form.serviceType === 'express'
              ? <><Zap size={16} /> Express service selected for priority handling.</>
              : <><Truck size={16} /> Standard service offers dependable, economical delivery.</>}
          </div>

          <button className="primaryBtn wide bookingSubmit" type="submit">
            Confirm booking <ArrowRight size={17} />
          </button>

          {message && <div className="successNotice"><CheckCircle2 /> <span>{message}</span></div>}
          {error && <div className="notice">{error}</div>}

          <div className="bookingSecure"><ShieldCheck size={15} /> Your booking details are securely processed.</div>
        </form>

        <aside className="pricePanel pricePanelPremium">
          <div className="priceTop">
            <span>ESTIMATED DELIVERY CHARGE</span>
            <div className="priceIcon"><IndianRupee /></div>
          </div>
          <div className="price">₹{estimate}</div>
          <p className="priceDescription">Your estimated price updates automatically as you change the parcel details.</p>

          <div className="priceRule">
            <div><span>Base charge</span><b>₹50</b></div>
            <div><span>Weight charge ({weight} kg)</span><b>₹{weightCharge.toFixed(2)}</b></div>
            <div><span>Service</span><b>{form.serviceType === 'express' ? 'Express × 1.5' : 'Standard × 1'}</b></div>
          </div>

          <div className="priceTotal"><span>Estimated total</span><strong>₹{estimate}</strong></div>
          <div className="priceAssurance">
            <ShieldCheck size={17} />
            <span>Final delivery charge is verified securely by our server before your booking is confirmed.</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
