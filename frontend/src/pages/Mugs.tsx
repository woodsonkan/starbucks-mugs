import { useState, useEffect, useMemo, useRef } from 'react';
import { Card, Input, InputNumber, Select, Row, Col, Image, Button, Pagination, Spin, Space, Segmented, Table, Tag, Tooltip, Empty, Modal, Tree, Breadcrumb, Radio, Form, message, Switch } from 'antd';
import { SearchOutlined, AppstoreOutlined, UnorderedListOutlined, EnvironmentOutlined, GlobalOutlined, CoffeeOutlined, TableOutlined, AimOutlined, HomeOutlined, ApartmentOutlined, PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import { getMugs, getSeries, getCities, getCountries, getMugsStats, getContinents, getProvinces, createMug, updateMug, deleteMug } from '../services/api';
import { useAuth } from '../context/AuthContext';
import AddCollectionModal from '../components/AddCollectionModal';

const getLocalImageUrl = (localImageUrl?: string | null) => {
  if (!localImageUrl) return null;
  const filename = localImageUrl.split('/').pop()?.split('\\').pop();
  return filename ? `/mug-images/${filename}` : null;
};

const renderMugTooltip = (mug: MugData, t: (key: string) => string) => (
  <div style={{ maxWidth: 480, padding: 16, background: '#1f1f1f', borderRadius: 8, color: '#e8e8e8' }}>
    <div style={{ display: 'flex', gap: 16 }}>
      {(getLocalImageUrl(mug.localImageUrl) || mug.imageUrl) ? (
        <img 
          src={getLocalImageUrl(mug.localImageUrl) || mug.imageUrl || ''} 
          alt={mug.nameCn || mug.nameEn}
          style={{ width: 160, height: 160, objectFit: 'contain', borderRadius: 8, background: '#2a2a2a', border: '2px solid #404040' }} 
        />
      ) : (
        <div style={{ width: 160, height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#2a2a2a', borderRadius: 8, fontSize: 56, border: '2px solid #404040', color: '#888' }}>☕</div>
      )}
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 6, lineHeight: 1.3, color: '#ffffff' }}>{mug.nameCn || mug.nameEn}</div>
        {mug.nameEn && mug.nameCn && <div style={{ color: '#b0b0b0', fontSize: 15, marginBottom: 8 }}>{mug.nameEn}</div>}
        <div style={{ marginBottom: 10 }}>
          <Tag color={mug.series?.color || 'orange'} style={{ fontSize: 13, padding: '2px 8px' }}>{mug.series?.nameCn || mug.series?.nameEn}</Tag>
          {mug.isLimited && <Tag color="red" style={{ fontSize: 13, padding: '2px 8px' }}>{t('mugs.limited')}</Tag>}
        </div>
        <div style={{ fontSize: 14, color: '#d0d0d0' }}>
          <div style={{ marginBottom: 6 }}>
            <EnvironmentOutlined style={{ marginRight: 6, color: '#40a9ff' }} />
            <span style={{ fontWeight: 600, color: '#b0b0b0' }}>{mug.city?.nameCn || mug.city?.nameEn || '-'}</span>
            <span style={{ color: '#888', margin: '0 4px' }}>-</span>
            <span>{mug.city?.country?.nameCn || mug.city?.country?.nameEn || '-'}</span>
          </div>
          {mug.releaseDate && (
            <div style={{ marginBottom: 4 }}>
              <span style={{ fontWeight: 600, color: '#b0b0b0', minWidth: 80, display: 'inline-block' }}>{t('mugs.releaseDate')}:</span>
              <span style={{ color: '#e8e8e8' }}>{mug.releaseDate}</span>
            </div>
          )}
          {mug.price && (
            <div style={{ marginBottom: 4 }}>
              <span style={{ fontWeight: 600, color: '#b0b0b0', minWidth: 80, display: 'inline-block' }}>{t('mugs.price')}:</span>
              <span style={{ color: '#e8e8e8' }}>{mug.currency} {mug.price}</span>
            </div>
          )}
          {mug.rarity && (
            <div style={{ marginBottom: 4 }}>
              <span style={{ fontWeight: 600, color: '#b0b0b0', minWidth: 80, display: 'inline-block' }}>{t('geo.rarity')}:</span>
              <Tag style={{ fontSize: 12 }}>{mug.rarity}</Tag>
            </div>
          )}
          {mug.estimatedValue && (
            <div style={{ marginBottom: 4 }}>
              <span style={{ fontWeight: 600, color: '#b0b0b0', minWidth: 80, display: 'inline-block' }}>{t('mugs.estimatedValue')}:</span>
              <span style={{ color: '#ff9c6e', fontWeight: 600 }}>{mug.estimatedValue}</span>
            </div>
          )}
          {mug.sku && (
            <div style={{ color: '#888', fontSize: 13 }}>
              <span style={{ fontWeight: 600, color: '#b0b0b0', minWidth: 80, display: 'inline-block' }}>SKU:</span>
              <span>{mug.sku}</span>
            </div>
          )}
        </div>
      </div>
    </div>
    {(mug.descriptionCn || mug.descriptionEn) && (
      <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #404040' }}>
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6, color: '#d0d0d0' }}>{t('mugs.description')}</div>
        <div style={{ fontSize: 14, color: '#b0b0b0', lineHeight: 1.7, background: '#2a2a2a', padding: 10, borderRadius: 6 }}>{mug.descriptionCn || mug.descriptionEn}</div>
      </div>
    )}
  </div>
);

interface ContinentData {
  id: string;
  nameCn?: string;
  nameEn?: string;
  code?: string;
  sortOrder?: number;
}

interface CountryData {
  id: string;
  continentId?: string;
  nameCn?: string;
  nameEn?: string;
  code?: string;
}

interface ProvinceData {
  id: string;
  countryId?: string;
  nameCn?: string;
  nameEn?: string;
  sortOrder?: number;
}

interface MugData {
  id: string;
  nameCn?: string;
  nameEn?: string;
  sku?: string;
  price?: number;
  currency?: string;
  releaseDate?: string;
  discontinueDate?: string;
  descriptionCn?: string;
  descriptionEn?: string;
  sourceUrl?: string;
  imageUrl?: string;
  localImageUrl?: string;
  isLimited?: boolean;
  estimatedValue?: number;
  rarity?: string;
  seriesId?: string;
  cityId?: string;
  series?: { id: string; nameCn?: string; nameEn?: string; color?: string };
  city?: { id: string; nameCn?: string; nameEn?: string; latitude?: number; longitude?: number; countryId?: string; provinceId?: string; country?: { id: string; nameCn?: string; nameEn?: string; code?: string } };
}

interface SeriesData {
  id: string;
  nameCn?: string;
  nameEn?: string;
  color?: string;
}

interface CityData {
  id: string;
  nameCn?: string;
  nameEn?: string;
  latitude?: number;
  longitude?: number;
  countryId?: string;
  provinceId?: string;
  hasMugReleased?: boolean;
}

interface CountryData {
  id: string;
  nameCn?: string;
  nameEn?: string;
  code?: string;
}

interface TreeNode {
  key: string;
  title: React.ReactNode;
  children?: TreeNode[];
  isLeaf?: boolean;
  data: any;
}

const Mugs = () => {
  const { t } = useTranslation();
  const { isAdmin } = useAuth();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [mugs, setMugs] = useState<MugData[]>([]);
  const [series, setSeries] = useState<SeriesData[]>([]);
  const [cities, setCities] = useState<CityData[]>([]);
  const [countries, setCountries] = useState<CountryData[]>([]);
  const [provinces, setProvinces] = useState<ProvinceData[]>([]);
  const [continents, setContinents] = useState<ContinentData[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0 });
  const [filters, setFilters] = useState({ 
    seriesId: searchParams.get('seriesId') || '', 
    cityId: searchParams.get('cityId') || '', 
    countryId: searchParams.get('countryId') || '', 
    search: '' 
  });
  const [allMugs, setAllMugs] = useState<MugData[]>([]);
  const [viewMode, setViewMode] = useState<'gallery' | 'tree' | 'list' | 'map'>('gallery');
  const [mapLevel, setMapLevel] = useState<'city' | 'province' | 'country'>('city');
  const [expandedKeys, setExpandedKeys] = useState<string[]>([]);
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const markerClusterRef = useRef<any>(null);
  const [selectedMug, setSelectedMug] = useState<MugData | null>(null);
  const [mugModalOpen, setMugModalOpen] = useState(false);
  const [collectionModalOpen, setCollectionModalOpen] = useState(false);
  const [mugForCollection, setMugForCollection] = useState<MugData | null>(null);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [editingMug, setEditingMug] = useState<MugData | null>(null);
  const [adminForm] = Form.useForm();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    loadSeries();
    loadCities();
    loadCountries();
    loadContinents();
    loadStats();
  }, []);

  useEffect(() => {
    if (cities.length > 0) {
      loadProvincesOptimized();
    }
  }, [cities]);

  useEffect(() => {
    loadMugs();
  }, [pagination.page, filters.seriesId, filters.cityId, filters.countryId, filters.search]);

  useEffect(() => {
    if (viewMode !== 'map') {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      return;
    }

    const initMap = () => {
      if (!mapContainerRef.current) return;
      
      if (!mapRef.current) {
        mapRef.current = L.map('mugs-map').setView([20, 0], 2);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(mapRef.current);
      }
      
      updateMapMarkers();
    };

    if (mapContainerRef.current) {
      initMap();
    } else {
      const timer = setTimeout(() => {
        if (mapContainerRef.current) {
          initMap();
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [viewMode, mapLevel, allMugs, cities, countries, provinces]);

  useEffect(() => {
    if (viewMode === 'map' && mapRef.current && allMugs.length > 0) {
      updateMapMarkers();
    }
  }, [allMugs]);

  useEffect(() => {
    if (viewMode === 'tree' || viewMode === 'map') {
      loadAllMugsForTree();
    }
  }, [viewMode, filters.seriesId]);

  const loadSeries = async () => {
    try {
      const res = await getSeries();
      setSeries(res.data);
    } catch (error) {
      console.error('Failed to load series:', error);
    }
  };

  const loadCities = async () => {
    try {
      const res = await getCities();
      setCities(res.data);
    } catch (error) {
      console.error('Failed to load cities:', error);
    }
  };

  const loadCountries = async () => {
    try {
      const res = await getCountries();
      setCountries(res.data);
    } catch (error) {
      console.error('Failed to load countries:', error);
    }
  };

  const loadProvincesOptimized = async () => {
    try {
      const provinceIds = new Set<string>();
      cities.forEach(c => {
        if (c.provinceId) provinceIds.add(c.provinceId);
      });
      if (provinceIds.size > 0) {
        const res = await getProvinces();
        const filtered = res.data.filter((p: ProvinceData) => provinceIds.has(p.id));
        setProvinces(filtered);
      }
    } catch (error) {
      console.error('Failed to load optimized provinces:', error);
    }
  };

  const loadContinents = async () => {
    try {
      const res = await getContinents();
      setContinents(res.data);
    } catch (error) {
      console.error('Failed to load continents:', error);
    }
  };

  const loadStats = async () => {
    try {
      const res = await getMugsStats();
      setStats(res.data);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const loadAllMugsForTree = async () => {
    try {
      const res = await getMugs({
        page: 1,
        limit: 10000,
        seriesId: filters.seriesId || undefined,
      });
      setAllMugs(res.data.data);
    } catch (error) {
      console.error('Failed to load all mugs:', error);
    }
  };

  const loadMugs = async () => {
    setLoading(true);
    try {
      const res = await getMugs({
        page: pagination.page,
        limit: pagination.limit,
        seriesId: filters.seriesId || undefined,
        cityId: filters.cityId || undefined,
        countryId: filters.countryId || undefined,
        search: filters.search || undefined,
      });
      setMugs(res.data.data);
      setPagination((prev) => ({ ...prev, total: res.data.pagination.total }));
    } catch (error) {
      console.error('Failed to load mugs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (value: string) => {
    setFilters((prev) => ({ ...prev, search: value }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleSaveMug = async (values: any) => {
    try {
      if (editingMug) {
        await updateMug(editingMug.id, values);
        message.success(t('common.success'));
      } else {
        await createMug(values);
        message.success(t('common.success'));
      }
      setAdminModalOpen(false);
      loadMugs();
      loadAllMugsForTree();
    } catch (error) {
      message.error(t('common.error'));
    }
  };

  const handleDeleteMug = async (id: string) => {
    try {
      await deleteMug(id);
      message.success(t('common.success'));
      loadMugs();
      loadAllMugsForTree();
    } catch (error) {
      message.error(t('common.error'));
    }
  };

  const updateMapMarkers = () => {
    if (!mapRef.current || viewMode !== 'map') return;

    if (markerClusterRef.current) {
      mapRef.current.removeLayer(markerClusterRef.current);
      markerClusterRef.current = null;
    }

    const mugsWithCoords = allMugs.filter(m => m.city?.latitude != null && m.city?.longitude != null);
    
    if (mugsWithCoords.length === 0) return;

    if (mapLevel === 'city') {
      markerClusterRef.current = L.markerClusterGroup({
        maxClusterRadius: 50,
        spiderfyOnMaxZoom: true,
        showCoverageOnHover: false,
        zoomToBoundsOnClick: true,
        chunkedLoading: true
      });

      mugsWithCoords.forEach((mug) => {
        if (mug.city?.latitude != null && mug.city?.longitude != null) {
          const localUrl = getLocalImageUrl(mug.localImageUrl);
          const popupContent = `
            <div style="min-width: 180px; text-align: center;">
              <img src="${localUrl || ''}" style="width: 120px; height: 120px; object-fit: cover; border-radius: 8px; margin-bottom: 8px;" onerror="this.src='${mug.imageUrl || ''}'" />
              <div style="font-weight: bold; font-size: 14px;">${mug.nameCn || mug.nameEn || 'N/A'}</div>
              <div style="color: #666; font-size: 12px;">${mug.series?.nameCn || mug.series?.nameEn || ''}</div>
              <div style="color: #888; font-size: 12px;">${mug.city?.nameCn || mug.city?.nameEn || ''}</div>
            </div>
          `;

          const marker = L.marker([mug.city.latitude, mug.city.longitude])
            .bindPopup(popupContent);
          
          marker.on('click', () => {
            setSelectedMug(mug);
            setMugModalOpen(true);
          });
          
          markerClusterRef.current!.addLayer(marker);
        }
      });

      mapRef.current.addLayer(markerClusterRef.current!);
    } else {
      const locationKey = mapLevel === 'province' ? 'provinceId' : 'countryId';

      const aggregated = new Map<string, { count: number; lat: number; lng: number; mugs: MugData[]; name: string }>();

      mugsWithCoords.forEach((mug) => {
        const key = mug.city?.[locationKey as 'provinceId' | 'countryId'];
        if (!key) return;

        const existing = aggregated.get(key);
        if (existing) {
          existing.count++;
          existing.mugs.push(mug);
        } else {
          const location = mapLevel === 'province' 
            ? dataMaps.provinceMap.get(key)
            : dataMaps.countryMap.get(key);
          aggregated.set(key, {
            count: 1,
            lat: mug.city!.latitude!,
            lng: mug.city!.longitude!,
            mugs: [mug],
            name: location?.nameCn || location?.nameEn || key
          });
        }
      });

      const layerGroup = L.layerGroup();
      const colors = ['#1890ff', '#52c41a', '#fa8c16', '#f5222d', '#722ed1', '#13c2c2'];

      aggregated.forEach((data, key) => {
        const color = colors[Array.from(aggregated.keys()).indexOf(key) % colors.length];
        const radius = Math.min(40, Math.max(15, Math.sqrt(data.count) * 8));

        const popupContent = `
          <div style="min-width: 200px; text-align: center;">
            <div style="font-weight: bold; font-size: 16px; margin-bottom: 8px;">${data.name}</div>
            <div style="font-size: 24px; color: ${color}; font-weight: bold; margin-bottom: 8px;">${data.count}</div>
            <div style="color: #666; font-size: 12px; margin-bottom: 12px;">${t('mugs.title')}</div>
            <div style="border-top: 1px solid #eee; padding-top: 8px;">
              <div style="font-size: 12px; color: #888; margin-bottom: 4px;">${t('mapLevel.city')}: ${new Set(data.mugs.map(m => m.cityId)).size}</div>
              <div style="font-size: 12px; color: #888;">${t('mugs.series')}: ${new Set(data.mugs.map(m => m.seriesId).filter(Boolean)).size}</div>
            </div>
          </div>
        `;

        const circle = L.circleMarker([data.lat, data.lng], {
          radius,
          fillColor: color,
          color: '#fff',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.7
        }).bindPopup(popupContent);

        circle.bindTooltip(`<div style="text-align: center;"><div style="font-weight: bold;">${data.name}</div><div style="font-size: 18px; color: ${color};">${data.count}</div></div>`, {
          permanent: true,
          direction: 'center',
          className: 'map-count-tooltip'
        });

        circle.on('click', () => {
          const cityMugs = data.mugs.filter(m => m.cityId);
          if (cityMugs.length > 0) {
            setSelectedMug(cityMugs[0]);
            setMugModalOpen(true);
          }
        });

        layerGroup.addLayer(circle);
      });

      layerGroup.addTo(mapRef.current!);
      markerClusterRef.current = layerGroup;
    }

    const bounds = L.latLngBounds(
      mugsWithCoords
        .filter(m => m.city?.latitude != null && m.city?.longitude != null)
        .map(m => [m.city!.latitude!, m.city!.longitude!] as L.LatLngTuple)
    );
    mapRef.current.fitBounds(bounds, { padding: [50, 50] });
  };

  const dataMaps = useMemo(() => {
    const seriesMap = new Map<string, SeriesData>();
    const continentMap = new Map<string, ContinentData>();
    const countryMap = new Map<string, CountryData>();
    const provinceMap = new Map<string, ProvinceData>();
    const cityMap = new Map<string, CityData>();
    const mugsByCountry = new Map<string, MugData[]>();
    const mugsByProvince = new Map<string, MugData[]>();
    const mugsByCity = new Map<string, MugData[]>();

    series.forEach(s => seriesMap.set(s.id, s));
    continents.forEach(c => continentMap.set(c.id, c));
    countries.forEach(c => countryMap.set(c.id, c));
    cities.forEach(c => cityMap.set(c.id, c));
    
    const provinceIds = new Set<string>();
    cities.forEach(c => {
      if (c.provinceId) provinceIds.add(c.provinceId);
    });
    const filteredProvinces = provinces.filter(p => provinceIds.has(p.id));
    filteredProvinces.forEach(p => provinceMap.set(p.id, p));

    allMugs.forEach(m => {
      if (m.city?.countryId) {
        const list = mugsByCountry.get(m.city.countryId) || [];
        list.push(m);
        mugsByCountry.set(m.city.countryId, list);
      }
      if (m.city?.provinceId) {
        const list = mugsByProvince.get(m.city.provinceId) || [];
        list.push(m);
        mugsByProvince.set(m.city.provinceId, list);
      }
      if (m.cityId) {
        const list = mugsByCity.get(m.cityId) || [];
        list.push(m);
        mugsByCity.set(m.cityId, list);
      }
    });

    return {
      seriesMap,
      continentMap,
      countryMap,
      provinceMap,
      cityMap,
      mugsByCountry,
      mugsByProvince,
      mugsByCity
    };
  }, [series, continents, countries, provinces, cities, allMugs]);

  const buildTree = (): TreeNode[] => {
    const sortedContinents = [...continents].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    
    return sortedContinents.map(continent => {
      const continentCountries = countries.filter(c => c.continentId === continent.id);
      
      const countryNodes: TreeNode[] = [];
      continentCountries.forEach(country => {
        const countryMugs = allMugs.filter(m => m.city?.countryId === country.id);
        if (countryMugs.length === 0) return;
        
        // Group mugs by province
        const provincesWithMugs = new Map<string, MugData[]>();
        const directCityMugs: MugData[] = []; // Cities without province
        
        countryMugs.forEach(m => {
          if (m.city?.provinceId) {
            const list = provincesWithMugs.get(m.city.provinceId) || [];
            list.push(m);
            provincesWithMugs.set(m.city.provinceId, list);
          } else {
            directCityMugs.push(m);
          }
        });

        const provinceNodes: TreeNode[] = [];
        
        // Add province nodes
        provincesWithMugs.forEach((provinceMugs, provinceId) => {
          const province = dataMaps.provinceMap.get(provinceId);
          if (!province) return;
          
          // Group mugs by city within province
          const citiesWithMugs = new Map<string, MugData[]>();
          provinceMugs.forEach(m => {
            if (m.cityId) {
              const list = citiesWithMugs.get(m.cityId) || [];
              list.push(m);
              citiesWithMugs.set(m.cityId, list);
            }
          });

          const cityNodes: TreeNode[] = [];
          citiesWithMugs.forEach((cityMugs, cityId) => {
            const city = dataMaps.cityMap.get(cityId);
            if (!city) return;

            // Create mug nodes under city
            const mugNodes: TreeNode[] = cityMugs.slice(0, 10).map(mug => ({
              key: `mug-${mug.id}`,
              title: (
                <Tooltip 
                  title={renderMugTooltip(mug, t)} 
                  placement="top"
                  overlayStyle={{ maxWidth: 520 }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', padding: '2px 0', gap: 8, cursor: 'pointer' }}>
                    {getLocalImageUrl(mug.localImageUrl) || mug.imageUrl ? (
                      <img 
                        src={getLocalImageUrl(mug.localImageUrl) || mug.imageUrl || ''} 
                        alt={mug.nameCn || mug.nameEn}
                        style={{ width: 32, height: 32, objectFit: 'cover', borderRadius: 4 }} 
                      />
                    ) : (
                      <span style={{ width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5', borderRadius: 4 }}>☕</span>
                    )}
                    <span style={{ flex: 1, fontSize: 12 }}>{mug.nameCn || mug.nameEn}</span>
                    <Tag color={mug.series?.color || 'orange'} style={{ fontSize: 10 }}>{mug.series?.nameCn || mug.series?.nameEn}</Tag>
                  </div>
                </Tooltip>
              ),
              isLeaf: true,
              data: { type: 'mug', mug }
            }));

            // Add "show more" node if there are more mugs
            if (cityMugs.length > 10) {
              mugNodes.push({
                key: `city-more-${cityId}`,
                title: (
                  <span style={{ color: '#1890ff', fontSize: 12 }}>
                    还有 {cityMugs.length - 10} 个杯子...
                  </span>
                ),
                isLeaf: true,
                data: { type: 'more', count: cityMugs.length - 10 }
              });
            }

            const cityMugCount = cityMugs.length;

            cityNodes.push({
              key: `city-${cityId}`,
              title: (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0' }}>
                  <span>
                    <EnvironmentOutlined style={{ marginRight: 8, color: '#722ed1' }} />
                    {city.nameCn || city.nameEn}
                    <Tag color="cyan" style={{ marginLeft: 8 }}>{cityMugCount}杯</Tag>
                  </span>
                </div>
              ),
              children: mugNodes,
              data: { type: 'city', city, mugs: cityMugs }
            });
          });

          if (cityNodes.length === 0) return;

          const provinceMugCount = provinceMugs.length;

          provinceNodes.push({
            key: `province-${provinceId}`,
            title: (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0' }}>
                <span>
                  <ApartmentOutlined style={{ marginRight: 8, color: '#52c41a' }} />
                  {province.nameCn || province.nameEn}
                  <Tag color="green" style={{ marginLeft: 8 }}>{cityNodes.length}城</Tag>
                  <Tag color="blue" style={{ marginLeft: 4 }}>{provinceMugCount}杯</Tag>
                </span>
              </div>
            ),
            children: cityNodes,
            data: { type: 'province', province }
          });
        });

        // Add direct city nodes (cities without province)
        const directCityNodes: TreeNode[] = [];
        const directCitiesWithMugs = new Map<string, MugData[]>();
        directCityMugs.forEach(m => {
          if (m.cityId) {
            const list = directCitiesWithMugs.get(m.cityId) || [];
            list.push(m);
            directCitiesWithMugs.set(m.cityId, list);
          }
        });
        
        directCitiesWithMugs.forEach((cityMugs, cityId) => {
          const city = dataMaps.cityMap.get(cityId);
          if (!city) return;

          // Create mug nodes under city
          const mugNodes: TreeNode[] = cityMugs.slice(0, 10).map(mug => ({
            key: `mug-${mug.id}`,
            title: (
              <div style={{ display: 'flex', alignItems: 'center', padding: '2px 0', gap: 8 }}>
                {getLocalImageUrl(mug.localImageUrl) || mug.imageUrl ? (
                  <img 
                    src={getLocalImageUrl(mug.localImageUrl) || mug.imageUrl || ''} 
                    alt={mug.nameCn || mug.nameEn}
                    style={{ width: 32, height: 32, objectFit: 'cover', borderRadius: 4 }} 
                  />
                ) : (
                  <span style={{ width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5', borderRadius: 4 }}>☕</span>
                )}
                <span style={{ flex: 1, fontSize: 12 }}>{mug.nameCn || mug.nameEn}</span>
                <Tag color={mug.series?.color || 'orange'} style={{ fontSize: 10 }}>{mug.series?.nameCn || mug.series?.nameEn}</Tag>
              </div>
            ),
            isLeaf: true,
            data: { type: 'mug', mug }
          }));

          // Add "show more" node if there are more mugs
          if (cityMugs.length > 10) {
            mugNodes.push({
              key: `city-more-${cityId}`,
              title: (
                <span style={{ color: '#1890ff', fontSize: 12 }}>
                  还有 {cityMugs.length - 10} 个杯子...
                </span>
              ),
              isLeaf: true,
              data: { type: 'more', count: cityMugs.length - 10 }
            });
          }

          const directCityMugCount = cityMugs.length;

          directCityNodes.push({
            key: `city-${cityId}`,
            title: (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0' }}>
                <span>
                  <EnvironmentOutlined style={{ marginRight: 8, color: '#722ed1' }} />
                  {city.nameCn || city.nameEn}
                  <Tag color="cyan" style={{ marginLeft: 8 }}>{directCityMugCount}杯</Tag>
                </span>
              </div>
            ),
            children: mugNodes,
            data: { type: 'city', city, mugs: cityMugs }
          });
        });

        const allCityNodes = [...provinceNodes, ...directCityNodes];
        if (allCityNodes.length === 0) return;

        const countryMugCount = countryMugs.length;
        
        // Count total unique cities with mugs under this country
        const cityCountSet = new Set<string>();
        provincesWithMugs.forEach((provinceMugs) => {
          provinceMugs.forEach(m => {
            if (m.cityId) cityCountSet.add(m.cityId);
          });
        });
        directCityMugs.forEach(m => {
          if (m.cityId) cityCountSet.add(m.cityId);
        });
        const totalCities = cityCountSet.size;

        countryNodes.push({
          key: `country-${country.id}`,
          title: (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0' }}>
              <span>
                <GlobalOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                {country.nameCn || country.nameEn}
                <Tag color="purple" style={{ marginLeft: 8 }}>{provinceNodes.length}省</Tag>
                {totalCities > 0 && <Tag color="cyan" style={{ marginLeft: 4 }}>{totalCities}城</Tag>}
                <Tag color="blue" style={{ marginLeft: 4 }}>{countryMugCount}杯</Tag>
              </span>
            </div>
          ),
          children: allCityNodes,
          data: { type: 'country', country }
        });
      });

      if (countryNodes.length === 0) return null;

      const continentMugCount = continentCountries.reduce((sum, c) => {
        return sum + (dataMaps.mugsByCountry.get(c.id)?.length || 0);
      }, 0);

      return {
        key: `continent-${continent.id}`,
        title: (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0' }}>
            <span>
              <GlobalOutlined style={{ marginRight: 8, color: '#fa8c16' }} />
              <strong>{continent.nameCn || continent.nameEn}</strong>
              <Tag color="orange" style={{ marginLeft: 8 }}>{countryNodes.length}国</Tag>
              <Tag color="blue" style={{ marginLeft: 4 }}>{continentMugCount}杯</Tag>
            </span>
          </div>
        ),
        children: countryNodes,
        data: { type: 'continent', continent }
      };
    }).filter(node => node !== null) as TreeNode[];
  };

  const handleTreeExpand = (keys: React.Key[]) => {
    setExpandedKeys(keys as string[]);
  };

  const treeData = useMemo(() => buildTree(), [continents, countries, cities, allMugs]);

  const listColumns = [
    { 
      title: t('mugs.image'), 
      key: 'image', 
      width: 80,
      render: (_: any, r: MugData) => (
        getLocalImageUrl(r.localImageUrl) || r.imageUrl 
          ? <Image src={getLocalImageUrl(r.localImageUrl) || r.imageUrl || ''} width={60} height={60} style={{ objectFit: 'cover', borderRadius: 4 }} />
          : <div style={{ width: 60, height: 60, background: '#f5f5f5', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>☕</div>
      )
    },
    { 
      title: t('mugs.name'), 
      key: 'name', 
      render: (_: any, r: MugData) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{r.nameCn || r.nameEn || '-'}</div>
          {r.nameEn && r.nameCn && <div style={{ color: '#999', fontSize: 12 }}>{r.nameEn}</div>}
        </div>
      )
    },
    { title: t('mugs.series'), key: 'series', render: (_: any, r: MugData) => (
      <Tag color={r.series?.color || 'orange'}>{r.series?.nameCn || r.series?.nameEn || '-'}</Tag>
    )},
    { title: t('geo.country'), key: 'country', render: (_: any, r: MugData) => (
      r.city?.country ? <span>{r.city.country.nameCn || r.city.country.nameEn}</span> : '-'
    )},
    { title: t('geo.city'), key: 'city', render: (_: any, r: MugData) => (
      r.city ? <span>{r.city.nameCn || r.city.nameEn}</span> : '-'
    )},
    { title: t('mugs.price'), key: 'price', render: (_: any, r: MugData) => (
      r.price ? <span>{r.currency} {r.price}</span> : '-'
    )},
    { title: t('mugs.releaseDate'), key: 'releaseDate', render: (_: any, r: MugData) => (
      r.releaseDate ? <span>{r.releaseDate}</span> : '-'
    )},
    { 
      title: t('common.actions'), 
      key: 'actions', 
      width: isAdmin ? 160 : 120,
      render: (_: any, r: MugData) => (
        <Space>
          <Tooltip title={t('common.view')}>
            <Button type="link" size="small" icon={<SearchOutlined />} onClick={() => { setSelectedMug(r); setMugModalOpen(true); }} />
          </Tooltip>
          {isAdmin && (
            <>
              <Tooltip title={t('common.edit')}>
                <Button type="link" size="small" icon={<EditOutlined />} onClick={() => { setEditingMug(r); adminForm.setFieldsValue(r); setAdminModalOpen(true); }} />
              </Tooltip>
              <Tooltip title={t('common.delete')}>
                <Button type="link" size="small" danger icon={<DeleteOutlined />} onClick={() => handleDeleteMug(r.id)} />
              </Tooltip>
            </>
          )}
        </Space>
      )
    }
  ];

  const renderMugModal = () => (
    <Modal
      open={mugModalOpen}
      onCancel={() => setMugModalOpen(false)}
      footer={[
        <Button key="close" onClick={() => setMugModalOpen(false)}>{t('common.cancel')}</Button>,
        <Button key="add" type="primary" onClick={() => { setMugForCollection(selectedMug); setCollectionModalOpen(true); }}>{t('mugs.addToCollection')}</Button>
      ]}
      width={600}
    >
      {selectedMug && (
        <div>
          <Row gutter={16}>
            <Col span={12}>
              <Image 
                src={getLocalImageUrl(selectedMug.localImageUrl) || selectedMug.imageUrl || ''} 
                style={{ width: '100%', borderRadius: 8 }} 
              />
            </Col>
            <Col span={12}>
              <h2>{selectedMug.nameCn || selectedMug.nameEn}</h2>
              {selectedMug.nameEn && <p style={{ color: '#666' }}>{selectedMug.nameEn}</p>}
              
              <p><strong>{t('mugs.series')}:</strong> {selectedMug.series?.nameCn || selectedMug.series?.nameEn || '-'}</p>
              <p><strong>{t('geo.country')}:</strong> {selectedMug.city?.country?.nameCn || selectedMug.city?.country?.nameEn || '-'}</p>
              <p><strong>{t('geo.city')}:</strong> {selectedMug.city?.nameCn || selectedMug.city?.nameEn || '-'}</p>
              {selectedMug.sku && <p><strong>SKU:</strong> {selectedMug.sku}</p>}
              {selectedMug.price && <p><strong>{t('mugs.price')}:</strong> {selectedMug.currency} {selectedMug.price}</p>}
              {selectedMug.releaseDate && <p><strong>{t('mugs.releaseDate')}:</strong> {selectedMug.releaseDate}</p>}
              {selectedMug.discontinueDate && <p><strong>{t('mugs.discontinueDate')}:</strong> {selectedMug.discontinueDate}</p>}
              {selectedMug.rarity && <p><strong>{t('geo.rarity')}:</strong> <Tag>{selectedMug.rarity}</Tag></p>}
              {selectedMug.estimatedValue && <p><strong>{t('mugs.estimatedValue')}:</strong> {selectedMug.estimatedValue}</p>}
            </Col>
          </Row>
          {(selectedMug.descriptionCn || selectedMug.descriptionEn) && (
            <div style={{ marginTop: 16 }}>
              <h4>{t('mugs.description')}</h4>
              <p>{selectedMug.descriptionCn || selectedMug.descriptionEn}</p>
            </div>
          )}
        </div>
      )}
    </Modal>
  );

  const renderGalleryView = () => (
    <Row gutter={[16, 16]}>
      {mugs.map((mug) => (
        <Col key={mug.id} xs={24} sm={12} md={8} lg={6}>
          <Card
            hoverable
            cover={
              <div style={{ height: 180, background: '#fafafa', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                {getLocalImageUrl(mug.localImageUrl) || mug.imageUrl 
                  ? <img 
                      src={getLocalImageUrl(mug.localImageUrl) || mug.imageUrl || ''} 
                      alt={mug.nameCn || mug.nameEn}
                      style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} 
                    />
                  : <span style={{ fontSize: 64 }}>☕</span>
                }
              </div>
            }
            actions={[
              <Tooltip title={t('common.view')} key="view">
                <Button type="text" icon={<SearchOutlined />} onClick={() => { setSelectedMug(mug); setMugModalOpen(true); }} />
              </Tooltip>,
              <Button type="primary" key="add" onClick={() => { setMugForCollection(mug); setCollectionModalOpen(true); }}>{t('mugs.addToCollection')}</Button>,
              isAdmin && (
                <>
                  <Tooltip title={t('common.edit')} key="edit">
                    <Button type="text" icon={<EditOutlined />} onClick={() => { setEditingMug(mug); adminForm.setFieldsValue(mug); setAdminModalOpen(true); }} />
                  </Tooltip>,
                  <Tooltip title={t('common.delete')} key="delete">
                    <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleDeleteMug(mug.id)} />
                  </Tooltip>
                </>
              )
            ].filter(Boolean)}
          >
            <Card.Meta
              title={
                <div>
                  <div style={{ fontWeight: 'bold' }}>{mug.nameCn || mug.nameEn}</div>
                  {mug.nameEn && mug.nameCn && <div style={{ color: '#999', fontSize: 12 }}>{mug.nameEn}</div>}
                </div>
              }
              description={
                <div>
                  <div style={{ marginBottom: 4 }}>
                    <Tag color={mug.series?.color || 'orange'}>{mug.series?.nameCn || mug.series?.nameEn}</Tag>
                  </div>
                  <div style={{ color: '#666', fontSize: 12 }}>
                    <EnvironmentOutlined style={{ marginRight: 4 }} />
                    {mug.city?.nameCn || mug.city?.nameEn || '-'}, {mug.city?.country?.nameCn || mug.city?.country?.nameEn || '-'}
                  </div>
                  {mug.releaseDate && <div style={{ color: '#999', fontSize: 11, marginTop: 4 }}>{t('mugs.releaseDate')}: {mug.releaseDate}</div>}
                </div>
              }
            />
          </Card>
        </Col>
      ))}
    </Row>
  );

  const renderTreeView = () => (
    treeData.length > 0 ? (
      <Card>
        <Space style={{ marginBottom: 16 }}>
          <Select
            placeholder={t('mugs.series')}
            allowClear
            showSearch
            style={{ width: 200 }}
            value={filters.seriesId || undefined}
            onChange={(value) => { setFilters((prev) => ({ ...prev, seriesId: value || '' })); setPagination((prev) => ({ ...prev, page: 1 })); }}
            filterOption={(input, option) =>
              (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
            }
          >
            {series.map((s) => (
              <Select.Option key={s.id} value={s.id}>
                {s.nameCn || s.nameEn}
              </Select.Option>
            ))}
          </Select>
          <span style={{ color: '#666' }}>
            {t('common.total')}: {mugs.length} {t('mugs.title')}
          </span>
        </Space>
        <div style={{ maxHeight: 'calc(100vh - 350px)', overflowY: 'auto' }}>
          <Tree
            showIcon={false}
            defaultExpandAll={false}
            expandedKeys={expandedKeys}
            onExpand={handleTreeExpand}
            treeData={treeData}
            blockNode
          />
        </div>
      </Card>
    ) : (
      <Empty description={t('common.noData')} />
    )
  );

  const renderListView = () => (
    <Card>
      <Table 
        dataSource={mugs} 
        columns={listColumns} 
        rowKey="id" 
        pagination={false}
        scroll={{ x: 'max-content' }}
      />
    </Card>
  );

  const renderMapView = () => (
    <Card>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Radio.Group 
          value={mapLevel} 
          onChange={(e) => setMapLevel(e.target.value)}
          optionType="button"
          buttonStyle="solid"
        >
          <Radio.Button value="city">{t('mapLevel.city')}</Radio.Button>
          <Radio.Button value="province">{t('mapLevel.province')}</Radio.Button>
          <Radio.Button value="country">{t('mapLevel.country')}</Radio.Button>
        </Radio.Group>
        <span style={{ color: '#666' }}>
          {t('common.total')}: {allMugs.filter(m => m.city?.latitude != null && m.city?.longitude != null).length} {t('mugs.title')}
        </span>
      </div>
      <div 
        ref={mapContainerRef} 
        id="mugs-map" 
        style={{ height: 'calc(100vh - 350px)', width: '100%', borderRadius: 8 }}
      />
    </Card>
  );

  return (
    <div className="mugs-page">
      <Card 
        title={
          <Space>
            <CoffeeOutlined />
            <span style={{ fontSize: isMobile ? 16 : 18 }}>{t('mugs.title')}</span>
            {stats && (
              <Tag color="blue">{stats.total || pagination.total}</Tag>
            )}
          </Space>
        }
        extra={
          <Space wrap>
            {isAdmin && (
              <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingMug(null); adminForm.resetFields(); setAdminModalOpen(true); }}>
                {t('common.add')}
              </Button>
            )}
            <Segmented
              options={[
                { label: <><AppstoreOutlined /> {isMobile ? '' : t('view.gallery')}</>, value: 'gallery' },
                { label: <><TableOutlined /> {isMobile ? '' : t('view.tree')}</>, value: 'tree' },
                { label: <><UnorderedListOutlined /> {isMobile ? '' : t('view.list')}</>, value: 'list' },
                { label: <><AimOutlined /> {isMobile ? '' : t('view.map')}</>, value: 'map' },
              ]}
              value={viewMode}
              onChange={(value) => setViewMode(value as 'gallery' | 'tree' | 'list' | 'map')}
            />
          </Space>
        }
      >
        {(filters.cityId || filters.countryId || filters.seriesId) && (
          <Breadcrumb
            style={{ marginBottom: 16 }}
            items={[
              { title: <Link to="/mugs"><HomeOutlined /> {t('mugs.title')}</Link> },
              filters.countryId ? {
                title: countries.find(c => c.id === filters.countryId)?.nameCn || countries.find(c => c.id === filters.countryId)?.nameEn || ''
              } : null,
              filters.cityId ? {
                title: cities.find(c => c.id === filters.cityId)?.nameCn || cities.find(c => c.id === filters.cityId)?.nameEn || ''
              } : null,
              filters.seriesId ? {
                title: series.find(s => s.id === filters.seriesId)?.nameCn || series.find(s => s.id === filters.seriesId)?.nameEn || ''
              } : null
            ].filter(item => item !== null) as any}
          />
        )}
        <Space style={{ marginBottom: 16 }} wrap>
          <Input
            placeholder={t('common.search')}
            prefix={<SearchOutlined />}
            onChange={(e) => handleSearch(e.target.value)}
            style={{ width: isMobile ? 120 : 200 }}
            allowClear
          />
          <Select
            placeholder={t('mugs.series')}
            allowClear
            style={{ width: isMobile ? 120 : 180 }}
            value={filters.seriesId || undefined}
            onChange={(value) => { setFilters((prev) => ({ ...prev, seriesId: value || '' })); setPagination((prev) => ({ ...prev, page: 1 })); }}
            options={series.map((s) => ({ label: s.nameCn || s.nameEn, value: s.id }))}
          />
          <Select
            placeholder={t('geo.country')}
            allowClear
            showSearch
            style={{ width: isMobile ? 120 : 180 }}
            value={filters.countryId || undefined}
            onChange={(value) => { setFilters((prev) => ({ ...prev, countryId: value || '' })); setPagination((prev) => ({ ...prev, page: 1 })); }}
            onSearch={(value) => {
              if (value) {
                const found = countries.find(c => 
                  (c.nameCn && c.nameCn.includes(value)) || 
                  (c.nameEn && c.nameEn.toLowerCase().includes(value.toLowerCase()))
                );
                if (found) {
                  setFilters((prev) => ({ ...prev, countryId: found.id }));
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }
              }
            }}
            filterOption={(input, option) =>
              (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
            }
          >
            {countries.map((c) => (
              <Select.Option key={c.id} value={c.id}>
                {c.nameCn || c.nameEn}
              </Select.Option>
            ))}
          </Select>
          <Select
            placeholder={t('geo.city')}
            allowClear
            showSearch
            style={{ width: isMobile ? 120 : 180 }}
            value={filters.cityId || undefined}
            onChange={(value) => { setFilters((prev) => ({ ...prev, cityId: value || '' })); setPagination((prev) => ({ ...prev, page: 1 })); }}
            onSearch={(value) => {
              if (value) {
                const found = cities.find(c => 
                  (c.nameCn && c.nameCn.includes(value)) || 
                  (c.nameEn && c.nameEn.toLowerCase().includes(value.toLowerCase()))
                );
                if (found) {
                  setFilters((prev) => ({ ...prev, cityId: found.id }));
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }
              }
            }}
            filterOption={(input, option) =>
              (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
            }
          >
            {cities.map((c) => (
              <Select.Option key={c.id} value={c.id}>
                {c.nameCn || c.nameEn}
              </Select.Option>
            ))}
          </Select>
        </Space>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 50 }}>
            <Spin size="large" />
          </div>
        ) : (
          <>
            {viewMode === 'gallery' && renderGalleryView()}
            {viewMode === 'tree' && renderTreeView()}
            {viewMode === 'list' && renderListView()}
            {viewMode === 'map' && renderMapView()}
            
            {viewMode !== 'map' && (
              <div style={{ marginTop: 16, textAlign: 'right' }}>
                <Pagination
                  current={pagination.page}
                  pageSize={pagination.limit}
                  total={pagination.total}
                  onChange={(page) => setPagination((prev) => ({ ...prev, page }))}
                  showSizeChanger
                  showTotal={(total) => `${t('common.total')}: ${total}`}
                />
              </div>
            )}
          </>
        )}
      </Card>

      {renderMugModal()}

      <AddCollectionModal
        open={collectionModalOpen}
        onCancel={() => { setCollectionModalOpen(false); setMugForCollection(null); }}
        onSuccess={() => { setCollectionModalOpen(false); setMugForCollection(null); loadMugs(); loadStats(); }}
        mug={mugForCollection}
      />

      <Modal
        title={editingMug ? t('common.edit') : t('common.add')}
        open={adminModalOpen}
        onCancel={() => { setAdminModalOpen(false); setEditingMug(null); adminForm.resetFields(); }}
        onOk={() => adminForm.submit()}
        width={600}
      >
        <Form form={adminForm} layout="vertical" onFinish={handleSaveMug}>
          <Form.Item name="nameCn" label={t('mugs.name') + ' (中文)'} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="nameEn" label={t('mugs.name') + ' (English)'}>
            <Input />
          </Form.Item>
          <Form.Item name="seriesId" label={t('mugs.series')}>
            <Select>
              {series.map(s => (
                <Select.Option key={s.id} value={s.id}>{s.nameCn || s.nameEn}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="cityId" label={t('geo.city')}>
            <Select showSearch>
              {cities.map(c => (
                <Select.Option key={c.id} value={c.id}>{c.nameCn || c.nameEn}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="price" label={t('mugs.price')}>
            <InputNumber style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="currency" label={t('transaction.currency')}>
            <Input />
          </Form.Item>
          <Form.Item name="estimatedValue" label={t('mugs.estimatedValue')}>
            <InputNumber style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="releaseDate" label={t('mugs.releaseDate')}>
            <Input />
          </Form.Item>
          <Form.Item name="descriptionCn" label={t('mugs.description') + ' (中文)'}>
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="descriptionEn" label={t('mugs.description') + ' (English)'}>
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="isLimited" label={t('mugs.limited')} valuePropName="checked">
            <Switch />
          </Form.Item>
          <Form.Item name="imageUrl" label="Image URL">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Mugs;
