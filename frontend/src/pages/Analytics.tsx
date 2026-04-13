import { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Spin, Progress, Table, Pagination } from 'antd';
import { InboxOutlined, ShoppingOutlined, HeartOutlined, GlobalOutlined, ShopOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { getDashboardStats } from '../services/api';

const PAGE_SIZE = 10;

const Analytics = () => {
  const { t, i18n } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [ownedPage, setOwnedPage] = useState(1);
  const [wantPage, setWantPage] = useState(1);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    loadStats();
  }, [i18n.language]);

  const loadStats = async () => {
    try {
      setLoading(true);
      const locale = i18n.language.startsWith('en') ? 'en' : 'zh';
      const res = await getDashboardStats({ locale });
      setStats(res.data);
    } catch (error) {
      console.error('Failed to load:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) return <Spin />;

  const { overview, series, ownedGeo, wantGeo, costAnalysis } = stats;

  const ownedCountryEntries = Object.entries(ownedGeo?.countries || {} as Record<string, number>).sort((a, b) => (b[1] as number) - (a[1] as number)) as [string, number][];
  const wantCountryEntries = Object.entries(wantGeo?.countries || {} as Record<string, number>).sort((a, b) => (b[1] as number) - (a[1] as number)) as [string, number][];

  const renderGeoDistribution = (
    countryEntries: [string, number][],
    cityData: Record<string, number>,
    page: number,
    onPageChange: (page: number) => void
  ) => {
    const paginatedCountries = countryEntries.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
    const totalPages = Math.ceil(countryEntries.length / PAGE_SIZE);

    return (
      <div>
        {paginatedCountries.map(([country, count]) => {
          const cities = Object.entries(cityData || {})
            .filter(([key]) => key.startsWith(`${country}|`))
            .reduce((acc: Record<string, number>, [key, c]) => {
              const parts = key.split('|');
              const cityName = parts.slice(2).join('|');
              acc[cityName] = (acc[cityName] || 0) + c;
              return acc;
            }, {});

          return (
            <div key={country} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontWeight: 'bold', borderBottom: '1px solid #f0f0f0' }}>
                <span>{country}</span>
                <span>{count}</span>
              </div>
              {Object.entries(cities).slice(0, 5).map(([city, cityCount]) => (
                <div key={city} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0 4px 16px', color: '#666', fontSize: 13 }}>
                  <span>{city}</span>
                  <span>{cityCount}</span>
                </div>
              ))}
            </div>
          );
        })}
        {totalPages > 1 && (
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <Pagination
              size="small"
              current={page}
              pageSize={PAGE_SIZE}
              total={countryEntries.length}
              onChange={onPageChange}
              showSizeChanger={false}
            />
          </div>
        )}
      </div>
    );
  };

  const renderSeriesTable = (distribution: Record<string, number>, percentages: Record<string, string>) => {
    const entries = Object.entries(distribution || {})
      .map(([name, count]) => ({ name, count, percentage: percentages[name] || '0%' }))
      .sort((a, b) => b.count - a.count);

    if (entries.length === 0) {
      return <div style={{ color: '#999', textAlign: 'center', padding: 20 }}>{t('common.noData')}</div>;
    }

    return (
      <Table
        size="small"
        dataSource={entries}
        rowKey="name"
        pagination={false}
        columns={[
          { title: t('mugs.series'), dataIndex: 'name', key: 'name' },
          { title: t('analytics.ownedCount'), dataIndex: 'count', key: 'count', width: 80, align: 'center' as const },
          {
            title: t('analytics.ownedPercent'),
            dataIndex: 'percentage',
            key: 'percentage',
            width: 100,
            render: (p: string) => <Progress percent={parseFloat(p)} size="small" format={(percent) => `${percent?.toFixed(1)}%`} />,
          },
        ]}
      />
    );
  };

  const renderCostAnalysis = (costData: any, isOwned: boolean) => {
    if (!costData) return null;

    const seriesEntries = Object.entries(costData.bySeries || {})
      .map(([name, cost]) => ({ name, cost: cost as number }))
      .sort((a, b) => b.cost - a.cost)
      .slice(0, 5);

    return (
      <div>
        <Row gutter={16}>
          <Col span={12}>
            <Statistic
              title={isOwned ? t('analytics.totalCost') : t('analytics.totalEstCost')}
              value={costData.totalCost || 0}
              precision={2}
              prefix="¥"
              valueStyle={{ fontSize: 20 }}
            />
          </Col>
          <Col span={12}>
            <Statistic
              title={t('analytics.avgCost')}
              value={costData.avgCost || 0}
              precision={2}
              prefix="¥"
              valueStyle={{ fontSize: 20 }}
            />
          </Col>
        </Row>
        {seriesEntries.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <div style={{ fontWeight: 'bold', marginBottom: 8 }}>{t('analytics.bySeries')}</div>
            {seriesEntries.map(({ name, cost }) => (
              <div key={name} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 13 }}>
                <span>{name}</span>
                <span>¥{cost.toFixed(2)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      <h1 style={{ fontSize: isMobile ? 20 : 24, marginBottom: 16 }}>{t('analytics.title')}</h1>

      <Row gutter={[8, 8]} style={{ marginBottom: 16 }}>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic title={isMobile ? '' : t('analytics.totalMugs')} value={overview?.totalMugs || 0} prefix={<InboxOutlined />} valueStyle={{ fontSize: isMobile ? 20 : 24 }} />
            {isMobile && <div style={{ fontSize: 11, color: '#666' }}>{t('analytics.totalMugs')}</div>}
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic title={isMobile ? '' : t('analytics.totalSeries')} value={overview?.totalSeries || 0} prefix={<GlobalOutlined />} valueStyle={{ fontSize: isMobile ? 20 : 24 }} />
            {isMobile && <div style={{ fontSize: 11, color: '#666' }}>{t('analytics.totalSeries')}</div>}
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic 
              title={isMobile ? '' : t('analytics.owned')} 
              value={overview?.ownedCount || 0} 
              prefix={<ShoppingOutlined />} 
              valueStyle={{ fontSize: isMobile ? 20 : 24, color: '#3f8600' }} 
            />
            {isMobile && <div style={{ fontSize: 11, color: '#666' }}>{t('analytics.owned')} ({overview?.ownedPercentage || '0%'})</div>}
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic 
              title={isMobile ? '' : t('analytics.want')} 
              value={overview?.wantCount || 0} 
              prefix={<HeartOutlined />} 
              valueStyle={{ fontSize: isMobile ? 20 : 24, color: '#cf1322' }} 
            />
            {isMobile && <div style={{ fontSize: 11, color: '#666' }}>{t('analytics.want')} ({overview?.wantPercentage || '0%'})</div>}
          </Card>
        </Col>
      </Row>

      <Row gutter={[8, 8]} style={{ marginBottom: 16 }}>
        <Col xs={8}>
          <Card size="small">
            <Statistic title={isMobile ? '' : t('analytics.owned')} value={overview?.ownedCount || 0} prefix={<ShoppingOutlined />} valueStyle={{ fontSize: isMobile ? 18 : 20, color: '#3f8600' }} />
          </Card>
        </Col>
        <Col xs={8}>
          <Card size="small">
            <Statistic title={isMobile ? '' : t('analytics.want')} value={overview?.wantCount || 0} prefix={<HeartOutlined />} valueStyle={{ fontSize: isMobile ? 18 : 20, color: '#cf1322' }} />
          </Card>
        </Col>
        <Col xs={8}>
          <Card size="small">
            <Statistic title={isMobile ? '' : t('analytics.sold')} value={overview?.soldCount || 0} prefix={<ShopOutlined />} valueStyle={{ fontSize: isMobile ? 18 : 20, color: '#fa8c16' }} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[8, 8]} style={{ marginBottom: 16 }}>
        <Col xs={24} md={12}>
          <Card title={isMobile ? t('analytics.ownedSeries') : undefined} size="small">
            <h3 style={{ display: isMobile ? 'block' : 'none', marginBottom: 8, fontSize: 14 }}>{t('analytics.ownedSeries')}</h3>
            {renderSeriesTable(series?.ownedDistribution || {}, series?.ownedPercentages || {})}
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title={isMobile ? t('analytics.wantSeries') : undefined} size="small">
            <h3 style={{ display: isMobile ? 'block' : 'none', marginBottom: 8, fontSize: 14 }}>{t('analytics.wantSeries')}</h3>
            {renderSeriesTable(series?.wantDistribution || {}, series?.wantPercentages || {})}
          </Card>
        </Col>
      </Row>

      <Row gutter={[8, 8]} style={{ marginBottom: 16 }}>
        <Col xs={24} md={12}>
          <Card title={isMobile ? t('analytics.ownedGeo') : undefined} size="small" style={{ maxHeight: 400, overflow: 'auto' }}>
            <h3 style={{ display: isMobile ? 'block' : 'none', marginBottom: 8, fontSize: 14 }}>{t('analytics.ownedGeo')}</h3>
            {renderGeoDistribution(ownedCountryEntries, ownedGeo?.cities || {}, ownedPage, setOwnedPage)}
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title={isMobile ? t('analytics.wantGeo') : undefined} size="small" style={{ maxHeight: 400, overflow: 'auto' }}>
            <h3 style={{ display: isMobile ? 'block' : 'none', marginBottom: 8, fontSize: 14 }}>{t('analytics.wantGeo')}</h3>
            {renderGeoDistribution(wantCountryEntries, wantGeo?.cities || {}, wantPage, setWantPage)}
          </Card>
        </Col>
      </Row>

      <Row gutter={[8, 8]}>
        <Col xs={24} md={12}>
          <Card title={isMobile ? t('analytics.ownedCost') : undefined} size="small">
            <h3 style={{ display: isMobile ? 'block' : 'none', marginBottom: 8, fontSize: 14 }}>{t('analytics.ownedCost')}</h3>
            {renderCostAnalysis(costAnalysis?.owned, true)}
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title={isMobile ? t('analytics.wantCost') : undefined} size="small">
            <h3 style={{ display: isMobile ? 'block' : 'none', marginBottom: 8, fontSize: 14 }}>{t('analytics.wantCost')}</h3>
            {renderCostAnalysis(costAnalysis?.want, false)}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Analytics;
