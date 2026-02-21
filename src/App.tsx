import React, { useState, useRef, useEffect } from 'react';
import { 
  Camera, 
  Home, 
  Search, 
  Zap, 
  ThumbsUp, 
  ChevronRight,
  X,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  ThumbsDown,
  ExternalLink,
  Navigation,
  User as UserIcon,
  Trophy,
  Settings,
  History,
  MessageSquare,
  Share2,
  Heart,
  Plus,
  ArrowRight,
  Search as SearchIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeWasteImage, searchWasteRule, WasteAnalysisResult } from './services/wasteService';

// --- Types ---
interface ActivityItem {
  id: string;
  user: string;
  avatar: string;
  location: string;
  time: string;
  title: string;
  tip: string;
  helpfulCount: number;
  type: 'recycling' | 'garbage' | 'organics';
}

type View = 'home' | 'map';

// --- Mock Data ---
const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: '1',
    user: 'Sarah J.',
    avatar: 'S',
    location: 'LIBERTY VILLAGE',
    time: '2h ago',
    title: 'Coffee Cups = Blue Bin!',
    tip: 'As of 2026, empty paper coffee cups are accepted in the Blue Bin. Remember to remove the lid!',
    helpfulCount: 124,
    type: 'recycling'
  },
  {
    id: '2',
    user: 'Alex T. (You)',
    avatar: 'A',
    location: 'DOWNTOWN',
    time: 'Just now',
    title: 'Recent Activity: Sorted 5 items',
    tip: 'Just completed a bulk sort of my kitchen waste. 4 items to Green Bin, 1 to Blue Bin.',
    helpfulCount: 0,
    type: 'organics'
  },
  {
    id: '3',
    user: 'David C.',
    avatar: 'D',
    location: 'THE ANNEX',
    time: '5h ago',
    title: 'Pizza Box Grease',
    tip: 'Greasy parts go in Green Bin (Organics). Clean cardboard goes in Blue Bin.',
    helpfulCount: 89,
    type: 'organics'
  }
];

const SNAPSHOTS = [
  { id: 's1', title: 'Blue Bin Guide', desc: 'Toronto 2026 updates.', icon: <CheckCircle2 className="text-blue-400" />, url: 'https://www.toronto.ca/services-payments/recycling-organics-garbage/houses/what-goes-in-my-blue-bin/' },
  { id: 's2', title: 'Hazardous Depot', desc: 'Nearest drop-off times.', icon: <AlertTriangle className="text-red-400" />, url: 'https://www.toronto.ca/services-payments/recycling-organics-garbage/household-hazardous-waste/' },
  { id: 's3', title: 'Compost Rules', desc: 'What goes in Green.', icon: <CheckCircle2 className="text-green-400" />, url: 'https://www.toronto.ca/services-payments/recycling-organics-garbage/houses/what-goes-in-my-green-bin/' },
];

// --- Components ---

const ProfileModal = ({ onClose }: { onClose: () => void }) => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-black/90 backdrop-blur-2xl"
  >
    <motion.div 
      initial={{ scale: 0.9, y: 20 }}
      animate={{ scale: 1, y: 0 }}
      className="w-full max-w-sm glass-card p-6 relative overflow-hidden max-h-[90vh] overflow-y-auto"
    >
      <button onClick={onClose} className="absolute top-4 right-4 text-white/40 hover:text-white">
        <X size={24} />
      </button>

      <div className="flex flex-col items-center mb-8">
        <div className="w-20 h-20 rounded-full bg-cyber-cyan/10 border-2 border-cyber-cyan flex items-center justify-center mb-4 neon-glow">
          <UserIcon size={40} className="text-cyber-cyan" />
        </div>
        <h2 className="text-2xl font-bold text-white">Alex T.</h2>
        <p className="text-cyber-cyan font-mono text-xs uppercase tracking-widest">Level 3 Eco-Warrior</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="text-center">
          <p className="text-xl font-bold text-white">124</p>
          <p className="text-[8px] font-mono text-white/40 uppercase">Sorted</p>
        </div>
        <div className="text-center border-x border-white/10">
          <p className="text-xl font-bold text-white">98%</p>
          <p className="text-[8px] font-mono text-white/40 uppercase">Accuracy</p>
        </div>
        <div className="text-center">
          <p className="text-xl font-bold text-white">12</p>
          <p className="text-[8px] font-mono text-white/40 uppercase">Tips</p>
        </div>
      </div>

      <div className="flex justify-center gap-8 mb-8 py-4 border-y border-white/5">
        <div className="text-center">
          <p className="text-lg font-bold text-white">842</p>
          <p className="text-[8px] font-mono text-white/40 uppercase">Followers</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-white">156</p>
          <p className="text-[8px] font-mono text-white/40 uppercase">Following</p>
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <h3 className="text-[10px] font-mono text-white/40 uppercase tracking-widest mb-3">Achievements</h3>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
            {['Eco Warrior', 'Sort Master', 'Toronto Pilot', 'Early Adopter'].map((badge) => (
              <div key={badge} className="flex-shrink-0 flex flex-col items-center gap-1">
                <div className="w-12 h-12 rounded-xl bg-cyber-gray border border-cyber-cyan/30 flex items-center justify-center text-cyber-cyan">
                  <Trophy size={20} />
                </div>
                <span className="text-[8px] font-mono text-white/60 text-center">{badge}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-[10px] font-mono text-white/40 uppercase tracking-widest mb-1">Preferences</h3>
          <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-sm text-white/80">Local Rule Notifications</span>
            <div className="w-10 h-5 bg-cyber-cyan rounded-full relative">
              <div className="absolute right-1 top-1 w-3 h-3 bg-black rounded-full" />
            </div>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-sm text-white/80">Weekly Impact Report</span>
            <div className="w-10 h-5 bg-cyber-cyan rounded-full relative">
              <div className="absolute right-1 top-1 w-3 h-3 bg-black rounded-full" />
            </div>
          </div>
        </div>
      </div>

      <button className="w-full mt-8 py-3 rounded-xl bg-white/5 border border-white/10 text-white/60 text-sm font-bold flex items-center justify-center gap-2">
        <Settings size={16} /> Edit Profile
      </button>
    </motion.div>
  </motion.div>
);

const Masthead = ({ onProfileClick }: { onProfileClick: () => void }) => (
  <header className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-lg px-6 py-4 flex justify-between items-center border-b border-white/5">
    <div className="flex flex-col">
      <h1 className="text-xl font-black tracking-tighter text-white">
        WASTED<span className="text-cyber-cyan">.AI</span>
      </h1>
      <span className="text-[10px] font-mono text-cyber-cyan/60 tracking-widest uppercase">Beta v1.0</span>
    </div>
    <motion.button 
      whileTap={{ scale: 0.95 }}
      onClick={onProfileClick}
      className="flex items-center gap-3 bg-cyber-gray px-3 py-1.5 rounded-full border border-white/10 hover:border-cyber-cyan/30 transition-colors"
    >
      <span className="text-xs font-bold text-white/80">LVL 3</span>
      <div className="relative w-5 h-5">
        <svg className="w-full h-full transform -rotate-90">
          <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="2" fill="transparent" className="text-white/10" />
          <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="2" fill="transparent" strokeDasharray={50} strokeDashoffset={15} className="text-cyber-cyan" />
        </svg>
      </div>
    </motion.button>
  </header>
);

const PrivacyConsent = ({ onAccept }: { onAccept: () => void }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/95 backdrop-blur-2xl"
  >
    <div className="w-full max-sm glass-card p-8 text-center">
      <div className="w-16 h-16 rounded-full bg-cyber-cyan/10 flex items-center justify-center mx-auto mb-6">
        <ShieldCheck className="text-cyber-cyan" size={32} />
      </div>
      <h2 className="text-2xl font-bold text-white mb-4">Privacy & Safety</h2>
      <p className="text-white/60 text-sm mb-8 leading-relaxed">
        WASTED.ai uses on-device processing and anonymized AI analysis. We never store your photos or personal data. By continuing, you agree to our localized Toronto pilot terms.
      </p>
      <button 
        onClick={onAccept}
        className="w-full bg-cyber-cyan text-black py-4 rounded-xl font-bold text-lg neon-glow transition-transform active:scale-95"
      >
        I Understand
      </button>
    </div>
  </motion.div>
);

const FeedbackModal = ({ 
  onClose, 
  onSubmit 
}: { 
  onClose: () => void; 
  onSubmit: (detail: string) => void;
}) => {
  const [detail, setDetail] = useState('');

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/90 backdrop-blur-xl"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="w-full max-w-sm glass-card p-6 relative overflow-hidden"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-white/40 hover:text-white">
          <X size={24} />
        </button>

        <h2 className="text-xl font-bold text-white mb-4">Improve the Pilot</h2>
        <p className="text-white/60 text-sm mb-4">What was wrong with the analysis? Your feedback helps train our Toronto-specific model.</p>
        
        <textarea 
          value={detail}
          onChange={(e) => setDetail(e.target.value)}
          placeholder="e.g. It missed the plastic cap, or this should be Grey Bin..."
          className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-cyber-cyan/50 h-32 resize-none mb-4"
        />

        <button 
          onClick={() => onSubmit(detail)}
          className="w-full bg-cyber-cyan text-black py-3 rounded-xl font-bold text-sm neon-glow"
        >
          Submit Feedback
        </button>
      </motion.div>
    </motion.div>
  );
};

const ResultModal = ({ 
  result, 
  onClose, 
  image 
}: { 
  result: WasteAnalysisResult; 
  onClose: () => void;
  image: string | null;
}) => {
  const [showFeedback, setShowFeedback] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const getBinColor = (bin: string) => {
    if (bin.toLowerCase().includes('blue')) return 'text-blue-400 border-blue-400/30 bg-blue-400/10';
    if (bin.toLowerCase().includes('green')) return 'text-green-400 border-green-400/30 bg-green-400/10';
    if (bin.toLowerCase().includes('hazardous')) return 'text-red-400 border-red-400/30 bg-red-400/10';
    return 'text-gray-400 border-gray-400/30 bg-gray-400/10';
  };

  return (
    <>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-xl"
      >
        <motion.div 
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          className="w-full max-w-sm glass-card p-6 relative overflow-hidden max-h-[90vh] overflow-y-auto"
        >
          <button onClick={onClose} className="absolute top-4 right-4 text-white/40 hover:text-white">
            <X size={24} />
          </button>

          <div className="mb-6">
            <h2 className="text-[10px] font-mono tracking-widest text-cyber-cyan uppercase mb-2">Analysis Result</h2>
            <h3 className="text-xl font-bold text-white leading-tight">{result.item}</h3>
          </div>

          {image && (
            <div className="w-full aspect-video rounded-xl overflow-hidden mb-6 border border-white/10 relative">
              <img src={image} alt="Scanned item" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <motion.div 
                initial={{ top: '0%' }}
                animate={{ top: '100%' }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute left-0 right-0 h-0.5 bg-cyber-cyan/50 shadow-[0_0_10px_rgba(0,242,255,0.8)] z-20"
              />
            </div>
          )}

          <div className={`p-4 rounded-xl border mb-6 ${getBinColor(result.bin)}`}>
            <div className="flex items-center gap-3 mb-2">
              {result.isHazardous ? <AlertTriangle size={20} /> : <CheckCircle2 size={20} />}
              <span className="font-bold text-lg">{result.bin}</span>
            </div>
            <p className="text-sm opacity-80 leading-snug">
              {result.explanation}
            </p>
          </div>

          <div className="space-y-4 mb-6">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-mono text-white/40 uppercase">Confidence</span>
              <span className={`text-sm font-bold ${result.confidence > 80 ? 'text-cyber-cyan' : 'text-yellow-400'}`}>
                {result.confidence}%
              </span>
            </div>
            <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${result.confidence}%` }}
                className={`h-full ${result.confidence > 80 ? 'bg-cyber-cyan' : 'bg-yellow-400'}`}
              />
            </div>
          </div>

          <div className="border-t border-white/5 pt-6">
            <p className="text-center text-xs text-white/40 mb-4 font-mono uppercase tracking-wider">Was this guidance correct?</p>
            {!isSubmitted ? (
              <div className="flex gap-3">
                <button 
                  onClick={() => { setIsSubmitted(true); setTimeout(onClose, 1500); }}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-white/10 text-white/60 hover:bg-cyber-cyan hover:text-black hover:border-cyber-cyan transition-all"
                >
                  <ThumbsUp size={18} />
                  <span className="text-sm font-bold">Yes</span>
                </button>
                <button 
                  onClick={() => setShowFeedback(true)}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-white/10 text-white/60 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all"
                >
                  <ThumbsDown size={18} />
                  <span className="text-sm font-bold">No</span>
                </button>
              </div>
            ) : (
              <div className="text-center py-2">
                <CheckCircle2 className="text-cyber-cyan mx-auto mb-2" size={24} />
                <p className="text-cyber-cyan text-[10px] font-mono uppercase tracking-widest">Feedback Received</p>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {showFeedback && (
          <FeedbackModal 
            onClose={() => setShowFeedback(false)} 
            onSubmit={(detail) => {
              console.log("Feedback detail:", detail);
              setIsSubmitted(true);
              setShowFeedback(false);
              setTimeout(onClose, 1500);
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
};

const SearchView = () => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<WasteAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim()) return;
    
    setLoading(true);
    try {
      const res = await searchWasteRule(query);
      setResult(res);
    } catch (err) {
      alert("Search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mt-24 px-6 pb-32">
      <div className="mb-8">
        <h3 className="text-[10px] font-mono tracking-[0.2em] text-white/40 uppercase mb-2">Waste Wizard</h3>
        <h2 className="text-2xl font-bold text-white">Search Toronto Rules</h2>
      </div>

      <form onSubmit={handleSearch} className="relative mb-8">
        <input 
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search items (e.g. Pizza Box, Batteries)..."
          className="w-full bg-cyber-gray border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/20 focus:outline-none focus:border-cyber-cyan/50 transition-all"
        />
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={20} />
        <button 
          type="submit"
          className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-xl bg-cyber-cyan text-black"
        >
          <ArrowRight size={18} />
        </button>
      </form>

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <Loader2 className="text-cyber-cyan animate-spin mb-4" size={32} />
            <p className="text-white/40 font-mono text-[10px] uppercase tracking-widest">Consulting Toronto Policy...</p>
          </motion.div>
        ) : result ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 border-l-4"
            style={{ 
              borderLeftColor: result.bin.includes('Blue') ? '#3b82f6' : result.bin.includes('Green') ? '#22c55e' : result.bin.includes('Hazardous') ? '#ef4444' : '#6b7280' 
            }}
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-[10px] font-mono text-cyber-cyan uppercase tracking-widest mb-1 block">Recommendation</span>
                <h4 className="text-xl font-bold text-white">{result.item}</h4>
              </div>
              <div className={`p-2 rounded-lg ${result.bin.includes('Blue') ? 'bg-blue-400/10 text-blue-400' : result.bin.includes('Green') ? 'bg-green-400/10 text-green-400' : 'bg-white/5 text-white/40'}`}>
                <Zap size={20} />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-white/10 mb-4">
              <p className="text-lg font-bold text-white mb-1">{result.bin}</p>
              <p className="text-sm text-white/60">{result.explanation}</p>
            </div>

            <button 
              onClick={() => { setResult(null); setQuery(''); }}
              className="text-[10px] font-mono text-white/20 uppercase tracking-widest hover:text-white transition-colors"
            >
              Clear Search
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {['Coffee Cup', 'Black Plastic', 'Pizza Box', 'Batteries'].map((item) => (
              <button 
                key={item}
                onClick={() => { setQuery(item); setTimeout(() => handleSearch(), 0); }}
                className="glass-card p-4 text-left hover:border-cyber-cyan/30 transition-colors"
              >
                <p className="text-[10px] font-mono text-cyber-cyan uppercase mb-1">Quick Search</p>
                <p className="text-sm font-bold text-white">{item}</p>
              </button>
            ))}
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};

const CreatePostModal = ({ onClose, onPost }: { onClose: () => void; onPost: (title: string, tip: string, type: 'recycling' | 'garbage' | 'organics') => void }) => {
  const [title, setTitle] = useState('');
  const [tip, setTip] = useState('');
  const [type, setType] = useState<'recycling' | 'garbage' | 'organics'>('recycling');

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-black/90 backdrop-blur-2xl"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="w-full max-w-sm glass-card p-6 relative overflow-hidden"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-white/40 hover:text-white">
          <X size={24} />
        </button>

        <h2 className="text-xl font-bold text-white mb-6">Create Eco-Tip</h2>
        
        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-mono text-white/40 uppercase tracking-widest mb-2 block">Title</label>
            <input 
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Rinse your jars!"
              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-cyber-cyan/50"
            />
          </div>

          <div>
            <label className="text-[10px] font-mono text-white/40 uppercase tracking-widest mb-2 block">Your Tip</label>
            <textarea 
              value={tip}
              onChange={(e) => setTip(e.target.value)}
              placeholder="Share your waste sorting knowledge..."
              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-cyber-cyan/50 h-32 resize-none"
            />
          </div>

          <div>
            <label className="text-[10px] font-mono text-white/40 uppercase tracking-widest mb-2 block">Category</label>
            <div className="flex gap-2">
              {(['recycling', 'garbage', 'organics'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className={`flex-1 py-2 rounded-lg border text-[10px] font-mono uppercase transition-all ${type === t ? 'bg-cyber-cyan text-black border-cyber-cyan' : 'border-white/10 text-white/40'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button 
          onClick={() => {
            if (title && tip) {
              onPost(title, tip, type);
              onClose();
            }
          }}
          className="w-full mt-8 bg-cyber-cyan text-black py-4 rounded-xl font-bold neon-glow transition-transform active:scale-95"
        >
          Post to Feed
        </button>
      </motion.div>
    </motion.div>
  );
};

export default function App() {
  const [currentView, setCurrentView] = useState<View>('home');
  const [isProcessing, setIsProcessing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<WasteAnalysisResult | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [hasConsented, setHasConsented] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [activities, setActivities] = useState<ActivityItem[]>(INITIAL_ACTIVITIES);
  const [activeSlide, setActiveSlide] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreatePost = (title: string, tip: string, type: 'recycling' | 'garbage' | 'organics') => {
    const newPost: ActivityItem = {
      id: Date.now().toString(),
      user: 'Alex T. (You)',
      avatar: 'A',
      location: 'DOWNTOWN',
      time: 'Just now',
      title,
      tip,
      helpfulCount: 0,
      type
    };
    setActivities([newPost, ...activities]);
  };

  const handleScroll = () => {
    if (carouselRef.current) {
      const scrollLeft = carouselRef.current.scrollLeft;
      const width = carouselRef.current.offsetWidth;
      const index = Math.round(scrollLeft / (width * 0.85));
      setActiveSlide(index);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    const reader = new FileReader();
    reader.onloadend = () => setPreviewImage(reader.result as string);
    reader.readAsDataURL(file);

    try {
      const base64 = await new Promise<string>((resolve) => {
        const r = new FileReader();
        r.onloadend = () => resolve((r.result as string).split(',')[1]);
        r.readAsDataURL(file);
      });

      const result = await analyzeWasteImage(base64, file.type);
      setAnalysisResult(result);
    } catch (error) {
      console.error("Analysis failed:", error);
      alert("Failed to analyze image. Please try again.");
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const triggerUpload = () => fileInputRef.current?.click();

  return (
    <div className="min-h-screen bg-black overflow-x-hidden">
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyber-cyan/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyber-cyan/5 blur-[120px] rounded-full pointer-events-none" />

      <Masthead onProfileClick={() => setShowProfile(true)} />
      
      <main className="relative">
        {currentView === 'home' ? (
          <>
            <section className="mt-24 px-6">
              <div 
                ref={carouselRef}
                onScroll={handleScroll}
                className="flex overflow-x-auto gap-4 no-scrollbar pb-4 snap-x"
              >
                <motion.div 
                  whileTap={{ scale: 0.98 }}
                  onClick={triggerUpload}
                  className="min-w-[85%] snap-center glass-card p-6 relative overflow-hidden group cursor-pointer border-cyber-cyan/20"
                >
                  <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:opacity-40 transition-opacity">
                    <Zap size={80} className="text-cyber-cyan fill-cyber-cyan" />
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-2">
                      <h2 className="text-2xl font-bold text-white">Instant Sort</h2>
                      <Zap size={20} className="text-cyber-cyan fill-cyber-cyan" />
                    </div>
                    <p className="text-white/60 text-sm max-w-[200px]">AI-powered multi-object recognition for Toronto.</p>
                  </div>
                  <div className="mt-6 flex items-center text-cyber-cyan text-xs font-bold tracking-widest uppercase gap-1">
                    Launch Scanner <ChevronRight size={14} />
                  </div>
                </motion.div>

                {SNAPSHOTS.map((snap) => (
                  <motion.div 
                    key={snap.id}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => window.open(snap.url, '_blank')}
                    className="min-w-[85%] snap-center glass-card p-6 relative overflow-hidden group cursor-pointer border-white/5"
                  >
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                      {snap.icon}
                    </div>
                    <div className="relative z-10">
                      <h2 className="text-2xl font-bold text-white mb-2">{snap.title}</h2>
                      <p className="text-white/60 text-sm">{snap.desc}</p>
                    </div>
                    <div className="mt-6 flex items-center text-white/40 text-xs font-bold tracking-widest uppercase gap-1">
                      View Guide <ChevronRight size={14} />
                    </div>
                  </motion.div>
                ))}

                <motion.div 
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowCreatePost(true)}
                  className="min-w-[85%] snap-center glass-card p-6 relative overflow-hidden group cursor-pointer border-white/5"
                >
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Plus className="text-cyber-cyan" size={40} />
                  </div>
                  <div className="relative z-10">
                    <h2 className="text-2xl font-bold text-white mb-2">Post Tip</h2>
                    <p className="text-white/60 text-sm">Share your waste sorting knowledge.</p>
                  </div>
                  <div className="mt-6 flex items-center text-cyber-cyan text-xs font-bold tracking-widest uppercase gap-1">
                    Create Post <ChevronRight size={14} />
                  </div>
                </motion.div>
              </div>

              {/* Carousel Indicators */}
              <div className="flex justify-center gap-1.5 mt-2">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div 
                    key={i}
                    className={`h-1 rounded-full transition-all duration-300 ${activeSlide === i ? 'w-4 bg-cyber-cyan' : 'w-1 bg-white/20'}`}
                  />
                ))}
              </div>
            </section>

            <section className="px-6 mt-8 mb-32">
              <div className="flex justify-between items-end mb-6">
                <h3 className="text-[10px] font-mono tracking-[0.2em] text-white/40 uppercase">Latest Activity</h3>
                <span className="text-[10px] font-mono text-cyber-cyan uppercase">Toronto, ON</span>
              </div>
              <div className="space-y-4">
                {activities.map((item) => (
                  <motion.div 
                    key={item.id} 
                    initial={{ opacity: 0, y: 20 }} 
                    whileInView={{ opacity: 1, y: 0 }} 
                    viewport={{ once: true }} 
                    whileTap={{ scale: 0.98 }}
                    className="glass-card p-5 border-l-4 cursor-pointer hover:border-r-cyber-cyan/10 transition-all" 
                    style={{ borderLeftColor: item.type === 'recycling' ? '#3b82f6' : item.type === 'organics' ? '#22c55e' : '#6b7280' }}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-cyber-cyan/10 border border-cyber-cyan/20 flex items-center justify-center text-cyber-cyan font-bold">{item.avatar.length === 1 ? item.avatar : <span className="text-lg">{item.avatar}</span>}</div>
                        <div>
                          <h4 className="text-sm font-bold text-white">{item.user}</h4>
                          <p className="text-[10px] font-mono text-cyber-cyan tracking-wider">{item.location}</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-white/30">{item.time}</span>
                    </div>
                    <h5 className="text-base font-bold text-white mb-2">{item.title}</h5>
                    <p className="text-sm text-white/60 leading-relaxed mb-4">{item.tip}</p>
                    <div className="flex items-center gap-4">
                      <button className="flex items-center gap-2 text-[10px] font-mono text-white/40 hover:text-cyber-cyan transition-colors">
                        <ThumbsUp size={14} /><span>{item.helpfulCount}</span>
                      </button>
                      <button className="flex items-center gap-2 text-[10px] font-mono text-white/40 hover:text-red-400 transition-colors">
                        <MessageSquare size={14} /><span>Reply</span>
                      </button>
                      <button className="flex items-center gap-2 text-[10px] font-mono text-white/40 hover:text-blue-400 transition-colors">
                        <Share2 size={14} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>
          </>
        ) : (
          <SearchView />
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-50 px-6 pb-8 pt-4 bg-gradient-to-t from-black via-black/95 to-transparent">
        <div className="flex justify-between items-center max-w-md mx-auto relative">
          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={() => setCurrentView('home')}
            className={`p-4 rounded-full bg-cyber-gray border border-white/5 transition-colors ${currentView === 'home' ? 'text-cyber-cyan border-cyber-cyan/30' : 'text-white/40'}`}
          >
            <Home size={24} />
          </motion.button>

          <div className="absolute left-1/2 -translate-x-1/2 -top-6">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={triggerUpload}
              className="w-20 h-20 rounded-full bg-black border-2 border-cyber-cyan flex items-center justify-center text-cyber-cyan neon-glow relative group"
            >
              <div className="absolute inset-0 rounded-full border border-cyber-cyan/50 animate-ping opacity-20 group-hover:opacity-40" />
              <Camera size={32} />
            </motion.button>
          </div>

          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={() => setCurrentView('map')}
            className={`p-4 rounded-full bg-cyber-gray border border-white/5 transition-colors ${currentView === 'map' ? 'text-cyber-cyan border-cyber-cyan/30' : 'text-white/40'}`}
          >
            <Search size={24} />
          </motion.button>
        </div>
      </nav>

      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />

      <AnimatePresence>
        {isProcessing && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[110] flex flex-col items-center justify-center bg-black/80 backdrop-blur-md">
            <div className="relative">
              <Loader2 size={64} className="text-cyber-cyan animate-spin" />
              <div className="absolute inset-0 blur-xl bg-cyber-cyan/20 animate-pulse" />
            </div>
            <p className="mt-6 text-cyber-cyan font-mono text-sm tracking-widest uppercase animate-pulse">Analyzing Material...</p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {analysisResult && (
          <ResultModal 
            result={analysisResult} 
            image={previewImage}
            onClose={() => { setAnalysisResult(null); setPreviewImage(null); }} 
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}
      </AnimatePresence>

      <AnimatePresence>
        {showCreatePost && <CreatePostModal onClose={() => setShowCreatePost(false)} onPost={handleCreatePost} />}
      </AnimatePresence>

      {!hasConsented && <PrivacyConsent onAccept={() => setHasConsented(true)} />}
    </div>
  );
}
