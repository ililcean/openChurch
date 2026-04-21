import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { churchesAPI } from '../services/api';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { showToast } from '../components/Toast';
import {
  Crown, Church, Plus, Edit, Trash2, Save, MapPin, Calendar, BookOpen,
  Search, ChevronUp, ChevronDown, ChevronsLeft, ChevronsRight, ChevronLeft, ChevronRight,
  LayoutGrid, List, Filter, X, RefreshCw, ExternalLink, AlertTriangle, Move
} from 'lucide-react';
import { getDenominationsForPlaceType, getDenominationLabel, getDenominationColors } from '../constants/denominations';
import CalendarPresetManager from '../components/admin/CalendarPresetManager';
import LiturgyManager from '../components/admin/LiturgyManager';
import DuplicateLocationsReview from '../components/admin/DuplicateLocationsReview';
import LocationEditor from '../components/admin/LocationEditor';

const AdminConsole = () => {
  const { t, i18n } = useTranslation();
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('churches');
  const [churches, setChurches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // View and pagination state
  const [viewMode, setViewMode] = useState('table');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState('name.bg');
  const [sortDirection, setSortDirection] = useState('asc');
  const [filterDenomination, setFilterDenomination] = useState('');

  // Church state
  const [showChurchForm, setShowChurchForm] = useState(false);
  const [editingChurch, setEditingChurch] = useState(null);
  const [showLocationEditor, setShowLocationEditor] = useState(false);
  const [locationEditItem, setLocationEditItem] = useState(null);
  const [churchForm, setChurchForm] = useState({
    name: { bg: '', en: '' },
    location: { lat: 42.7339, lng: 25.4858 },
    address: { bg: '', en: '' },
    description: { bg: '', en: '' },
    denomination: 'Bulgarian Orthodox',
    imageUrl: ''
  });

  useEffect(() => {
    if (!isAdmin()) {
      navigate('/');
      return;
    }
    loadData();
  }, [isAdmin, navigate]);

  // Handle church query parameter - open edit form for specific church
  useEffect(() => {
    const churchId = searchParams.get('church');
    if (churchId && churches.length > 0) {
      const church = churches.find(c => c._id === churchId);
      if (church) {
        handleEditChurch(church);
        // Clear the query param after opening
        setSearchParams({});
      }
    }
  }, [searchParams, churches]);

  const loadData = async (showRefresh = false) => {
    try {
      if (showRefresh) setRefreshing(true);
      const churchesRes = await churchesAPI.getAll({ limit: 10000 });
      setChurches(churchesRes.data.churches || []);
    } catch (error) {
      console.error('Error loading data:', error);
      showToast('Error loading data', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Filtered and sorted data
  const processedChurches = useMemo(() => {
    let result = [...churches];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(c =>
        c.name?.bg?.toLowerCase().includes(query) ||
        c.name?.en?.toLowerCase().includes(query) ||
        c.address?.bg?.toLowerCase().includes(query) ||
        c.address?.en?.toLowerCase().includes(query)
      );
    }

    if (filterDenomination) {
      result = result.filter(c => c.denomination === filterDenomination);
    }

    result.sort((a, b) => {
      let aVal, bVal;
      if (sortField === 'name.bg') {
        aVal = a.name?.bg || '';
        bVal = b.name?.bg || '';
      } else if (sortField === 'address.bg') {
        aVal = a.address?.bg || '';
        bVal = b.address?.bg || '';
      } else if (sortField === 'denomination') {
        aVal = a.denomination || '';
        bVal = b.denomination || '';
      } else if (sortField === 'createdAt') {
        aVal = new Date(a.createdAt || 0);
        bVal = new Date(b.createdAt || 0);
      }
      if (sortDirection === 'asc') {
        return aVal > bVal ? 1 : -1;
      }
      return aVal < bVal ? 1 : -1;
    });

    return result;
  }, [churches, searchQuery, filterDenomination, sortField, sortDirection]);

  const totalPages = Math.ceil(processedChurches.length / itemsPerPage);
  const paginatedChurches = processedChurches.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterDenomination, itemsPerPage]);

  const denominationStats = useMemo(() => {
    const stats = {};
    churches.forEach(c => {
      stats[c.denomination] = (stats[c.denomination] || 0) + 1;
    });
    return stats;
  }, [churches]);

  // Count duplicate locations for badge
  const duplicateLocationCount = useMemo(() => {
    const locationGroups = {};
    churches.forEach(church => {
      if (!church.location?.lat || !church.location?.lng) return;
      const key = `${church.location.lat.toFixed(4)},${church.location.lng.toFixed(4)}`;
      locationGroups[key] = (locationGroups[key] || 0) + 1;
    });
    return Object.values(locationGroups).filter(count => count > 1).length;
  }, [churches]);

  const handleEditLocation = (church) => {
    setLocationEditItem(church);
    setShowLocationEditor(true);
  };

  const handleSaveLocation = async (churchId, newLocation) => {
    try {
      await churchesAPI.update(churchId, { location: newLocation });
      showToast('Location updated successfully!', 'success');
      loadData(true);
    } catch (error) {
      console.error('Error updating location:', error);
      showToast('Error updating location', 'error');
      throw error;
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <ChevronUp className="w-4 h-4 opacity-30" />;
    return sortDirection === 'asc'
      ? <ChevronUp className="w-4 h-4 text-amber-600" />
      : <ChevronDown className="w-4 h-4 text-amber-600" />;
  };

  const handleChurchFormChange = (e, field, subfield) => {
    const { value } = e.target;
    if (subfield) {
      setChurchForm(prev => ({
        ...prev,
        [field]: { ...prev[field], [subfield]: field === 'location' ? parseFloat(value) || 0 : value }
      }));
    } else {
      setChurchForm(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleSaveChurch = async () => {
    try {
      if (!churchForm.name.bg || !churchForm.address.bg) {
        showToast('Please fill all required fields', 'error');
        return;
      }

      if (editingChurch) {
        await churchesAPI.update(editingChurch._id, churchForm);
        showToast('Church updated successfully!', 'success');
      } else {
        await churchesAPI.create(churchForm);
        showToast('Church created successfully!', 'success');
      }
      setShowChurchForm(false);
      setEditingChurch(null);
      resetChurchForm();
      loadData(true);
    } catch (error) {
      console.error('Error saving church:', error);
      const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Error saving';
      showToast(errorMsg, 'error');
    }
  };

  const handleEditChurch = (church) => {
    setEditingChurch(church);
    setChurchForm({
      name: church.name,
      location: church.location,
      address: church.address,
      description: church.description || { bg: '', en: '' },
      denomination: church.denomination,
      imageUrl: church.imageUrl || ''
    });
    setShowChurchForm(true);
  };

  const handleDeleteChurch = async (churchId, churchName) => {
    if (!window.confirm(`Delete "${churchName}"?`)) return;
    try {
      await churchesAPI.delete(churchId);
      showToast('Church deleted!', 'success');
      loadData(true);
    } catch (error) {
      console.error('Error deleting church:', error);
      showToast('Error deleting', 'error');
    }
  };

  const resetChurchForm = () => {
    setChurchForm({
      name: { bg: '', en: '' },
      location: { lat: 42.7339, lng: 25.4858 },
      address: { bg: '', en: '' },
      description: { bg: '', en: '' },
      denomination: 'Bulgarian Orthodox',
      imageUrl: ''
    });
  };

  const openInMaps = (lat, lng) => {
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-stone-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative inline-block mb-6">
            <div className="w-20 h-20 border-4 border-stone-200 rounded-full" />
            <div className="absolute top-0 left-0 w-20 h-20 border-4 border-amber-600 rounded-full border-t-transparent animate-spin" />
            <Crown className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-amber-600" />
          </div>
          <p className="text-stone-600 font-medium text-lg">Loading admin console...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-stone-50 to-orange-50">
      <div className="px-4 md:px-6 lg:px-8 py-6 max-w-[1800px] mx-auto">
        {/* Header */}
        <header className="mb-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/20">
                <Crown className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-stone-800 tracking-tight">Admin Console</h1>
                <p className="text-stone-500 text-sm mt-0.5">
                  Managing <span className="text-amber-600 font-semibold">{churches.length.toLocaleString()}</span> churches
                </p>
              </div>
            </div>
            <button
              onClick={() => loadData(true)}
              disabled={refreshing}
              className="px-4 py-2.5 bg-white hover:bg-stone-50 border border-stone-200 rounded-xl text-stone-600 font-medium text-sm flex items-center gap-2 transition-all shadow-sm disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </header>

        {/* Stats Bar */}
        <div className="mb-6 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {Object.entries(denominationStats).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([denom, count]) => {
            const isActive = filterDenomination === denom;
            return (
              <button
                key={denom}
                onClick={() => setFilterDenomination(isActive ? '' : denom)}
                className={`p-4 rounded-xl border transition-all shadow-sm ${
                  isActive
                    ? 'bg-amber-100 border-amber-300 ring-2 ring-amber-400/50'
                    : 'bg-white border-stone-200 hover:border-stone-300 hover:shadow-md'
                }`}
              >
                <div className={`text-2xl font-bold ${isActive ? 'text-amber-700' : 'text-stone-800'}`}>
                  {count.toLocaleString()}
                </div>
                <div className="text-xs text-stone-500 mt-1 truncate">
                  {getDenominationLabel(denom, i18n.language)}
                </div>
              </button>
            );
          })}
        </div>

        {/* Tabs */}
        <div className="mb-6 flex flex-wrap gap-2 bg-white p-1.5 rounded-xl border border-stone-200 shadow-sm w-fit">
          {[
            { id: 'churches', icon: Church, label: 'Churches' },
            { id: 'locations', icon: MapPin, label: 'Location Issues', badge: duplicateLocationCount },
            { id: 'presets', icon: Calendar, label: 'Templates' },
            { id: 'liturgies', icon: BookOpen, label: 'Liturgies' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2.5 rounded-lg font-medium text-sm transition-all flex items-center gap-2 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25'
                  : 'text-stone-500 hover:text-stone-700 hover:bg-stone-100'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
              {tab.badge > 0 && (
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                  activeTab === tab.id
                    ? 'bg-white/20 text-white'
                    : 'bg-red-100 text-red-700'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Churches Tab */}
        {activeTab === 'churches' && (
          <div className="space-y-4">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-3 bg-white p-3 rounded-xl border border-stone-200 shadow-sm">
              {/* Search */}
              <div className="relative flex-1 min-w-[240px] max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search churches..."
                  className="w-full pl-10 pr-10 py-2.5 bg-stone-50 border border-stone-200 rounded-lg text-stone-800 placeholder-stone-400 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 focus:bg-white"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Denomination Filter */}
              <div className="relative">
                <select
                  value={filterDenomination}
                  onChange={(e) => setFilterDenomination(e.target.value)}
                  className="appearance-none pl-4 pr-10 py-2.5 bg-stone-50 border border-stone-200 rounded-lg text-stone-700 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50 cursor-pointer"
                >
                  <option value="">All denominations</option>
                  {getDenominationsForPlaceType('church').map(denom => (
                    <option key={denom} value={denom}>
                      {getDenominationLabel(denom, i18n.language)}
                    </option>
                  ))}
                </select>
                <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
              </div>

              {/* View Toggle */}
              <div className="flex bg-stone-100 rounded-lg border border-stone-200 p-1">
                <button
                  onClick={() => setViewMode('table')}
                  className={`p-2 rounded ${viewMode === 'table' ? 'bg-amber-500 text-white shadow-sm' : 'text-stone-500 hover:text-stone-700'}`}
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded ${viewMode === 'grid' ? 'bg-amber-500 text-white shadow-sm' : 'text-stone-500 hover:text-stone-700'}`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </div>

              {/* Items per page */}
              <select
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(Number(e.target.value))}
                className="appearance-none px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-lg text-stone-700 text-sm focus:outline-none cursor-pointer"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>

              {/* Add Button */}
              <button
                onClick={() => {
                  resetChurchForm();
                  setEditingChurch(null);
                  setShowChurchForm(true);
                }}
                className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-lg font-medium text-sm flex items-center gap-2 shadow-lg shadow-amber-500/25 transition-all"
              >
                <Plus className="w-4 h-4" />
                Add Church
              </button>
            </div>

            {/* Results info */}
            <div className="flex items-center justify-between text-sm text-stone-500 px-1">
              <span>
                Showing <span className="text-stone-700 font-medium">{paginatedChurches.length}</span> of{' '}
                <span className="text-stone-700 font-medium">{processedChurches.length.toLocaleString()}</span> results
                {(searchQuery || filterDenomination) && (
                  <span className="text-amber-600 ml-2">(filtered)</span>
                )}
              </span>
              {(searchQuery || filterDenomination) && (
                <button
                  onClick={() => { setSearchQuery(''); setFilterDenomination(''); }}
                  className="text-amber-600 hover:text-amber-700 flex items-center gap-1"
                >
                  <X className="w-3 h-3" />
                  Clear filters
                </button>
              )}
            </div>

            {/* Table View */}
            {viewMode === 'table' && (
              <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-stone-200 bg-stone-50">
                        <th className="text-left py-4 px-4 text-stone-600 font-semibold text-sm">
                          <button onClick={() => handleSort('name.bg')} className="flex items-center gap-1 hover:text-stone-800">
                            Name <SortIcon field="name.bg" />
                          </button>
                        </th>
                        <th className="text-left py-4 px-4 text-stone-600 font-semibold text-sm">
                          <button onClick={() => handleSort('address.bg')} className="flex items-center gap-1 hover:text-stone-800">
                            Address <SortIcon field="address.bg" />
                          </button>
                        </th>
                        <th className="text-left py-4 px-4 text-stone-600 font-semibold text-sm">
                          <button onClick={() => handleSort('denomination')} className="flex items-center gap-1 hover:text-stone-800">
                            Denomination <SortIcon field="denomination" />
                          </button>
                        </th>
                        <th className="text-left py-4 px-4 text-stone-600 font-semibold text-sm">Location</th>
                        <th className="text-right py-4 px-4 text-stone-600 font-semibold text-sm">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedChurches.map((church, idx) => (
                        <tr
                          key={church._id}
                          className={`border-b border-stone-100 hover:bg-amber-50/50 transition-colors ${
                            idx % 2 === 0 ? '' : 'bg-stone-50/50'
                          }`}
                        >
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 bg-gradient-to-br from-amber-100 to-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                <Church className="w-4 h-4 text-amber-600" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-stone-800 font-medium truncate max-w-[200px] lg:max-w-[300px]">
                                  {church.name?.[i18n.language] || church.name?.bg}
                                </div>
                                {church.name?.en && i18n.language === 'bg' && (
                                  <div className="text-stone-400 text-xs truncate max-w-[200px] lg:max-w-[300px]">
                                    {church.name.en}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-stone-600 text-sm truncate max-w-[200px] lg:max-w-[250px]">
                              {church.address?.[i18n.language] || church.address?.bg}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                              getDenominationColors(church.denomination).bg
                            } ${getDenominationColors(church.denomination).text}`}>
                              {getDenominationLabel(church.denomination, i18n.language)}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <button
                              onClick={() => openInMaps(church.location?.lat, church.location?.lng)}
                              className="text-stone-500 hover:text-amber-600 text-xs flex items-center gap-1 transition-colors"
                            >
                              <MapPin className="w-3 h-3" />
                              {church.location?.lat?.toFixed(4)}, {church.location?.lng?.toFixed(4)}
                              <ExternalLink className="w-3 h-3 ml-1" />
                            </button>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => handleEditLocation(church)}
                                className="p-2 text-stone-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Edit location on map"
                              >
                                <Move className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleEditChurch(church)}
                                className="p-2 text-stone-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                                title="Edit"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteChurch(church._id, church.name?.bg)}
                                className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {paginatedChurches.length === 0 && (
                  <div className="py-16 text-center">
                    <Church className="w-12 h-12 mx-auto text-stone-300 mb-3" />
                    <p className="text-stone-500">No churches found</p>
                  </div>
                )}
              </div>
            )}

            {/* Grid View */}
            {viewMode === 'grid' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {paginatedChurches.map((church) => (
                  <div
                    key={church._id}
                    className="bg-white rounded-xl border border-stone-200 p-4 hover:border-amber-300 hover:shadow-md transition-all group"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-amber-100 to-orange-100 rounded-lg flex items-center justify-center">
                        <Church className="w-5 h-5 text-amber-600" />
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        getDenominationColors(church.denomination).bg
                      } ${getDenominationColors(church.denomination).text}`}>
                        {getDenominationLabel(church.denomination, i18n.language)}
                      </span>
                    </div>
                    <h3 className="text-stone-800 font-semibold mb-1 line-clamp-2">
                      {church.name?.[i18n.language] || church.name?.bg}
                    </h3>
                    <p className="text-stone-500 text-sm mb-3 line-clamp-2">
                      {church.address?.[i18n.language] || church.address?.bg}
                    </p>
                    <div className="flex items-center justify-between pt-3 border-t border-stone-100">
                      <button
                        onClick={() => openInMaps(church.location?.lat, church.location?.lng)}
                        className="text-stone-400 hover:text-amber-600 text-xs flex items-center gap-1"
                      >
                        <MapPin className="w-3 h-3" />
                        View on map
                      </button>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEditLocation(church)}
                          className="p-1.5 text-stone-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                          title="Edit location"
                        >
                          <Move className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEditChurch(church)}
                          className="p-1.5 text-stone-400 hover:text-amber-600 hover:bg-amber-50 rounded"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteChurch(church._id, church.name?.bg)}
                          className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4">
                <button
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                  className="p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronsLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-1 px-2">
                  {(() => {
                    const pages = [];
                    const showPages = 5;
                    let start = Math.max(1, currentPage - Math.floor(showPages / 2));
                    let end = Math.min(totalPages, start + showPages - 1);
                    if (end - start < showPages - 1) {
                      start = Math.max(1, end - showPages + 1);
                    }

                    if (start > 1) {
                      pages.push(
                        <button key={1} onClick={() => setCurrentPage(1)}
                          className="w-9 h-9 text-sm text-stone-500 hover:text-stone-700 hover:bg-stone-100 rounded-lg">
                          1
                        </button>
                      );
                      if (start > 2) {
                        pages.push(<span key="dots1" className="text-stone-400">...</span>);
                      }
                    }

                    for (let i = start; i <= end; i++) {
                      pages.push(
                        <button
                          key={i}
                          onClick={() => setCurrentPage(i)}
                          className={`w-9 h-9 text-sm rounded-lg font-medium transition-colors ${
                            currentPage === i
                              ? 'bg-amber-500 text-white shadow-sm'
                              : 'text-stone-500 hover:text-stone-700 hover:bg-stone-100'
                          }`}
                        >
                          {i}
                        </button>
                      );
                    }

                    if (end < totalPages) {
                      if (end < totalPages - 1) {
                        pages.push(<span key="dots2" className="text-stone-400">...</span>);
                      }
                      pages.push(
                        <button key={totalPages} onClick={() => setCurrentPage(totalPages)}
                          className="w-9 h-9 text-sm text-stone-500 hover:text-stone-700 hover:bg-stone-100 rounded-lg">
                          {totalPages}
                        </button>
                      );
                    }

                    return pages;
                  })()}
                </div>

                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className="p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronsRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Church Form Modal */}
        {showChurchForm && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-stone-200 shadow-2xl">
              <div className="sticky top-0 bg-white px-6 py-4 border-b border-stone-200 flex items-center justify-between">
                <h2 className="text-xl font-bold text-stone-800 flex items-center gap-2">
                  {editingChurch ? <Edit className="w-5 h-5 text-amber-600" /> : <Plus className="w-5 h-5 text-amber-600" />}
                  {editingChurch ? 'Edit Church' : 'Add Church'}
                </h2>
                <button
                  onClick={() => { setShowChurchForm(false); setEditingChurch(null); resetChurchForm(); }}
                  className="p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">Name (Bulgarian) *</label>
                  <input
                    type="text"
                    value={churchForm.name.bg}
                    onChange={(e) => handleChurchFormChange(e, 'name', 'bg')}
                    placeholder="Church name"
                    className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-lg text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 focus:bg-white"
                  />
                  <p className="text-xs text-stone-400 mt-1">English translation will be auto-generated</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">Latitude *</label>
                    <input
                      type="number"
                      step="0.000001"
                      value={churchForm.location.lat}
                      onChange={(e) => handleChurchFormChange(e, 'location', 'lat')}
                      className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-lg text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">Longitude *</label>
                    <input
                      type="number"
                      step="0.000001"
                      value={churchForm.location.lng}
                      onChange={(e) => handleChurchFormChange(e, 'location', 'lng')}
                      className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-lg text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">Address (Bulgarian) *</label>
                  <input
                    type="text"
                    value={churchForm.address.bg}
                    onChange={(e) => handleChurchFormChange(e, 'address', 'bg')}
                    placeholder="Church address"
                    className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-lg text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">Description (Optional)</label>
                  <textarea
                    rows={3}
                    value={churchForm.description.bg}
                    onChange={(e) => handleChurchFormChange(e, 'description', 'bg')}
                    placeholder="Church description"
                    className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-lg text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:bg-white resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">Denomination *</label>
                  <select
                    value={churchForm.denomination}
                    onChange={(e) => handleChurchFormChange(e, 'denomination')}
                    className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-lg text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-500/50 cursor-pointer focus:bg-white"
                  >
                    {getDenominationsForPlaceType('church').map(denom => (
                      <option key={denom} value={denom}>
                        {getDenominationLabel(denom, i18n.language)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">Image URL (Optional)</label>
                  <input
                    type="url"
                    value={churchForm.imageUrl}
                    onChange={(e) => handleChurchFormChange(e, 'imageUrl')}
                    placeholder="https://example.com/image.jpg"
                    className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-lg text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:bg-white"
                  />
                </div>
              </div>

              <div className="sticky bottom-0 bg-white px-6 py-4 border-t border-stone-200 flex justify-end gap-3">
                <button
                  onClick={() => { setShowChurchForm(false); setEditingChurch(null); resetChurchForm(); }}
                  className="px-5 py-2.5 text-stone-600 hover:text-stone-800 hover:bg-stone-100 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveChurch}
                  className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-lg font-medium flex items-center gap-2 shadow-lg shadow-amber-500/25 transition-all"
                >
                  <Save className="w-4 h-4" />
                  Save
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Calendar Presets Tab */}
        {activeTab === 'presets' && (
          <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-6">
            <CalendarPresetManager />
          </div>
        )}

        {/* Liturgies Tab */}
        {activeTab === 'liturgies' && (
          <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-6">
            <LiturgyManager churches={churches} />
          </div>
        )}

        {/* Location Issues Tab */}
        {activeTab === 'locations' && (
          <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-6 max-h-[calc(100vh-280px)] overflow-y-auto">
            <DuplicateLocationsReview
              churches={churches}
              onEditLocation={handleEditLocation}
            />
          </div>
        )}

        {/* Location Editor Modal */}
        {showLocationEditor && locationEditItem && (
          <LocationEditor
            item={locationEditItem}
            itemType="church"
            onClose={() => {
              setShowLocationEditor(false);
              setLocationEditItem(null);
            }}
            onSave={handleSaveLocation}
          />
        )}
      </div>
    </div>
  );
};

export default AdminConsole;
