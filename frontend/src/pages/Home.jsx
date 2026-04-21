import { useState, useEffect, useMemo } from 'react';
import ChurchMap from '../components/ChurchMap';
import { useTranslation } from 'react-i18next';
import { Search, Filter, X, Church, MapPin, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { OrthodoxCross, CatholicCross, ProtestantCross } from '../components/icons/DenominationIcons';
import { churchesAPI, eventsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getDenominationReligion, getDenominationLabel, getDenominationsForUser, getDenominationIcon, getDenominationColors, DENOMINATION_GROUPS } from '../constants/denominations';

const Home = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [expandedType, setExpandedType] = useState(null);
  const [selectedDenominations, setSelectedDenominations] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [churches, setChurches] = useState([]);
  const [events, setEvents] = useState([]);
  const [displayType, setDisplayType] = useState('all'); // 'all' | 'churches' | 'events'
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPlaces();
  }, []);

  const loadPlaces = async () => {
    try {
      const [churchesRes, eventsRes] = await Promise.all([
        churchesAPI.getAll({ limit: 10000 }), // Fetch all churches (no pagination for map view)
        eventsAPI.getActive()
      ]);
      setChurches(churchesRes.data.churches || []);
      setEvents(eventsRes.data.events || []);
    } catch (error) {
      console.error('Error loading places:', error);
    } finally {
      setLoading(false);
    }
  };

  // Helper to get denominations for a specific place type
  const getDenominationsForType = (placeType) => {
    const group = DENOMINATION_GROUPS.find(g => {
      if (placeType === 'church') return g.label === 'Christianity';
      return false;
    });
    return group ? group.denominations : [];
  };

  // Render denomination icon
  const renderDenominationIcon = (denomination) => {
    const iconName = getDenominationIcon(denomination);
    const iconMap = {
      'orthodox-cross': OrthodoxCross,
      'catholic-cross': CatholicCross,
      'protestant-cross': ProtestantCross
    };
    const IconComponent = iconMap[iconName] || ProtestantCross;
    return <IconComponent className="w-5 h-5 flex-shrink-0" />;
  };

  const filteredPlaces = useMemo(() => {
    let filtered = {
      churches: [...churches],
      events: [...events]
    };

    // Apply display type filter
    if (displayType === 'churches') {
      filtered.events = [];
    } else if (displayType === 'events') {
      filtered.churches = [];
    }

    // Apply denomination filter (multiple selection)
    if (selectedDenominations.length > 0) {
      filtered.churches = filtered.churches.filter(c => selectedDenominations.includes(c.denomination));
      filtered.events = filtered.events.filter(e => selectedDenominations.includes(e.denomination));
    }

    // Apply search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered.churches = filtered.churches.filter(place =>
        place.name?.bg?.toLowerCase().includes(query) ||
        place.name?.en?.toLowerCase().includes(query) ||
        place.address?.bg?.toLowerCase().includes(query) ||
        place.address?.en?.toLowerCase().includes(query) ||
        place.city?.toLowerCase().includes(query)
      );
      filtered.events = filtered.events.filter(event =>
        event.name?.bg?.toLowerCase().includes(query) ||
        event.name?.en?.toLowerCase().includes(query) ||
        event.placeName?.bg?.toLowerCase().includes(query) ||
        event.placeName?.en?.toLowerCase().includes(query) ||
        event.address?.bg?.toLowerCase().includes(query) ||
        event.address?.en?.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [churches, events, selectedDenominations, searchQuery, displayType]);

  const hasActiveFilters = selectedDenominations.length > 0 || searchQuery !== '' || displayType !== 'all';

  const clearFilters = () => {
    setSelectedType('all');
    setSelectedDenominations([]);
    setSearchQuery('');
    setExpandedType(null);
    setDisplayType('all');
  };

  // Helper to toggle denomination selection
  const toggleDenomination = (denomination) => {
    setSelectedDenominations(prev => {
      if (prev.includes(denomination)) {
        return prev.filter(d => d !== denomination);
      } else {
        return [...prev, denomination];
      }
    });
  };

  return (
    <div className="h-screen bg-gradient-to-br from-amber-50 via-stone-50 to-orange-50 flex flex-col overflow-hidden relative">
      {/* Background Textures */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23000000' fill-opacity='1'%3E%3Cpath d='M30 10l5 10h-10z M10 30l10 5v-10z M50 30v10l-10-5z M30 50l-5-10h10z'/%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: '60px 60px'
        }}
      />

      {/* Full Screen Map Container */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Collapsible Filter Sidebar */}
        <aside className={`absolute left-0 top-0 bottom-0 bg-white/95 backdrop-blur-lg border-r border-stone-200/70 shadow-lg transition-all duration-300 ease-in-out z-30 flex flex-col ${
          showFilters ? 'w-80' : 'w-0'
        } overflow-hidden`}>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Filter Header */}
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-amber-100 rounded-lg">
                  <Filter className="w-4 h-4 text-amber-700" />
                </div>
                <h2 className="font-bold text-stone-900 text-lg">{t('filter.options')}</h2>
              </div>
              <div className="flex items-center gap-2">
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="text-xs text-amber-700 hover:text-amber-800 font-semibold flex items-center gap-1 px-2 py-1 rounded hover:bg-amber-50 transition-colors"
                  >
                    <X className="w-3 h-3" />
                    <span className="hidden sm:inline">{t('filter.clear')}</span>
                  </button>
                )}
                <button
                  onClick={() => setShowFilters(false)}
                  className="p-1.5 hover:bg-stone-100 rounded-lg transition-colors"
                  aria-label="Close filters"
                >
                  <X className="w-5 h-5 text-stone-500" />
                </button>
              </div>
            </div>

            {/* Hierarchical Filters */}
            <div className="space-y-3">
              {/* Churches - Denomination Selection */}
              <div className="space-y-2">
                <button
                  onClick={() => {
                    setExpandedType(expandedType === 'church' ? null : 'church');
                  }}
                  className="w-full px-4 py-3 rounded-lg text-sm font-bold transition-all flex items-center justify-between bg-stone-50 text-stone-700 hover:bg-stone-100"
                >
                  <div className="flex items-center gap-2">
                    <Church className="w-4 h-4" />
                    <span>{t('filter.selectDenominations', 'Select Denominations')}</span>
                  </div>
                  <span className="text-xs opacity-80">
                    {selectedDenominations.length > 0 ? `${selectedDenominations.length} selected` : 'All'}
                  </span>
                </button>

                {expandedType === 'church' && (
                  <div className="grid grid-cols-2 gap-2 pl-2 animate-in slide-in-from-top-2 duration-200">
                    {getDenominationsForType('church').map(denom => {
                      const colors = getDenominationColors(denom);
                      const isUserDenom = user && user.denomination === denom;
                      const isSelected = selectedDenominations.includes(denom);
                      return (
                        <button
                          key={denom}
                          onClick={() => toggleDenomination(denom)}
                          className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all flex flex-col items-center gap-1 ${
                            isSelected
                              ? `${colors.bg} ${colors.text} shadow-md scale-105`
                              : `bg-white ${colors.border} border hover:scale-105 text-stone-700`
                          } ${isUserDenom ? 'ring-2 ring-amber-400 ring-offset-1' : ''}`}
                        >
                          {renderDenominationIcon(denom)}
                          <span className="text-center leading-tight">{getDenominationLabel(denom, i18n.language)}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* Map Container - Full Height */}
        <main className="flex-1 relative overflow-hidden">
          {loading ? (
            <div className="h-full flex items-center justify-center bg-stone-50">
              <div className="text-center">
                <div className="relative inline-block mb-4">
                  <div className="w-16 h-16 border-4 border-stone-200 rounded-full" />
                  <div className="absolute top-0 left-0 w-16 h-16 border-4 border-amber-600 rounded-full border-t-transparent animate-spin" />
                  <Church className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-amber-600 animate-pulse" />
                </div>
                <p className="text-stone-700 font-semibold">{t('map.loading')}</p>
              </div>
            </div>
          ) : (
            <>
              <ChurchMap
                churches={filteredPlaces.churches}
                events={filteredPlaces.events}
                onPlacesUpdate={loadPlaces}
              />

              {/* Floating Controls - Top Left */}
              <div className="absolute top-4 left-4 z-20 flex flex-col gap-2 pointer-events-none">
                {/* Search Bar */}
                <div className="bg-white/95 backdrop-blur-lg rounded-xl shadow-lg border border-stone-200/70 p-2 pointer-events-auto">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t('search.placeholder')}
                      className="w-64 pl-10 pr-10 py-2 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-stone-100 rounded transition-colors"
                      >
                        <X className="w-3.5 h-3.5 text-stone-500" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Filter Toggle Button */}
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center gap-2 shadow-lg pointer-events-auto ${
                    showFilters || hasActiveFilters
                      ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white'
                      : 'bg-white/95 backdrop-blur-lg text-stone-700 hover:bg-white border border-stone-200/70'
                  }`}
                >
                  <Filter className="w-4 h-4" />
                  <span>{t('filter.title')}</span>
                  {hasActiveFilters && !showFilters && (
                    <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                  )}
                  {selectedDenominations.length > 0 && (
                    <span className={`text-xs px-2 py-0.5 rounded-full ${showFilters ? 'bg-white/20' : 'bg-amber-100 text-amber-800'}`}>
                      {selectedDenominations.length}
                    </span>
                  )}
                </button>

                {/* Display Type Toggle */}
                <div className="bg-white/95 backdrop-blur-lg rounded-xl shadow-lg border border-stone-200/70 p-1 pointer-events-auto flex gap-1">
                  <button
                    onClick={() => setDisplayType('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                      displayType === 'all'
                        ? 'bg-amber-500 text-white shadow-sm'
                        : 'text-stone-600 hover:bg-stone-100'
                    }`}
                  >
                    <span>{t('filter.showAll')}</span>
                  </button>
                  <button
                    onClick={() => setDisplayType('churches')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                      displayType === 'churches'
                        ? 'bg-amber-500 text-white shadow-sm'
                        : 'text-stone-600 hover:bg-stone-100'
                    }`}
                  >
                    <Church className="w-3.5 h-3.5" />
                    <span>{t('filter.churches')}</span>
                  </button>
                  <button
                    onClick={() => setDisplayType('events')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                      displayType === 'events'
                        ? 'bg-amber-500 text-white shadow-sm'
                        : 'text-stone-600 hover:bg-stone-100'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{t('calendar.events')}</span>
                  </button>
                </div>
              </div>

              {/* Floating Stats Badge - Top Right */}
              <div className="absolute top-4 right-4 z-20 pointer-events-none">
                <div className="bg-white/95 backdrop-blur-lg rounded-xl shadow-lg border border-stone-200/70 p-3 pointer-events-auto max-h-[80vh] overflow-y-auto">
                  <div className="flex flex-col gap-2 text-sm">
                    <div className="text-xs font-bold text-stone-500 uppercase tracking-wide mb-1 border-b border-stone-200 pb-1">
                      {t('stats.denominations', 'Denominations')}
                    </div>
                    {(() => {
                      // Use total churches for counts, not filtered
                      const allPlaces = churches;

                      // Count places by denomination
                      const denominationCounts = {};
                      getDenominationsForType('church').forEach(denom => {
                        denominationCounts[denom] = allPlaces.filter(p => p.denomination === denom).length;
                      });

                      return Object.entries(denominationCounts).map(([denom, count]) => {
                        const colors = getDenominationColors(denom);
                        const isSelected = selectedDenominations.includes(denom);
                        return (
                          <button
                            key={denom}
                            onClick={() => toggleDenomination(denom)}
                            className={`flex items-center gap-2 px-2 py-1.5 rounded-lg transition-all ${
                              isSelected
                                ? `${colors.bg} ${colors.text}`
                                : 'hover:bg-stone-50'
                            }`}
                          >
                            <div className={`flex-shrink-0 ${isSelected ? colors.text : ''}`}>
                              {renderDenominationIcon(denom)}
                            </div>
                            <span className={`font-semibold min-w-[1.5rem] text-right ${isSelected ? colors.text : 'text-stone-900'}`}>
                              {count}
                            </span>
                            <span className={`text-xs flex-1 ${isSelected ? colors.text : 'text-stone-600'}`}>
                              {getDenominationLabel(denom, i18n.language)}
                            </span>
                          </button>
                        );
                      });
                    })()}
                  </div>
                </div>
              </div>

              {/* No Results Message - Subtle Floating Notification */}
              {filteredPlaces.churches.length === 0 && filteredPlaces.events.length === 0 && hasActiveFilters && (
                <div className="absolute top-20 left-1/2 -translate-x-1/2 z-20 animate-in fade-in slide-in-from-top-4 duration-300">
                  <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-lg border border-stone-200/60 px-6 py-4 max-w-sm">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-0.5">
                        <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center">
                          <Search className="w-5 h-5 text-stone-400" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold text-stone-900 mb-1">
                          {t('search.noResults')}
                        </h4>
                        <p className="text-xs text-stone-600 leading-relaxed mb-3">
                          {t('search.noResultsDesc')}
                        </p>
                        <button
                          onClick={clearFilters}
                          className="text-xs font-medium text-amber-700 hover:text-amber-800 flex items-center gap-1.5 hover:gap-2 transition-all group"
                        >
                          <X className="w-3.5 h-3.5 group-hover:rotate-90 transition-transform duration-200" />
                          <span className="underline decoration-amber-700/30 hover:decoration-amber-800 underline-offset-2">
                            {t('filter.clear')}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default Home;
