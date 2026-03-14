import { useStoryStore } from '../store/useStoryStore';
import { MapPin, Globe } from 'lucide-react';

const LocationList = () => {
  const { locations, isAnalyzing } = useStoryStore();

  if (isAnalyzing && locations.length === 0) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="premium-card flex gap-6 items-start animate-pulse">
            <div className="w-16 h-16 rounded-2xl bg-slate-800 shrink-0"></div>
            <div className="space-y-3 w-full">
              <div className="h-6 w-48 bg-slate-800 rounded"></div>
              <div className="space-y-2">
                <div className="h-4 w-full bg-slate-800 rounded"></div>
                <div className="h-4 w-3/4 bg-slate-800 rounded"></div>
              </div>
              <div className="h-3 w-32 bg-slate-800 rounded pt-2 mt-2"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {locations.map((loc) => (
        <div key={loc.id} className="premium-card flex gap-6 items-start">
          <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center shrink-0">
            <MapPin className="w-8 h-8 text-blue-500" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-white">{loc.name}</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              {loc.description}
            </p>
            <div className="flex items-center gap-2 pt-2 text-[10px] text-slate-500 uppercase font-bold tracking-wider">
              <Globe className="w-3 h-3" />
              Primary Environment
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default LocationList;
