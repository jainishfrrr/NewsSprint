export const CATEGORIES = [
  { id: 'general', label: 'General', path: '/general' },
  { id: 'world', label: 'World', path: '/world' },
  { id: 'nation', label: 'Nation', path: '/nation' },
  { id: 'business', label: 'Business', path: '/business' },
  { id: 'technology', label: 'Technology', path: '/technology' },
  { id: 'sports', label: 'Sports', path: '/sports' },
  { id: 'entertainment', label: 'Entertainment', path: '/entertainment' },
  { id: 'science', label: 'Science', path: '/science' },
  { id: 'health', label: 'Health', path: '/health' },
];

export const categoryLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label || '';

export const DEFAULT_COUNTRY = 'in';

// Countries listed in the GNews top-headlines documentation.
export const COUNTRIES = `ar:Argentina,au:Australia,at:Austria,bd:Bangladesh,be:Belgium,bw:Botswana,br:Brazil,bg:Bulgaria,ca:Canada,cl:Chile,cn:China,co:Colombia,cu:Cuba,cz:Czechia,eg:Egypt,ee:Estonia,et:Ethiopia,fi:Finland,fr:France,de:Germany,gh:Ghana,gr:Greece,hk:Hong Kong,hu:Hungary,in:India,id:Indonesia,ie:Ireland,il:Israel,it:Italy,jp:Japan,ke:Kenya,lv:Latvia,lb:Lebanon,lt:Lithuania,my:Malaysia,mx:Mexico,ma:Morocco,na:Namibia,nl:Netherlands,nz:New Zealand,ng:Nigeria,no:Norway,pk:Pakistan,pe:Peru,ph:Philippines,pl:Poland,pt:Portugal,ro:Romania,ru:Russia,sa:Saudi Arabia,sn:Senegal,sg:Singapore,sk:Slovakia,si:Slovenia,za:South Africa,kr:South Korea,es:Spain,se:Sweden,ch:Switzerland,tw:Taiwan,tz:Tanzania,th:Thailand,tr:Turkey,ug:Uganda,ua:Ukraine,ae:United Arab Emirates,gb:United Kingdom,us:United States,ve:Venezuela,vn:Vietnam,zw:Zimbabwe`
  .split(',')
  .map((pair) => {
    const [code, name] = pair.split(':');
    return { code, name };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

export const countryName = (code) => COUNTRIES.find((c) => c.code === code)?.name || 'All countries';
