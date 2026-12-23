import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { MapPin, Search, CheckCircle, Phone, MessageCircle, Home, Briefcase, Calendar, UserPlus, X } from 'lucide-react';

const URL = import.meta.env.VITE_SUPABASE_URL || '';
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const supabase = URL && KEY ? createClient(URL, KEY) : null;

const MANDALS = ['All Adilabad', 'Adilabad Urban', 'Jainath', 'Bela', 'Boath', 'Ichoda', 'Utnoor', 'Gudihathnoor', 'Tamsi'];
const CATS = ['All', 'Services', 'Daily Wage', 'Tractors & Vehicles'];

export default function App() {
  const [tab, setTab] = useState('home');
  const [mandal, setMandal] = useState('All Adilabad');
  const [cat, setCat] = useState('All');
  const [search, setSearch] = useState('');
  const [lang, setLang] = useState('EN');
  const [pros, setPros] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [bookModal, setBookModal] = useState(null);
  const [msg, setMsg] = useState('');

  // Form states
  const [cName, setCName] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cNote, setCNote] = useState('');
  const [pForm, setPForm] = useState({ name: '', service: '', category: 'Services', mandal: 'Jainath', fee: '₹300/visit', phone: '' });
  const [jForm, setJForm] = useState({ title: '', category: 'Daily Wage', mandal: 'Jainath', wage_offer: '₹600/day', contact_phone: '', workers_needed: 1 });

  const loadAll = async () => {
    if (!supabase) return;
    const { data: p } = await supabase.from('provider_profiles').select('*').order('id', { ascending: false });
    const { data: j } = await supabase.from('job_postings').select('*').order('id', { ascending: false });
    const { data: b } = await supabase.from('bookings').select('*').order('id', { ascending: false });
    if (p) setPros(p);
    if (j) setJobs(j);
    if (b) setBookings(b);
  };

  useEffect(() => { loadAll(); }, []);

  const flash = (text) => { setMsg(text); setTimeout(() => setMsg(''), 4000); };

  const submitBooking = async (e) => {
    e.preventDefault();
    if (supabase) {
      await supabase.from('bookings').insert([{
        customer_name: cName, customer_phone: cPhone, mandal: bookModal.mandal,
        problem_note: cNote, provider_name: bookModal.name, service: bookModal.service
      }]);
      loadAll();
    }
    flash(`Booking sent to ${bookModal.name}!`);
    setBookModal(null); setCName(''); setCPhone(''); setCNote('');
  };

  const registerPro = async (e) => {
    e.preventDefault();
    if (supabase) {
      await supabase.from('provider_profiles').insert([{ ...pForm, status: 'AVAILABLE_NOW', rating: '5.0' }]);
      loadAll();
    }
    flash('You are now listed live in Adilabad!');
    setPForm({ name: '', service: '', category: 'Services', mandal: 'Jainath', fee: '₹300/visit', phone: '' });
    setTab('home');
  };

  const postJob = async (e) => {
    e.preventDefault();
    if (supabase) {
      await supabase.from('job_postings').insert([jForm]);
      loadAll();
    }
    flash('Job posted live!');
    setJForm({ title: '', category: 'Daily Wage', mandal: 'Jainath', wage_offer: '₹600/day', contact_phone: '', workers_needed: 1 });
    setTab('jobs');
  };

  const filteredPros = pros.filter(p =>
    (mandal === 'All Adilabad' || p.mandal === mandal) &&
    (cat === 'All' || p.category === cat) &&
    (p.name?.toLowerCase().includes(search.toLowerCase()) || p.service?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', background: '#F4F6F8', minHeight: '100vh', paddingBottom: '76px' }}>
      {/* Sticky Blinkit Header */}
      <div style={{ background: '#0C831F', color: '#fff', padding: '14px 16px', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 'bold', letterSpacing: '0.5px', opacity: 0.9 }}>SERVICE IN ADILABAD</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
              <MapPin size={17} />
              <select value={mandal} onChange={e => setMandal(e.target.value)} style={{ background: 'transparent', color: '#fff', fontWeight: 'bold', fontSize: '16px', border: 'none', outline: 'none' }}>
                {MANDALS.map(m => <option key={m} value={m} style={{ color: '#000' }}>{m}</option>)}
              </select>
            </div>
          </div>
          <button onClick={() => setLang(lang === 'EN' ? 'తెలుగు' : 'EN')} style={{ background: '#fff', color: '#0C831F', border: 'none', borderRadius: '20px', padding: '6px 14px', fontWeight: 'bold', fontSize: '13px' }}>
            {lang === 'EN' ? 'తెలుగు' : 'English'}
          </button>
        </div>

        {tab === 'home' && (
          <div style={{ marginTop: '10px', background: '#fff', borderRadius: '12px', display: 'flex', alignItems: 'center', padding: '8px 12px' }}>
            <Search size={18} color="#64748B" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder={lang === 'EN' ? "Search Electrician, Tractor, Coolie..." : "ఎలక్ట్రీషియన్, ట్రాక్టర్, కూలీ వెతకండి..."} style={{ border: 'none', outline: 'none', marginLeft: '8px', width: '100%', fontSize: '14px', color: '#0F172A' }} />
          </div>
        )}
      </div>

      {msg && <div style={{ background: '#DCFCE7', color: '#166534', padding: '12px 16px', margin: '12px', borderRadius: '12px', fontWeight: 'bold', fontSize: '14px' }}>✅ {msg}</div>}

      {/* HOME TAB */}
      {tab === 'home' && (
        <div style={{ padding: '12px' }}>
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '10px' }}>
            {CATS.map(c => (
              <button key={c} onClick={() => setCat(c)} style={{ whiteSpace: 'nowrap', padding: '7px 14px', borderRadius: '20px', border: 'none', fontWeight: 'bold', fontSize: '13px', background: cat === c ? '#0F172A' : '#fff', color: cat === c ? '#fff' : '#334155' }}>
                {c}
              </button>
            ))}
          </div>

          <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#475569', marginBottom: '10px' }}>
            {filteredPros.length} Verified Pros Active
          </div>

          {filteredPros.map(pro => (
            <div key={pro.id} style={{ background: '#fff', borderRadius: '16px', padding: '14px', marginBottom: '12px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 'bold', fontSize: '16px', color: '#0F172A' }}>
                    {pro.name} <CheckCircle size={15} color="#0C831F" />
                  </div>
                  <div style={{ color: '#475569', fontSize: '13px', marginTop: '2px' }}>{pro.service}</div>
                  <div style={{ fontSize: '12px', color: pro.status === 'BUSY' ? '#D97706' : '#0C831F', fontWeight: 'bold', marginTop: '5px' }}>
                    ● {pro.status === 'BUSY' ? 'BUSY' : 'AVAILABLE NOW'} • {pro.mandal}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ background: '#FEF3C7', color: '#B45309', padding: '2px 8px', borderRadius: '8px', fontSize: '12px', fontWeight: 'bold' }}>★ {pro.rating || '4.8'}</span>
                  <div style={{ fontWeight: 'bold', color: '#0F172A', marginTop: '6px', fontSize: '15px' }}>{pro.fee}</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                <a href={`tel:${pro.phone}`} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', padding: '8px', borderRadius: '10px', border: '1px solid #CBD5E1', color: '#0F172A', textDecoration: 'none', fontWeight: 'bold', fontSize: '13px' }}>
                  <Phone size={14} /> Call
                </a>
                <a href={`https://wa.me{pro.phone}`} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', padding: '8px', borderRadius: '10px', border: '1px solid #0C831F', color: '#0C831F', textDecoration: 'none', fontWeight: 'bold', fontSize: '13px' }}>
                  <MessageCircle size={14} /> WhatsApp
                </a>
                <button onClick={() => setBookModal(pro)} style={{ flex: 1.4, background: '#0C831F', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 'bold', fontSize: '13px' }}>
                  Book Now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* JOBS TAB */}
      {tab === 'jobs' && (
        <div style={{ padding: '14px' }}>
          <h3 style={{ margin: '0 0 12px 0', color: '#0F172A' }}>Local Work & Daily Wage Jobs</h3>
          {jobs.map(j => (
            <div key={j.id} style={{ background: '#fff', borderRadius: '16px', padding: '14px', marginBottom: '12px', border: '1px solid #E2E8F0' }}>
              <div style={{ fontWeight: 'bold', fontSize: '16px', color: '#0F172A' }}>{j.title}</div>
              <div style={{ color: '#0C831F', fontWeight: 'bold', fontSize: '14px', marginTop: '4px' }}>{j.wage_offer} • {j.mandal}</div>
              <div style={{ color: '#64748B', fontSize: '12px', marginTop: '2px' }}>Workers needed: {j.workers_needed} • {j.category}</div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                <a href={`tel:${j.contact_phone}`} style={{ flex: 1, textAlign: 'center', padding: '8px', borderRadius: '10px', background: '#0C831F', color: '#fff', textDecoration: 'none', fontWeight: 'bold', fontSize: '13px' }}>Call Employer</a>
