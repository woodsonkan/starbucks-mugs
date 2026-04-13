import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ConfigProvider, App as AntApp } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import enUS from 'antd/locale/en_US';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import './i18n';

const getLocale = () => {
  const lang = localStorage.getItem('i18nextLng') || 'zh';
  return lang === 'en' ? enUS : zhCN;
};

const AppWithLocale = () => {
  const [locale, setLocale] = React.useState(getLocale);

  React.useEffect(() => {
    // Listen for language changes
    const originalSetItem = localStorage.setItem;
    localStorage.setItem = function(key, value) {
      originalSetItem.call(this, key, value);
      if (key === 'i18nextLng') {
        setLocale(getLocale());
      }
    };

    // Also listen for custom event that i18n emits
    const handleLanguageChange = () => {
      setLocale(getLocale());
    };
    window.addEventListener('languagechange', handleLanguageChange);

    return () => {
      localStorage.setItem = originalSetItem;
      window.removeEventListener('languagechange', handleLanguageChange);
    };
  }, []);

  return (
    <ConfigProvider
      locale={locale}
      theme={{
        token: {
          colorPrimary: '#00704A',
        },
      }}
    >
      <AntApp>
        <App />
      </AntApp>
    </ConfigProvider>
  );
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <AppWithLocale />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
