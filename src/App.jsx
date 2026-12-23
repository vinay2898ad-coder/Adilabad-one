import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  Search, Mic, MapPin, Phone, MessageCircle, CalendarCheck,
  ShieldCheck, Clock, Briefcase, Home, Wrench, User,
  CheckCircle2, PlusCircle, Sparkles, X
} from 'lucide-react';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

const MANDALS = [
  { name: 'Adilabad Urban', lat: 19.6641, lng: 78.5320 },
  { name: 'Adilabad Rural', lat: 19.6350, lng: 78.5150 },
  { name: 'Jainath', lat: 19.7369, lng: 78.6416 },
  { name: 'Bela', lat: 19.7932, lng: 78.8174 },
  { name: 'Boath', lat: 19.3456, lng: 78.3211 },
  { name: 'Ichoda', lat: 19.4312, lng: 78.4589 },
  { name: 'Utnoor', lat: 19.3694, lng: 78.7788 },
  { name: 'Gudihathnoor', lat: 19.5186, lng: 78.5083 },
];

const TEXT = {
  en: {
    app: 'Adilabad One',
    sub: 'Service in',
    search: 'Search painter, coolie, tractor, tutor...',
    avail: 'AVAILABLE NOW',
    busy: 'BUSY',
    offline: 'OFFLINE',
    call: 'Call',
    wa: 'WhatsApp',
    book: 'Book Now',
    reg: 'Register Work / Service',
    postJob: 'Post a Job / Rental',
    home: 'Home',
    jobs: 'Jobs',
    bookings: 'Bookings',
    mywork: 'My Work',
  },
  te: {
    app: 'ఆదిలాబాద్ వన్',
    sub: 'ప్రాంతం:',
    search: 'పెయింటర్, కూలీ, ట్రాక్టర్, టీచర్ వెతకండి...',
    avail: 'ఇప్పుడే అందుబాటులో',
    busy: 'బిజీ',
    offline: 'ఆఫ్‌లైన్',
    call: 'కాల్',
    wa: 'వాట్సాప్',
    book: 'బుక్ చేయండి',
    reg: 'మీ పని / సేవ నమోదు చేయండి',
    postJob: 'ఉద్యోగం / అద్దె పోస్ట్ చేయండి',
    home: 'హోమ్',
    jobs: 'ఉద్యోగాలు',
    bookings: 'బుకింగ్స్',
    mywork: 'నా పని',
  },
  hi: {
    app: 'आदिलाबाद वन',
    sub: 'क्षेत्र:',
    search: 'पेंटर, मजदूर, ट्रैक्टर, टीचर खोजें...',
    avail: 'अभी उपलब्ध',
    busy: 'व्यस्त',
    offline: 'ऑफ़लाइन',
    call: 'कॉल',
    wa: 'व्हाट्सएप',
    book: 'बुक करें',
    reg: 'अपना काम / सेवा जोड़ें',
    postJob: 'नौकरी / किराया पोस्ट करें',
    home: 'होम',
    jobs: 'नौकरियां',
    bookings: 'बुकिंग',
    mywork: 'मेरा काम',
  },
};

export default function App() {
  const [lang, setLang] = useState('en');
  const t = TEXT[lang];
  const [tab, setTab] = useState('HOME');
  const [mandal, setMandal] = useState(MANDALS[0]);
  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [listings, setListings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);

  const [bookItem, setBookItem] = useState(null);
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [problemNote, setProblemNote] = useState('');
  const [bookDate, setBookDate] = useState(() => new Date().toISOString().split('T')[0]);

  const [showRegister, setShowRegister] = useState(false);
  const [regType, setRegType] = useState('SERVICE');
  const [regTitle, setRegTitle] = useState('');
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regArea, setRegArea] = useState('');
  const [regPrice, setRegPrice] = useState('');
  const [regUnit, setRegUnit] = useState('per day');
  const [regTags, setRegTags] = useState('');

  const loadListings = async () => {
    setLoading(true);
    const { data } = await supabase.rpc('search_adilabad_one', {
      p_query: query,
      p_lat: mandal.lat,
      p_lng: mandal.lng,
    });
    if (data) setListings(data);
    setLoading(false);
  };

  const loadBookings = async () => {
    const { data } = await supabase
      .from('adilabad_bookings')
      .select('*, adilabad_listings(title, person_or_business_name)')
      .order('created_at', { ascending: false });
    if (data) setBookings(data);
  };

  useEffect(() => {
    loadListings();
  }, [query, mandal]);

  useEffect(() => {
    if (tab === 'BOOKINGS') loadBookings();
  }, [tab]);

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return alert('Use Chrome on Android for Voice Search');
    const rec = new SR();
    rec.lang = lang === 'te' ? 'te-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onresult = (e) => setQuery(e.results[0][0].transcript);
    rec.start();
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    await supabase.from('adilabad_bookings').insert({
      listing_id: bookItem.id,
      customer_name: custName,
      customer_phone: custPhone,
      problem_note: problemNote,
      preferred_date: bookDate,
    });
    alert('Booking sent! The worker will contact you.');
    setBookItem(null);
    setCustName('');
    setCustPhone('');
    setProblemNote('');
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    await supabase.from('adilabad_listings').insert({
      listing_type: regType,
      title: regTitle,
      person_or_business_name: regName,
      phone_number: regPhone,
      whatsapp_number: regPhone,
      mandal_name: mandal.name,
      area_label: regArea || mandal.name,
      location_point: `POINT(${mandal.lng} ${mandal.lat})`,
      price_amount: Number(regPrice) || 500,
      price_unit: regUnit,
      skills_and_tags: `${regTitle} ${regTags} ${mandal.name}`,
      availability_status: 'AVAILABLE_NOW',
    });
    alert('Registered live on Adilabad One!');
    setShowRegister(false);
    setRegTitle('');
    setRegName('');
    setRegPhone('');
    setRegArea('');
    setRegPrice('');
    setRegTags('');
    loadListings();
  };

  const toggleStatus = async (id, nextStatus) => {
    await supabase
      .from('adilabad_listings')
      .update({ availability_status: nextStatus, updated_at: new Date().toISOString() })
      .eq('id', id);
    loadListings();
  };

  const shown = listings.filter((item) => {
    if (tab === 'JOBS') return item.listing_type === 'JOB' || item.listing_type === 'DAILY_WAGE';
    if (filterType === 'AVAIL') return item.availability_status === 'AVAILABLE_NOW';
    if (filterType !== 'ALL') return item.listing_type === filterType;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-slate-900 pb-24">
      <header className="bg-[#0C831F] text-white sticky top-0 z-30 shadow-md">
        <div className="max-w-xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="bg-amber-400 text-slate-950 font-black text-sm px-2.5 py-1.5 rounded-xl">
                A1
              </div>
              <div>
                <h1 className="font-extrabold text-lg leading-none">{t.app}</h1>
                <div className="flex items-center gap-1 text-xs text-emerald-100 mt-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{t.sub}</span>
                  <select
                    value={mandal.name}
                    onChange={(e) => setMandal(MANDALS.find((m) => m.name === e.target.value))}
                    className="bg-transparent font-bold underline text-white focus:outline-none"
                  >
                    {MANDALS.map((m) => (
                      <option key={m.name} value={m.name} className="text-slate-900">
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex bg-emerald-900/60 rounded-xl p-1 text-xs font-bold">
              {['te', 'en', 'hi'].map((code) => (
                <button
                  key={code}
                  onClick={() => setLang(code)}
                  className={`px-2 py-1 rounded-lg ${
                    lang === code ? 'bg-white text-emerald-900' : 'text-emerald-100'
                  }`}
                >
                  {code === 'te' ? 'తెలుగు' : code === 'hi' ? 'हिंदी' : 'EN'}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 relative flex items-center">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={listening ? 'Listening...' : t.search}
              className="w-full bg-white text-slate-900 rounded-xl pl-11 pr-12 py-3 text-sm font-semibold shadow-sm focus:outline-none"
            />
            <button
              onClick={startVoice}
              className={`absolute right-2 p-2 rounded-lg ${
                listening ? 'bg-red-600 text-white animate-pulse' : 'bg-emerald-50 text-[#0C831F]'
              }`}
            >
              <Mic className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 pt-3 space-y-4">
        {(tab === 'HOME' || tab === 'JOBS') && (
          <>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {[
                { id: 'ALL', label: 'All' },
                { id: 'AVAIL', label: 'Available Now' },
                { id: 'SERVICE', label: 'Services' },
                { id: 'DAILY_WAGE', label: 'Daily Coolie' },
                { id: 'RENTAL_MACHINERY', label: 'Tractor / JCB' },
                { id: 'JOB', label: 'Jobs' },
              ].map((pill) => (
                <button
                  key={pill.id}
                  onClick={() => setFilterType(pill.id)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold border ${
                    filterType === pill.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200'
