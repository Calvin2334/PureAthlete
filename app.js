const signupBtn = document.getElementById('signup-btn')
const loginBtn = document.getElementById('login-btn')
const profileInfo = document.getElementById('profile-info')

let token = ''; // Stores token after login/signup
token = localStorage.getItem('token')|| '';
loadProfile();


//Signup
signupBtn.addEventListener('click', async()=>{
    const username = document.getElementById('signup-username').value;
    const password = document.getElementById('signup-password').value;

    const res= await fetch('http://localhost:3000/signup',{
        method:'POST',
        headers:{ 'Content-Type': 'application/json'},
        body: JSON.stringify({username,password})
    });

    const data = await res.json();
    if(data.token){
        token = data.token;
        localStorage.setItem('token', token) //Saved token in Local Storage 
        alert('Signup Successful!');
        window.location.href= "/dashboard.html";
        loadProfile();
    }else{
        alert(data.error);
    }});

    
loginBtn.addEventListener('click', async()=>{
    const username= document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;

    const res = await fetch('http://localhost:3000/login', {
        method:'POST',
        headers: { 'Content-Type': 'application/json'},
        body: JSON.stringify({ username, password})
    });

    
    const data = await res.json();
    if(data.token){
        token = data.token;
        localStorage.setItem('token', token) //Saved token in Local Storage 

        alert('Login Successful!')
        window.location.href= "/dashboard.html";
        loadProfile();
    }else{
        alert(data.error);
    }});


async function loadProfile() {
    if(!token) return;

     const res= await fetch('http://localhost:3000/me',{
        method:'GET',
        headers:{ 'Authorization': token},
    });

    const data = await res.json();
    profileInfo.textContent = JSON.stringify(data,null,2)
}


const logoutBtn = document.getElementById('logout-btn')
logoutBtn.addEventListener('click', () =>{
    localStorage.removeItem('token') //Erases Token
    token='';
    alert('Logged Out')

})
