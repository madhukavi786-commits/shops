const LS = {
  users: 'os_users',
  currentUser: 'os_current_user',
  orders: 'os_company_orders',
  stock: 'os_stock',
  sales: 'os_sales',
  customers: 'os_customers',
  attendance: 'os_attendance'
};

const qs = s => document.querySelector(s);
const qsa = s => Array.from(document.querySelectorAll(s));

// auth elements
const authPage = qs('#authPage');
const mainApp = qs('#mainApp');
const loginForm = qs('#loginForm');
const signupForm = qs('#signupForm');
const showLogin = qs('#showLogin');
const showSignup = qs('#showSignup');
const loginError = qs('#loginError');
const signupError = qs('#signupError');

// nav
const navBtns = qsa('.nav-btn');

// dashboard
const totalOrdersEl = qs('#totalOrders');
const totalSalesAmountEl = qs('#totalSalesAmount');
const totalCustomersEl = qs('#totalCustomers');
const availableStockEl = qs('#availableStock');
const todaySalesEl = qs('#todaySales');
const totalRevenueEl = qs('#totalRevenue');
const totalCompanyOrdersEl = qs('#totalCompanyOrders');

// orders
const orderForm = qs('#orderForm');
const orderModel = qs('#orderModel');
const orderQty = qs('#orderQty');
const orderPrice = qs('#orderPrice');
const orderPaid = qs('#orderPaid');
const orderDate = qs('#orderDate');
const orderTable = qs('#orderTable');
const orderMessage = qs('#orderMessage');

// stock
const stockTable = qs('#stockTable');

// sales
const salesForm = qs('#salesForm');
const saleCustomer = qs('#saleCustomer');
const saleModel = qs('#saleModel');
const saleAmount = qs('#saleAmount');
const saleDate = qs('#saleDate');
const salesTable = qs('#salesTable');
const salesMessage = qs('#salesMessage');

// customers
const customerTable = qs('#customerTable');

// reports
const reportFilter = qs('#reportFilter');
const reportFrom = qs('#reportFrom');
const reportTo = qs('#reportTo');
const filteredSalesEl = qs('#filteredSales');
const filteredOrdersEl = qs('#filteredOrders');
const filteredCustomersEl = qs('#filteredCustomers');

// attendance
const attendanceForm = qs('#attendanceForm');
const attName = qs('#attName');
const attDate = qs('#attDate');
const attStatus = qs('#attStatus');
const attTable = qs('#attTable');
const attMessage = qs('#attMessage');

const logoutBtn = qs('#logoutBtn');

function getData(key){return JSON.parse(localStorage.getItem(key) || '[]');}
function setData(key, data){localStorage.setItem(key, JSON.stringify(data));}

function getCurrentUser(){return localStorage.getItem(LS.currentUser);}
function saveStock(stock){setData(LS.stock,stock);}  

function ensureDateInputs(){const today = new Date().toISOString().slice(0,10); orderDate.value=today; saleDate.value=today; reportFrom.value=today; reportTo.value=today; attDate.value=today;}

function authInit(){const user = getCurrentUser(); if(user){showApp();} else {showAuth();}}

function showAuth(){authPage.classList.add('active');mainApp.classList.remove('active');authPage.classList.remove('hidden');mainApp.classList.add('hidden');}
function showApp(){authPage.classList.remove('active');mainApp.classList.add('active');authPage.classList.add('hidden');mainApp.classList.remove('hidden');renderAll();}

showLogin.addEventListener('click',()=>{loginForm.classList.remove('hidden');signupForm.classList.add('hidden');loginError.textContent='';signupError.textContent='';});
showSignup.addEventListener('click',()=>{signupForm.classList.remove('hidden');loginForm.classList.add('hidden');loginError.textContent='';signupError.textContent='';});

signupForm.addEventListener('submit',(e)=>{e.preventDefault();
  signupError.textContent='';
  const u=qs('#signupUsername').value.trim();
  const p=qs('#signupPassword').value;
  if(!u||!p){signupError.textContent='Both fields required';return;}
  const users=getData(LS.users);
  if(users.find(x=>x.username===u)){signupError.textContent='Username exists';return;}
  users.push({username:u,password:p}); setData(LS.users,users);
  localStorage.setItem(LS.currentUser,u); showApp();
});

loginForm.addEventListener('submit',(e)=>{e.preventDefault();
  loginError.textContent='';
  const u=qs('#loginUsername').value.trim();
  const p=qs('#loginPassword').value;
  const users=getData(LS.users);
  const user=users.find(x=>x.username===u&&x.password===p);
  if(!user){loginError.textContent='Invalid credentials';return;}
  localStorage.setItem(LS.currentUser,u); showApp();
});

logoutBtn.addEventListener('click',()=>{localStorage.removeItem(LS.currentUser);showAuth();});

navBtns.forEach(btn=>btn.addEventListener('click',()=>{
  navBtns.forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  qsa('.tab').forEach(tab=>tab.classList.add('hidden'));
  qs('#'+btn.dataset.view).classList.remove('hidden');
}));

function getStock(){return getData(LS.stock);} 

function updateStock(model,qty){const stock=getStock();const item=stock.find(x=>x.model===model);
  if(item){item.qty+=qty;}else{stock.push({model,qty});}
  saveStock(stock);
}

function updateStockRemove(model,qty){const stock=getStock();const item=stock.find(x=>x.model===model);if(!item)return false; if(item.qty<qty)return false; item.qty-=qty; if(item.qty<0)item.qty=0; saveStock(stock); return true;}

function renderOrders(){const orders=getData(LS.orders);orderTable.innerHTML='';orders.forEach((o,i)=>{const r=document.createElement('tr');r.innerHTML=`<td>${i+1}</td><td>${o.model}</td><td>${o.qty}</td><td>₹${o.price}</td><td>₹${o.total}</td><td>₹${o.paid}</td><td>₹${o.balance}</td><td>${o.date}</td>`;orderTable.appendChild(r);});}

orderForm.addEventListener('submit',(e)=>{e.preventDefault(); const model=orderModel.value.trim(); const qty=parseInt(orderQty.value)||0; const price=parseFloat(orderPrice.value)||0; const paid=parseFloat(orderPaid.value)||0; const date=orderDate.value;
  if(!model || qty<=0 || price<=0){orderMessage.textContent='Invalid fields';orderMessage.className='error';return;}
  const total=qty*price;const balance=total-paid;
  const orders=getData(LS.orders);orders.push({model,qty,price,total,paid,balance,date});setData(LS.orders,orders);
  updateStock(model,qty); orderMessage.textContent='Order added and stock updated';orderMessage.className='success';orderModel.value='';orderQty.value='1';orderPrice.value='1';orderPaid.value='0';renderAll();});

function renderStock(){const stock=getStock();stockTable.innerHTML='';stock.forEach((item,i)=>{const r=document.createElement('tr');r.innerHTML=`<td>${i+1}</td><td>${item.model}</td><td>${item.qty}</td>`;stockTable.appendChild(r);});}

function populateSaleModel(){const stock=getStock();saleModel.innerHTML='';stock.filter(x=>x.qty>0).forEach(x=>{const opt=document.createElement('option');opt.value=x.model;opt.textContent=`${x.model} (${x.qty} available)`;saleModel.appendChild(opt);});
  if(saleModel.options.length===0){saleModel.innerHTML='<option value="">No stock</option>';} }

function renderSales(){const sales=getData(LS.sales);salesTable.innerHTML='';sales.forEach((s,i)=>{const r=document.createElement('tr');r.innerHTML=`<td>${i+1}</td><td>${s.customer}</td><td>${s.model}</td><td>₹${s.amount}</td><td>${s.date}</td>`;salesTable.appendChild(r);});}

salesForm.addEventListener('submit',(e)=>{e.preventDefault(); const customer=saleCustomer.value.trim(); const model=saleModel.value; const amount=parseFloat(saleAmount.value)||0; const date=saleDate.value;
  if(!customer||!model||amount<=0){salesMessage.textContent='Valid sale data required';salesMessage.className='error';return;}
  if(!updateStockRemove(model,1)){salesMessage.textContent='Stock unavailable';salesMessage.className='error';return;}
  const sales=getData(LS.sales);sales.push({customer,model,amount,date});setData(LS.sales,sales);
  const customers=getData(LS.customers);customers.push({name:customer,model,amount,date});setData(LS.customers,customers);
  salesMessage.textContent='Sale recorded and stock decremented';salesMessage.className='success';saleCustomer.value='';saleAmount.value='1';renderAll();});

function renderCustomers(){const customers=getData(LS.customers);customerTable.innerHTML='';customers.forEach((c,i)=>{const r=document.createElement('tr');r.innerHTML=`<td>${i+1}</td><td>${c.name}</td><td>${c.model}</td><td>₹${c.amount}</td><td>${c.date}</td>`;customerTable.appendChild(r);});}

reportFilter.addEventListener('submit',(e)=>{e.preventDefault(); const from=reportFrom.value; const to=reportTo.value; if(!from||!to){return;} if(from>to){alert('From date must be before To date');return;}
  const sales=getData(LS.sales);const orders=getData(LS.orders);const customers=getData(LS.customers);
  const fSales=sales.filter(s=>s.date>=from&&s.date<=to);const fOrders=orders.filter(o=>o.date>=from&&o.date<=to);const fCustomers=customers.filter(c=>c.date>=from&&c.date<=to);
  filteredSalesEl.textContent=`₹${fSales.reduce((acc,item)=>acc+item.amount,0)}`;
  filteredOrdersEl.textContent=fOrders.length;
  filteredCustomersEl.textContent=fCustomers.length;
});

attendanceForm.addEventListener('submit',(e)=>{e.preventDefault(); const name=attName.value.trim(); const date=attDate.value; const status=attStatus.value;
  if(!name||!date){attMessage.textContent='Name and date required';attMessage.className='error';return;}
  const list=getData(LS.attendance); list.push({name,date,status}); setData(LS.attendance,list);
  attMessage.textContent='Attendance saved';attMessage.className='success';attName.value='';renderAttendance();});

function renderAttendance(){const list=getData(LS.attendance);attTable.innerHTML='';list.forEach((item,i)=>{const r=document.createElement('tr');r.innerHTML=`<td>${i+1}</td><td>${item.name}</td><td>${item.date}</td><td>${item.status}</td>`;attTable.appendChild(r);});}

function renderDashboard(){const orders=getData(LS.orders);const sales=getData(LS.sales);const customers=getData(LS.customers);const stock=getStock();
  totalOrdersEl.textContent=orders.length;
  totalSalesAmountEl.textContent=`₹${sales.reduce((acc,x)=>acc+x.amount,0)}`;
  totalCustomersEl.textContent=customers.length;
  availableStockEl.textContent=stock.reduce((acc,x)=>acc+x.qty,0);
  const today=new Date().toISOString().slice(0,10);
  const todaySales=sales.filter(s=>s.date===today).reduce((acc,x)=>acc+x.amount,0);
  todaySalesEl.textContent=`₹${todaySales}`;
  totalRevenueEl.textContent=`₹${sales.reduce((acc,x)=>acc+x.amount,0)}`;
  totalCompanyOrdersEl.textContent=orders.length;
}

function renderAll(){renderOrders();renderStock();populateSaleModel();renderSales();renderCustomers();renderAttendance();renderDashboard();}

window.addEventListener('load',()=>{ensureDateInputs(); authInit();});
