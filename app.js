'use strict';

const paths = {
  home:'<rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/>',
  box:'<path d="m12 3 9 5v8l-9 5-9-5V8l9-5Z"/><path d="m3 8 9 5 9-5m-9 5v8m-4.5-15.5 9 5"/>',
  receipt:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6m-6 4h6"/>',
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2m19 0v-2a4 4 0 0 0-3-3.87M16 3.1a4 4 0 0 1 0 7.8"/><circle cx="9.5" cy="7" r="4"/>',
  wallet:'<path d="M20 8V6a2 2 0 0 0-2-2H6a3 3 0 0 0 0 6h14a1 1 0 0 1 1 1v7a2 2 0 0 1-2 2H6a3 3 0 0 1-3-3V7m18 6h-4a2 2 0 0 0 0 4h4"/>',
  chart:'<path d="M3 3v18h18M8 16v-4m5 4V8m5 8V5"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="m10 3-.8 2.7-2 .9-2.5-1-2 3.5 2 1.8v2.2l-2 1.8 2 3.5 2.5-1 2 .9.8 2.7h4l.8-2.7 2-.9 2.5 1 2-3.5-2-1.8v-2.2l2-1.8-2-3.5-2.5 1-2-.9L14 3h-4Z"/>',
  store:'<path d="M3 10h18l-2-6H5l-2 6Zm1 0v10h16V10m-10 10v-6h4v6M9 4l-1 6m7-6 1 6"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18"/>',
  bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 9h18c0-1-3-2-3-9m-8 12a2 2 0 0 0 4 0"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  dollars:'<path d="M12 2v20m5-16H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  triangle:'<path d="m10.3 4.7-8 14A1.5 1.5 0 0 0 3.6 21h16.8a1.5 1.5 0 0 0 1.3-2.3l-8-14a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 4h.01"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  sofa:'<path d="M5 12V9a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M4 18h16v-5a2 2 0 0 0-4 0v1H8v-1a2 2 0 0 0-4 0v5Zm1 0v2m14-2v2"/>',
  bed:'<path d="M3 18V7m18 11v-6a2 2 0 0 0-2-2H9v6M3 16h18m-15-4h1"/>',
  table:'<path d="M3 8h18v3H3zm3 3v8m12-8v8M6 15h12"/>',
  download:'<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
  print:'<path d="M7 8V4h10v4m-10 8H4v-6h16v6h-3m-10-2h10v7H7zM17 12h.01"/>'
};
const icon = (name, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.box}</svg>`;
const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[character]);
const money = cents => new Intl.NumberFormat('es-AR', {style:'currency',currency:'ARS',minimumFractionDigits:cents % 100 ? 2 : 0,maximumFractionDigits:2}).format(cents / 100);
const compact = cents => new Intl.NumberFormat('es-AR', {notation:'compact',maximumFractionDigits:1}).format(cents / 100);
const generateId = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
const slug = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const methodNames = ['Efectivo','Transferencia','Tarjeta','Otro'];
const productTypes = ['Living','Dormitorio','Comedor','Colchones','Decoración','Otros'];
const routeList = [
  ['inicio','Inicio','home'],['stock','Inventario','box'],['ventas','Ventas y facturación','receipt'],
  ['clientes','Clientes','users'],['caja','Caja','wallet'],['reportes','Reportes','chart']
];
const settingsRoute = ['configuracion','Configuración','settings'];
const main = document.querySelector('#main');
const dialog = document.querySelector('#dialog');
const storeKey = 'coder4-muebleria-v1';
let toastTimer;
let chartPeriod = 7;
let reportPeriod = 30;
let cashPeriod = 30;
let stockFilter = 'todos';
let salesFilter = 'todas';

function day(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}

function formatDate(value, options = {day:'2-digit',month:'short',year:'numeric'}) {
  const date = new Date(value + 'T12:00:00');
  return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat('es-AR', options).format(date);
}

function emptyData(name = 'Coder4 Mueblería') {
  return {version:1,demo:false,name,nextNumber:1,products:[],clients:[],sales:[],cash:[],movements:[]};
}

function demoData() {
  const data = emptyData();
  data.demo = true;
  data.products = [
    ['p1','LIV-001','Sillón Oslo 3 cuerpos','Living',415000,265000,8,3],
    ['p2','COL-012','Somier Nube 140 × 190','Colchones',289000,178000,2,4],
    ['p3','COM-006','Mesa Lisboa 160 cm','Comedor',265000,158000,1,3],
    ['p4','DOR-008','Mesa de luz Álamo','Dormitorio',89000,51000,0,3],
    ['p5','LIV-014','Rack TV Roble','Living',176000,105000,7,2],
    ['p6','COM-003','Silla Viena','Comedor',64000,33000,18,4],
    ['p7','DOR-011','Cómoda Nórdica','Dormitorio',235000,141000,6,2],
    ['p8','COL-018','Colchón Aura 160 × 200','Colchones',318000,190000,5,2],
    ['p9','DEC-004','Espejo Arco','Decoración',73500,36500,9,2]
  ].map(([id,sku,name,category,price,cost,stock,min]) => ({id,sku,name,category,price:price*100,cost:cost*100,stock,min,archived:false}));
  data.clients = [
    {id:'c1',name:'Lucía Fernández',phone:'',email:'',notes:''},
    {id:'c2',name:'Martín Rojas',phone:'',email:'',notes:''},
    {id:'c3',name:'Camila Torres',phone:'',email:'',notes:''},
    {id:'c4',name:'Julián Moreno',phone:'',email:'',notes:''}
  ];
  const examples = [[-6,5,2,2],[-5,7,1,1],[-4,0,1,0],[-4,8,1,3],[-3,2,1,1],[-2,1,2,0],[-2,5,1,2],[-1,4,1,2],[-1,8,1,3],[0,6,1,1],[0,0,1,0],[0,5,4,2]];
  data.sales = examples.map(([offset,index,qty,clientIndex], i) => {
    const product = data.products[index];
    const client = data.clients[clientIndex];
    const date = day(offset);
    const pending = i === 7 || i === 10;
    return {id:'s' + i,number:i+1,date,clientId:client.id,client:client.name,items:[{productId:product.id,name:product.name,sku:product.sku,price:product.price,cost:product.cost,qty}],method:pending?'':methodNames[i%3],paidDate:pending?'':date,cancelDate:''};
  });
  data.nextNumber = data.sales.length + 1;
  data.cash = [{id:'m1',date:day(-3),type:'egreso',name:'Flete de mercadería',amount:4800000,method:'Transferencia'}];
  return data;
}

function readData() {
  const saved = localStorage.getItem(storeKey);
  return saved ? JSON.parse(saved) : demoData();
}

let state;
try {
  state = readData();
} catch {
  state = emptyData();
}

function update(change) {
  const commit = () => {
    const data = readData();
    change(data);
    localStorage.setItem(storeKey, JSON.stringify(data));
    state = data;
  };
  return navigator.locks ? navigator.locks.request(storeKey,commit) : Promise.resolve().then(commit);
}

const total = sale => sale.items.reduce((value,item) => value + item.price*item.qty,0);
const costOf = sale => sale.items.reduce((value,item) => value + item.cost*item.qty,0);
const productIcon = category => ({Living:'sofa',Dormitorio:'bed',Colchones:'bed',Comedor:'table'})[category] || 'box';
const activeProducts = data => data.products.filter(product => !product.archived);
const lowStock = data => activeProducts(data).filter(product => product.stock <= product.min).sort((a,b) => a.stock-b.stock);
const recentSales = data => [...data.sales].reverse();
const activeSales = data => data.sales.filter(sale => !sale.cancelDate);
const within = (date,days) => date >= day(1-days) && date <= day();
const numberLabel = sale => 'V-' + String(sale.number).padStart(4,'0');
const badge = (label, type='') => `<span class="badge ${type}">${esc(label)}</span>`;
const saleBadge = sale => sale.cancelDate ? badge('Anulada','red') : sale.paidDate ? badge('Cobrada','green') : badge('Pendiente','orange');
const stockBadge = product => product.archived ? badge('Archivado') : !product.stock ? badge('Sin stock','red') : product.stock <= product.min ? badge('Stock bajo','orange') : badge('Disponible','green');
const button = (action, label, iconName='', kind='', id='') => `<button type="button" class="button ${kind}" data-action="${action}"${id ? ` data-id="${esc(id)}"` : ''}>${iconName ? icon(iconName,15) : ''}${esc(label)}</button>`;
const smallLink = (route,label) => `<a class="text-button" href="#${route}">${label} ${icon('arrow',14)}</a>`;
const heading = (title,sub,extra='') => `<div class="page-heading"><div><h1>${title}</h1><p>${sub}</p></div>${extra}</div>`;
const panelHeader = (title,sub,extra='') => `<div class="panel-header"><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${extra}</div>`;
const empty = message => `<p class="empty">${message}</p>`;

function periodSelect(id,value,options=[7,30,90]) {
  return `<select class="select" id="${id}" aria-label="Período">${options.map(n => `<option value="${n}" ${n===value?'selected':''}>Últimos ${n} días</option>`).join('')}</select>`;
}

function navLink([route, label, name], current) {
  const active = route === current;
  return `<a href="#${route}" class="nav-link${active?' active':''}"${active?' aria-current="page"':''}>${icon(name,17)}<span>${label}</span>${active?'<span class="active-mark"></span>':''}</a>`;
}

function metric(label,value,note,name,color='',warn=false) {
  return `<article class="metric"><div class="metric-top"><span class="metric-icon ${color}">${icon(name,16)}</span>${label}</div><strong class="metric-value">${value}</strong><p class="metric-note${warn?' attention':''}">${note}</p></article>`;
}

function barChart(data,period) {
  const groupSize = period === 7 ? 1 : 5;
  const groups = Array.from({length:period/groupSize},(_,index) => {
    const start = day(1-period+index*groupSize);
    const end = day(1-period+index*groupSize+groupSize-1);
    const label = formatDate(start,period===7 ? {weekday:'short'} : {day:'2-digit',month:'2-digit'}).replace('.','');
    const value = activeSales(data).filter(sale => sale.date >= start && sale.date <= end).reduce((sum,sale) => sum+total(sale),0);
    return {start,end,label,value};
  });
  const largest = Math.max(...groups.map(group => group.value),0);
  const quantum = largest ? 10 ** Math.floor(Math.log10(largest / 4)) : 2500000;
  const step = Math.ceil(largest/4/quantum || 1)*quantum;
  const max = step*4;
  return `<div class="chart" style="--bars:${groups.length}" role="group" aria-label="Gráfico de ventas en pesos">
    <div class="chart-axis" aria-hidden="true">${[4,3,2,1,0].map(index=>`<span>$ ${compact(index*step)}</span>`).join('')}</div>
    <div class="chart-area">${groups.map((group,index)=>`<div role="img" aria-label="${esc(group.label + ': ' + money(group.value))}" title="${esc(formatDate(group.start) + (group.end===group.start?'':' al '+formatDate(group.end)) + ' · ' + money(group.value))}" class="bar ${index===groups.length-1?'latest':''}" style="--height:${group.value/max*100}%"></div>`).join('')}</div>
    <div class="chart-labels" aria-hidden="true">${groups.map(group=>`<span>${esc(group.label)}</span>`).join('')}</div>
  </div>`;
}

function alertRows(products) {
  if (!products.length) return empty('No hay productos por debajo del mínimo.');
  return products.map(product=>`<div class="alert-row"><span class="alert-icon">${icon(productIcon(product.category),16)}</span><div><strong>${esc(product.name)}</strong><small>${esc(product.sku)} · Mínimo ${product.min}</small></div>${product.stock?badge(product.stock+' en stock','orange'):badge('Sin stock','red')}</div>`).join('');
}

function table(headers,rows) {
  const labels = headers.map(label=>`<th scope="col" role="columnheader">${esc(label)}</th>`).join('');
  const body = rows.map(row=>{
    const cells = row.map((value,index)=>`<td role="cell"><span class="cell-label" aria-hidden="true">${esc(headers[index])}</span><div class="cell-value">${value}</div></td>`).join('');
    return `<tr role="row">${cells}</tr>`;
  }).join('');
  return `<div class="table-wrap"><table class="data-table" role="table"><thead role="rowgroup"><tr role="row">${labels}</tr></thead><tbody role="rowgroup">${body}</tbody></table></div>`;
}

function salesTable(sales) {
  if (!sales.length) return empty('No hay ventas para mostrar.');
  return table(['Venta','Cliente','Fecha','Total','Estado','Acciones'],sales.map(sale=>[
    `<strong>${numberLabel(sale)}</strong>`,esc(sale.client),formatDate(sale.date),
    `<strong class="money">${money(total(sale))}</strong>`,saleBadge(sale),button('receipt','Ver detalle','','',sale.id)
  ]));
}

function dashboard() {
  const month = day().slice(0,7);
  const sold = activeSales(state).filter(sale => sale.date.startsWith(month));
  const products = activeProducts(state);
  const alerts = lowStock(state);
  const dateLabel = formatDate(day(),{day:'numeric',month:'long',year:'numeric'});
  return heading('Panel general','Resumen de ventas, inventario y actividad del local.',`<span class="date-chip">${icon('calendar',15)}${dateLabel}</span>`) +
    `<section class="hero"><div class="hero-content"><div class="hero-kicker">${state.demo?'ESPACIO DE DEMOSTRACIÓN':esc(state.name.toUpperCase())}</div><h2>Gestioná tu mueblería</h2><p>Registrá tus ventas y mantené el control del stock.</p><div class="actions">${button('sale','Nueva venta','plus','primary')}<a class="button secondary-dark" href="#stock">${icon('box',15)} Ver inventario</a></div></div></section>
    <div class="metrics">
      ${metric('Ventas del mes',money(sold.reduce((sum,sale)=>sum+total(sale),0)),'Importe vendido','dollars')}
      ${metric('Operaciones',sold.length,'Ventas registradas este mes','receipt','green')}
      ${metric('Productos activos',products.length,products.reduce((sum,product)=>sum+product.stock,0)+' unidades en stock','box','sand')}
      ${metric('Alertas de stock',alerts.length,'Productos en el mínimo o por debajo','triangle','yellow',alerts.length>0)}
    </div>
    <div class="dashboard-grid">
      <section class="panel">${panelHeader('Evolución de ventas','Importe de las ventas por fecha',periodSelect('chart-period',chartPeriod,[7,30]))}${barChart(state,chartPeriod)}</section>
      <section class="panel">${panelHeader('Stock bajo','Productos que requieren reposición',badge(alerts.length+' alertas',alerts.length?'orange':'green'))}<div class="alert-list">${alertRows(alerts.slice(0,3))}</div><div class="alert-footer"><button class="text-button" data-action="alerts">Ver alertas de stock ${icon('arrow',14)}</button></div></section>
    </div>
    <section class="panel">${panelHeader('Ventas recientes','Últimas operaciones registradas',smallLink('ventas','Ver todas'))}${salesTable(recentSales(state).slice(0,5))}</section>`;
}

function searchBox(id,label,placeholder) {
  return `<label class="search">${icon('search',16)}<input class="input" type="search" id="${id}" aria-label="${label}" placeholder="${placeholder}"></label>`;
}

function inventory() {
  return heading('Inventario','Administrá tus productos, precios y existencias.',button('product','Nuevo producto','plus','primary'))+
    `<section class="panel"><div class="toolbar">${searchBox('stock-search','Buscar productos','Buscar por producto o SKU')}<select class="select" id="stock-filter" aria-label="Estado de stock"><option value="todos">Productos activos</option><option value="bajo">Stock bajo</option><option value="agotado">Sin stock</option><option value="archivado">Archivados</option></select>${button('stock-export','Exportar CSV','download')}</div><div id="stock-results"></div></section>
    <section class="panel section-gap">${panelHeader('Movimientos de stock','Últimos ajustes, ventas y devoluciones por anulación')}${movementTable()}</section>`;
}

function stockTable() {
  const query = slug(document.querySelector('#stock-search')?.value.trim());
  const products = state.products.filter(product => {
    if (stockFilter === 'archivado' ? !product.archived : product.archived) return false;
    if (stockFilter === 'bajo' && product.stock > product.min) return false;
    if (stockFilter === 'agotado' && product.stock !== 0) return false;
    return slug([product.sku,product.name,product.category].join(' ')).includes(query);
  });
  if (!products.length) return empty('No se encontraron productos.');
  return table(['Producto','Categoría','Precio','Costo','Stock / mínimo','Estado','Acciones'],products.map(product=>[
    `<strong>${esc(product.name)}</strong><small>${esc(product.sku)}</small>`,esc(product.category),money(product.price),money(product.cost),
    `<strong>${product.stock}</strong> / ${product.min}`,stockBadge(product),
    `<div class="table-actions">${product.archived ? button('restore-product','Reactivar','','',product.id) : button('product','Editar','','',product.id)+button('adjust','Ajustar','','',product.id)}</div>`
  ]));
}

function movementTable() {
  if (!state.movements.length) return empty('Los movimientos aparecerán cuando registres cambios de stock.');
  return table(['Fecha','Producto','Cantidad','Motivo'],state.movements.slice(-12).reverse().map(item=>[
    formatDate(item.date),esc(item.product),`${item.qty>0?'+':''}${item.qty}`,esc(item.reason)
  ]));
}

function salesPage() {
  return heading('Ventas y facturación','Registrá ventas, cobros y comprobantes internos.',button('sale','Nueva venta','plus','primary'))+
    `<section class="panel"><div class="toolbar">${searchBox('sale-search','Buscar ventas','Buscar por cliente o número')}<select class="select" id="sales-filter" aria-label="Estado de la venta"><option value="todas">Todos los estados</option><option value="cobrada">Cobradas</option><option value="pendiente">Pendientes</option><option value="anulada">Anuladas</option></select>${button('sales-export','Exportar CSV','download')}</div><div id="sale-results"></div></section>`;
}

function saleResults() {
  const query = slug(document.querySelector('#sale-search')?.value.trim());
  return salesTable(recentSales(state).filter(sale=>{
    const status = sale.cancelDate?'anulada':sale.paidDate?'cobrada':'pendiente';
    return (salesFilter==='todas'||salesFilter===status) && slug(numberLabel(sale)+' '+sale.client).includes(query);
  }));
}

function clientsPage() {
  return heading('Clientes','Consultá contactos, historial de ventas y saldos pendientes.',button('client','Nuevo cliente','plus','primary'))+
    `<section class="panel"><div class="toolbar">${searchBox('client-search','Buscar clientes','Buscar por nombre o teléfono')}</div><div id="client-results"></div></section>`;
}

function clientResults() {
  const query = slug(document.querySelector('#client-search')?.value.trim());
  const clients = state.clients.filter(client=>slug(client.name+' '+client.phone+' '+client.email).includes(query));
  if (!clients.length) return empty('No se encontraron clientes.');
  return table(['Cliente','Teléfono','Email','Saldo pendiente','Acciones'],clients.map(client=>{
    const debt = activeSales(state).filter(sale=>sale.clientId===client.id&&!sale.paidDate).reduce((sum,sale)=>sum+total(sale),0);
    return [`<strong>${esc(client.name)}</strong>`,esc(client.phone)||'—',esc(client.email)||'—',money(debt),
      `<div class="table-actions">${button('client-detail','Historial','','',client.id)}${button('client','Editar','','',client.id)}</div>`];
  }));
}

function cashEvents(data) {
  const events = [...data.cash];
  data.sales.filter(sale=>sale.paidDate).forEach(sale=>{
    events.push({date:sale.paidDate,type:'ingreso',name:'Cobro '+numberLabel(sale),amount:total(sale),method:sale.method});
    if (sale.cancelDate) events.push({date:sale.cancelDate,type:'egreso',name:'Reintegro '+numberLabel(sale),amount:total(sale),method:sale.method});
  });
  return events.sort((a,b)=>b.date.localeCompare(a.date));
}

function cashPage() {
  const events = cashEvents(state).filter(event=>within(event.date,cashPeriod));
  const sum = type => events.filter(event=>event.type===type).reduce((acc,event)=>acc+event.amount,0);
  const net = sum('ingreso')-sum('egreso');
  const cashNet = events.filter(event=>event.method==='Efectivo').reduce((acc,event)=>acc+event.amount*(event.type==='ingreso'?1:-1),0);
  return heading('Caja','Controlá cobros, reintegros, ingresos y gastos.',button('cash','Nuevo movimiento','plus','primary'))+
    `<div class="metrics">${metric('Ingresos',money(sum('ingreso')),'Todos los medios','wallet','green')}${metric('Egresos',money(sum('egreso')),'Pagos y reintegros','dollars','sand')}${metric('Flujo neto',money(net),'Ingresos menos egresos','chart')}${metric('Flujo en efectivo',money(cashNet),'Solo efectivo en el período','dollars','yellow')}</div>
    <section class="panel">${panelHeader('Movimientos de caja','Ordenados por fecha',periodSelect('cash-period',cashPeriod))}
    ${events.length?table(['Concepto','Fecha','Medio','Tipo','Importe'],events.map(event=>[
      esc(event.name),formatDate(event.date),esc(event.method),event.type==='ingreso'?badge('Ingreso','green'):badge('Egreso','orange'),
      `<strong class="money">${event.type==='egreso'?'−':'+'}${money(event.amount)}</strong>`
    ])):empty('No hay movimientos de caja en este período.')}</section>`;
}

function reportsPage() {
  const sold = activeSales(state).filter(sale=>within(sale.date,reportPeriod));
  const revenue = sold.reduce((sum,sale)=>sum+total(sale),0);
  const margin = sold.reduce((sum,sale)=>sum+total(sale)-costOf(sale),0);
  const debt = sold.filter(sale=>!sale.paidDate).reduce((sum,sale)=>sum+total(sale),0);
  const inventoryValue = activeProducts(state).reduce((sum,product)=>sum+product.stock*product.cost,0);
  const byProduct = new Map();
  sold.flatMap(sale=>sale.items).forEach(item=>{
    const current = byProduct.get(item.productId) || {name:item.name,qty:0,revenue:0,margin:0};
    current.qty+=item.qty;
    current.revenue+=item.qty*item.price;
    current.margin+=item.qty*(item.price-item.cost);
    byProduct.set(item.productId,current);
  });
  const items = [...byProduct.values()].sort((a,b)=>b.qty-a.qty);
  return heading('Reportes','Revisá ingresos por ventas, margen y rotación de productos.',periodSelect('report-period',reportPeriod))+
    `<div class="metrics">${metric('Importe vendido',money(revenue),sold.length+' operaciones en el período','receipt')}${metric('Margen bruto estimado',money(margin),'Ventas menos costo registrado','chart','green')}${metric('Pendiente de cobro',money(debt),'Ventas del período por cobrar','wallet','yellow')}${metric('Inventario al costo',money(inventoryValue),'Valor del stock actual','box','sand')}</div>
    <section class="panel">${panelHeader('Productos más vendidos','Ordenados por unidades vendidas',button('sales-export','Exportar ventas','download'))}${items.length?table(['Producto','Unidades','Importe vendido','Margen bruto'],items.map(item=>[
      `<strong>${esc(item.name)}</strong>`,item.qty,money(item.revenue),money(item.margin)
    ])):empty('Todavía no hay ventas en este período.')}</section>`;
}

function settings() {
  return heading('Configuración','Personalizá el local y administrá tus datos.')+
    `<div class="content-grid"><section class="panel">${panelHeader('Datos del negocio','Se muestran en los comprobantes internos.')}<div class="setting-body">
    <p><strong>Nombre:</strong> ${esc(state.name)}<br><strong>Moneda:</strong> pesos argentinos (ARS)</p>${button('business','Editar nombre')}</div></section>
    <section class="panel">${panelHeader('Copias de seguridad','Los datos se guardan en este navegador.')}<div class="setting-body"><p>Descargá una copia JSON para restaurar tus datos o llevarlos a otra computadora.</p><div class="actions">${button('backup','Descargar copia','download')}${button('restore-backup','Restaurar copia')}</div></div></section>
    ${location.protocol==='file:'?'':`<section class="panel">${panelHeader('Versión local','Usá el sistema desde un archivo en tu computadora.')}<div class="setting-body"><p>Para llevarte los datos actuales, descargá también la copia de seguridad y restaurala en la versión local.</p><a class="button" href="coder4-local.html" download>${icon('download',15)} Descargar versión local</a></div></section>`}
    ${state.demo?`<section class="panel">${panelHeader('Datos de demostración','El inventario y las operaciones iniciales son ejemplos.')}<div class="setting-body"><p>Podés probar el sistema con estos datos o empezar con una base vacía.</p>${button('clear-demo','Empezar desde cero','','danger')}</div></section>`:''}</div>`;
}

const views = {inicio:dashboard,stock:inventory,ventas:salesPage,clientes:clientsPage,caja:cashPage,reportes:reportsPage,configuracion:settings};
function route() {
  const key = location.hash.slice(1);
  return Object.hasOwn(views,key)?key:'inicio';
}

function render() {
  const current = route();
  const [,label] = [...routeList,settingsRoute].find(entry=>entry[0]===current);
  document.querySelector('#nav').innerHTML = '<p class="nav-caption">Administración</p>'+routeList.map(item=>navLink(item,current)).join('');
  document.querySelector('#settings-nav').innerHTML = navLink(settingsRoute,current);
  document.querySelector('#crumb-page').textContent = label;
  document.querySelector('#crumb-icon').innerHTML = icon('store',16);
  document.querySelector('#workspace-icon').innerHTML = icon('store',17);
  document.querySelector('#menu-toggle').innerHTML = icon('menu',18);
  const bell = document.querySelector('.bell');
  bell.innerHTML = icon('bell',17);
  bell.classList.toggle('has-alert',lowStock(state).length>0);
  main.innerHTML = views[current]();
  if (current === 'stock') {
    document.querySelector('#stock-filter').value=stockFilter;
    document.querySelector('#stock-results').innerHTML=stockTable();
  }
  if (current === 'ventas') {
    document.querySelector('#sales-filter').value=salesFilter;
    document.querySelector('#sale-results').innerHTML=saleResults();
  }
  if (current === 'clientes') document.querySelector('#client-results').innerHTML=clientResults();
}

function showDialog(title,body,{submit='',footer='',wide=false}={}) {
  dialog.classList.toggle('wide',wide);
  const content = `<div class="dialog-head"><h2 id="dialog-title">${esc(title)}</h2><button class="icon-button" type="button" data-action="close" aria-label="Cerrar">${icon('close',17)}</button></div>
    <div class="dialog-body">${body}<p class="error" role="alert" hidden></p></div>
    <div class="dialog-footer">${footer}${submit?`<button type="button" class="button" data-action="close">Cancelar</button><button type="submit" class="button primary">${esc(submit)}</button>`:''}</div>`;
  dialog.innerHTML = submit ? `<form>${content}</form>` : content;
  if (!dialog.open) dialog.showModal();
  return dialog.querySelector('form');
}

function formError(message) {
  const error = dialog.querySelector('.error');
  if (!error) return notify(message);
  error.textContent = message;
  error.hidden = false;
}

function onSubmit(form, callback, success, after) {
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    const data = new FormData(form);
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    try {
      const result = await callback(data);
      dialog.close();
      render();
      if (success) notify(success);
      if (after) after(result);
    } catch (error) {
      formError(error.message || 'No se pudo guardar el cambio.');
    } finally {
      submit.disabled = false;
    }
  });
}

function notify(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toast.textContent='',3500);
}

function field(label,name,value='',attrs='',wide=false) {
  return `<label class="field${wide?' full':''}">${label}<input class="input" name="${name}" value="${esc(value)}" ${attrs}></label>`;
}

function selectField(label,name,options) {
  return `<label class="field">${label}<select class="select" name="${name}" required>${options}</select></label>`;
}

function options(values,current='') {
  return values.map(value=>`<option value="${esc(value)}"${value===current?' selected':''}>${esc(value)}</option>`).join('');
}

function textField(label,name,value='',max=300) {
  return `<label class="field full">${label}<textarea class="input" name="${name}" maxlength="${max}" rows="2">${esc(value)}</textarea></label>`;
}

function requiredText(data,key,label) {
  const value = String(data.get(key) || '').trim();
  if (!value) throw new Error('Completá ' + label + '.');
  return value;
}

function amount(data,key) {
  const value = Math.round(Number(data.get(key))*100);
  if (!Number.isSafeInteger(value) || value<0 || value>100000000000) throw new Error('Ingresá un importe válido.');
  return value;
}

function addMovement(data,product,qty,reason) {
  if (qty) data.movements.push({id:generateId(),date:day(),product:product.name,qty,reason});
}

function productForm(id) {
  const product = state.products.find(item=>item.id===id);
  if (product?.archived) return;
  const price = product ? product.price/100 : '';
  const cost = product ? product.cost/100 : '';
  const form = showDialog(product?'Editar producto':'Nuevo producto',`<div class="form-grid">
    ${field('Nombre del producto','name',product?.name,'required maxlength="80"',true)}
    ${field('Código / SKU','sku',product?.sku,'required maxlength="32"')}
    ${selectField('Categoría','category',options(productTypes,product?.category))}
    ${field('Precio de venta','price',price,'required type="number" min="0" max="1000000000" step="0.01"')}
    ${field('Costo unitario','cost',cost,'required type="number" min="0" max="1000000000" step="0.01"')}
    ${product?'':field('Stock inicial','stock',0,'required type="number" min="0" max="999999" step="1"')}
    ${field('Stock mínimo','min',product?.min??2,'required type="number" min="0" max="999999" step="1"')}
    </div>${product?'<p style="margin-top:12px">Usá «Ajustar» para registrar cambios de stock.</p>':''}`,
    {submit:product?'Guardar cambios':'Crear producto',footer:product&&!product.stock?button('archive-product','Archivar','','danger',product.id):''});
  onSubmit(form,data=>update(next=>{
    const current = next.products.find(item=>item.id===id);
    if (id && (!current||current.archived)) throw new Error('El producto ya no está activo.');
    const sku = requiredText(data,'sku','el código').toUpperCase();
    if (next.products.some(item=>item.sku.toUpperCase()===sku&&item.id!==id)) throw new Error('Ese código ya está registrado.');
    const values = {sku,name:requiredText(data,'name','el nombre'),category:data.get('category'),price:amount(data,'price'),cost:amount(data,'cost'),min:Number(data.get('min'))};
    if (current) Object.assign(current,values);
    else {
      const newProduct = {...values,id:generateId(),stock:Number(data.get('stock')),archived:false};
      next.products.push(newProduct);
      addMovement(next,newProduct,newProduct.stock,'Stock inicial');
    }
  }),'Producto guardado.');
}

function adjustForm(id) {
  const product = state.products.find(item=>item.id===id);
  if (!product || product.archived) return;
  const form = showDialog('Ajustar stock',`<div class="form-grid">
    <p class="full"><strong>${esc(product.name)}</strong> · Stock actual: ${product.stock}</p>
    ${selectField('Tipo de ajuste','direction',options(['Entrada','Salida','Nuevo total']))}
    ${field('Cantidad','qty','','required type="number" min="0" max="999999" step="1"')}
    ${field('Motivo','reason','','required maxlength="100" placeholder="Ej.: reposición de proveedor"',true)}
  </div>`,{submit:'Registrar ajuste'});
  onSubmit(form,data=>update(next=>{
    const current = next.products.find(item=>item.id===id);
    if (!current||current.archived) throw new Error('El producto ya no está activo.');
    const qty = Number(data.get('qty'));
    const direction = data.get('direction');
    const delta = direction==='Entrada'?qty:direction==='Salida'?-qty:qty-current.stock;
    if (!delta) throw new Error('Indicá un cambio de stock.');
    if (current.stock+delta<0) throw new Error('La salida supera el stock disponible.');
    const reason = requiredText(data,'reason','el motivo');
    current.stock += delta;
    addMovement(next,current,delta,reason);
  }),'Stock actualizado.');
}

function archiveForm(id,archived) {
  const form = showDialog(archived?'Archivar producto':'Reactivar producto',`<p>${archived?'El producto quedará en el historial y se podrá reactivar desde Inventario.':'El producto volverá al inventario activo.'}</p>`,{submit:archived?'Archivar':'Reactivar'});
  onSubmit(form,()=>update(next=>{
    const product = next.products.find(item=>item.id===id);
    if (!product || (archived&&product.stock)) throw new Error('El producto debe tener stock cero para archivarse.');
    product.archived = archived;
  }),archived?'Producto archivado.':'Producto reactivado.');
}

function saleForm() {
  const available = activeProducts(state).filter(item=>item.stock>0);
  if (!available.length) {
    showDialog('Nueva venta','<p>Cargá al menos un producto con stock disponible para registrar una venta.</p>',{footer:'<a class="button primary" data-action="go-stock" href="#stock">Ir a inventario</a>'});
    return;
  }
  const form = showDialog('Nueva venta',`<div class="form-grid">
    ${selectField('Cliente','client','<option value="publico">Consumidor final</option>'+state.clients.map(client=>`<option value="${esc(client.id)}">${esc(client.name)}</option>`).join(''))}
    ${selectField('Condición de cobro','method',options([...methodNames,'Pendiente']))}
    <div class="field full"><span>Productos y cantidades</span><div class="sale-lines"></div><div>${button('add-line','Agregar producto','plus')}</div><div class="sale-total"><span>Total</span><output id="sale-total">${money(0)}</output></div></div>
  </div>`,{submit:'Registrar venta',wide:true});
  const productOptions='<option value="">Elegí un producto</option>'+available.map(item=>`<option value="${esc(item.id)}">${esc(item.name)} · ${item.stock} disp.</option>`).join('');
  const lines = form.querySelector('.sale-lines');
  const addLine = () => {
    const line = document.createElement('div');
    line.className='sale-line';
    line.innerHTML=`<select name="product" class="select" aria-label="Producto" required>${productOptions}</select>
      <input class="input" name="qty" aria-label="Cantidad" type="number" min="1" max="999999" step="1" value="1" required>
      <output>${money(0)}</output><button type="button" class="icon-button" data-action="remove-line" aria-label="Quitar producto">${icon('close',15)}</button>`;
    lines.append(line);
    lines.querySelectorAll('[data-action="remove-line"]').forEach(item=>item.disabled=lines.children.length===1);
  };
  const updateTotals = () => {
    let sum = 0;
    for (const line of lines.children) {
      const item = available.find(product=>product.id===line.querySelector('select').value);
      const qty = Number(line.querySelector('input').value);
      const subtotal = (item?.price||0)*Math.max(0,qty);
      line.querySelector('output').textContent=money(subtotal);
      sum+=subtotal;
    }
    form.querySelector('#sale-total').textContent=money(sum);
    lines.querySelectorAll('[data-action="remove-line"]').forEach(item=>item.disabled=lines.children.length===1);
  };
  form.addEventListener('input',updateTotals);
  form.addEventListener('click',event=>{
    const action = event.target.closest('[data-action]');
    if (action?.dataset.action==='add-line') {
      addLine();
      lines.lastElementChild.querySelector('select').focus();
    }
    if (action?.dataset.action==='remove-line'&&lines.children.length>1) {
      action.closest('.sale-line').remove();
      updateTotals();
    }
  });
  addLine();
  onSubmit(form,async data=>{
    const id = generateId();
    await update(next=>{
      const requested = new Map();
      const qty = data.getAll('qty');
      data.getAll('product').forEach((key,index)=>requested.set(key,(requested.get(key)||0)+Number(qty[index])));
      const items = [...requested].map(([key,count])=>{
        const current = next.products.find(product=>product.id===key&&!product.archived);
        const original = available.find(product=>product.id===key);
        if (!current || !Number.isSafeInteger(count)||count<1||current.stock<count) throw new Error('Stock insuficiente: '+(current?.name||original?.name||'producto').replace(/[.]$/,'')+'.');
        if (current.price!==original?.price) throw new Error('Cambió el precio de '+current.name+'. Abrí una venta nueva para ver el valor actualizado.');
        return {productId:key,name:current.name,sku:current.sku,price:current.price,cost:current.cost,qty:count};
      });
      if (!items.length) throw new Error('Agregá al menos un producto.');
      const orderTotal = items.reduce((sum,item)=>sum+item.qty*item.price,0);
      if (!Number.isSafeInteger(orderTotal)) throw new Error('El total supera el importe admitido.');
      const clientId = data.get('client')==='publico'?'':data.get('client');
      const client = next.clients.find(item=>item.id===clientId);
      if (clientId&&!client) throw new Error('El cliente ya no está disponible.');
      const method = data.get('method');
      if (!clientId && method==='Pendiente') throw new Error('Seleccioná un cliente para dejar la venta pendiente.');
      const sale = {id,number:next.nextNumber++,date:day(),clientId,client:client?.name||'Consumidor final',items,method:method==='Pendiente'?'':method,paidDate:method==='Pendiente'?'':day(),cancelDate:''};
      next.sales.push(sale);
      items.forEach(item=>{
        const product = next.products.find(entry=>entry.id===item.productId);
        product.stock-=item.qty;
        addMovement(next,product,-item.qty,'Venta '+numberLabel(sale));
      });
    });
    return id;
  },'Venta registrada.',receiptDialog);
}

function receiptBody(sale) {
  return `<div class="receipt-info"><strong>${esc(state.name)}</strong><p>${numberLabel(sale)} · ${formatDate(sale.date)}</p>
    <p>Cliente: ${esc(sale.client)}<br>Medio de pago: ${esc(sale.method)||'Pendiente'}</p>
    <p>Comprobante interno sin validez fiscal. ${sale.cancelDate?'Venta anulada el '+formatDate(sale.cancelDate)+'.':sale.paidDate?'Venta cobrada el '+formatDate(sale.paidDate)+'.':'Venta pendiente de cobro.'}</p></div>
    <table class="receipt-table"><thead><tr><th>Producto</th><th>Unidades</th><th>Precio</th><th>Subtotal</th></tr></thead><tbody>
    ${sale.items.map(item=>`<tr><td>${esc(item.name)}<small>${esc(item.sku)}</small></td><td>${item.qty}</td><td>${money(item.price)}</td><td>${money(item.qty*item.price)}</td></tr>`).join('')}</tbody></table>
    <div class="sale-total"><span>Total</span><strong>${money(total(sale))}</strong></div>`;
}

function receiptDialog(id) {
  const sale = state.sales.find(entry=>entry.id===id);
  if (!sale) return;
  const footer = `<div class="actions">${sale.cancelDate?'':button('void-sale','Anular venta','','danger',id)}
    ${button('print','Imprimir','print','',id)}${sale.cancelDate||sale.paidDate?'':button('collect','Registrar cobro','','primary',id)}</div>`;
  showDialog('Venta '+numberLabel(sale),receiptBody(sale),{wide:true,footer});
}

function collectForm(id) {
  const sale = state.sales.find(entry=>entry.id===id);
  if (!sale||sale.cancelDate||sale.paidDate) return;
  const form = showDialog('Registrar cobro',`<div class="form-grid"><p class="full">${numberLabel(sale)} · ${esc(sale.client)} · ${money(total(sale))}</p>
    ${selectField('Medio de pago','method',options(methodNames))}</div>`,{submit:'Confirmar cobro'});
  onSubmit(form,data=>update(next=>{
    const current = next.sales.find(entry=>entry.id===id);
    if (!current||current.paidDate||current.cancelDate) throw new Error('La venta ya no está pendiente.');
    current.method=data.get('method');
    current.paidDate=day();
  }),'Cobro registrado.',()=>receiptDialog(id));
}

function voidSaleForm(id) {
  const sale = state.sales.find(entry=>entry.id===id);
  if (!sale||sale.cancelDate) return;
  const form = showDialog('Anular venta '+numberLabel(sale),`<p>Se repondrán los productos en el inventario. ${sale.paidDate?'Registrá esta anulación después de devolver el dinero. El reintegro quedará asentado en caja.':'Se cancelará el saldo pendiente del cliente.'}</p>`,{submit:'Confirmar anulación'});
  onSubmit(form,()=>update(next=>{
    const current = next.sales.find(entry=>entry.id===id);
    if (!current||current.cancelDate||current.paidDate!==sale.paidDate) throw new Error('Cambió el estado de la venta. Volvé a abrir el detalle.');
    current.cancelDate=day();
    current.items.forEach(item=>{
      const product = next.products.find(entry=>entry.id===item.productId);
      if (!product) throw new Error('No se encontró un producto de esta venta.');
      product.archived=false;
      product.stock+=item.qty;
      addMovement(next,product,item.qty,'Anulación '+numberLabel(current));
    });
  }),'Venta anulada.',()=>receiptDialog(id));
}

function clientForm(id) {
  const client = state.clients.find(item=>item.id===id);
  const form = showDialog(client?'Editar cliente':'Nuevo cliente',`<div class="form-grid">
    ${field('Nombre y apellido','name',client?.name,'required maxlength="80"',true)}
    ${field('Teléfono','phone',client?.phone,'type="tel" maxlength="30"')}
    ${field('Correo electrónico','email',client?.email,'type="email" maxlength="100"')}
    ${textField('Notas','notes',client?.notes)}
    </div>`,{submit:'Guardar cliente'});
  onSubmit(form,data=>update(next=>{
    const current = next.clients.find(item=>item.id===id);
    if (id&&!current) throw new Error('El cliente ya no está disponible.');
    const values = {name:requiredText(data,'name','el nombre'),phone:String(data.get('phone')).trim(),email:String(data.get('email')).trim(),notes:String(data.get('notes')).trim()};
    if (current) Object.assign(current,values);
    else next.clients.push({id:generateId(),...values});
  }),'Cliente guardado.');
}

function clientDetail(id) {
  const client = state.clients.find(item=>item.id===id);
  if (!client) return;
  const sales = recentSales(state).filter(sale=>sale.clientId===id);
  const balance = sales.filter(sale=>!sale.cancelDate&&!sale.paidDate).reduce((sum,sale)=>sum+total(sale),0);
  showDialog(client.name,`<div class="receipt-info"><p>Teléfono: ${esc(client.phone)||'—'}<br>Correo electrónico: ${esc(client.email)||'—'}<br>Saldo pendiente: <strong>${money(balance)}</strong></p>
    ${client.notes?`<p>${esc(client.notes)}</p>`:''}</div>${salesTable(sales)}`,{wide:true,footer:button('client','Editar cliente','','',id)});
}

function cashForm() {
  const form = showDialog('Nuevo movimiento de caja',`<div class="form-grid">
    ${selectField('Tipo de movimiento','type','<option value="egreso">Egreso</option><option value="ingreso">Ingreso</option>')}
    ${selectField('Medio de pago','method',options(methodNames))}
    ${field('Importe','amount','','required type="number" min="0.01" max="1000000000" step="0.01"')}
    ${field('Fecha','date',day(),`required type="date" max="${day()}"`)}
    ${field('Concepto','name','','required maxlength="100" placeholder="Ej.: flete o proveedor"',true)}
  </div>`,{submit:'Registrar movimiento'});
  onSubmit(form,data=>update(next=>{
    const value = amount(data,'amount');
    if (!value) throw new Error('Ingresá un importe mayor que cero.');
    const date = String(data.get('date'));
    if (!validDay(date)||date>day()) throw new Error('Ingresá una fecha válida hasta hoy.');
    next.cash.push({id:generateId(),date,type:data.get('type'),method:data.get('method'),name:requiredText(data,'name','el concepto'),amount:value});
  }),'Movimiento registrado.');
}

function download(filename,value,type) {
  const url = URL.createObjectURL(new Blob([value],{type}));
  const link = document.createElement('a');
  link.href=url;
  link.download=filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),5000);
}

function csvCell(value) {
  let text = String(value);
  if (typeof value==='string' && /^[\s]*[=+@-]/.test(text)) text="'"+text;
  return '"' + text.replaceAll('"','""') + '"';
}

function csvDownload(filename,rows) {
  download(filename+'-'+day()+'.csv','\uFEFF'+rows.map(row=>row.map(csvCell).join(';')).join('\r\n'),'text/csv;charset=utf-8');
}

const decimal = cents => (cents/100).toFixed(2).replace('.',',');
function exportStock() {
  csvDownload('inventario',[
    ['SKU','Producto','Categoría','Precio ARS','Costo ARS','Stock','Mínimo','Archivado'],
    ...state.products.map(item=>[item.sku,item.name,item.category,decimal(item.price),decimal(item.cost),item.stock,item.min,item.archived?'Sí':'No'])
  ]);
}

function exportSales() {
  const sales = route()==='reportes'?recentSales(state).filter(sale=>within(sale.date,reportPeriod)):recentSales(state);
  csvDownload('ventas',[
    ['Número','Fecha','Cliente','Estado','Total ARS','Costo ARS','Medio de pago','Fecha de cobro'],
    ...sales.map(sale=>[numberLabel(sale),sale.date,sale.client,sale.cancelDate?'Anulada':sale.paidDate?'Cobrada':'Pendiente',decimal(total(sale)),decimal(costOf(sale)),sale.method,sale.paidDate])
  ]);
}

function businessForm() {
  const form = showDialog('Datos del negocio',field('Nombre del local','name',state.name,'required maxlength="70"'),{submit:'Guardar'});
  onSubmit(form,data=>update(next=>{next.name=requiredText(data,'name','el nombre del local');}),'Nombre actualizado.');
}

function checkArchive(data) {
  const natural = value => Number.isSafeInteger(value) && value>=0;
  const string = value => typeof value==='string';
  const nonempty = value => string(value)&&value.trim().length>0&&value.length<=120;
  const method = value => methodNames.includes(value);
  const ids = list => new Set(list.map(item=>item.id));
  const rows = (list,check) => Array.isArray(list)&&list.every(item=>item&&nonempty(item.id)&&check(item))&&ids(list).size===list.length;
  const ensure = predicate => {if (!predicate) throw new Error('El archivo no tiene el formato de una copia válida de Coder4.');};
  ensure(data&&data.version===1&&typeof data.demo==='boolean'&&nonempty(data.name)&&natural(data.nextNumber)&&data.nextNumber>0);
  ensure(rows(data.products,item=>nonempty(item.sku)&&nonempty(item.name)&&productTypes.includes(item.category)&&natural(item.price)&&natural(item.cost)&&natural(item.stock)&&natural(item.min)&&typeof item.archived==='boolean'));
  ensure(rows(data.clients,item=>nonempty(item.name)&&string(item.phone)&&string(item.email)&&string(item.notes)));
  const productIds = ids(data.products);
  const clientIds = ids(data.clients);
  ensure(rows(data.sales,sale=>natural(sale.number)&&sale.number>0&&sale.number<data.nextNumber&&validDay(sale.date)&&nonempty(sale.client)
    &&(sale.clientId===''||clientIds.has(sale.clientId))
    &&(sale.paidDate===''?sale.method==='':validDay(sale.paidDate)&&sale.paidDate>=sale.date&&method(sale.method))
    &&(sale.cancelDate===''||validDay(sale.cancelDate)&&sale.cancelDate>=(sale.paidDate||sale.date))
    &&Array.isArray(sale.items)&&sale.items.length>0&&sale.items.every(item=>item&&productIds.has(item.productId)&&nonempty(item.name)&&nonempty(item.sku)&&natural(item.price)&&natural(item.cost)&&natural(item.qty)&&item.qty>0)
    &&natural(total(sale))&&natural(costOf(sale))));
  ensure(new Set(data.sales.map(sale=>sale.number)).size===data.sales.length);
  ensure(rows(data.cash,item=>validDay(item.date)&&nonempty(item.name)&&['ingreso','egreso'].includes(item.type)&&natural(item.amount)&&item.amount>0&&method(item.method)));
  ensure(rows(data.movements,item=>validDay(item.date)&&nonempty(item.product)&&Number.isSafeInteger(item.qty)&&item.qty!==0&&nonempty(item.reason)));
  return data;
}

function validDay(value) {
  if (typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value+'T12:00:00Z');
  return !Number.isNaN(date.getTime())&&date.toISOString().slice(0,10)===value;
}

function replaceData(data) {
  return update(current=>Object.assign(current,data));
}

function restoreForm() {
  const form = showDialog('Restaurar copia de seguridad',
    `<div class="form-grid"><p class="full">La copia reemplazará los datos de este navegador. Podés descargar una copia de los datos actuales desde Configuración antes de continuar.</p>
    ${field('Archivo de respaldo','backup','','type="file" accept=".json,application/json" required',true)}</div>`,{submit:'Reemplazar datos'});
  onSubmit(form,async values=>{
    const file = values.get('backup');
    if (!file?.size || file.size>10000000) throw new Error('Elegí un archivo JSON de hasta 10 MB.');
    let backup;
    try {backup=JSON.parse(await file.text());} catch {throw new Error('El archivo no contiene un JSON válido.');}
    await replaceData(checkArchive(backup));
  },'Copia restaurada.');
}

function clearDemo() {
  const form = showDialog('Empezar desde cero','<p>Se borrarán los ejemplos y los cambios que hayas guardado en esta base. Podés descargar una copia desde Configuración antes de continuar.</p>',{submit:'Borrar y empezar'});
  onSubmit(form,()=>update(next=>{
    if (!next.demo) throw new Error('La base de demostración ya se desactivó.');
    Object.assign(next,emptyData(next.name));
  }),'Base de datos lista para usar.');
}

function printReceipt(id) {
  const sale = state.sales.find(entry=>entry.id===id);
  if (!sale) return;
  document.querySelector('#print-area').innerHTML='<h1>Comprobante de venta</h1>'+receiptBody(sale);
  window.print();
}

function toggleMenu(open) {
  document.querySelector('#sidebar').classList.toggle('open',open);
  document.querySelector('#overlay').hidden=!open;
  document.querySelector('#menu-toggle').setAttribute('aria-expanded',String(open));
}

const actions = {
  sale:saleForm, product:productForm, adjust:adjustForm, receipt:receiptDialog, collect:collectForm,
  'void-sale':voidSaleForm, client:clientForm, 'client-detail':clientDetail, cash:cashForm, business:businessForm,
  alerts:()=>{stockFilter='bajo'; if (route()==='stock') render(); else location.hash='stock';},
  'go-stock':()=>dialog.close(),
  'archive-product':id=>archiveForm(id,true), 'restore-product':id=>archiveForm(id,false),print:printReceipt,
  'stock-export':exportStock,'sales-export':exportSales,
  'backup':()=>download('coder4-copia-'+day()+'.json',JSON.stringify(state,null,2),'application/json'),
  'restore-backup':restoreForm,'clear-demo':clearDemo,close:()=>dialog.close()
};

document.addEventListener('click',event=>{
  const element = event.target.closest('[data-action]');
  const action = element?.dataset.action;
  if (Object.hasOwn(actions,action)) actions[action](element.dataset.id);
});
document.querySelector('#menu-toggle').addEventListener('click',()=>toggleMenu(document.querySelector('#overlay').hidden));
document.querySelector('#overlay').addEventListener('click',()=>toggleMenu(false));
document.querySelectorAll('.sidebar nav, .brand').forEach(element=>element.addEventListener('click',event=>{if(event.target.closest('a'))toggleMenu(false);}));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!document.querySelector('#overlay').hidden)toggleMenu(false);});

document.addEventListener('input',event=>{
  const id = event.target.id;
  if(id==='stock-search') document.querySelector('#stock-results').innerHTML=stockTable();
  if(id==='sale-search') document.querySelector('#sale-results').innerHTML=saleResults();
  if(id==='client-search') document.querySelector('#client-results').innerHTML=clientResults();
});
document.addEventListener('change',event=>{
  const {id,value} = event.target;
  if(id==='stock-filter') {
    stockFilter=value;
    document.querySelector('#stock-results').innerHTML=stockTable();
  }
  if(id==='sales-filter') {
    salesFilter=value;
    document.querySelector('#sale-results').innerHTML=saleResults();
  }
  if(id==='chart-period'||id==='cash-period'||id==='report-period') {
    if(id==='chart-period') chartPeriod=Number(value);
    if(id==='cash-period') cashPeriod=Number(value);
    if(id==='report-period') reportPeriod=Number(value);
    render();
    document.querySelector('#'+id)?.focus();
  }
});
window.addEventListener('hashchange',()=>{
  if (dialog.open) dialog.close();
  render();
  window.scrollTo(0,0);
  main.focus({preventScroll:true});
});
window.addEventListener('storage',event=>{
  if (event.key===storeKey || event.key===null) {
    try {
      state=readData();
      render();
    } catch {notify('No se pudieron leer los datos guardados.');}
  }
});

render();
