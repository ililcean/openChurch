import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { Church, Mail, Lock, User, AlertCircle } from 'lucide-react';
import { DENOMINATION_GROUPS, getDenominationLabel } from '../constants/denominations';

const Register = () => {
  const { t, i18n } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    denomination: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await register(formData.email, formData.password, formData.name, formData.denomination);

    if (result.success) {
      navigate('/');
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-burgundy-50 via-white to-gold-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 animate-fade-in">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto w-20 h-20 bg-gradient-to-br from-burgundy-600 to-burgundy-700 rounded-full flex items-center justify-center mb-4 shadow-lg">
            <Church className="w-10 h-10 text-gold-300" />
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2 tracking-tight">
            {t('auth.register')}
          </h2>
          <p className="text-gray-600">
            {t('auth.haveAccount')}{' '}
            <Link to="/login" className="font-semibold text-burgundy-600 hover:text-burgundy-700 underline">
              {t('auth.login')}
            </Link>
          </p>
        </div>

        <form className="mt-8 space-y-6 bg-white p-8 rounded-lg shadow-xl border-2 border-burgundy-200" onSubmit={handleSubmit}>
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-300 p-4 animate-slide-down">
              <div className="flex items-center">
                <AlertCircle className="text-red-500 w-5 h-5 mr-2 flex-shrink-0" />
                <p className="text-sm text-red-800 font-medium">{error}</p>
              </div>
            </div>
          )}

          <div className="space-y-6">
            <div className="relative">
              <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                <User className="w-4 h-4 mr-2 text-burgundy-600" />
                {t('auth.name')}
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                className="appearance-none rounded-md relative block w-full px-4 py-3 border-2 border-gray-200 placeholder-gray-400 text-gray-900 focus:outline-none focus:ring-2 focus:ring-burgundy-500 focus:border-transparent transition-all duration-200"
                placeholder={t('auth.name')}
                value={formData.name}
                onChange={handleChange}
              />
            </div>

            <div className="relative">
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                <Mail className="w-4 h-4 mr-2 text-burgundy-600" />
                {t('auth.email')}
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                className="appearance-none rounded-md relative block w-full px-4 py-3 border-2 border-gray-200 placeholder-gray-400 text-gray-900 focus:outline-none focus:ring-2 focus:ring-burgundy-500 focus:border-transparent transition-all duration-200"
                placeholder={t('auth.email')}
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="relative">
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                <Lock className="w-4 h-4 mr-2 text-burgundy-600" />
                {t('auth.password')}
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                minLength="6"
                className="appearance-none rounded-md relative block w-full px-4 py-3 border-2 border-gray-200 placeholder-gray-400 text-gray-900 focus:outline-none focus:ring-2 focus:ring-burgundy-500 focus:border-transparent transition-all duration-200"
                placeholder={t('auth.password')}
                value={formData.password}
                onChange={handleChange}
              />
              <p className="mt-2 text-xs text-gray-500">
                Minimum 6 characters
              </p>
            </div>

            <div className="relative">
              <label htmlFor="denomination" className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                <Church className="w-4 h-4 mr-2 text-burgundy-600" />
                {t('auth.denomination')}
              </label>
              <select
                id="denomination"
                name="denomination"
                required
                className="appearance-none rounded-md relative block w-full px-4 py-3 border-2 border-gray-200 placeholder-gray-400 text-gray-900 focus:outline-none focus:ring-2 focus:ring-burgundy-500 focus:border-transparent transition-all duration-200 bg-white"
                value={formData.denomination}
                onChange={handleChange}
              >
                <option value="">{t('auth.selectDenomination')}</option>
                {DENOMINATION_GROUPS.map(group => (
                  <optgroup key={group.label} label={t(group.labelKey)}>
                    {group.denominations.map(denom => (
                      <option key={denom} value={denom}>
                        {getDenominationLabel(denom, i18n.language)}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-3 px-6 border border-transparent text-base font-semibold rounded-md text-white bg-gradient-to-r from-burgundy-600 to-burgundy-700 hover:from-burgundy-700 hover:to-burgundy-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-burgundy-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-md hover:shadow-lg"
            >
              {loading ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {t('common.loading')}
                </span>
              ) : (
                t('auth.registerButton')
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;