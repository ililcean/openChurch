import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { MapPin, AlertTriangle, ChevronDown, ChevronRight, ExternalLink, Edit, Church, CheckCircle } from 'lucide-react';
import { getDenominationLabel, getDenominationColors } from '../../constants/denominations';

const DuplicateLocationsReview = ({ churches, onEditLocation }) => {
  const { t, i18n } = useTranslation();
  const [expandedGroups, setExpandedGroups] = useState({});
  const [filter, setFilter] = useState('all'); // 'all' | 'duplicates' | 'city-center'

  // Group churches by coordinates (rounded to 4 decimal places for grouping)
  const locationGroups = useMemo(() => {
    const groups = {};

    churches.forEach(church => {
      if (!church.location?.lat || !church.location?.lng) return;

      // Round to 4 decimal places (~11m precision) for grouping
      const key = `${church.location.lat.toFixed(4)},${church.location.lng.toFixed(4)}`;

      if (!groups[key]) {
        groups[key] = {
          lat: church.location.lat,
          lng: church.location.lng,
          churches: []
        };
      }
      groups[key].churches.push(church);
    });

    return groups;
  }, [churches]);

  // Find duplicate locations (more than 1 church at same coordinates)
  const duplicateGroups = useMemo(() => {
    return Object.entries(locationGroups)
      .filter(([, group]) => group.churches.length > 1)
      .sort((a, b) => b[1].churches.length - a[1].churches.length);
  }, [locationGroups]);

  // Find potential city-center locations (common coordinates that appear frequently)
  const cityCenterGroups = useMemo(() => {
    // Coordinates that appear more than 5 times are likely city centers
    return duplicateGroups.filter(([, group]) => group.churches.length >= 5);
  }, [duplicateGroups]);

  // Stats
  const stats = useMemo(() => {
    const totalDuplicateChurches = duplicateGroups.reduce((sum, [, g]) => sum + g.churches.length, 0);
    const totalCityCenterChurches = cityCenterGroups.reduce((sum, [, g]) => sum + g.churches.length, 0);

    return {
      totalChurches: churches.length,
      duplicateLocations: duplicateGroups.length,
      duplicateChurches: totalDuplicateChurches,
      cityCenterLocations: cityCenterGroups.length,
      cityCenterChurches: totalCityCenterChurches,
      uniqueLocations: Object.keys(locationGroups).length
    };
  }, [churches, duplicateGroups, cityCenterGroups, locationGroups]);

  const toggleGroup = (key) => {
    setExpandedGroups(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const openInMaps = (lat, lng) => {
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');
  };

  // Filter groups based on selection
  const displayGroups = useMemo(() => {
    if (filter === 'city-center') return cityCenterGroups;
    if (filter === 'duplicates') return duplicateGroups.filter(([, g]) => g.churches.length < 5);
    return duplicateGroups;
  }, [filter, duplicateGroups, cityCenterGroups]);

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-stone-200 p-4 shadow-sm">
          <div className="text-2xl font-bold text-stone-800">{stats.totalChurches.toLocaleString()}</div>
          <div className="text-sm text-stone-500">Total Churches</div>
        </div>
        <div className="bg-white rounded-xl border border-stone-200 p-4 shadow-sm">
          <div className="text-2xl font-bold text-stone-800">{stats.uniqueLocations.toLocaleString()}</div>
          <div className="text-sm text-stone-500">Unique Locations</div>
        </div>
        <div className="bg-amber-50 rounded-xl border border-amber-200 p-4 shadow-sm">
          <div className="text-2xl font-bold text-amber-700">{stats.duplicateChurches.toLocaleString()}</div>
          <div className="text-sm text-amber-600">Churches at Shared Locations</div>
        </div>
        <div className="bg-red-50 rounded-xl border border-red-200 p-4 shadow-sm">
          <div className="text-2xl font-bold text-red-700">{stats.cityCenterChurches.toLocaleString()}</div>
          <div className="text-sm text-red-600">Likely City Center (5+)</div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 bg-stone-100 p-1 rounded-lg w-fit">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            filter === 'all'
              ? 'bg-white text-stone-800 shadow-sm'
              : 'text-stone-600 hover:text-stone-800'
          }`}
        >
          All Duplicates ({duplicateGroups.length})
        </button>
        <button
          onClick={() => setFilter('duplicates')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            filter === 'duplicates'
              ? 'bg-white text-stone-800 shadow-sm'
              : 'text-stone-600 hover:text-stone-800'
          }`}
        >
          Minor Duplicates ({duplicateGroups.length - cityCenterGroups.length})
        </button>
        <button
          onClick={() => setFilter('city-center')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            filter === 'city-center'
              ? 'bg-white text-stone-800 shadow-sm'
              : 'text-stone-600 hover:text-stone-800'
          }`}
        >
          <span className="flex items-center gap-1">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            City Centers ({cityCenterGroups.length})
          </span>
        </button>
      </div>

      {/* Duplicate Groups List */}
      {displayGroups.length === 0 ? (
        <div className="bg-green-50 rounded-xl border border-green-200 p-8 text-center">
          <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-green-800">No Issues Found</h3>
          <p className="text-green-600 text-sm mt-1">
            {filter === 'all'
              ? 'All churches have unique locations!'
              : `No ${filter === 'city-center' ? 'city center' : 'minor duplicate'} issues found.`}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayGroups.map(([key, group]) => {
            const isExpanded = expandedGroups[key];
            const isCityCenter = group.churches.length >= 5;

            return (
              <div
                key={key}
                className={`bg-white rounded-xl border shadow-sm overflow-hidden ${
                  isCityCenter ? 'border-red-200' : 'border-amber-200'
                }`}
              >
                {/* Group Header */}
                <div
                  onClick={() => toggleGroup(key)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') toggleGroup(key); }}
                  className={`w-full px-4 py-3 flex items-center justify-between hover:bg-stone-50 transition-colors cursor-pointer ${
                    isCityCenter ? 'bg-red-50/50' : 'bg-amber-50/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {isExpanded ? (
                      <ChevronDown className="w-5 h-5 text-stone-400" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-stone-400" />
                    )}
                    <div className={`px-2.5 py-1 rounded-full text-sm font-bold ${
                      isCityCenter
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}>
                      {group.churches.length} churches
                    </div>
                    <div className="text-sm text-stone-600">
                      at coordinates ({group.lat.toFixed(4)}, {group.lng.toFixed(4)})
                    </div>
                    {isCityCenter && (
                      <span className="flex items-center gap-1 text-xs text-red-600 font-medium">
                        <AlertTriangle className="w-3 h-3" />
                        Likely city center
                      </span>
                    )}
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); openInMaps(group.lat, group.lng); }}
                    className="p-2 text-stone-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>

                {/* Expanded Churches List */}
                {isExpanded && (
                  <div className="border-t border-stone-200">
                    {group.churches.map((church, idx) => (
                      <div
                        key={church._id}
                        className={`px-4 py-3 flex items-center justify-between ${
                          idx !== group.churches.length - 1 ? 'border-b border-stone-100' : ''
                        } hover:bg-stone-50`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-gradient-to-br from-amber-100 to-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <Church className="w-4 h-4 text-amber-600" />
                          </div>
                          <div>
                            <div className="font-medium text-stone-800">
                              {church.name?.[i18n.language] || church.name?.bg}
                            </div>
                            <div className="text-sm text-stone-500 truncate max-w-md">
                              {church.address?.[i18n.language] || church.address?.bg}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            getDenominationColors(church.denomination).bg
                          } ${getDenominationColors(church.denomination).text}`}>
                            {getDenominationLabel(church.denomination, i18n.language)}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              onEditLocation(church);
                            }}
                            className="p-2 text-stone-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            title="Edit location"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DuplicateLocationsReview;
