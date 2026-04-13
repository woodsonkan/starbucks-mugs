import { useState, useEffect } from 'react';
import { Layout, Menu, Button, Dropdown, Avatar, Space, Switch, Tag, Drawer } from 'antd';
import type { ItemType } from "antd/es/menu/interface";
import {
  DashboardOutlined,
  CoffeeOutlined,
  InboxOutlined,
  SwapOutlined,
  ShopOutlined,
  BarChartOutlined,
  GlobalOutlined,
  SettingOutlined,
  UserOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  LogoutOutlined,
  KeyOutlined,
  MenuOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import ChangePasswordModal from '../../components/ChangePasswordModal';

const { Header, Sider, Content } = Layout;

const MainLayout: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user, isAdmin, refreshUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setCollapsed(true);
      }
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    refreshUser();
    navigate('/login');
  };

  const handleLanguageChange = (checked: boolean) => {
    const lang = checked ? 'en' : 'zh';
    i18n.changeLanguage(lang);
    localStorage.setItem('i18nextLng', lang);
    window.dispatchEvent(new Event('languagechange'));
  };

  const menuItems: ItemType[] = [
    { key: '/dashboard', icon: <DashboardOutlined />, label: t('nav.dashboard') },
    { key: '/mugs', icon: <CoffeeOutlined />, label: t('nav.mugs') },
    { key: '/collection', icon: <InboxOutlined />, label: t('nav.collection') },
    { key: '/transactions', icon: <SwapOutlined />, label: t('nav.transactions') },
    { key: '/channels', icon: <ShopOutlined />, label: t('nav.channels') },
    { key: '/analytics', icon: <BarChartOutlined />, label: t('nav.analytics') },
    { key: '/geography', icon: <GlobalOutlined />, label: t('nav.geography') },
  ];

  if (isAdmin) {
    menuItems.push(
      { key: 'admin-divider', type: 'divider' as const },
      { key: '/admin/users', icon: <UserOutlined />, label: t('nav.users') },
      { key: '/admin/series', icon: <SettingOutlined />, label: t('nav.series') },
      { key: '/admin/import', icon: <InboxOutlined />, label: t('nav.import') }
    );
  }

  const userMenu = {
    items: [
      { key: 'changePassword', icon: <KeyOutlined />, label: t('auth.changePassword'), onClick: () => setPasswordModalOpen(true) },
      { type: 'divider' as const },
      { key: 'logout', icon: <LogoutOutlined />, label: t('nav.logout'), onClick: handleLogout },
    ],
  };

  const handleMenuClick = (key: string) => {
    navigate(key);
    setMobileMenuOpen(false);
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* Desktop Sidebar */}
      {!isMobile && (
        <Sider 
          trigger={null} 
          collapsible 
          collapsed={collapsed}
          breakpoint="lg"
          onBreakpoint={(broken) => {
            if (broken) setCollapsed(true);
          }}
        >
          <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 'bold', fontSize: collapsed ? 14 : 16 }}>
            {collapsed ? '☕' : t('app.title')}
          </div>
          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={({ key }) => navigate(key)}
          />
        </Sider>
      )}

      {/* Mobile Drawer Menu */}
      {isMobile && (
        <Drawer
          title={t('app.title')}
          placement="left"
          onClose={() => setMobileMenuOpen(false)}
          open={mobileMenuOpen}
          width={250}
        >
          <Menu
            mode="inline"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={({ key }) => handleMenuClick(key)}
          />
        </Drawer>
      )}

      <Layout>
        <Header style={{ padding: '0 16px', background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 100 }}>
          {isMobile ? (
            <Button 
              type="text" 
              icon={<MenuOutlined />} 
              onClick={() => setMobileMenuOpen(true)}
              style={{ fontSize: 18 }}
            />
          ) : (
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
            />
          )}
          <Space>
            <span style={{ marginRight: 8, color: '#666', fontSize: isMobile ? 12 : 14 }}>
              {user?.username}
              {isAdmin && <Tag color="gold" style={{ marginLeft: 4, fontSize: 10 }}>Admin</Tag>}
            </span>
            <span style={{ fontSize: 12 }}>EN</span>
            <Switch 
              checked={i18n.language === 'en'} 
              onChange={handleLanguageChange} 
              style={{ transform: 'scale(0.8)' }}
            />
            <span style={{ fontSize: 12 }}>中</span>
            <Dropdown menu={userMenu} placement="bottomRight">
              <Avatar icon={<UserOutlined />} style={{ cursor: 'pointer' }} />
            </Dropdown>
          </Space>
        </Header>
        <Content style={{ margin: isMobile ? 8 : 16, padding: isMobile ? 12 : 16, background: '#fff', borderRadius: 8, overflow: 'auto' }}>
          <Outlet />
        </Content>
      </Layout>

      <ChangePasswordModal
        open={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        isAdminChange={false}
      />
    </Layout>
  );
};

export default MainLayout;