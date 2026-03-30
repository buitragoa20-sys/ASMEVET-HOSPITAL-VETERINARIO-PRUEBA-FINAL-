const CONFIG_TURNOS = {
1:{nombre:"Turno 1",color:"#8e44ad",horario:{lunes:"DESCANSA",martes:"7 AM - 3 PM",miercoles:"7 AM - 3 PM",jueves:"7 AM - 2 PM",viernes:"7 AM - 3 PM",sabado:"7 AM - 3 PM",domingo:"10 AM - 3 PM"}},
2:{nombre:"Turno 2",color:"#e91e63",horario:{lunes:"7 AM - 2 PM",martes:"7 am - 3 pm ",miercoles:"7 AM - 2 PM",jueves:"7 AM - 2 PM",viernes:"7 AM - 3 PM",sabado:"7 AM - 2 PM",domingo:"DESCANSA"}},
3:{nombre:"Turno 3",color:"#cddc39",horario:{lunes:"7 AM - 2 PM",martes:"7 AM - 1 PM / 2 PM / 6 PM",miercoles:"7 AM - 2 PM",jueves:"7 AM - 3 PM",viernes:"DESCANSA",sabado:"12 PM - 2 PM",domingo:"10 AM - 3 PM"}},
4:{nombre:"Turno 4",color:"#1e3a8a",horario:{lunes:"7 AM - 2 PM",martes:"1 PM - 7 PM",miercoles:"1 PM - 7 PM",jueves:"DESCANSA",viernes:"1 PM - 7 PM",sabado:"1 PM - 7 PM",domingo:"10 PM - 3 PM / 4 PM - 6 PM "}},
5:{nombre:"Turno 5",color:"#00bcd4",horario:{lunes:"8 AM - 12 PM / 1 PM - 7 PM",martes:"9 AM - 12 PM / 1 PM - 7 PM",miercoles:"DESCANSA",jueves:"1 PM - 7 PM",viernes:"12 PM - 7 PM",sabado:"12 PM - 7 PM",domingo:"10 AM - 3 PM"}}, 
6:{nombre:"Turno 6",color:"#00c853",horario:{lunes:"2 PM - 7 PM",martes:"7 AM - 1 PM / 2 PM - 6 PM",miercoles:"2 PM - 7 PM",jueves:"1 PM - 7 PM",viernes:"7 AM - 1 PM / 2 PM - 6 PM",sabado:"7 AM - 3 PM",domingo:"DESCANSA"}},
7:{nombre:"Turno 7",color:"#e53935",horario:{lunes:"1 PM - 7 PM",martes:"7 AM - 3 PM",miercoles:"1 PM - 7 PM",jueves:"7 PM - 1 PM",viernes:"7 AM - 12 PM / 1 PM - 6 PM",sabado:"7 AM - 3 PM",domingo:"DESCANSA"}},
8:{nombre:"Turno 8",color:"#000000",horario:{lunes:"8 AM - 12 PM / 1 PM - 7 PM",martes:"7 AM - 11 AM / 1 PM - 7 PM",miercoles:"1 PM - 7 PM",jueves:"DESCANSA",viernes:"7 AM - 2 PM",sabado:"1 PM - 7 PM",domingo:"10 AM - 3 PM"}}
}

const diasSemanaTexto=["lunes","martes","miercoles","jueves","viernes","sabado","domingo"]
const diasHeader=["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"]

let asignacionesSemanas={}
let totalSemanas=4
let personaSelect=""

let horasPorSemana={}
let horasPorMes={}

// =========================
// 🔵 PERSISTENCIA TURNOS (AGREGADO)
// =========================

function guardarTurnosEditados(turnos){
localStorage.setItem("TURNOS_EDITADOS", JSON.stringify(turnos))
}

function obtenerTurnosActivos(){
let guardado = localStorage.getItem("TURNOS_EDITADOS")
if(guardado){
return JSON.parse(guardado)
}
return CONFIG_TURNOS
}

// =========================
// 🔵 EDITAR TURNOS (AGREGADO)
// =========================

function editarTurno(turnoId){

let turnos = obtenerTurnosActivos()

let turno = turnos[turnoId]
if(!turno) return

for(let dia in turno.horario){

let nuevo = prompt(
`Editar ${dia} (${turno.nombre})`,
turno.horario[dia]
)

if(nuevo !== null){
turno.horario[dia] = nuevo
}
}

turnos[turnoId] = turno

guardarTurnosEditados(turnos)

alert("Turno actualizado correctamente")

generar()
}

// =========================
// PERSONAS
// =========================
function actualizarPersonas(){
personaSelect=""

for(let i=1;i<=8;i++){
let nombre=document.getElementById("persona"+i).value || ("Persona "+i)
personaSelect+=`<option value="${nombre}">${nombre}</option>`
}
 
actualizarTablaSemanas()
}

document.querySelectorAll(".personas input")
.forEach(i=>i.addEventListener("input",actualizarPersonas))

// =========================
// FECHAS
// =========================
function obtenerSemanaReal(anio, mes, dia){
let primerDiaMes = new Date(anio, mes, 1).getDay()
if(primerDiaMes===0) primerDiaMes=7
let ajuste = primerDiaMes - 1
return Math.ceil((dia + ajuste)/7)
}

function calcularSemanas(anio, mes, dias){
let primerDia = new Date(anio, mes, 1).getDay()
if(primerDia===0) primerDia=7
let total=(primerDia-1)+dias
return Math.ceil(total/7)
}

function obtenerRangoSemana(semana){
let fecha=document.getElementById("mes").value
if(!fecha) return ""

let [anio, mes] = fecha.split("-")
anio=parseInt(anio)
mes=parseInt(mes)-1

let dias=new Date(anio,mes+1,0).getDate()

let inicio=null, fin=null

for(let d=1;d<=dias;d++){
let s=obtenerSemanaReal(anio,mes,d)
if(s===semana){
if(!inicio) inicio=d
fin=d
}
}

return `${inicio} - ${fin}`
}

// =========================
// HORAS
// =========================
function convertirHora(texto){
texto = texto.replace(/(\d)(AM|PM)/, "$1 $2")

let partes = texto.trim().split(" ")
if(partes.length < 2) return 0

let hora = parseInt(partes[0])
let periodo = partes[1]

if(periodo==="PM" && hora!==12) hora+=12
if(periodo==="AM" && hora===12) hora=0

return hora
}

function calcularHoras(horario){
if(!horario || horario==="DESCANSA") return 0

let total=0
let partes=horario.split("/")

partes.forEach(rango=>{
if(!rango.includes("-")) return

let [ini, fin] = rango.split("-")

if(!ini || !fin) return

let inicio=convertirHora(ini.trim())
let finH=convertirHora(fin.trim())

total += (finH - inicio)
})

return total
}

// =========================
// TABLA SEMANAS
// =========================
function actualizarTablaSemanas(){
let tabla=document.getElementById("tablaSemanas")

let html="<tr><th>Semana</th>"
for(let t=1;t<=8;t++){
html+=`<th>Turno ${t}</th>`
}
html+="</tr>"

for(let s=1;s<=totalSemanas;s++){
let rango=obtenerRangoSemana(s)
html+=`<tr><td>${rango}</td>`

for(let t=1;t<=8;t++){
let valorActual = asignacionesSemanas[`${s}-${t}`] || ""

html+=`<td>
<select onchange="setSemana(${s},${t},this.value)">
<option value="">--</option>
${personaSelect.replace(
/value="([^"]+)"/g,
(match, val)=>`value="${val}" ${val===valorActual?"selected":""}`
)}
</select>
</td>`
}

html+="</tr>"
}

tabla.innerHTML=html
}

function setSemana(semana,turno,persona){
asignacionesSemanas[`${semana}-${turno}`]=persona
generar()
}

// =========================
// GENERAR CALENDARIO
// =========================
function generar(){
const calendario=document.getElementById("calendario")
calendario.innerHTML=""

horasPorSemana={}
horasPorMes={}

let fecha=document.getElementById("mes").value
if(!fecha) return

let [anio, mes] = fecha.split("-")
anio=parseInt(anio)
mes=parseInt(mes)-1

let dias=new Date(anio,mes+1,0).getDate()

totalSemanas=calcularSemanas(anio,mes,dias)
actualizarTablaSemanas()

let TURNOS_ACTIVOS = obtenerTurnosActivos()

diasHeader.forEach(d=>{
let div=document.createElement("div")
div.className="diaSemana"
div.innerText=d
calendario.appendChild(div)
})

let primerDia=new Date(anio,mes,1).getDay()
if(primerDia===0) primerDia=7

for(let i=1;i<primerDia;i++){
let vacio=document.createElement("div")
vacio.className="dia vacio"
calendario.appendChild(vacio)
}

for(let d=1;d<=dias;d++){
let fechaDia=new Date(anio,mes,d)
let diaSemanaNum=fechaDia.getDay()
if(diaSemanaNum===0) diaSemanaNum=7

let diaTexto=diasSemanaTexto[diaSemanaNum-1]
let semana=obtenerSemanaReal(anio,mes,d)

let div=document.createElement("div")
div.className="dia"
div.dataset.dia=d

div.innerHTML=`<div class="numero">${d}</div>`

for(let t=1;t<=8;t++){
let turnoConfig=TURNOS_ACTIVOS[t]
let horario=turnoConfig.horario[diaTexto]

let horas=calcularHoras(horario)

let claveSemana=`Turno ${t} - Semana ${semana}`
if(!horasPorSemana[claveSemana]) horasPorSemana[claveSemana]=0
horasPorSemana[claveSemana]+=horas

let claveMes=`Turno ${t}`
if(!horasPorMes[claveMes]) horasPorMes[claveMes]=0
horasPorMes[claveMes]+=horas

let persona=asignacionesSemanas[`${semana}-${t}`] || ""

let turno=document.createElement("div")
turno.className="turno"
turno.style.background=turnoConfig.color
turno.dataset.turno=t

let texto=`<strong>${turnoConfig.nombre}</strong><br>${horario}`
if(persona) texto+=`<br>${persona}`

turno.innerHTML=texto
div.appendChild(turno)
}

calendario.appendChild(div)
}

mostrarResumenHoras()
}

// =========================
// RESUMEN
// =========================
function mostrarResumenHoras(){
let contenedor=document.getElementById("resumenHoras")

if(!contenedor){
contenedor=document.createElement("div")
contenedor.id="resumenHoras"
document.body.appendChild(contenedor)
}

let html="<h3>Resumen de Horas</h3>"

html+="<h4>Por Semana (Turno)</h4>"
for(let key in horasPorSemana){
html+=`${key}: ${horasPorSemana[key]} horas<br>`
}

html+="<h4>Total por Turno (Mes)</h4>"
for(let t in horasPorMes){
html+=`${t}: ${horasPorMes[t]} horas<br>`
}

contenedor.innerHTML=html
}

// =========================
// PDF
// =========================
function exportarPDF(){
const elemento=document.getElementById("calendario")

let fecha=document.getElementById("mes").value
if(!fecha){
alert("Selecciona un mes")
return
}

let [anio, mes] = fecha.split("-")
let nombreArchivo=`calendario_turnos_${anio}_${mes}.pdf`

html2pdf().from(elemento).save(nombreArchivo)
}