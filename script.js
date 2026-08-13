<script>
// =============================
// CUSTOMER REVIEW SYSTEM
// =============================

const reviewForm = document.getElementById("reviewForm");
const reviewList = document.getElementById("reviewList");

// =============================
// REVIEW ADMIN ACCOUNT
// =============================

if (!localStorage.getItem("reviewAdminUser")) {
    localStorage.setItem("reviewAdminUser", "admin");
}

if (!localStorage.getItem("reviewAdminPass")) {
    localStorage.setItem("reviewAdminPass", "admin123");
}

function getReviewUsername() {
    return localStorage.getItem("reviewAdminUser");
}

function getReviewPassword() {
    return localStorage.getItem("reviewAdminPass");
}

// Restore admin session
let isAdmin = sessionStorage.getItem("isAdmin") === "true";

// =============================
// PAGE LOAD
// =============================

window.addEventListener("firebaseReady", () => {
    loadReviews();
});

// =============================
// KEYBOARD SHORTCUTS
// Ctrl + Shift + A = Login
// Ctrl + Shift + Q = Logout
// =============================

document.addEventListener("keydown", function(e){

    // Login
    if(e.ctrlKey && e.shiftKey && e.key.toLowerCase()=="a"){
        adminLogin();
    }

    // Logout
    if(e.ctrlKey && e.shiftKey && e.key.toLowerCase()=="q"){
        adminLogout();
    }

    // =====================================
// REVIEW ADMIN SHORTCUTS
// Ctrl + Shift + Z = Change Username & Password
// Ctrl + Shift + X = Save New Username & Password
// =====================================

// Change Review Username & Password
if(
    e.ctrlKey &&
    e.shiftKey &&
    e.key.toLowerCase() === "z"
){
    changeReviewAccount();
}

// Save Review Username & Password
if(
    e.ctrlKey &&
    e.shiftKey &&
    e.key.toLowerCase() === "x"
){
    confirmReviewAccount();
}

});
// =============================
// SUBMIT REVIEW
// =============================
reviewForm.addEventListener("submit", async function(e){

    e.preventDefault();

    const name = document.getElementById("reviewName").value.trim();
    const stars = document.getElementById("reviewStars").value;
    const message = document.getElementById("reviewMessage").value.trim();

    if(!name || !stars || !message){
        alert("Please complete all fields.");
        return;
    }

    try{

        await window.addDoc(
            window.collection(window.db,"reviews"),
            {
                name: escapeHTML(name),
                stars: stars,
                message: escapeHTML(message),
                createdAt: window.serverTimestamp()
            }
        );

        reviewForm.reset();

        alert("Thank you for your review!");

    }catch(error){

        console.error(error);

        alert("Failed to submit review.");

    }

});

// =============================
// LOAD REVIEWS
// =============================
function loadReviews(){

    const reviewsRef = window.collection(window.db,"reviews");

    const q = window.query(
        reviewsRef,
        window.orderBy("createdAt","desc")
    );

    window.onSnapshot(q,(snapshot)=>{

        reviewList.innerHTML = "";

        if(snapshot.empty){

            reviewList.innerHTML = `
                <div class="no-review">
                    <h3>No reviews yet.</h3>
                    <p>Be the first customer to leave a review!</p>
                </div>
            `;

            return;
        }

        snapshot.forEach((docSnap)=>{

            createReviewCard({
                id: docSnap.id,
                ...docSnap.data()
            });

        });

    });

}

// =============================
// CREATE REVIEW CARD
// =============================
function createReviewCard(review){

    const reviewCard = document.createElement("div");

    reviewCard.className = "review-card";

    let dateText = "Just now";

    if(review.createdAt && review.createdAt.toDate){

        dateText = review.createdAt
            .toDate()
            .toLocaleString();

    }

    reviewCard.innerHTML = `

        <h3>${review.name}</h3>

        <div class="stars">${review.stars}</div>

        <small>${dateText}</small>

        <p>${review.message}</p>

        ${
            isAdmin
            ?
            `
            <div class="review-buttons">

                <button
                    class="delete-btn"
                    onclick="deleteReview('${review.id}')">
                    Delete
                </button>

            </div>
            `
            :
            ""
        }

    `;

    reviewList.appendChild(reviewCard);

}

// =============================
// ADMIN LOGIN
// =============================
function adminLogin(){

    const username = prompt("Admin Username");

    if(username === null) return;

    const password = prompt("Admin Password");

    if(password === null) return;

    if(
        username === getReviewUsername() &&
        password === getReviewPassword()
    ){

        isAdmin = true;

        sessionStorage.setItem(
            "isAdmin",
            "true"
        );

        loadReviews();

        alert("Review Admin Mode Enabled");

    }else{

        alert("Wrong Username or Password");

    }

}

// =============================
// ADMIN LOGOUT
// =============================
function adminLogout(){

    isAdmin = false;

    sessionStorage.removeItem("isAdmin");

    loadReviews();

    alert("Returned to User Mode.");

}


// =============================
// DELETE REVIEW
// =============================

async function deleteReview(id){

    if(!isAdmin){
        alert("Admin access required.");
        return;
    }

    const confirmDelete = confirm(
        "Are you sure you want to delete this review?"
    );

    if(!confirmDelete) return;

    try{

        await window.deleteDoc(
            window.doc(
                window.db,
                "reviews",
                id
            )
        );

        alert("Review deleted successfully.");

    }catch(error){

        console.error("Delete error:", error);

        alert(
            "Failed to delete review: " + error.message
        );

    }

}

// =============================
// PROTECT AGAINST HTML INJECTION
// =============================
function escapeHTML(text){

    const div =
        document.createElement("div");

    div.textContent = text;

    return div.innerHTML;

}

// =====================================
// CHANGE REVIEW ADMIN ACCOUNT
// Ctrl + Shift + 2
// =====================================

let newReviewUsername = "";
let newReviewPassword = "";

function changeReviewAccount(){

    const currentUser =
        prompt("Current Username");

    if(currentUser === null) return;

    const currentPass =
        prompt("Current Password");

    if(currentPass === null) return;

    if(
        currentUser !== getReviewUsername() ||
        currentPass !== getReviewPassword()
    ){

        alert("Wrong current username or password.");

        return;

    }

    newReviewUsername =
        prompt("New Username");

    if(!newReviewUsername) return;

    newReviewPassword =
        prompt("New Password");

    if(!newReviewPassword) return;

    alert(
    "Press Ctrl + Shift + X to save the new Review Admin account."
);

}

// =====================================
// CONFIRM CHANGE
// Ctrl + Shift + 3
// =====================================

function confirmReviewAccount(){

    if(
        newReviewUsername === "" ||
        newReviewPassword === ""
    ){

        alert("No pending changes.");

        return;

    }

    localStorage.setItem(
        "reviewAdminUser",
        newReviewUsername
    );

    localStorage.setItem(
        "reviewAdminPass",
        newReviewPassword
    );

    alert("Review Admin account updated successfully.");

    newReviewUsername = "";
    newReviewPassword = "";

}
</script>

<!-- CONTACT -->
<section id="contact">

  <!-- SECTION TITLE -->
  <div class="section-title">

    <h2>Contact Us</h2>

    <p>
      Send us a message for inquiries,
      repairs, installation, and maintenance services.
    </p>

  </div>

  <div class="contact-container">

    <!-- CONTACT INFO -->
    <div class="contact-info">

      <!-- OWNER PROFILE -->
      <div class="owner-profile">

        <!-- IMAGE -->
        <div class="owner-image">
          <img src="abou.jpg" alt="Owner Image">
        </div>

        <!-- DETAILS -->
        <div class="owner-details">

          <h3>
            Jr Refrigeration and
            Airconditioning Services
          </h3>

          <p>
            📍 Sea Side Lapaz 1, Lapasan,
            Cagayan de Oro City,
            9000 Misamis Oriental
          </p>

          <p>
            📞 0975 483 9500
          </p>

          <p>
            ✉️ jrservices581@gmail.com
          </p>

          <p>
            🌐
            <a
              href="https://www.facebook.com/jennrementizo"
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit Facebook Page
            </a>
          </p>

        </div>

      </div>

    </div>

    <!-- CONTACT FORM -->
    <form
      class="contact-form"
      action="https://formspree.io/f/xredlglo"
      method="POST"
    >

      <h3>Send Message</h3>

      <!-- FULL NAME -->
      <input
        type="text"
        name="name"
        placeholder="Your Full Name"
        required
      >

      <!-- EMAIL -->
      <input
        type="email"
        name="email"
        placeholder="Your Email Address"
        required
      >

      <!-- SUBJECT -->
      <input
        type="text"
        name="subject"
        placeholder="Subject"
        required
      >

      <!-- MESSAGE -->
      <textarea
        name="message"
        rows="6"
        placeholder="Write your message here..."
        required
      ></textarea>

      <!-- ANTI-SPAM -->
      <input
        type="text"
        name="_gotcha"
        style="display:none"
      >

      <!-- SUBMIT BUTTON -->
      <button type="submit">
        Send Message
      </button>

    </form>

  </div>

</section>

<!-- FOOTER -->
<footer class="footer">

  <!-- LEFT -->
  <div class="footer-left">

    <h3>
      Jr Refrigeration and
      Airconditioning Services
    </h3>

    <p>
      Trusted cooling and refrigeration
      solutions in Cagayan de Oro City.
    </p>

  </div>
<!-- RIGHT -->
<div class="footer-right">

  <a href="#home">Home</a>

  <a href="#about">About</a>

  <a href="#services">Services</a>

  <a href="#products">Products</a>

  <a href="#contact">Contact</a>

  <!-- PHONE -->
  <a href="tel:09273058643">
    📞 (0975) 4839 500
  </a>

  <!-- FACEBOOK -->
  <a
    href="https://www.facebook.com/jennrementizo"
    target="_blank"
  >
    Facebook
  </a>

  <!-- GMAIL -->
  <a
    href="mailto:jrservices581@gmail.com"
  >
    Gmail
  </a>

</div>

</footer>

<script type="module">

import { initializeApp } 
from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";


import {
getFirestore,
collection,
addDoc,
onSnapshot,
deleteDoc,
doc,
query,
orderBy,
serverTimestamp,
updateDoc
}
from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";



const firebaseConfig = {

apiKey: "AIzaSyDIkS7mgClpyC0Prr5uMk-O3WAUjayHRZ0",

authDomain: "jr-e-commerce-5f0c2.firebaseapp.com",

projectId: "jr-e-commerce-5f0c2",

storageBucket: "jr-e-commerce-5f0c2.firebasestorage.app",

messagingSenderId:"165379566642",

appId:"1:165379566642:web:197fd28e604dbd7e39e02b"

};



const app = initializeApp(firebaseConfig);


const db = getFirestore(app);



window.db=db;

window.collection=collection;

window.addDoc=addDoc;

window.onSnapshot=onSnapshot;

window.deleteDoc=deleteDoc;

window.doc=doc;

window.query=query;

window.orderBy=orderBy;

window.serverTimestamp=serverTimestamp;

window.updateDoc=updateDoc;



console.log(
"Firebase Connected Successfully!"
);



window.dispatchEvent(
new Event("firebaseReady")
);

// ======================================
// JR Refrigeration AI Assistant
// ======================================

// ----------------------------
// Elements
// ----------------------------

const chatButton = document.getElementById("chatButton");
const chatBox = document.getElementById("chatBox");
const closeChat = document.getElementById("closeChat");
const supportBadge = document.getElementById("supportBadge");

const chatMessages = document.getElementById("chatMessages");
const userMessage = document.getElementById("userMessage");
const typing = document.getElementById("typing");

// ----------------------------
// Open / Close Chat
// ----------------------------

function toggleChat(){

    chatBox.classList.toggle("show");

}

chatButton.onclick = toggleChat;
supportBadge.onclick = toggleChat;
closeChat.onclick = () => chatBox.classList.remove("show");

// ----------------------------
// Add Message
// ----------------------------

function addMessage(text,type){

    chatMessages.innerHTML += `

    <div class="message ${type}">

        <div class="message-content">

            ${text}

        </div>

    </div>

    `;

    chatMessages.scrollTop = chatMessages.scrollHeight;

}

// ----------------------------
// Contact Information
// ----------------------------

function contactInfo(){

return `

<hr style="margin:15px 0">

<b>📞 Need more help?</b>

<br><br>

<b>JR Refrigeration & Airconditioning Services</b>

<br><br>

📱 Phone:
<a href="tel:09754839500">
0975-483-9500
</a>

<br><br>

📧 Email:
<a href="mailto:jrservices581@gmail.com">
jrservices581@gmail.com
</a>

<br><br>

💬 Messenger:
<a href="https://www.facebook.com/jennrementizo" target="_blank">
Chat with us on Facebook Messenger
</a>

<br><br>

Thank you for contacting us.
`;

}

// ----------------------------
// AI Reply
// ----------------------------

function getReply(message){

message = message.toLowerCase();

let reply="";

// Greetings

if(

message.includes("hi") ||

message.includes("hello") ||

message.includes("good morning") ||

message.includes("good afternoon") ||

message.includes("good evening")

){

reply=`

👋 Hello!

Welcome to

<b>JR Refrigeration & Airconditioning Services.</b>

How may I help you today?

`;

}

// Price

else if(

message.includes("price") ||

message.includes("cost") ||

message.includes("how much")

){

reply=`

💰 <b>Service Price Guide</b>

<br><br>

• Aircon Cleaning

Starts at ₱500

<br><br>

• Refrigerator Inspection

Starts at ₱350

<br><br>

Repair prices depend on the unit and the problem.

`;

}

// Repair

else if(

message.includes("repair") ||

message.includes("fix") ||

message.includes("broken")

){

reply=`

🔧 We repair:

<br><br>

✅ Refrigerators

<br>

✅ Air Conditioners

<br>

✅ Freezers

<br>

✅ Water Dispensers

<br><br>

Please tell me:

<br>

• Brand

<br>

• Model

<br>

• Problem

`;

}

// Refrigerator

else if(

message.includes("refrigerator") ||

message.includes("fridge") ||

message.includes("ref")

){

reply=`

🧊 Refrigerator Troubleshooting

<br><br>

Common problems:

<br>

• Not Cooling

<br>

• Ice Build-up

<br>

• Water Leak

<br>

• Compressor Problem

<br>

• No Power

<br><br>

Please describe your problem.

`;

}

// Aircon

else if(

message.includes("aircon") ||

message.includes("air conditioner")

){

reply=`

❄️ Aircon Troubleshooting

<br><br>

Common problems:

<br>

• Not Cooling

<br>

• Water Leak

<br>

• Bad Smell

<br>

• Loud Noise

<br>

• No Power

<br><br>

Please tell me what happened.

`;

}

// Cleaning

else if(

message.includes("clean") ||

message.includes("cleaning")

){

reply=`

🧼 We offer:

<br><br>

✅ Aircon Cleaning

<br>

✅ Chemical Wash

<br>

✅ Deep Cleaning

<br>

✅ Preventive Maintenance

`;

}

// Preventive Maintenance

else if(

message.includes("maintenance")

){

reply=`

🛠 Preventive Maintenance helps:

<br><br>

✅ Extend appliance life

<br>

✅ Improve cooling

<br>

✅ Reduce electricity usage

<br>

✅ Prevent expensive repairs

`;

}

// Installation

else if(

message.includes("install")

){

reply=`

🏠 We provide:

<br><br>

✅ Aircon Installation

<br>

✅ Refrigerator Installation

<br>

✅ Unit Assembly

`;

}

// Booking

else if(

message.includes("book") ||

message.includes("appointment")

){

reply=`

📅 Booking Information

<br><br>

Please provide:

<br>

✅ Full Name

<br>

✅ Contact Number

<br>

✅ Address

<br>

✅ Appliance

<br>

✅ Brand

<br>

✅ Problem

`;

}

// Area

else if(

message.includes("location") ||

message.includes("area")

){

reply=`

📍 We currently serve:

<br><br>

Cagayan de Oro City

<br>

Nearby Municipalities

`;

}

// Leak

else if(

message.includes("leak")

){

reply=`

💧 Water leakage usually happens because of:

<br><br>

• Clogged Drain

<br>

• Frozen Coil

<br>

• Drain Hose Problem

<br><br>

Turn the unit OFF and contact us.

`;

}

// Thanks

else if(

message.includes("thank")

){

reply=`

😊 You're welcome.

Thank you for choosing

JR Refrigeration & Airconditioning Services.

`;

}

// Default

else{

reply=`

🤖 I'm JR AI Assistant.

I can help you with:

<br><br>

💰 Prices

<br>

🔧 Repairs

<br>

🧊 Refrigerator Problems

<br>

❄️ Aircon Problems

<br>

🧼 Cleaning

<br>

🏠 Installation

<br>

📅 Booking

<br>

📍 Service Areas

<br><br>

Please tell me your concern.

`;

}

return reply + contactInfo();

}

// ----------------------------
// Send Message
// ----------------------------

function sendMessage(){

const msg = userMessage.value.trim();

if(msg==="") return;

addMessage(msg,"user");

userMessage.value="";

typing.style.display="block";

setTimeout(()=>{

typing.style.display="none";

addMessage(

getReply(msg),

"bot"

);

},1200);

}

// ----------------------------
// Enter Key
// ----------------------------

userMessage.addEventListener("keypress",function(e){

if(e.key==="Enter"){

sendMessage();

}

});

// ----------------------------
// Quick Buttons
// ----------------------------

function quickReply(text){

userMessage.value=text;

sendMessage();

}

// ----------------------------
// Welcome
// ----------------------------

window.addEventListener("load",()=>{

setTimeout(()=>{

addMessage(

`
👋 Welcome to

<b>JR Refrigeration & Airconditioning Services</b>

<br><br>

I'm your virtual assistant.

How may I help you today?

`,

"bot"

);

},600);

});

</script>