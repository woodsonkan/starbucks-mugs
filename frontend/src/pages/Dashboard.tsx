import { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Spin } from 'antd';
import { InboxOutlined, ShoppingOutlined, DollarOutlined, RiseOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { getDashboardStats } from '../services/api';

const Dashboard = () => {
  const { t, i18n } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    loadStats();
  }, [i18n.language]);

  const loadStats = async () => {
    try {
      const locale = i18n.language.startsWith('en') ? 'en' : 'zh';
      const res = await getDashboardStats({ locale });
      setStats(res.data);
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Spin />;

  const overview = stats?.overview || {};
  const transactions = stats?.transactions || {};

  return (
    <div>
      <h1 style={{ fontSize: isMobile ? 20 : 24, marginBottom: 16 }}>{t('nav.dashboard')}</h1>
      <Row gutter={[8, 8]}>
        <Col xs={12} sm={6}>
          <Card style={{ textAlign: 'center' }}>
            <Statistic
              title={isMobile ? '' : t('analytics.totalCollections')}
              value={overview.ownedCount || 0}
              prefix={<InboxOutlined />}
              valueStyle={{ fontSize: isMobile ? 24 : 28 }}
            />
            {isMobile && <div style={{ fontSize: 12, color: '#666' }}>{t('analytics.totalCollections')}</div>}
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card style={{ textAlign: 'center' }}>
            <Statistic
              title={isMobile ? '' : t('analytics.want')}
              value={overview.wantCount || 0}
              prefix={<ShoppingOutlined />}
              valueStyle={{ fontSize: isMobile ? 24 : 28, color: '#3f8600' }}
            />
            {isMobile && <div style={{ fontSize: 12, color: '#666' }}>{t('analytics.want')}</div>}
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card style={{ textAlign: 'center' }}>
            <Statistic
              title={isMobile ? '' : t('analytics.totalValue')}
              value={stats?.costAnalysis?.owned?.totalCost || 0}
              prefix={<DollarOutlined />}
              precision={0}
              valueStyle={{ fontSize: isMobile ? 24 : 28 }}
            />
            {isMobile && <div style={{ fontSize: 12, color: '#666' }}>{t('analytics.totalValue')}</div>}
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card style={{ textAlign: 'center' }}>
            <Statistic
              title={isMobile ? '' : t('analytics.totalProfit')}
              value={transactions.profit || 0}
              prefix={<RiseOutlined />}
              precision={0}
              valueStyle={{ fontSize: isMobile ? 24 : 28, color: transactions.profit >= 0 ? '#3f8600' : '#cf1322' }}
            />
            {isMobile && <div style={{ fontSize: 12, color: '#666' }}>{t('analytics.totalProfit')}</div>}
          </Card>
        </Col>
      </Row>

      <Row gutter={[8, 8]} style={{ marginTop: 16 }}>
        <Col xs={24} md={12}>
          <Card title={isMobile ? t('analytics.seriesDistribution') : undefined}>
            <h3 style={{ display: isMobile ? 'block' : 'none', marginBottom: 12 }}>{t('analytics.seriesDistribution')}</h3>
            {Object.entries(stats?.series?.ownedDistribution || {}).map(([key, value]: [string, any]) => (
              <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: isMobile ? 12 : 14 }}>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '60%' }}>{key}</span>
                <span>{value}</span>
              </div>
            ))}
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title={isMobile ? t('analytics.countryDistribution') : undefined}>
            <h3 style={{ display: isMobile ? 'block' : 'none', marginBottom: 12 }}>{t('analytics.countryDistribution')}</h3>
            {Object.entries(stats?.ownedGeo?.countries || {}).map(([country, countryCount]: [string, any]) => {
              const cities = Object.entries(stats?.ownedGeo?.cities || {})
                .filter(([key]) => key.startsWith(`${country}|`))
                .reduce((acc: Record<string, number>, [key, count]) => {
                  const parts = key.split('|');
                  const cityName = parts.slice(2).join('|');
                  acc[cityName] = (acc[cityName] || 0) + (count as number);
                  return acc;
                }, {});
              
              return (
                <div key={country} style={{ marginBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontWeight: 'bold', fontSize: isMobile ? 12 : 14 }}>
                    <span>{country}</span>
                    <span>{countryCount}</span>
                  </div>
                  {Object.entries(cities).slice(0, 3).map(([city, count]) => (
                    <div key={city} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0 2px 8px', color: '#666', fontSize: isMobile ? 11 : 13 }}>
                      <span>{city}</span>
                      <span>{count}</span>
                    </div>
                  ))}
                </div>
              );
            })}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;