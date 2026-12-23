import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { MapPin, Search, CheckCircle, Phone, MessageCircle } from 'lucide-react';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const supabase = SUPABASE_URL && SUPABASE_KEY ? createClient(SUPABASE_URL, SUPABASE_KEY) : null;

const MANDALS = ['All Adilabad', 'Adilabad Urban', 'Jainath', 'Bela', 'Boath', 'Ichoda', 'Utnoor', 'Gudihathnoor', 'Tamsi'];
const CATEGORIES = ['All', 'Available Now', 'Services', 'Daily Wage', 'Tractors & Vehicles'];

export default function App() {
  const [tab, setTab] = useState('home');
  const [mandal, setMandal] = useState('All Adilabad');
  const [cat, setCat] = useState('All');
  const [search, setSearch] = useState('');
  const [lang, setLang] = useState('EN');
  const [pros, setPros] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [bookingPro, setBookingPro] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', note: '', service: '', category: 'Services', mandal: 'Jainath', fee: '', title: '' });
  const [toast, setToast] = useState('');

  const showMsg = (m) => { setToast(m); setTimeout(() => setToast(''), 4000); };

  const loadData = async () => {
    if (!supabase) return;
    const { data: p } = await supabase.from('provider_profiles').select('*').order('id', { ascending: false });
    if (p) setPros(p);
    const { data: j } = await supabase.from('job_postings').select('*').order('id', { ascending: false });
    if (j) setJobs(j);
    const { data: b } = await supabase.from('bookings').select('*').order('id', { ascending: false });
    if (b) setBookings(b);
  };

  useEffect(() => { loadData(); }, []);

  const filteredPros = pros.filter(p => {
    const matchMandal = mandal === 'All Adilabad' || p.mandal === mandal;
    const matchCat = cat === 'All' || (cat === 'Available Now' ? p.status === 'AVAILABLE_NOW' : p.category === cat);
    const matchSearch = !search || p.name?.toLowerCase().includes(search.toLowerCase()) || p.service?.toLowerCase().includes(search.toLowerCase());
    return matchMandal && matchCat && matchSearch;
  });

  const submitBooking = async (e) => {
    e.preventDefault();
    if (supabase) {
      await supabase.from('bookings').insert([{ customer_name: form.name, customer_phone: form.phone, mandal: bookingPro.mandal, problem_note: form.note, provider_name: bookingPro.name, service: bookingPro.service }]);
      loadData();
    }
    showMsg(`Booked ${bookingPro.name}!`);
    setBookingPro(null);
    setForm({ ...form, name: '', phone: '', note: '' });
  };

  const submitPro = async (e) => {
    e.preventDefault();
    if (supabase) {
      await supabase.from('provider_profiles').insert([{ name: form.name, service: form.service, category: form.category, mandal: form.mandal, fee: form.fee, phone: form.phone, status: 'AVAILABLE_NOW' }]);
      loadData();
    }
    showMsg('You are now listed live in Adilabad!');
    setTab('home');
  };

  const submitJob = async (e) => {
    e.preventDefault();
    if (supabase) {
      await supabase.from('job_postings').insert([{ title: form.title, category: form.category, mandal: form.mandal, wage_offer: form.fee, contact_phone: form.phone }]);
      loadData();
    }
    showMsg('Job posted live!');
    setTab('jobs');
  };

  const s = {
    input: { width: '100%', padding: '12px', marginBottom: '10px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box', fontSize: '14px' },
    btnGreen: { width: '100%', padding: '14px', background: '#0C831F', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: '800', fontSize: '15px' },
    card: { background: '#fff', borderRadius: '16px', padding: '14px', marginBottom: '12px', border: '1px solid #E2E8F0' }
  };

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', background: '#F4F6F8', minHeight: '100vh', paddingBottom: '75px', color: '#0F172A' }}>
      <div style={{ background: 'linear-gradient(135deg, #0C831F 0%, #0F4C3A 100%)', color: '#fff', padding: '14px 16px', position: 'sticky', top: 0, zIndex: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: '700', opacity: 0.9 }}>SERVICE IN ADILABAD</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
              <MapPin size={16} />
              <select value={mandal} onChange={e => setMandal(e.target.value)} style={{ background: 'transparent', color: '#fff', fontWeight: '800', fontSize: '16px', border: 'none', outline: 'none' }}>
                {MANDALS.map(m => <option key={m} value={m} style={{ color: '#000' }}>{m}</option>)}
              </select>
            </div>
          </div>
          <button onClick={() => setLang(lang === 'EN' ? 'తెలుగు' : 'EN')} style={{ background: '#fff', color: '#0C831F', border: 'none', borderRadius: '20px', padding: '5px 12px', fontWeight: '800', fontSize: '12px' }}>
            {lang === 'EN' ? 'తెలుగు' : 'EN'}
          </button>
        </div>

        <div style={{ marginTop: '10px', background: '#fff', borderRadius: '12px', display: 'flex', alignItems: 'center', padding: '8px 12px' }}>
          <Search size={17} color="#64748B" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder={lang === 'EN' ? "Search 'Electrician', 'Tractor', 'Coolie'..." : "ఎలక్ట్రీషియన్, ట్రాక్టర్, కూలీ వెతకండి..."} style={{ border: 'none', outline: 'none', marginLeft: '8px', width: '100%', fontSize: '14px', color: '#0F172A' }} />
        </div>
      </div>

      {toast && <div style={{ background: '#166534', color: '#fff', padding: '12px', margin: '12px', borderRadius: '12px', fontWeight: 'bold', textAlign: 'center' }}>{toast}</div>}

      {tab === 'home' && (
        <div>
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', padding: '12px 12px 4px' }}>
            {CATEGORIES.map(c => (
              <button key={c} onClick={() => setCat(c)} style={{ whiteSpace: 'nowrap', padding: '6px 14px', borderRadius: '20px', border: 'none', fontWeight: '700', fontSize: '12px', background: cat === c ? '#0C831F' : '#fff', color: cat === c ? '#fff' : '#334155' }}>
                {c}
              </button>
            ))}
          </div>

          <div style={{ padding: '12px' }}>
            <div style={{ fontSize: '13px', fontWeight: '800', color: '#475569', marginBottom: '10px' }}>{filteredPros.length} Pros active in {mandal}</div>
            {filteredPros.map(pro => (
              <div key={pro.id} style={s.card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontWeight: '800', fontSize: '16px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <span>{pro.name}</span>
                      <CheckCircle size={15} color="#0C831F" />
                    </div>
                    <div style={{ color: '#475569', fontSize: '13px', fontWeight: '600', marginTop: '2px' }}>{pro.service}</div>
                    <div style={{ fontSize: '11px', fontWeight: '700', marginTop: '6px', color: pro.status === 'BUSY' ? '#D97706' : '#0C831F' }}>
                      ● {pro.status === 'BUSY' ? 'BUSY' : 'AVAILABLE NOW'} • {pro.mandal}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ background: '#FEF3C7', color: '#B45309', padding: '2px 8px', borderRadius: '8px', fontSize: '12px', fontWeight: '800' }}>★ {pro.rating || '4.8'}</span>
                    <div style={{ fontWeight: '800', fontSize: '15px', marginTop: '6px' }}>{pro.fee}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                  <a href={`tel:${pro.phone}`} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', padding: '9px', borderRadius: '10px', border: '1px solid #CBD5E1', color: '#0F172A', textDecoration: 'none', fontWeight: '700', fontSize: '13px' }}>
                    <Phone size={14} /> Call
                  </a>
                  <a href={`https://wa.me{pro.phone}`} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', padding: '9px', borderRadius: '10px', border: '1px solid #0C831F', color: '#0C831F', textDecoration: 'none', fontWeight: '700', fontSize: '13px' }}>
                    <MessageCircle size={14} /> WhatsApp
                  </a>
                  <button onClick={() => setBookingPro(pro)} style={{ flex: 1.4, background: '#0C831F', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: '800', fontSize: '13px' }}>
                    Book Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'jobs' && (
        <div style={{ padding: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h3 style={{ margin: 0 }}>Local Jobs & Daily Wage</h3>
            <button onClick={() => setTab('postjob')} style={{ background: '#0C831F', color: '#fff', border: 'none', borderRadius: '10px', padding: '8px 12px', fontWeight: '700', fontSize: '12px' }}>+ Post Job</button>
          </div>
          {jobs.map(j => (
            <div key={j.id} style={s.card}>
              <div style={{ fontWeight: '800', fontSize: '15px' }}>{j.title}</div>
              <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>{j.mandal} • {j.category}</div>
