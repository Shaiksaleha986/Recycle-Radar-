// dataset
const centers = [
    {id:1, name:"Green Earth Center", city:"Hyderabad", lat:17.3850, lon:78.4867,
     materials:["Plastic","Glass","Paper"], hours:"9 AM - 6 PM", address:"Secunderabad"},
    {id:2, name:"EcoCycle Hub", city:"Hyderabad", lat:17.3920, lon:78.4790,
     materials:["Electronics"], hours:"10 AM - 5 PM", address:"Begumpet"},
    {id:3, name:"Metro Metal Recyclers", city:"Hyderabad", lat:17.3700, lon:78.4980,
     materials:["Metal","Plastic"], hours:"8 AM - 7 PM", address:"Ameerpet"},
];

let markers = {};
let materialSet = new Set(["Plastic","Metal","Electronics","Glass","Paper"]);

// map initialize
const map = L.map('map').setView([17.3850, 78.4867], 12);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{
    maxZoom:19
}).addTo(map);


// LIST RENDER
function renderList(items){
    const list = document.getElementById('list');
    list.innerHTML = "";
    items.forEach(c=>{
        const card = document.createElement('div');
        card.className = "center-card";
        card.innerHTML = `
            <strong>${c.name}</strong>
            <div class="materials">
                ${c.materials.map(m=>`<span class="chip">${m}</span>`).join('')}
            </div>
            <small>${c.address} • ${c.city}</small>
            <div style="margin-top:6px">Hours: ${c.hours}</div>
        `;
        card.addEventListener('click',()=>{
            map.setView([c.lat,c.lon],15);
            markers[c.id].openPopup();
        });
        list.appendChild(card);
    });
}


// MAP MARKERS
function addMarkers(items){
    items.forEach(c=>{
        const popup = `
            <strong>${c.name}</strong><br>
            ${c.address}, ${c.city}<br>
            Accepts: ${c.materials.join(', ')}<br>
            Hours: ${c.hours}
        `;
        const m = L.marker([c.lat,c.lon]).addTo(map).bindPopup(popup);
        markers[c.id] = m;
    });
}


// FILTERING
function applyFilters(){
    const q = document.getElementById('q').value.trim().toLowerCase();
    const material = document.getElementById('filter').value;

    const result = centers.filter(c=>{
        const matchQ = c.name.toLowerCase().includes(q) || c.city.toLowerCase().includes(q);
        const matchM = material === "all" || c.materials.includes(material);
        return matchQ && matchM;
    });

    Object.values(markers).forEach(m => map.removeLayer(m));
    markers = {};

    renderList(result);
    addMarkers(result);

    if(result.length > 0){
        map.fitBounds(result.map(r => [r.lat, r.lon]), {padding: [50, 50]});
    }
}

document.getElementById("q").addEventListener("input", applyFilters);
document.getElementById("filter").addEventListener("change", applyFilters);


// USER LOCATION
document.getElementById("locateBtn").addEventListener("click",()=>{
    if(navigator.geolocation){
        navigator.geolocation.getCurrentPosition(pos=>{
            const {latitude,longitude} = pos.coords;
            map.setView([latitude,longitude],13);
            L.circle([latitude,longitude],{radius:200})
                .addTo(map)
                .bindPopup("📍 You are here")
                .openPopup();
        });
    } else alert("Geolocation not supported");
});


// ADD MOCK DATA
document.getElementById("addMock").addEventListener("click",()=>{
    const id = centers.length + 1;
    const newC = {
        id,
        name:`New Center ${id}`,
        city:"Nearby",
        lat:17.39 + Math.random() * 0.02,
        lon:78.48 + Math.random() * 0.02,
        materials:["Plastic"],
        hours:"9 AM - 5 PM",
        address:"Demo Area"
    };
    centers.push(newC);
    applyFilters();
});


// initial load
renderList(centers);
addMarkers(centers);
