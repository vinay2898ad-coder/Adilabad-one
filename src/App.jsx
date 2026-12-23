import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { MapPin, Search, CheckCircle } from 'lucide-react';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const supabase = SUPABASE_URL && SUPABASE_KEY ? createClient(SUPABASE_URL, SUPABASE_KEY) : null;

const MANDALS = ['Adilabad Urban', 'Jainath', 'Bela', 'Boath', 'Ichoda', 'Utnoor', 'Gudihathnoor', 'Tamsi'];

const DEMO_PROS = [
  { id: 1, name: 'Ramesh Electricals', service: 'Electrician / ఎలక్ట్రీషియన్', mandal: 'Jainath', fee: '₹250/visit', phone: '9848012345', rating: '4.9' },
  { id: 2, name: 'Suresh Plumbing Works', service: 'Plumber / ప్లంబర్', mandal: 'Adilabad Urban', fee: '₹300/visit', phone: '9848054321', rating: '4.8' },
  { id: 3, name: 'Venkat Tractor & JCB', service: 'Tractor Rental / ట్రాక్టర్', mandal: 'Jainath', fee: '₹800/hr', phone: '9848098765', rating: '4.9' },
  { id: 4, name: 'Mahesh Daily Wage Team', service: 'Daily Wage / కూలీ పని', mandal: 'Bela', fee: '₹600/day', phone: '9848011223', rating: '4.7' }
];

export default function App() {
  const [mandal, setMandal] = useState('Jainath');
  const [search, setSearch] = useState('');
  const [lang, setLang] = useState('EN');
  const [pros, setPros] = useState(DEMO_PROS);
  const [bookingPro, setBookingPro] = useState(null);
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [bookedMsg, setBookedMsg] = useState('');

  useEffect(() => {
    if (!supabase) return;
    supabase.from('provider_profiles').select('*').then(({ data }) => {
      if (data && data.length > 0) setPros(data);
    });
  }, []);

  const filtered = pros.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase()) || p.service?.toLowerCase().includes(search.toLowerCase())
  );

  const handleBook = async (e) => {
    e.preventDefault();
    if (supabase) {
      await supabase.from('bookings').insert([{ customer_name: custName, phone: custPhone, village: mandal, service: bookingPro.service }]);
    }
    setBookedMsg(`Booking confirmed with ${bookingPro.name}!`);
    setBookingPro(null);
    setCustName('');
    setCustPhone('');
  };

  return (
    <div style={{ fontFamily: 'sans-serif', background: '#F4F6F8', minHeight: '100vh', paddingBottom: '70px' }}>
      <div style={{ background: '#0C831F', color: '#fff', padding: '16px', position: 'sticky', top: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '12px', opacity: 0.9 }}>SERVICE IN ADILABAD</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
              <MapPin size={18} />
              <select value={mandal} onChange={e => setMandal(e.target.value)} style={{ background: 'transparent', color: '#fff', fontWeight: 'bold', fontSize: '16px', border: 'none' }}>
                {MANDALS.map(m => <option key={m} value={m} style={{ color: '#000' }}>{m}</option>)}
              </select>
            </div>
          </div>
          <button onClick={() => setLang(lang === 'EN' ? 'తెలుగు' : 'EN')} style={{ background: '#fff', color: '#0C831F', border: 'none', borderRadius: '20px', padding: '6px 12px', fontWeight: 'bold' }}>
            {lang === 'EN' ? 'తెలుగు' : 'English'}
          </button>
        </div>
        <div style={{ marginTop: '12px', background: '#fff', borderRadius: '12px', display: 'flex', alignItems: 'center', padding: '8px 12px' }}>
          <Search size={18} color="#64748B" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search Electrician, Plumber, Tractor..." style={{ border: 'none', outline: 'none', marginLeft: '8px', width: '100%', fontSize: '14px' }} />
        </div>
      </div>

      {bookedMsg && <div style={{ background: '#DCFCE7', color: '#166534', padding: '12px', margin: '12px', borderRadius: '12px', fontWeight: 'bold' }}>✅ {bookedMsg}</div>}

      <div style={{ padding: '12px' }}>
        <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '10px' }}>{filtered.length} Verified Pros near {mandal}</div>
        {filtered.map(pro => (
          <div key={pro.id} style={{ background: '#fff', borderRadius: '16px', padding: '14px', marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontWeight: 'bold', fontSize: '16px' }}>{pro.name} <CheckCircle size={14} color="#0C831F" /></div>
                <div style={{ color: '#475569', fontSize: '13px' }}>{pro.service}</div>
                <div style={{ fontSize: '12px', color: '#0C831F', fontWeight: 'bold', marginTop: '4px' }}>● AVAILABLE NOW • {pro.mandal}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ background: '#FEF3C7', color: '#B45309', padding: '2px 8px', borderRadius: '8px', fontSize: '12px', fontWeight: 'bold' }}>★ {pro.rating}</div>
                <div style={{ fontWeight: 'bold', marginTop: '6px' }}>{pro.fee}</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
              <a href={`tel:${pro.phone}`} style={{ flex: 1, textAlign: 'center', padding: '8px', borderRadius: '10px', border: '1px solid #CBD5E1', color: '#0F172A', textDecoration: 'none', fontWeight: 'bold', fontSize: '13px' }}>Call</a>
              <a href={`https://wa.me{pro.phone}`} style={{ flex: 1, textAlign: 'center', padding: '8px', borderRadius: '10px', border: '1px solid #0C831F', color: '#0C831F', textDecoration: 'none', fontWeight: 'bold', fontSize: '13px' }}>WhatsApp</a>
              <button onClick={() => setBookingPro(pro)} style={{ flex: 1.4, background: '#0C831F', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 'bold', fontSize: '13px' }}>Book Now</button>
            </div>
          </div>
        ))}
      </div>

      {bookingPro && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <form onSubmit={handleBook} style={{ background: '#fff', borderRadius: '16px', padding: '20px', width: '100%', maxWidth: '380px' }}>
            <h3 style={{ margin: '0 0 12px 0' }}>Book {bookingPro.name}</h3>
            <input required placeholder="Your Name" value={custName} onChange={e => setCustName(e.target.value)} style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
            <input required placeholder="Mobile Number" value={custPhone} onChange={e => setCustPhone(e.target.value)} style={{ width: '100%', padding: '10px', marginBottom: '14px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" onClick={() => setBookingPro(null)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1', background: '#fff' }}>Cancel</button>
              <button type="submit" style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: '#0C831F', color: '#fff', fontWeight: 'bold' }}>Confirm</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
