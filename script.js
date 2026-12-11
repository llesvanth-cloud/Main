const products = [
  {id:1,name:"Pro Cricket Bat",category:"Cricket",price:2499,oldPrice:3499,rating:4.8,image:"https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=700&q=80",description:"Balanced cricket bat for practice and match days."},
  {id:2,name:"Match Football",category:"Football",price:1299,oldPrice:1899,rating:4.7,image:"https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=700&q=80",description:"Durable football designed for reliable control."},
  {id:3,name:"Training Dumbbell Set",category:"Gym",price:1899,oldPrice:2999,rating:4.6,image:"https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=700&q=80",description:"Versatile strength-training essentials for home workouts."},
  {id:4,name:"Badminton Racket",category:"Badminton",price:1599,oldPrice:2299,rating:4.9,image:"https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=700&q=80",description:"Lightweight racket for quick, confident play."},
  {id:5,name:"Performance Running Shoes",category:"Shoes",price:2799,oldPrice:3999,rating:4.8,image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80",description:"Comfortable sports shoes for everyday training."},
  {id:6,name:"Basketball",category:"Basketball",price:999,oldPrice:1499,rating:4.5,image:"https://images.unsplash.com/photo-1519861531473-9200262188bf?auto=format&fit=crop&w=700&q=80",description:"All-round basketball for indoor and outdoor play."},
  {id:7,name:"Gym Training Gloves",category:"Gym",price:499,oldPrice:799,rating:4.4,image:"https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=700&q=80",description:"Comfort-focused grip support for workout sessions."},
  {id:8,name:"Football Training Shoes",category:"Shoes",price:2199,oldPrice:3299,rating:4.7,image:"https://images.unsplash.com/photo-1511886929837-354d827aae26?auto=format&fit=crop&w=700&q=80",description:"Sport-ready footwear for drills and match practice."}
];

const $ = (selector) => document.querySelector(selector);
const money = (value) => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(value);
let activeCategory = "All";
let showWishlistOnly = false;
let cart = JSON.parse(localStorage.getItem("sz-cart") || "[]");
let wishlist = JSON.parse(localStorage.getItem("sz-wishlist") || "[]");
let toastTimer;

function saveState(){
  localStorage.setItem("sz-cart",JSON.stringify(cart));
  localStorage.setItem("sz-wishlist",JSON.stringify(wishlist));
  updateCounts();
}
function updateCounts(){
  $("#cartCount").textContent = cart.reduce((sum,item)=>sum+item.qty,0);
  $("#wishlistCount").textContent = wishlist.length;
}
function showToast(message){
  const toast=$("#toast"); toast.textContent=message; toast.classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove("show"),2100);
}
function renderProducts(){
  const query=$("#searchInput").value.trim().toLowerCase();
  let list=products.filter(p=>(activeCategory==="All"||p.category===activeCategory)&&(!showWishlistOnly||wishlist.includes(p.id))&&(`${p.name} ${p.category} ${p.description}`.toLowerCase().includes(query)));
  const sort=$("#sortSelect").value;
  if(sort==="low") list.sort((a,b)=>a.price-b.price);
  if(sort==="high") list.sort((a,b)=>b.price-a.price);
  if(sort==="rating") list.sort((a,b)=>b.rating-a.rating);
  $("#productGrid").innerHTML=list.map(p=>`
    <article class="product-card">
      <div class="product-image">
        <img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.src='https://placehold.co/600x450/eef1f5/151922?text=Sports+Zone'">
        <span class="discount-tag">${Math.round((1-p.price/p.oldPrice)*100)}% OFF</span>
        <button class="wish-btn ${wishlist.includes(p.id)?"active":""}" data-wish="${p.id}" aria-label="Toggle ${p.name} wishlist">${wishlist.includes(p.id)?"♥":"♡"}</button>
      </div>
      <div class="product-info"><span class="product-category">${p.category.toUpperCase()}</span><h3>${p.name}</h3>
        <div class="rating">★★★★★ <span>${p.rating} / 5</span></div>
        <div class="price-row"><span class="price">${money(p.price)}</span><span class="old-price">${money(p.oldPrice)}</span></div>
        <button class="add-btn" data-add="${p.id}">ADD TO CART +</button>
      </div>
    </article>`).join("");
  $("#emptyState").hidden=list.length!==0;
}
function addToCart(id){
  const item=cart.find(x=>x.id===id);
  if(item)item.qty++; else cart.push({id,qty:1});
  saveState(); renderCart(); showToast("Added to your cart");
}
function renderCart(){
  const container=$("#cartItems");
  if(!cart.length){container.innerHTML='<p class="empty-state">Your cart is empty. Find your game-day essentials!</p>';}
  else{
    container.innerHTML=cart.map(item=>{
      const p=products.find(x=>x.id===item.id);
      if(!p)return "";
      return `<div class="cart-line"><img src="${p.image}" alt=""><div><h4>${p.name}</h4><p>${money(p.price)}</p><div class="qty-controls"><button data-qty="${p.id}" data-change="-1" aria-label="Decrease quantity">−</button><span>${item.qty}</span><button data-qty="${p.id}" data-change="1" aria-label="Increase quantity">+</button></div></div><button class="remove-btn" data-remove="${p.id}" aria-label="Remove ${p.name}">×</button></div>`;
    }).join("");
  }
  const total=cart.reduce((sum,item)=>{const p=products.find(x=>x.id===item.id);return sum+(p?p.price*item.qty:0)},0);
  $("#cartSubtotal").textContent=money(total);
  $("#checkoutTotal").textContent=money(total);
}
function openCart(){
  $("#cartDrawer").classList.add("open");$("#drawerBackdrop").classList.add("open");
  $("#cartDrawer").setAttribute("aria-hidden","false");
}
function closeCart(){
  $("#cartDrawer").classList.remove("open");$("#drawerBackdrop").classList.remove("open");
  $("#cartDrawer").setAttribute("aria-hidden","true");
}
$("#productGrid").addEventListener("click",event=>{
  const add=event.target.closest("[data-add]");
  const wish=event.target.closest("[data-wish]");
  if(add)addToCart(Number(add.dataset.add));
  if(wish){
    const id=Number(wish.dataset.wish);
    wishlist=wishlist.includes(id)?wishlist.filter(x=>x!==id):[...wishlist,id];
    saveState();renderProducts();showToast(wishlist.includes(id)?"Saved to wishlist":"Removed from wishlist");
  }
});
$("#cartItems").addEventListener("click",event=>{
  const qty=event.target.closest("[data-qty]");
  const remove=event.target.closest("[data-remove]");
  if(qty){
    const item=cart.find(x=>x.id===Number(qty.dataset.qty));
    if(item){item.qty+=Number(qty.dataset.change);if(item.qty<=0)cart=cart.filter(x=>x.id!==item.id);}
    saveState();renderCart();
  }
  if(remove){cart=cart.filter(x=>x.id!==Number(remove.dataset.remove));saveState();renderCart();}
});
$("#filterPills").addEventListener("click",event=>{
  const button=event.target.closest("[data-category]");if(!button)return;
  activeCategory=button.dataset.category;showWishlistOnly=false;
  document.querySelectorAll(".filter-pill").forEach(x=>x.classList.toggle("active",x===button));
  $("#wishlistToggle").classList.remove("selected");renderProducts();
});
document.querySelectorAll(".category-card").forEach(button=>button.addEventListener("click",()=>{
  activeCategory=button.dataset.category;showWishlistOnly=false;
  document.querySelectorAll(".filter-pill").forEach(x=>x.classList.toggle("active",x.dataset.category===activeCategory));
  $("#shop").scrollIntoView({behavior:"smooth"});renderProducts();
}));
$("#searchInput").addEventListener("input",renderProducts);
$("#sortSelect").addEventListener("change",renderProducts);
$("#wishlistToggle").addEventListener("click",()=>{
  showWishlistOnly=!showWishlistOnly;activeCategory="All";
  document.querySelectorAll(".filter-pill").forEach(x=>x.classList.toggle("active",x.dataset.category==="All"));
  $("#wishlistToggle").classList.toggle("selected",showWishlistOnly);renderProducts();
  $("#shop").scrollIntoView({behavior:"smooth"});
  if(showWishlistOnly)showToast("Showing your wishlist");
});
$("#cartToggle").addEventListener("click",openCart);
$("#closeCart").addEventListener("click",closeCart);
$("#drawerBackdrop").addEventListener("click",closeCart);
$("#menuToggle").addEventListener("click",()=>$("#mainNav").classList.toggle("open"));
$("#mainNav").querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>$("#mainNav").classList.remove("open")));
$("#checkoutBtn").addEventListener("click",()=>{
  if(!cart.length){showToast("Your cart is empty");return;}
  closeCart();$("#checkoutDialog").showModal();
});
$("#checkoutForm").addEventListener("submit",event=>{
  event.preventDefault();
  if(!event.currentTarget.reportValidity())return;
  const name=new FormData(event.currentTarget).get("name");
  cart=[];saveState();renderCart();$("#checkoutDialog").close();event.currentTarget.reset();
  showToast(`Thanks ${name}! Your demo order is confirmed.`);
});
$("#year").textContent=new Date().getFullYear();
updateCounts();renderProducts();renderCart();
