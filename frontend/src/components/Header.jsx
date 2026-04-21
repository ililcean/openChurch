import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { Church, Globe, Crown, Menu, X, Calendar } from 'lucide-react';

const Header = () => {
  const { t, i18n } = useTranslation();
  const { user, logout, isAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'bg' ? 'en' : 'bg';
    i18n.changeLanguage(newLang);
    localStorage.setItem('language', newLang);
  };

  return (
    <header className="bg-gradient-to-r from-burgundy-700 to-burgundy-800 text-gold-50 shadow-xl">
      <div className="container mx-auto px-4 py-5">
        <div className="flex items-center justify-between">
          {/* Logo and Title */}
          <Link to="/" className="flex items-center space-x-3 group">
            <Church className="w-8 h-8 text-gold-300 transform group-hover:scale-110 transition-transform duration-200" />
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight group-hover:text-gold-200 transition-colors">
                {t('app.title', 'Churches in Bulgaria')}
              </h1>
              <p className="text-sm text-gold-200 hidden md:block">{t('app.tagline', 'Find your spiritual community')}</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-4">
            <Link
              to="/"
              className="px-4 py-2 rounded-lg hover:bg-burgundy-600 transition-all duration-200 font-medium"
            >
              {t('nav.home')}
            </Link>

            {user && (
              <Link
                to="/calendar"
                className="px-4 py-2 rounded-lg hover:bg-burgundy-600 transition-all duration-200 font-medium flex items-center space-x-2"
              >
                <Calendar className="w-4 h-4" />
                <span>{t('nav.calendar', 'Calendar')}</span>
              </Link>
            )}

            {user ? (
              <>
                {isAdmin() && (
                  <Link
                    to="/admin"
                    className="px-4 py-2 rounded-lg bg-gold-500 hover:bg-gold-600 text-burgundy-900 transition-all duration-200 font-medium shadow-sm flex items-center space-x-2"
                  >
                    <Crown className="w-4 h-4" />
                    <span>{t('nav.admin')}</span>
                  </Link>
                )}
                <button
                  onClick={logout}
                  className="px-4 py-2 rounded-lg hover:bg-burgundy-600 transition-all duration-200 font-medium"
                >
                  {t('nav.logout')}
                </button>
                <div className="flex items-center space-x-2 px-4 py-2 bg-burgundy-600 rounded-lg border border-burgundy-500">
                  <div className="w-8 h-8 bg-gold-600 text-white rounded-full flex items-center justify-center font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="font-medium">{user.name}</span>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-lg hover:bg-burgundy-600 transition-all duration-200 font-medium"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-lg bg-burgundy-600 hover:bg-burgundy-500 transition-all duration-200 font-medium border border-burgundy-500"
                >
                  {t('nav.register')}
                </Link>
              </>
            )}

            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              className="px-4 py-2 bg-burgundy-600 rounded-lg hover:bg-burgundy-500 transition-all duration-200 font-bold border border-burgundy-500 hover:scale-105 transform flex items-center space-x-2"
              title="Switch language"
              aria-label="Switch language"
            >
              <Globe className="w-4 h-4" />
              <span>{i18n.language === 'bg' ? 'EN' : 'БГ'}</span>
            </button>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden px-3 py-2 rounded-lg bg-burgundy-600 hover:bg-burgundy-500 transition-all duration-200"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden mt-4 pt-4 border-t border-burgundy-600 space-y-2 animate-slide-down">
            <Link
              to="/"
              className="block px-4 py-2 rounded-lg hover:bg-burgundy-600 transition-all duration-200 font-medium"
              onClick={() => setMobileMenuOpen(false)}
            >
              {t('nav.home')}
            </Link>

            {user && (
              <Link
                to="/calendar"
                className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:bg-burgundy-600 transition-all duration-200 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Calendar className="w-4 h-4" />
                <span>{t('nav.calendar', 'Calendar')}</span>
              </Link>
            )}

            {user ? (
              <>
                {isAdmin() && (
                  <Link
                    to="/admin"
                    className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-gold-500 hover:bg-gold-600 text-burgundy-900 transition-all duration-200 font-medium"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Crown className="w-4 h-4" />
                    <span>{t('nav.admin')}</span>
                  </Link>
                )}
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 rounded-lg hover:bg-burgundy-600 transition-all duration-200 font-medium"
                >
                  {t('nav.logout')}
                </button>
                <div className="flex items-center space-x-2 px-4 py-2 bg-burgundy-600 rounded-lg">
                  <div className="w-8 h-8 bg-gold-600 text-white rounded-full flex items-center justify-center font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="font-medium">{user.name}</span>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="block px-4 py-2 rounded-lg hover:bg-burgundy-600 transition-all duration-200 font-medium"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  className="block px-4 py-2 rounded-lg bg-burgundy-600 hover:bg-burgundy-500 transition-all duration-200 font-medium"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t('nav.register')}
                </Link>
              </>
            )}

            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              className="w-full px-4 py-2 bg-burgundy-600 rounded-lg hover:bg-burgundy-500 transition-all duration-200 font-bold flex items-center space-x-2"
              aria-label="Switch language"
            >
              <Globe className="w-4 h-4" />
              <span>{i18n.language === 'bg' ? 'EN' : 'БГ'}</span>
            </button>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
