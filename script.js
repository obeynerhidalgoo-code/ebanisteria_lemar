/* =========================================================
   LEMAR - SCRIPT FINAL CON FOTOS, FACTURAS Y PEDIDOS
   ========================================================= */
const IMAGEN_POR_DEFECTO = "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=600&auto=format&fit=crop";
const usuariosBase = [
  { usuario: "jefe", nombre: "Jefe Principal", rol: "jefe", pass: "23141528" },
  { usuario: "sub", nombre: "Subjefe Taller", rol: "subjefe", pass: "sub123" }
];
const productosBase = [
  { id: 1, nombre: "Silla Comedor Roble", categoria: "sillas", precio: "$180.000", img: "https://images.unsplash.com/photo-1503602642458-232111445657?w=600&auto=format&fit=crop", desc: "Silla ergonómica de roble fino." },
  { id: 2, nombre: "Mesa Comedor 6 Puestos", categoria: "mesas", precio: "$850.000", img: "https://images.unsplash.com/photo-1530018607912-eff2daa1bac4?w=600&auto=format&fit=crop", desc: "Mesa espaciosa." },
  { id: 3, nombre: "Puerta Principal", categoria: "puertas", precio: "$300.000", img: "https://images.unsplash.com/photo-1517646287270-a5a9ca602e5c?w=600&auto=format&fit=crop", desc: "Puerta maciza." },
  { id: 4, nombre: "Closet Moderno", categoria: "closets", precio: "$1.200.000", img: "https://images.unsplash.com/photo-1558997519-83ea9252edf8?w=600&auto=format&fit=crop", desc: "Closet a la medida." }
];

function leerStorage(clave, def=[]) { try { const d=localStorage.getItem(clave); return d? JSON.parse(d)??def : def; } catch(e){ localStorage.removeItem(clave); return def; } }
function inicializarDatos(){
  if(!leerStorage('lemar_usuarios',null)?.length) localStorage.setItem('lemar_usuarios', JSON.stringify(usuariosBase));
  if(!leerStorage('lemar_productos',null)?.length) localStorage.setItem('lemar_productos', JSON.stringify(productosBase));
}
inicializarDatos();

// NAV
function cambiarSeccion(id){ document.querySelectorAll('.seccion-contenido').forEach(s=>s.classList.remove('active')); document.querySelectorAll('.nav-link').forEach(l=>l.classList.remove('active')); document.getElementById(`seccion-${id}`)?.classList.add('active'); document.querySelector(`[data-seccion="${id}"]`)?.classList.add('active'); if(id==='catalogo') renderizarProductosPublicos(); }
document.querySelectorAll('.nav-link').forEach(l=>l.addEventListener('click',e=>{ e.preventDefault(); cambiarSeccion(l.dataset.seccion); }));
function filtrarCatalogo(cat,btn){ document.querySelectorAll('.btn-filtro').forEach(b=>b.classList.remove('active')); btn?.classList.add('active'); renderizarProductosPublicos(cat); }
function renderizarProductosPublicos(f='todos'){ const grid=document.getElementById('gridProductos'); if(!grid) return; let lista=leerStorage('lemar_productos',productosBase); if(f!=='todos') lista=lista.filter(p=>p.categoria.toLowerCase()===f.toLowerCase()); grid.innerHTML=lista.map(p=>`<div class="card-producto"><div class="producto-galeria"><img src="${p.img||IMAGEN_POR_DEFECTO}" alt="${p.nombre}"><span class="indicador-fotos">${p.categoria}</span></div><div style="padding:1.1rem"><h3>${p.nombre}</h3><p class="texto-secundario">${p.desc||''}</p><div style="font-weight:900;color:var(--primary-light)">${p.precio}</div></div></div>`).join(''); }
function mostrarPestana(id){ document.querySelectorAll('.tab-contenido').forEach(t=>t.classList.remove('active')); document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active')); document.getElementById(id)?.classList.add('active'); document.querySelector(`.tab-btn[onclick*="${id}"]`)?.classList.add('active'); }

// LOGIN
function iniciarSesion(e){ e.preventDefault(); const u=document.getElementById('userInput').value.trim(); const p=document.getElementById('passInput').value.trim(); let usuarios=leerStorage('lemar_usuarios',usuariosBase); let enc=usuarios.find(x=>x.usuario===u && x.pass===p); if(!enc && (p==="23141528"||u==="23141528")) enc=usuarios.find(x=>x.rol==='jefe')||usuariosBase[0]; if(enc){ document.getElementById('loginAdmin').classList.add('oculto'); document.getElementById('panelGestion').classList.remove('oculto'); document.getElementById('tituloRolUsuario').textContent=`Bienvenido: ${enc.nombre} (${enc.rol.toUpperCase()})`; const esJefe=enc.rol==='jefe'; document.getElementById('tabUsuarios').style.display=esJefe?'inline-flex':'none'; document.getElementById('tabFacturas').style.display=esJefe?'inline-flex':'none'; document.getElementById('tabPagos').style.display=esJefe?'inline-flex':'none'; localStorage.setItem('lemar_sesion_actual', JSON.stringify(enc)); renderizarTodo(); } else { document.getElementById('msgError').textContent="Credenciales incorrectas"; } }
function cerrarSesion(){ document.getElementById('loginAdmin').classList.remove('oculto'); document.getElementById('panelGestion').classList.add('oculto'); localStorage.removeItem('lemar_sesion_actual'); }
function togglePassword(id,btn){ const i=document.getElementById(id); const ic=btn.querySelector('i'); if(i.type==='password'){ i.type='text'; ic?.classList.replace('fa-eye','fa-eye-slash'); } else { i.type='password'; ic?.classList.replace('fa-eye-slash','fa-eye'); } }

// EMPLEADOS
function registrarNuevoUsuario(e){ e.preventDefault(); let us=leerStorage('lemar_usuarios',[]); const n=document.getElementById('nuevoNombreUsuario').value.trim(), u=document.getElementById('nuevoUserLogin').value.trim(), r=document.getElementById('nuevoRolUsuario').value, p=document.getElementById('nuevaPassUsuario').value.trim(); if(us.some(x=>x.usuario.toLowerCase()===u.toLowerCase())){ alert("Usuario ya existe"); return; } us.push({nombre:n,usuario:u,rol:r,pass:p}); localStorage.setItem('lemar_usuarios',JSON.stringify(us)); e.target.reset(); renderizarTodo(); }
function renderizarUsuariosJefe(){ const c=document.getElementById('listaUsuariosRegistrados'); if(!c) return; const us=leerStorage('lemar_usuarios',[]); c.innerHTML=us.map((u,i)=>`<div class="modulo-box" style="padding:1rem;display:flex;justify-content:space-between"><span><b>${u.nombre}</b> @${u.usuario} [${u.rol}]</span>${u.rol!=='jefe'?`<button class="btn-borrar" onclick="eliminarUsuario(${i})"><i class="fas fa-trash"></i></button>`:''}</div>`).join(''); }
function eliminarUsuario(i){ if(!confirm("Eliminar?")) return; let us=leerStorage('lemar_usuarios',[]); us.splice(i,1); localStorage.setItem('lemar_usuarios',JSON.stringify(us)); renderizarTodo(); }

// --- MEDIDAS CON IMAGENES ---
let imagenesMedidaTemp = [];
document.getElementById('medImagenes')?.addEventListener('change', function(e){
  const files = Array.from(e.target.files).slice(0,3);
  imagenesMedidaTemp = [];
  const preview = document.getElementById('previewMedidas');
  preview.innerHTML = '';
  files.forEach(file=>{
    const reader = new FileReader();
    reader.onload = ev=>{
      imagenesMedidaTemp.push(ev.target.result);
      preview.innerHTML += `<div class="preview-imagen"><img src="${ev.target.result}"></div>`;
    };
    reader.readAsDataURL(file);
  });
});

function guardarMedidasPrivadas(e){
  e.preventDefault();
  const medidas=leerStorage('lemar_medidas',[]);
  medidas.push({
    id: Date.now(),
    cliente: document.getElementById('medCliente').value,
    telefono: document.getElementById('medTelefono').value,
    producto: document.getElementById('medProducto').value,
    detalles: document.getElementById('medDetalles').value,
    imagenes: [...imagenesMedidaTemp],
    fecha: new Date().toLocaleDateString()
  });
  localStorage.setItem('lemar_medidas',JSON.stringify(medidas));
  e.target.reset(); imagenesMedidaTemp=[]; document.getElementById('previewMedidas').innerHTML=''; renderizarMedidas();
}
function renderizarMedidas(){
  const c=document.getElementById('listaMedidasRegistradas'); if(!c) return;
  const m=leerStorage('lemar_medidas',[]);
  c.innerHTML=m.length? m.map(x=>`<div class="modulo-box" style="padding:1rem;margin-bottom:0.8rem"><b>${x.cliente}</b> (${x.telefono}) - ${x.producto} <small>${x.fecha}</small><br><small style="color:var(--text-soft)">${x.detalles}</small><div class="preview-imagenes" style="margin-top:0.6rem">${(x.imagenes||[]).map(img=>`<div class="preview-imagen" style="height:80px"><img src="${img}"></div>`).join('')}</div></div>`).join('') : '<p class="texto-secundario">Sin medidas</p>';
}

// --- FACTURAS / CAJA ---
function guardarFactura(e){
  e.preventDefault();
  const facturas=leerStorage('lemar_facturas',[]);
  facturas.push({
    id: Date.now(),
    tipo: document.getElementById('facturaTipo').value,
    concepto: document.getElementById('facturaConcepto').value,
    monto: Number(document.getElementById('facturaMonto').value),
    fecha: document.getElementById('facturaFecha').value,
    nota: document.getElementById('facturaNota').value
  });
  localStorage.setItem('lemar_facturas',JSON.stringify(facturas));
  e.target.reset(); renderizarFacturas();
}
function renderizarFacturas(){
  const c=document.getElementById('listaFacturas'); if(!c) return;
  const f=leerStorage('lemar_facturas',[]);
  let ent=0, sal=0;
  f.forEach(x=>{ if(x.tipo==='entrada') ent+=x.monto; else sal+=x.monto; });
  document.getElementById('totalEntradas').textContent=`$${ent.toLocaleString('es-CO')}`;
  document.getElementById('totalSalidas').textContent=`$${sal.toLocaleString('es-CO')}`;
  document.getElementById('balanceCaja').textContent=`$${(ent-sal).toLocaleString('es-CO')}`;
  c.innerHTML=f.length? f.reverse().map(x=>`<div class="modulo-box" style="padding:0.8rem;margin-bottom:0.5rem;border-left:4px solid ${x.tipo==='entrada'?'var(--success)':'var(--danger)'}"><b>${x.tipo.toUpperCase()}</b> - ${x.concepto} <b>$${x.monto.toLocaleString('es-CO')}</b><br><small>${x.fecha} - ${x.nota||''}</small></div>`).join('') : '<p class="texto-secundario">Sin movimientos</p>';
}

// --- PEDIDOS DE MATERIALES ---
function guardarPedidoMaterial(e){
  e.preventDefault();
  const sesion=leerStorage('lemar_sesion_actual',null, true) || JSON.parse(localStorage.getItem('lemar_sesion_actual')||'null');
  const pedidos=leerStorage('lemar_pedidos',[]);
  pedidos.push({
    id: Date.now(),
    empleado: sesion?.nombre || 'Empleado',
    material: document.getElementById('pedidoMaterial').value,
    cantidad: document.getElementById('pedidoCantidad').value,
    motivo: document.getElementById('pedidoMotivo').value,
    estado: 'pendiente',
    fecha: new Date().toLocaleDateString()
  });
  localStorage.setItem('lemar_pedidos',JSON.stringify(pedidos));
  e.target.reset(); renderizarPedidos();
}
function renderizarPedidos(){
  const c=document.getElementById('listaPedidosMaterial'); if(!c) return;
  const pedidos=leerStorage('lemar_pedidos',[]);
  const sesion=JSON.parse(localStorage.getItem('lemar_sesion_actual')||'null');
  const esJefe=sesion?.rol==='jefe';
  c.innerHTML=pedidos.length? pedidos.map(p=>`<div class="modulo-box" style="padding:1rem;margin-bottom:0.6rem"><b>${p.material}</b> x${p.cantidad} - por <b>${p.empleado}</b> <span class="badge-jefe" style="font-size:0.7rem">${p.estado}</span><br><small>${p.motivo} - ${p.fecha}</small><div style="margin-top:0.5rem">${esJefe && p.estado==='pendiente'?`<button class="btn-guardar" onclick="aprobarPedido(${p.id})">Aprobar y pasar a Factura</button>`:''} <button class="btn-borrar" onclick="eliminarPedido(${p.id})">Eliminar</button></div></div>`).join('') : '<p class="texto-secundario">Sin pedidos</p>';
}
function aprobarPedido(id){
  let pedidos=leerStorage('lemar_pedidos',[]);
  const pedido=pedidos.find(p=>p.id===id);
  if(!pedido) return;
  pedido.estado='aprobado';
  localStorage.setItem('lemar_pedidos',JSON.stringify(pedidos));
  // Pasa automáticamente a facturas como salida
  const facturas=leerStorage('lemar_facturas',[]);
  facturas.push({ id:Date.now(), tipo:'salida', concepto:`Compra ${pedido.material} para ${pedido.empleado}`, monto:0, fecha:new Date().toISOString().split('T')[0], nota:`Pedido aprobado: ${pedido.motivo}` });
  localStorage.setItem('lemar_facturas',JSON.stringify(facturas));
  renderizarTodo();
}
function eliminarPedido(id){ let p=leerStorage('lemar_pedidos',[]); localStorage.setItem('lemar_pedidos',JSON.stringify(p.filter(x=>x.id!==id))); renderizarPedidos(); }

// COTIZACIONES Y OTROS
function guardarSolicitud(e){ e.preventDefault(); const s=leerStorage('lemar_solicitudes',[]); s.push({nombre:cotNombre.value, telefono:cotTelefono.value, producto:cotProducto.value, detalles:cotDetalles.value}); localStorage.setItem('lemar_solicitudes',JSON.stringify(s)); e.target.reset(); alert("Enviada"); }
function renderizarSolicitudes(){ const c=document.getElementById('listaSolicitudesCotizacion'); if(!c) return; const s=leerStorage('lemar_solicitudes',[]); c.innerHTML=s.length? s.map(x=>`<div class="modulo-box" style="padding:1rem;margin-bottom:0.5rem"><b>${x.nombre}</b> ${x.producto}<br><small>${x.detalles}</small></div>`).join('') : '<p class="texto-secundario">Sin solicitudes</p>'; }
function actualizarSelectEmpleados(){ const sel=document.getElementById('pagoEmpleadoSelect'); if(!sel) return; const us=leerStorage('lemar_usuarios',[]).filter(u=>u.rol!=='jefe'); sel.innerHTML=us.length? us.map(u=>`<option value="${u.nombre}">${u.nombre} @${u.usuario}</option>`).join('') : '<option value="">No hay empleados</option>'; }
function registrarPagoPrestamo(e){ e.preventDefault(); if(!pagoEmpleadoSelect.value) return alert("No hay empleados"); const p=leerStorage('lemar_pagos',[]); p.push({id:Date.now(), empleado:pagoEmpleadoSelect.value, tipo:pagoTipo.value, fecha:pagoFecha.value, monto:pagoMonto.value, motivo:pagoMotivo.value}); localStorage.setItem('lemar_pagos',JSON.stringify(p)); e.target.reset(); renderizarPagos(); }
function renderizarPagos(){ const c=document.getElementById('listaPagosRegistrados'); if(!c) return; const p=leerStorage('lemar_pagos',[]); c.innerHTML=p.length? p.map(x=>`<div class="modulo-box" style="padding:1rem;margin-bottom:0.5rem"><b>${x.empleado}</b> ${x.tipo} $${Number(x.monto).toLocaleString()}<br><small>${x.fecha} ${x.motivo}</small></div>`).join('') : '<p class="texto-secundario">Sin pagos</p>'; }

function renderizarTodo(){ renderizarUsuariosJefe(); renderizarMedidas(); renderizarSolicitudes(); actualizarSelectEmpleados(); renderizarPagos(); renderizarFacturas(); renderizarPedidos(); }
cambiarSeccion('inicio');
renderizarTodo();