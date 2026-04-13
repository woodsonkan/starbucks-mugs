import { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Button, Space, Modal, Form, Input, Select, Switch, message, Tree, Table, Tabs, Card, Row, Col, InputNumber, Tag, Empty, Popconfirm, Tooltip, Pagination, Popover
} from 'antd';
import { 
  PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined,
  EnvironmentOutlined, GlobalOutlined, ApartmentOutlined, UnorderedListOutlined, AppstoreOutlined, CoffeeOutlined
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import { 
  getContinents, getCountries, getProvinces, getCities,
  createCountry, updateCountry, deleteCountry,
  createProvince, updateProvince, deleteProvince,
  createCity, updateCity, deleteCity,
  createContinent, updateContinent, deleteContinent
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Geography.css';

interface ContinentData {
  id: string;
  nameCn: string;
  nameEn: string;
  code?: string;
  sortOrder?: number;
}

interface CountryData {
  id: string;
  continentId?: string;
  nameCn: string;
  nameEn: string;
  code?: string;
  flagUrl?: string;
  currency?: string;
  currencyName?: string;
  sortOrder?: number;
  capital?: string;
  population?: number;
  area?: number;
}

interface ProvinceData {
  id: string;
  countryId: string;
  nameCn: string;
  nameEn: string;
  sortOrder?: number;
}

interface CityData {
  id: string;
  countryId?: string;
  provinceId?: string;
  nameCn: string;
  nameEn: string;
  latitude?: number;
  longitude?: number;
  hasMugReleased?: boolean;
  sortOrder?: number;
  isShowMore?: boolean;
  type?: string;
  parentId?: string;
}

interface TreeNode {
  key: string;
  title: React.ReactNode;
  children?: TreeNode[];
  isLeaf?: boolean;
  data: any;
}

const MAX_DISPLAY_ITEMS = 10;

const Geography = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'tree' | 'list' | 'map'>('tree');
  const [isMobile, setIsMobile] = useState(false);
  const [continents, setContinents] = useState<ContinentData[]>([]);
  const [countries, setCountries] = useState<CountryData[]>([]);
  const [provinces, setProvinces] = useState<ProvinceData[]>([]);
  const [cities, setCities] = useState<CityData[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingType, setEditingType] = useState<'continent' | 'country' | 'province' | 'city' | null>(null);
  const [parentId, setParentId] = useState<string | null>(null);
  const [form] = Form.useForm();
  
  const [expandedKeys, setExpandedKeys] = useState<string[]>([]);
  const [expandedData, setExpandedData] = useState<Set<string>>(new Set());
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const markerClusterRef = useRef<any>(null);
  
  const [cityPage, setCityPage] = useState(1);
  const [provincePage, setProvincePage] = useState(1);
  const [countryPage, setCountryPage] = useState(1);
  const [continentPage, setContinentPage] = useState(1);
  const [searchText, setSearchText] = useState('');
  const pageSize = 10;

  const dataMaps = useMemo(() => {
    const continentMap = new Map<string, ContinentData>();
    const countryMap = new Map<string, CountryData>();
    const provinceMap = new Map<string, ProvinceData>();
    const citiesByProvince = new Map<string, CityData[]>();
    const citiesByCountry = new Map<string, CityData[]>();
    const provincesByCountry = new Map<string, ProvinceData[]>();
    const countriesByContinent = new Map<string, CountryData[]>();
    const provinceCountByCountry = new Map<string, number>();
    const cityCountByProvince = new Map<string, number>();
    const cityCountByCountry = new Map<string, number>();

    continents.forEach(c => continentMap.set(c.id, c));
    countries.forEach(c => {
      countryMap.set(c.id, c);
      provinceCountByCountry.set(c.id, 0);
      cityCountByCountry.set(c.id, 0);
    });
    provinces.forEach(p => {
      provinceMap.set(p.id, p);
      citiesByProvince.set(p.id, []);
      const countryProvinces = provincesByCountry.get(p.countryId) || [];
      countryProvinces.push(p);
      provincesByCountry.set(p.countryId, countryProvinces);
      provinceCountByCountry.set(p.countryId, (provinceCountByCountry.get(p.countryId) || 0) + 1);
    });
    cities.forEach(c => {
      if (c.provinceId) {
        const list = citiesByProvince.get(c.provinceId) || [];
        list.push(c);
        citiesByProvince.set(c.provinceId, list);
        cityCountByProvince.set(c.provinceId, (cityCountByProvince.get(c.provinceId) || 0) + 1);
        if (c.provinceId && provinceMap.has(c.provinceId)) {
          const province = provinceMap.get(c.provinceId)!;
          cityCountByCountry.set(province.countryId, (cityCountByCountry.get(province.countryId) || 0) + 1);
        }
      }
      if (c.countryId) {
        const list = citiesByCountry.get(c.countryId) || [];
        list.push(c);
        citiesByCountry.set(c.countryId, list);
      }
    });

    countries.forEach(c => {
      const list = countriesByContinent.get(c.continentId || '') || [];
      list.push(c);
      countriesByContinent.set(c.continentId || '', list);
    });

    return {
      continentMap,
      countryMap,
      provinceMap,
      citiesByProvince,
      citiesByCountry,
      provincesByCountry,
      countriesByContinent,
      provinceCountByCountry,
      cityCountByProvince,
      cityCountByCountry
    };
  }, [continents, countries, provinces, cities]);

  useEffect(() => { 
    loadData(); 
  }, []);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [contRes, countryRes, provRes, cityRes] = await Promise.all([
        getContinents(), 
        getCountries(), 
        getProvinces(), 
        getCities()
      ]);
      setContinents(contRes.data);
      setCountries(countryRes.data);
      setProvinces(provRes.data);
      setCities(cityRes.data);
      
      setExpandedKeys([]);
      setExpandedData(new Set());
    } catch (error: any) {
      console.error('Load data error:', error);
      if (error.response?.status === 401) {
        navigate('/login');
      }
      message.error(t('common.error'));
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => {
    if (viewMode === 'map' && mapContainerRef.current && !mapRef.current) {
      mapRef.current = L.map('geography-map').setView([20, 0], 2);
      
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(mapRef.current);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [viewMode]);

  useEffect(() => {
    if (viewMode === 'map' && mapRef.current) {
      if (markerClusterRef.current) {
        mapRef.current.removeLayer(markerClusterRef.current);
        markerClusterRef.current = null;
      }

      const citiesWithCoords = cities.filter(c => c.latitude != null && c.longitude != null);
      const filteredCities = selectedCountry 
        ? citiesWithCoords.filter(c => c.countryId === selectedCountry)
        : citiesWithCoords;

      if (filteredCities.length === 0) return;

      markerClusterRef.current = L.markerClusterGroup({
        maxClusterRadius: 50,
        spiderfyOnMaxZoom: true,
        showCoverageOnHover: false,
        zoomToBoundsOnClick: true,
        chunkedLoading: true
      });

      filteredCities.forEach((city) => {
        if (city.latitude != null && city.longitude != null) {
          const countryName = getCountryName(city.countryId);
          const provinceName = getProvinceName(city.provinceId);
          
          const popupContent = `
            <div style="min-width: 150px;">
              <strong>${city.nameCn || city.nameEn}</strong>
              ${city.nameEn && city.nameCn ? `<br/><span style="color: #666;">${city.nameEn}</span>` : ''}
              ${countryName ? `<br/><span style="color: #888;">${countryName}</span>` : ''}
              ${provinceName ? `<br/><span style="color: #888;">${provinceName}</span>` : ''}
              ${city.hasMugReleased ? '<br/><span style="color: green;">有杯子发行</span>' : ''}
              ${city.latitude && city.longitude ? `<br/><span style="color: #aaa; font-size: 12px;">${city.latitude}, ${city.longitude}</span>` : ''}
            </div>
          `;

          const marker = L.marker([city.latitude, city.longitude])
            .bindPopup(popupContent);
          
          markerClusterRef.current!.addLayer(marker);
        }
      });

      mapRef.current.addLayer(markerClusterRef.current!);

      const bounds = L.latLngBounds(
        filteredCities
          .filter(c => c.latitude != null && c.longitude != null)
          .map(c => [c.latitude!, c.longitude!] as L.LatLngTuple)
      );
      mapRef.current.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [viewMode, cities, selectedCountry, countries, provinces]);

  const handleAdd = (type: 'continent' | 'country' | 'province' | 'city', parentIdValue?: string) => {
    console.log('handleAdd called:', type, parentIdValue);
    setEditingId(null);
    setEditingType(type);
    setParentId(parentIdValue || null);
    form.resetFields();
    setModalOpen(true);
  };

  const handleEdit = (type: 'continent' | 'country' | 'province' | 'city', record: any) => {
    console.log('handleEdit called:', type, record);
    setEditingId(record.id);
    setEditingType(type);
    form.setFieldsValue(record);
    setModalOpen(true);
  };

  const handleSubmit = async (values: any) => {
    console.log('handleSubmit called:', editingType, editingId, values);
    try {
      if (editingId) {
        if (editingType === 'continent') {
          await updateContinent(editingId, values);
        } else if (editingType === 'country') {
          await updateCountry(editingId, values);
        } else if (editingType === 'province') {
          await updateProvince(editingId, values);
        } else if (editingType === 'city') {
          await updateCity(editingId, values);
        }
      } else {
        if (editingType === 'continent') {
          await createContinent(values);
        } else if (editingType === 'country') {
          await createCountry(values);
        } else if (editingType === 'province') {
          await createProvince({ ...values, countryId: parentId });
        } else if (editingType === 'city') {
          if (parentId) {
            await createCity({ ...values, countryId: parentId });
          } else if (values.provinceId) {
            await createCity(values);
          }
        }
      }
      message.success(t('common.success'));
      setModalOpen(false);
      loadData();
    } catch (error) {
      console.error(error);
      message.error(t('common.error'));
    }
  };

  const handleDelete = async (type: 'continent' | 'country' | 'province' | 'city', id: string) => {
    console.log('handleDelete called:', type, id);
    try {
      if (type === 'continent') {
        await deleteContinent(id);
      } else if (type === 'country') {
        await deleteCountry(id);
      } else if (type === 'province') {
        await deleteProvince(id);
      } else if (type === 'city') {
        await deleteCity(id);
      }
      message.success(t('common.success'));
      loadData();
    } catch (error: any) {
      console.error('Delete error:', error);
      message.error(error.response?.data?.error || t('common.error'));
    }
  };

  const goToMugs = (cityId: string) => {
    navigate(`/mugs?cityId=${cityId}`);
  };

  const goToMugsByCountry = (countryId: string) => {
    navigate(`/mugs?countryId=${countryId}`);
  };

  const getContinentCountries = (continentId: string) => {
    return dataMaps.countriesByContinent.get(continentId) || [];
  };

  const getCountryProvinces = (countryId: string) => {
    return dataMaps.provincesByCountry.get(countryId) || [];
  };

  const getProvinceCities = (provinceId: string) => {
    return dataMaps.citiesByProvince.get(provinceId) || [];
  };

  const getCountryCities = (countryId: string) => {
    return dataMaps.citiesByCountry.get(countryId) || [];
  };

  const toggleExpand = (key: string) => {
    const newExpanded = new Set(expandedData);
    if (newExpanded.has(key)) {
      newExpanded.delete(key);
    } else {
      newExpanded.add(key);
    }
    setExpandedData(newExpanded);
    
    // Also update expandedKeys to expand/collapse the Tree node
    if (newExpanded.has(key)) {
      if (!expandedKeys.includes(key)) {
        setExpandedKeys([...expandedKeys, key]);
      }
    } else {
      setExpandedKeys(expandedKeys.filter(k => k !== key));
    }
  };

  const renderCountryDetail = (country: CountryData) => {
    const provinceCount = dataMaps.provinceCountByCountry.get(country.id) || 0;
    const cityCount = dataMaps.cityCountByCountry.get(country.id) || 0;
    const flagUrl = getCountryFlag(country.code);

    return (
      <div style={{ minWidth: 280, fontSize: 14 }}>
        <div style={{ marginBottom: 12 }}>
          <img src={flagUrl || ''} alt="" style={{ width: 80, height: 54, borderRadius: 6, boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }} />
        </div>
        <div style={{ borderBottom: '1px solid #f0f0f0', paddingBottom: 8, marginBottom: 8 }}>
          <div style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 4 }}>{country.nameCn}</div>
          <div style={{ color: '#666' }}>{country.nameEn}</div>
        </div>
        <div style={{ marginBottom: 8 }}>
          <span style={{ color: '#888' }}>国家代码：</span>
          <Tag>{country.code || '-'}</Tag>
        </div>
        <div style={{ marginBottom: 8 }}>
          <span style={{ color: '#888' }}>首都：</span>
          <span style={{ fontWeight: 500 }}>{country.capital || '-'}</span>
        </div>
        <div style={{ marginBottom: 8 }}>
          <span style={{ color: '#888' }}>货币：</span>
          <span style={{ fontWeight: 500 }}>{country.currency || '-'}</span>
          <span style={{ color: '#666', marginLeft: 4 }}>{country.currencyName || ''}</span>
        </div>
        <div style={{ marginBottom: 8 }}>
          <span style={{ color: '#888' }}>省份：</span>
          <Tag color="purple">{provinceCount}</Tag>
        </div>
        <div style={{ marginBottom: 8 }}>
          <span style={{ color: '#888' }}>城市：</span>
          <Tag color="cyan">{cityCount}</Tag>
        </div>
        {country.population && (
          <div style={{ marginBottom: 8 }}>
            <span style={{ color: '#888' }}>人口：</span>
            <span>{country.population.toLocaleString()}</span>
          </div>
        )}
        {country.area && (
          <div style={{ marginBottom: 8 }}>
            <span style={{ color: '#888' }}>面积：</span>
            <span>{country.area.toLocaleString()} km²</span>
          </div>
        )}
      </div>
    );
  };

  const getCountryFlag = (code?: string) => {
    if (!code) return null;
    return `https://flagcdn.com/w40/${code.toLowerCase()}.png`;
  };

  const getCountryName = (countryId?: string) => {
    if (!countryId) return '';
    const country = countries.find(c => c.id === countryId);
    return country ? `${country.nameCn || ''} ${country.nameEn || ''}`.trim() : '';
  };

  const getProvinceName = (provinceId?: string) => {
    if (!provinceId) return '';
    const province = provinces.find(p => p.id === provinceId);
    return province ? `${province.nameCn || ''} ${province.nameEn || ''}`.trim() : '';
  };

  const buildTree = (): TreeNode[] => {
    const sortedContinents = [...continents].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    
    return sortedContinents.map(continent => {
      const continentCountries = getContinentCountries(continent.id);
      const sortedCountries = [...continentCountries].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
      const countryCount = sortedCountries.length;
      const isExpanded = expandedData.has(`continent-${continent.id}`);
      
      const countryNodes: TreeNode[] = [];
      sortedCountries.forEach(country => {
        const provinceNodes: TreeNode[] = [];
        const countryProvinces = getCountryProvinces(country.id);
        const sortedProvinces = [...countryProvinces].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
        
        sortedProvinces.forEach(province => {
          const provinceCities = getProvinceCities(province.id);
          const sortedProvinceCities = [...provinceCities].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
          const displayCities = isExpanded || expandedData.has(`province-${province.id}`) 
            ? sortedProvinceCities 
            : sortedProvinceCities.slice(0, MAX_DISPLAY_ITEMS);
          
          const cityNodes = displayCities.map(city => ({
            key: `city-${city.id}`,
            title: (
              <div className="tree-node city-node">
                <span className="node-content">
                  <EnvironmentOutlined style={{ marginRight: 8, color: '#722ed1' }} />
                  {city.nameCn || city.nameEn}
                  {city.nameEn && city.nameCn ? ` (${city.nameEn})` : ''}
                  {city.hasMugReleased && <Tag color="green" style={{ marginLeft: 8 }}>有杯</Tag>}
                </span>
                <span className="tree-actions">
                  {city.hasMugReleased && (
                    <Tooltip title={t('geo.viewMugs')}>
                      <Button type="text" size="small" icon={<CoffeeOutlined style={{ color: '#fa8c16' }} />} onClick={(e) => { e.stopPropagation(); goToMugs(city.id); }} />
                    </Tooltip>
                  )}
                  {isAdmin && (
                    <>
                      <Tooltip title={t('common.edit')}>
                        <Button type="text" size="small" icon={<EditOutlined />} onClick={(e) => { e.stopPropagation(); handleEdit('city', city); }} />
                      </Tooltip>
                      <Popconfirm title={t('common.confirmDelete')} onConfirm={() => handleDelete('city', city.id)}>
                        <Button type="text" size="small" danger icon={<DeleteOutlined />} />
                      </Popconfirm>
                    </>
                  )}
                </span>
              </div>
            ),
            isLeaf: true,
            data: city
          }));

          if (provinceCities.length > MAX_DISPLAY_ITEMS && !isExpanded && !expandedData.has(`province-${province.id}`)) {
            cityNodes.push({
              key: `show-more-province-${province.id}`,
              title: (
                <Button type="link" size="small" onClick={(e) => { e.stopPropagation(); toggleExpand(`province-${province.id}`); }}>
                  + {provinceCities.length - MAX_DISPLAY_ITEMS} 更多
                </Button>
              ),
              isLeaf: true,
              data: { isShowMore: true, type: 'province', parentId: province.id } as any
            });
          }

          provinceNodes.push({
            key: `province-${province.id}`,
            title: (
              <div className="tree-node province-node">
                <span className="node-content">
                  <ApartmentOutlined style={{ marginRight: 8, color: '#52c41a' }} />
                  {province.nameCn || province.nameEn}
                  {province.nameEn && province.nameCn ? ` (${province.nameEn})` : ''}
                  <Tag color="blue" style={{ marginLeft: 8 }}>{provinceCities.length}城</Tag>
                </span>
                <span className="tree-actions">
                  {isAdmin && (
                    <>
                      <Tooltip title={t('common.add')}>
                        <Button type="text" size="small" icon={<PlusOutlined />} onClick={(e) => { e.stopPropagation(); handleAdd('city', province.id); }} />
                      </Tooltip>
                      <Tooltip title={t('common.edit')}>
                        <Button type="text" size="small" icon={<EditOutlined />} onClick={(e) => { e.stopPropagation(); handleEdit('province', province); }} />
                      </Tooltip>
                      <Popconfirm title={t('common.confirmDelete')} onConfirm={() => handleDelete('province', province.id)}>
                        <Button type="text" size="small" danger icon={<DeleteOutlined />} />
                      </Popconfirm>
                    </>
                  )}
                </span>
              </div>
            ),
            children: cityNodes.length > 0 ? cityNodes : undefined,
            data: province,
            isLeaf: cityNodes.length === 0
          });
        });

        const directCities = getCountryCities(country.id).filter(c => !c.provinceId);
        const sortedDirectCities = [...directCities].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
        
        let displayDirectCities = sortedDirectCities;
        let showMoreDirectCities = false;
        
        if (!isExpanded && !expandedData.has(`country-${country.id}`) && sortedDirectCities.length > MAX_DISPLAY_ITEMS) {
          displayDirectCities = sortedDirectCities.slice(0, MAX_DISPLAY_ITEMS);
          showMoreDirectCities = true;
        }

        const directCityNodes = displayDirectCities.map(city => ({
          key: `city-${city.id}`,
          title: (
            <div className="tree-node city-node">
              <span className="node-content">
                <EnvironmentOutlined style={{ marginRight: 8, color: '#722ed1' }} />
                {city.nameCn || city.nameEn}
                {city.nameEn && city.nameCn ? ` (${city.nameEn})` : ''}
                {city.hasMugReleased && <Tag color="green" style={{ marginLeft: 8 }}>有杯</Tag>}
              </span>
              <span className="tree-actions">
                {city.hasMugReleased && (
                  <Tooltip title={t('geo.viewMugs')}>
                    <Button type="text" size="small" icon={<CoffeeOutlined style={{ color: '#fa8c16' }} />} onClick={(e) => { e.stopPropagation(); goToMugs(city.id); }} />
                  </Tooltip>
                )}
                {isAdmin && (
                  <>
                    <Tooltip title={t('common.edit')}>
                      <Button type="text" size="small" icon={<EditOutlined />} onClick={(e) => { e.stopPropagation(); handleEdit('city', city); }} />
                    </Tooltip>
                    <Popconfirm title={t('common.confirmDelete')} onConfirm={() => handleDelete('city', city.id)}>
                      <Button type="text" size="small" danger icon={<DeleteOutlined />} />
                    </Popconfirm>
                  </>
                )}
              </span>
            </div>
          ),
          isLeaf: true,
          data: city
        }));

        if (showMoreDirectCities) {
          directCityNodes.push({
            key: `show-more-country-${country.id}`,
            title: (
              <Button type="link" size="small" onClick={(e) => { e.stopPropagation(); toggleExpand(`country-${country.id}`); }}>
                + {sortedDirectCities.length - MAX_DISPLAY_ITEMS} 更多
              </Button>
            ),
            isLeaf: true,
            data: { isShowMore: true, type: 'country', parentId: country.id } as any
          });
        }

        const allChildren = [...provinceNodes, ...directCityNodes];
        const provinceCount = dataMaps.provinceCountByCountry.get(country.id) || 0;
        const cityCount = dataMaps.cityCountByCountry.get(country.id) || 0;
        const flagUrl = getCountryFlag(country.code);
        const citiesWithMugs = cities.filter(c => c.countryId === country.id && c.hasMugReleased);
        const hasMugs = citiesWithMugs.length > 0;

        countryNodes.push({
          key: `country-${country.id}`,
          title: (
            <div className="tree-node country-node">
              <Popover 
                content={renderCountryDetail(country)}
                title={null}
                trigger="hover"
                placement="right"
                overlayStyle={{ maxWidth: 320 }}
              >
                <span className="node-content country-detail-trigger">
                  {flagUrl && <img src={flagUrl} className="geography-flag" alt="" />}
                  <GlobalOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                  <strong>{country.nameCn}</strong>
                  <span style={{ color: '#999', marginLeft: 4 }}>({country.nameEn})</span>
                  {country.code && <Tag style={{ marginLeft: 8 }}>{country.code}</Tag>}
                  {provinceCount > 0 && <Tag color="purple" style={{ marginLeft: 8 }}>{provinceCount}省</Tag>}
                  {cityCount > 0 && <Tag color="cyan" style={{ marginLeft: 4 }}>{cityCount}城</Tag>}
                  {hasMugs && <Tag color="green" style={{ marginLeft: 4 }}>{citiesWithMugs.length}有杯</Tag>}
                  {allChildren.length === 0 && <Tag color="orange" style={{ marginLeft: 8 }}>无数据</Tag>}
                </span>
              </Popover>
              <span className="tree-actions">
                {hasMugs && (
                  <Tooltip title={t('geo.viewCountryMugs')}>
                    <Button type="text" size="small" icon={<CoffeeOutlined style={{ color: '#fa8c16' }} />} onClick={(e) => { e.stopPropagation(); goToMugsByCountry(country.id); }} />
                  </Tooltip>
                )}
                {isAdmin && (
                  <>
                    <Tooltip title={t('common.add')}>
                      <Button type="text" size="small" icon={<PlusOutlined />} onClick={(e) => { e.stopPropagation(); handleAdd('province', country.id); }} />
                    </Tooltip>
                    <Tooltip title={t('common.addCity')}>
                      <Button type="text" size="small" icon={<EnvironmentOutlined />} onClick={(e) => { e.stopPropagation(); handleAdd('city', country.id); }} />
                    </Tooltip>
                    <Tooltip title={t('common.edit')}>
                      <Button type="text" size="small" icon={<EditOutlined />} onClick={(e) => { e.stopPropagation(); handleEdit('country', country); }} />
                    </Tooltip>
                    <Popconfirm title={t('common.confirmDelete')} onConfirm={() => handleDelete('country', country.id)}>
                      <Button type="text" size="small" danger icon={<DeleteOutlined />} />
                    </Popconfirm>
                  </>
                )}
              </span>
            </div>
          ),
          children: allChildren.length > 0 ? allChildren : undefined,
          data: country,
          isLeaf: allChildren.length === 0
        });
      });

      return {
        key: `continent-${continent.id}`,
        title: (
          <div className="tree-node continent-node">
            <span className="node-content">
              <GlobalOutlined style={{ marginRight: 8, color: '#fa8c16' }} />
              <strong>{continent.nameCn}</strong>
              <span style={{ color: '#999', marginLeft: 4 }}>({continent.nameEn})</span>
              <Tag style={{ marginLeft: 8 }}>{countryCount}</Tag>
            </span>
            <span className="tree-actions">
              {isAdmin && (
                <>
                  <Tooltip title={t('common.add')}>
                    <Button type="text" size="small" icon={<PlusOutlined />} onClick={(e) => { e.stopPropagation(); handleAdd('country', continent.id); }} />
                  </Tooltip>
                  <Tooltip title={t('common.edit')}>
                    <Button type="text" size="small" icon={<EditOutlined />} onClick={(e) => { e.stopPropagation(); handleEdit('continent', continent); }} />
                  </Tooltip>
                  <Popconfirm title={t('common.confirmDelete')} onConfirm={() => handleDelete('continent', continent.id)}>
                    <Button type="text" size="small" danger icon={<DeleteOutlined />} />
                  </Popconfirm>
                </>
              )}
            </span>
          </div>
        ),
        children: countryNodes,
        data: continent
      };
    });
  };

  const renderModal = () => {
    if (!editingType) return null;

    const titles: Record<string, string> = {
      continent: editingId ? t('geo.editContinent') : t('geo.addContinent'),
      country: editingId ? t('geo.editCountry') : t('geo.addCountry'),
      province: editingId ? t('geo.editProvince') : t('geo.addProvince'),
      city: editingId ? t('geo.editCity') : t('geo.addCity'),
    };

    return (
      <Modal
        title={titles[editingType]}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="nameEn" label={t('geo.nameEn')} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          
          {(editingType === 'continent' || editingType === 'country') && (
            <Form.Item name="code" label={t('geo.code')}>
              <Input maxLength={10} />
            </Form.Item>
          )}
          
          {editingType === 'country' && (
            <>
              <Form.Item name="continentId" label={t('geo.continent')} rules={[{ required: true }]}>
                <Select>
                  {continents.map(c => (
                    <Select.Option key={c.id} value={c.id}>{c.nameCn} ({c.nameEn})</Select.Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item name="capital" label={t('geo.capital')}>
                <Input />
              </Form.Item>
              <Form.Item name="currency" label={t('geo.currency')}>
                <Input />
              </Form.Item>
              <Form.Item name="currencyName" label={t('geo.currencyName')}>
                <Input />
              </Form.Item>
            </>
          )}

          {editingType === 'province' && (
            <Form.Item name="countryId" label={t('geo.country')} initialValue={parentId || undefined} rules={[{ required: true }]}>
              <Select>
                {countries.map(c => (
                  <Select.Option key={c.id} value={c.id}>{c.nameCn} ({c.nameEn})</Select.Option>
                ))}
              </Select>
            </Form.Item>
          )}

          {editingType === 'city' && (
            <>
              {!parentId && (
                <Form.Item name="provinceId" label={t('geo.province')}>
                  <Select allowClear>
                    {provinces.map(p => (
                      <Select.Option key={p.id} value={p.id}>{p.nameCn || p.nameEn}</Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              )}
              <Form.Item name="countryId" label={t('geo.country')} rules={[{ required: !parentId }]} initialValue={parentId || undefined}>
                <Select>
                  {countries.map(c => (
                    <Select.Option key={c.id} value={c.id}>{c.nameCn} ({c.nameEn})</Select.Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item name="hasMugReleased" label={t('geo.hasMugReleased')} valuePropName="checked">
                <Switch />
              </Form.Item>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="latitude" label={t('geo.latitude')}>
                    <InputNumber step={0.0001} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="longitude" label={t('geo.longitude')}>
                    <InputNumber step={0.0001} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>
            </>
          )}

          <Form.Item name="sortOrder" label={t('geo.sortOrder')} initialValue={0}>
            <InputNumber min={0} />
          </Form.Item>
        </Form>
      </Modal>
    );
  };

  const treeData = useMemo(() => buildTree(), [continents, countries, provinces, cities, expandedData]);

  const listColumns = [
    { title: t('geo.continent'), key: 'continent', render: (_: any, r: CityData) => {
      const country = countries.find(c => c.id === r.countryId);
      const continent = country ? continents.find(c => c.id === country.continentId) : null;
      return continent ? <span>{continent.nameCn} ({continent.nameEn})</span> : '-';
    }},
    { title: t('geo.country'), key: 'country', render: (_: any, r: CityData) => {
      const country = countries.find(c => c.id === r.countryId);
      return country ? <span>{country.nameCn} ({country.nameEn})</span> : '-';
    }},
    { title: t('geo.province'), key: 'province', render: (_: any, r: CityData) => {
      const province = provinces.find(p => p.id === r.provinceId);
      return province ? <span>{province.nameCn || province.nameEn}</span> : '-';
    }},
    { title: t('geo.city'), key: 'name', render: (_: any, r: CityData) => <span><strong>{r.nameCn || r.nameEn}</strong>{r.nameEn && r.nameCn ? <span style={{ color: '#999', marginLeft: 4 }}>({r.nameEn})</span> : null}</span> },
    { title: t('geo.hasMugReleased'), dataIndex: 'hasMugReleased', key: 'hasMugReleased', render: (val: boolean) => val ? <Tag color="green">{t('common.yes')}</Tag> : <Tag>{t('common.no')}</Tag> },
    { title: t('common.actions'), key: 'actions', render: (_: any, record: CityData) => (
      <Space>
        {isAdmin && (
          <>
            <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit('city', record)} />
            <Popconfirm title={t('common.confirmDelete')} onConfirm={() => handleDelete('city', record.id)}>
              <Button type="link" size="small" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          </>
        )}
      </Space>
    )}
  ];

  const provinceColumns = [
    { title: t('geo.continent'), key: 'continent', render: (_: any, r: ProvinceData) => {
      const country = countries.find(c => c.id === r.countryId);
      const continent = country ? continents.find(c => c.id === country.continentId) : null;
      return continent ? <span>{continent.nameCn} ({continent.nameEn})</span> : '-';
    }},
    { title: t('geo.country'), key: 'country', render: (_: any, r: ProvinceData) => {
      const country = countries.find(c => c.id === r.countryId);
      return country ? <span>{country.nameCn} ({country.nameEn})</span> : '-';
    }},
    { title: t('geo.province'), key: 'name', render: (_: any, r: ProvinceData) => <span><strong>{r.nameCn || r.nameEn}</strong>{r.nameEn && r.nameCn ? <span style={{ color: '#999', marginLeft: 4 }}>({r.nameEn})</span> : null}</span> },
    { title: t('geo.cityCount'), key: 'cityCount', render: (_: any, r: ProvinceData) => {
      const count = cities.filter(c => c.provinceId === r.id).length;
      return <Tag>{count}</Tag>;
    }},
    { title: t('common.actions'), key: 'actions', render: (_: any, record: ProvinceData) => (
      <Space>
        {isAdmin && (
          <>
            <Button type="link" size="small" icon={<PlusOutlined />} onClick={() => handleAdd('city', record.id)} />
            <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit('province', record)} />
            <Popconfirm title={t('common.confirmDelete')} onConfirm={() => handleDelete('province', record.id)}>
              <Button type="link" size="small" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          </>
        )}
      </Space>
    )}
  ];

  const countryColumns = [
    { title: t('geo.continent'), key: 'continent', render: (_: any, r: CountryData) => {
      const continent = continents.find(c => c.id === r.continentId);
      return continent ? <span>{continent.nameCn} ({continent.nameEn})</span> : '-';
    }},
    { title: t('geo.country'), key: 'name', render: (_: any, r: CountryData) => (
      <Popover 
        content={renderCountryDetail(r)}
        title={null}
        trigger="hover"
        placement="right"
        overlayStyle={{ maxWidth: 320 }}
      >
        <Space className="country-detail-trigger">
          {r.code && <img src={`https://flagcdn.com/w40/${r.code.toLowerCase()}.png`} alt="" style={{ width: 40, height: 27, borderRadius: 4, boxShadow: '0 2px 6px rgba(0,0,0,0.15)' }} />}
          <span><strong>{r.nameCn}</strong>{r.nameEn ? <span style={{ color: '#999', marginLeft: 4 }}>({r.nameEn})</span> : null}</span>
        </Space>
      </Popover>
    )},
    { title: t('geo.code'), dataIndex: 'code', key: 'code', width: 60 },
    { title: t('geo.capital'), dataIndex: 'capital', key: 'capital', render: (val: string) => val || '-' },
    { title: t('geo.currency'), dataIndex: 'currency', key: 'currency', render: (val: string) => val || '-' },
    { title: t('geo.cityCount'), key: 'cityCount', render: (_: any, r: CountryData) => {
      const count = dataMaps.cityCountByCountry.get(r.id) || 0;
      return <Tag color="cyan">{count}</Tag>;
    }},
    { title: t('common.actions'), key: 'actions', render: (_: any, record: CountryData) => (
      <Space>
        {isAdmin && (
          <>
            <Button type="link" size="small" icon={<PlusOutlined />} onClick={() => handleAdd('province', record.id)} />
            <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit('country', record)} />
            <Popconfirm title={t('common.confirmDelete')} onConfirm={() => handleDelete('country', record.id)}>
              <Button type="link" size="small" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          </>
        )}
      </Space>
    )}
  ];

  const continentColumns = [
    { title: t('geo.continent'), key: 'name', render: (_: any, r: ContinentData) => (
      <Space>
        <GlobalOutlined style={{ color: '#1890ff' }} />
        <span><strong>{r.nameCn}</strong>{r.nameEn ? <span style={{ color: '#999', marginLeft: 4 }}>({r.nameEn})</span> : null}</span>
      </Space>
    )},
    { title: t('geo.countryCount'), key: 'countryCount', render: (_: any, r: ContinentData) => {
      const count = countries.filter(c => c.continentId === r.id).length;
      return <Tag>{count}</Tag>;
    }},
    { title: t('geo.cityCount'), key: 'cityCount', render: (_: any, r: ContinentData) => {
      const countryIds = countries.filter(c => c.continentId === r.id).map(c => c.id);
      const count = cities.filter(c => c.countryId && countryIds.includes(c.countryId)).length;
      return <Tag>{count}</Tag>;
    }},
    { title: t('common.actions'), key: 'actions', render: (_: any, record: ContinentData) => (
      <Space>
        {isAdmin && (
          <>
            <Button type="link" size="small" icon={<PlusOutlined />} onClick={() => handleAdd('country', record.id)} />
            <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit('continent', record)} />
            <Popconfirm title={t('common.confirmDelete')} onConfirm={() => handleDelete('continent', record.id)}>
              <Button type="link" size="small" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          </>
        )}
      </Space>
    )}
  ];

  const handleTreeExpand = (keys: React.Key[]) => {
    const newKeys = keys as string[];
    const currentKeys = expandedKeys;
    const removedKeys = currentKeys.filter(k => !newKeys.includes(k));
    
    setExpandedKeys(newKeys);
    
    // When collapsing, also remove from expandedData
    if (removedKeys.length > 0) {
      const newExpandedData = new Set(expandedData);
      removedKeys.forEach(key => newExpandedData.delete(key));
      setExpandedData(newExpandedData);
    }
  };

  const renderTreeView = () => (
    treeData.length > 0 ? (
      <div className="tree-container">
        <Tree
          showIcon={false}
          defaultExpandAll={false}
          expandedKeys={expandedKeys}
          onExpand={handleTreeExpand}
          treeData={treeData}
          blockNode
        />
      </div>
    ) : (
      <Empty description={t('geo.noData')} />
    )
  );

  const renderListView = () => {
    const filteredContinents = searchText.trim() 
      ? continents.filter(c => (c.nameCn && c.nameCn.includes(searchText)) || (c.nameEn && c.nameEn.toLowerCase().includes(searchText.toLowerCase())))
      : continents;
    const filteredCountries = searchText.trim()
      ? countries.filter(c => (c.nameCn && c.nameCn.includes(searchText)) || (c.nameEn && c.nameEn.toLowerCase().includes(searchText.toLowerCase())))
      : countries;
    const filteredProvinces = searchText.trim()
      ? provinces.filter(p => (p.nameCn && p.nameCn.includes(searchText)) || (p.nameEn && p.nameEn.toLowerCase().includes(searchText.toLowerCase())))
      : provinces;
    const filteredCities = searchText.trim()
      ? cities.filter(c => (c.nameCn && c.nameCn.includes(searchText)) || (c.nameEn && c.nameEn.toLowerCase().includes(searchText.toLowerCase())))
      : cities;
    
    const paginatedContinents = filteredContinents.slice((continentPage - 1) * pageSize, continentPage * pageSize);
    const paginatedCountries = filteredCountries.slice((countryPage - 1) * pageSize, countryPage * pageSize);
    const paginatedProvinces = filteredProvinces.slice((provincePage - 1) * pageSize, provincePage * pageSize);
    const citiesWithCoords = filteredCities.filter(c => c.latitude != null && c.longitude != null);
    const paginatedCities = citiesWithCoords.slice((cityPage - 1) * pageSize, cityPage * pageSize);
    
    return (
      <div>
        <div style={{ marginBottom: 16 }}>
          <Input 
            placeholder={t('common.search')} 
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={e => { setSearchText(e.target.value); setContinentPage(1); setCountryPage(1); setProvincePage(1); setCityPage(1); }}
            allowClear
            style={{ width: 300 }}
          />
        </div>
        <Tabs
          defaultActiveKey="countries"
          items={[
            {
              key: 'continents',
              label: `${t('geo.continent')} (${filteredContinents.length})`,
              children: (
                <>
                  <Table dataSource={paginatedContinents} columns={continentColumns} rowKey="id" pagination={false} />
                  <div style={{ textAlign: 'right', marginTop: 16 }}>
                    <Pagination
                      current={continentPage}
                      pageSize={pageSize}
                      total={filteredContinents.length}
                      onChange={(page) => setContinentPage(page)}
                      showSizeChanger={false}
                      showTotal={(total) => `${t('common.total')}: ${total}`}
                    />
                  </div>
                </>
              )
            },
            {
              key: 'countries',
              label: `${t('geo.country')} (${filteredCountries.length})`,
              children: (
                <>
                  <Table dataSource={paginatedCountries} columns={countryColumns} rowKey="id" pagination={false} />
                  <div style={{ textAlign: 'right', marginTop: 16 }}>
                    <Pagination
                      current={countryPage}
                      pageSize={pageSize}
                      total={filteredCountries.length}
                      onChange={(page) => setCountryPage(page)}
                      showSizeChanger={false}
                      showTotal={(total) => `${t('common.total')}: ${total}`}
                    />
                  </div>
                </>
              )
            },
            {
              key: 'provinces',
              label: `${t('geo.province')} (${filteredProvinces.length})`,
              children: (
                <>
                  <Table dataSource={paginatedProvinces} columns={provinceColumns} rowKey="id" pagination={false} />
                  <div style={{ textAlign: 'right', marginTop: 16 }}>
                    <Pagination
                      current={provincePage}
                      pageSize={pageSize}
                      total={filteredProvinces.length}
                      onChange={(page) => setProvincePage(page)}
                      showSizeChanger={false}
                      showTotal={(total) => `${t('common.total')}: ${total}`}
                    />
                  </div>
                </>
              )
            },
            {
              key: 'cities',
              label: `${t('geo.city')} (${citiesWithCoords.length})`,
              children: (
                <>
                  <Table 
                    dataSource={paginatedCities} 
                    columns={listColumns} 
                    rowKey="id" 
                    pagination={false}
                    scroll={{ x: 'max-content' }}
                  />
                  <div style={{ textAlign: 'right', marginTop: 16 }}>
                    <Pagination
                      current={cityPage}
                      pageSize={pageSize}
                      total={citiesWithCoords.length}
                      onChange={(page) => setCityPage(page)}
                      showSizeChanger={false}
                      showTotal={(total) => `${t('common.total')}: ${total}`}
                    />
                  </div>
                </>
              )
            }
          ]}
        />
      </div>
    );
  };

const renderMapView = () => {
    const citiesWithCoords = cities.filter(c => c.latitude != null && c.longitude != null);
    const filteredCities = selectedCountry 
      ? citiesWithCoords.filter(c => c.countryId === selectedCountry)
      : citiesWithCoords;

    return (
      <div>
        <div style={{ marginBottom: 16 }}>
          <Select
            style={{ width: 300 }}
            placeholder={t('geo.selectCountry')}
            allowClear
            value={selectedCountry}
            onChange={setSelectedCountry}
            options={countries.map(c => ({
              value: c.id,
              label: `${c.nameCn || ''} ${c.nameEn || ''}`.trim()
            }))}
          />
          <span style={{ marginLeft: 16, color: '#666' }}>
            {t('common.total')}: {filteredCities.length} {t('geo.city')}
          </span>
        </div>
        <div 
          ref={mapContainerRef} 
          id="geography-map" 
          style={{ height: '600px', width: '100%', borderRadius: 8 }}
        />
      </div>
    );
  };

  return (
    <div className="geography-page">
      <Card 
        title={<span style={{ fontSize: isMobile ? 16 : 18 }}>{t('nav.geography')}</span>}
        loading={loading}
      >
        <Tabs 
          activeKey={viewMode} 
          onChange={(key) => setViewMode(key as 'tree' | 'list' | 'map')}
          items={[
            { key: 'tree', label: <span><UnorderedListOutlined /> {isMobile ? '' : t('view.tree')}</span> },
            { key: 'list', label: <span><AppstoreOutlined /> {isMobile ? '' : t('view.list')}</span> },
            { key: 'map', label: <span><GlobalOutlined /> {isMobile ? '' : t('view.map')}</span> }
          ]}
          size={isMobile ? 'small' : undefined}
        />
        {viewMode === 'tree' && renderTreeView()}
        {viewMode === 'list' && renderListView()}
        {viewMode === 'map' && renderMapView()}
      </Card>

      {renderModal()}
    </div>
  );
};

export default Geography;
